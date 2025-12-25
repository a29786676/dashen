// Netlify Function: 获取或清空所有访客记录（使用Upstash Redis版本）
// 如果使用Redis，请将此文件重命名为 visitors.js 并替换原文件

// 从Redis获取所有访客记录
async function getAllFromRedis() {
  const redisUrl = process.env.UPSTASH_REDIS_REST_URL;
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (!redisUrl || !redisToken) {
    throw new Error('Redis未配置');
  }

  const listKey = 'visitors:list';

  // 获取所有键
  const listResponse = await fetch(`${redisUrl}/lrange/${encodeURIComponent(listKey)}/0/-1`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${redisToken}`
    }
  });

  const keys = await listResponse.json();
  if (!keys || keys.length === 0) {
    return [];
  }

  // 批量获取数据
  const visitors = [];
  for (const key of keys) {
    try {
      const response = await fetch(`${redisUrl}/get/${encodeURIComponent(key)}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${redisToken}`
        }
      });
      const data = await response.json();
      if (data) {
        visitors.push(JSON.parse(data));
      }
    } catch (error) {
      console.error(`获取键 ${key} 失败:`, error);
    }
  }

  return visitors;
}

// 清空Redis中的所有记录
async function clearAllFromRedis() {
  const redisUrl = process.env.UPSTASH_REDIS_REST_URL;
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (!redisUrl || !redisToken) {
    throw new Error('Redis未配置');
  }

  const listKey = 'visitors:list';

  // 获取所有键
  const listResponse = await fetch(`${redisUrl}/lrange/${encodeURIComponent(listKey)}/0/-1`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${redisToken}`
    }
  });

  const keys = await listResponse.json();
  if (!keys || keys.length === 0) {
    return true;
  }

  // 删除所有键
  for (const key of keys) {
    await fetch(`${redisUrl}/del/${encodeURIComponent(key)}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${redisToken}`
      }
    });
  }

  // 清空列表
  await fetch(`${redisUrl}/del/${encodeURIComponent(listKey)}`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${redisToken}`
    }
  });

  return true;
}

// 主处理函数
exports.handler = async (event, context) => {
  // 设置CORS头
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET, DELETE, OPTIONS',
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

  // 处理GET请求 - 获取所有访客
  if (event.httpMethod === 'GET') {
    try {
      const visitors = await getAllFromRedis();

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify(visitors)
      };
    } catch (error) {
      console.error('获取访客记录失败:', error);
      return {
        statusCode: 500,
        headers,
        body: JSON.stringify({ error: error.message })
      };
    }
  }

  // 处理DELETE请求 - 清空所有访客记录
  if (event.httpMethod === 'DELETE') {
    try {
      await clearAllFromRedis();

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ success: true })
      };
    } catch (error) {
      console.error('清空访客记录失败:', error);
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
