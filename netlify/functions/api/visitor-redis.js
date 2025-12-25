// Netlify Function: 记录访客信息（使用Upstash Redis版本）
// 如果使用Redis，请将此文件重命名为 visitor.js 并替换原文件

// 获取客户端IP地址
function getClientIP(event) {
  return event.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
         event.headers['x-real-ip'] ||
         event.headers['client-ip'] ||
         '未知IP';
}

// 使用Redis保存访客记录
async function saveToRedis(visitorData) {
  const redisUrl = process.env.UPSTASH_REDIS_REST_URL;
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (!redisUrl || !redisToken) {
    throw new Error('Redis未配置');
  }

  const key = `visitor:${visitorData.id}`;
  const listKey = 'visitors:list';

  // 保存单个访客记录
  await fetch(`${redisUrl}/set/${encodeURIComponent(key)}`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${redisToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      ex: 2592000, // 30天过期
      value: JSON.stringify(visitorData)
    })
  });

  // 添加到列表（限制10000条）
  await fetch(`${redisUrl}/lpush/${encodeURIComponent(listKey)}`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${redisToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify([key])
  });

  // 保持列表长度
  await fetch(`${redisUrl}/ltrim/${encodeURIComponent(listKey)}/0/9999`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${redisToken}`
    }
  });
}

// 主处理函数
exports.handler = async (event, context) => {
  // 设置CORS头
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
    'Content-Type': 'application/json'
  };

  // 处理OPTIONS请求
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers,
      body: ''
    };
  }

  // 处理POST请求 - 记录访客
  if (event.httpMethod === 'POST') {
    try {
      const visitorData = JSON.parse(event.body);
      const ip = getClientIP(event);
      
      const visitorRecord = {
        id: Date.now().toString(36) + Math.random().toString(36).substr(2),
        ...visitorData,
        ip: ip,
        serverTimestamp: new Date().toISOString(),
        visitDate: new Date().toLocaleString('zh-CN', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit'
        })
      };

      await saveToRedis(visitorRecord);

      console.log('新访客记录:', visitorRecord.ip, visitorRecord.visitDate);

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ success: true, id: visitorRecord.id })
      };
    } catch (error) {
      console.error('处理访客记录失败:', error);
      return {
        statusCode: 500,
        headers,
        body: JSON.stringify({ success: false, error: error.message })
      };
    }
  }

  // 其他方法不允许
  return {
    statusCode: 405,
    headers,
    body: JSON.stringify({ error: 'Method not allowed' })
  };
};
