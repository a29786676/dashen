// Netlify Function: 记录访客信息
// 使用FaunaDB存储数据（推荐）或使用环境变量配置的存储服务

const faunadb = require('faunadb');
const q = faunadb.query;

// 初始化FaunaDB客户端（如果使用FaunaDB）
let client = null;
if (process.env.FAUNADB_SECRET) {
  client = new faunadb.Client({ secret: process.env.FAUNADB_SECRET });
}

// 如果没有配置FaunaDB，使用简单的内存存储（仅用于演示，生产环境请使用数据库）
let memoryStore = [];

// 获取客户端IP地址
function getClientIP(event) {
  return event.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
         event.headers['x-real-ip'] ||
         event.headers['client-ip'] ||
         '未知IP';
}

// 简单的 User-Agent / header 基于规则的爬虫检测
function detectBot(userAgent = '', headers = {}, body = {}) {
  const ua = (userAgent || '').toLowerCase();

  // 常见爬虫/爬取工具关键字
  const botKeywords = [
    'googlebot','bingbot','baiduspider','yandex','yahoo','duckduckbot',
    'slurp','crawler','spider','bot','curl','wget','python-requests',
    'python','scrapy','httpclient','libwww-perl','phantomjs','headless'
  ];

  for (const k of botKeywords) {
    if (ua.includes(k)) return true;
  }

  // 如果缺少常见浏览器头部，可能是非浏览器爬虫（例如没有 Accept-Language 或 sec-ch-ua）
  const hasAcceptLanguage = !!headers['accept-language'];
  const hasSecChUa = !!headers['sec-ch-ua'] || !!headers['sec-ch-ua-full'];
  if (!hasAcceptLanguage && !hasSecChUa) {
    // 例外：某些浏览器环境可能也缺少，但结合UA判断可提高准确率
    if (!ua || ua.length < 10) return true;
  }

  // 前端可以传递 navigator 信息到 body 提高准确性，如 body.userAgent
  if (body && body.userAgent) {
    const bua = (body.userAgent || '').toLowerCase();
    for (const k of botKeywords) if (bua.includes(k)) return true;
  }

  return false;
}

// 使用FaunaDB保存访客记录
async function saveToFaunaDB(visitorData) {
  if (!client) {
    throw new Error('FaunaDB未配置');
  }

  try {
    const result = await client.query(
      q.Create(
        q.Collection('visitors'),
        { data: visitorData }
      )
    );
    return result;
  } catch (error) {
    console.error('FaunaDB保存失败:', error);
    throw error;
  }
}

// 从FaunaDB获取所有访客记录
async function getAllFromFaunaDB() {
  if (!client) {
    throw new Error('FaunaDB未配置');
  }

  try {
    const result = await client.query(
      q.Map(
        q.Paginate(q.Documents(q.Collection('visitors')), { size: 10000 }),
        q.Lambda('x', q.Get(q.Var('x')))
      )
    );
    return result.data.map(item => ({
      id: item.ref.id,
      ...item.data
    }));
  } catch (error) {
    console.error('FaunaDB读取失败:', error);
    throw error;
  }
}

// 从FaunaDB删除访客记录
async function deleteFromFaunaDB(id) {
  if (!client) {
    throw new Error('FaunaDB未配置');
  }

  try {
    await client.query(
      q.Delete(q.Ref(q.Collection('visitors'), id))
    );
    return true;
  } catch (error) {
    console.error('FaunaDB删除失败:', error);
    throw error;
  }
}

// 清空FaunaDB中的所有记录
async function clearAllFromFaunaDB() {
  if (!client) {
    throw new Error('FaunaDB未配置');
  }

  try {
    const allVisitors = await getAllFromFaunaDB();
    const deletePromises = allVisitors.map(v => 
      client.query(q.Delete(q.Ref(q.Collection('visitors'), v.id)))
    );
    await Promise.all(deletePromises);
    return true;
  } catch (error) {
    console.error('FaunaDB清空失败:', error);
    throw error;
  }
}

// 使用内存存储（仅用于演示）
function saveToMemory(visitorData) {
  memoryStore.unshift(visitorData);
  // 限制最多10000条记录
  if (memoryStore.length > 10000) {
    memoryStore = memoryStore.slice(0, 10000);
  }
  return visitorData;
}

function getAllFromMemory() {
  return memoryStore;
}

function deleteFromMemory(id) {
  memoryStore = memoryStore.filter(v => v.id !== id);
  return true;
}

function clearAllFromMemory() {
  memoryStore = [];
  return true;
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
      
      const isBot = detectBot(event.headers['user-agent'] || visitorData.userAgent, event.headers, visitorData);

      const visitorRecord = {
        id: Date.now().toString(36) + Math.random().toString(36).substr(2),
        ...visitorData,
        ip: ip,
        isRealVisitor: !isBot,
        isBot: isBot,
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

      // 根据是否配置了FaunaDB选择存储方式
      if (client) {
        await saveToFaunaDB(visitorRecord);
      } else {
        saveToMemory(visitorRecord);
      }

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
