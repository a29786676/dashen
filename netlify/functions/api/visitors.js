// Netlify Function: 获取或清空所有访客记录

const faunadb = require('faunadb');
const q = faunadb.query;

// 初始化FaunaDB客户端（如果使用FaunaDB）
let client = null;
if (process.env.FAUNADB_SECRET) {
  client = new faunadb.Client({ secret: process.env.FAUNADB_SECRET });
}

// 如果没有配置FaunaDB，使用简单的内存存储（仅用于演示）
// 注意：这个内存存储在不同Function实例之间不共享，生产环境请使用数据库
let memoryStore = [];

// 从FaunaDB获取所有访客记录
async function getAllFromFaunaDB() {
  if (!client) {
    throw new Error('FaunaDB未配置');
  }

  try {
    // 获取访客记录
    const visitorsResult = await client.query(
      q.Map(
        q.Paginate(q.Documents(q.Collection('visitors')), { size: 10000 }),
        q.Lambda('x', q.Get(q.Var('x')))
      )
    );
    const visitors = visitorsResult.data.map(item => ({
      id: item.ref.id,
      ...item.data
    }));

    // 获取点击记录
    let clicks = [];
    try {
      const clicksResult = await client.query(
        q.Map(
          q.Paginate(q.Documents(q.Collection('clicks')), { size: 1000 }),
          q.Lambda('x', q.Get(q.Var('x')))
        )
      );
      clicks = clicksResult.data.map(item => ({
        id: item.ref.id,
        ...item.data
      }));
    } catch (e) {
      console.log('点击记录集合不存在，使用空数组');
    }

    // 获取事件记录
    let events = [];
    try {
      const eventsResult = await client.query(
        q.Map(
          q.Paginate(q.Documents(q.Collection('events')), { size: 1000 }),
          q.Lambda('x', q.Get(q.Var('x')))
        )
      );
      events = eventsResult.data.map(item => ({
        id: item.ref.id,
        ...item.data
      }));
    } catch (e) {
      console.log('事件记录集合不存在，使用空数组');
    }

    // 合并所有数据
    return [...visitors, ...clicks, ...events];
  } catch (error) {
    console.error('FaunaDB读取失败:', error);
    throw error;
  }
}

// 清空FaunaDB中的所有记录
async function clearAllFromFaunaDB() {
  if (!client) {
    throw new Error('FaunaDB未配置');
  }

  try {
    // 清空访客记录
    const allVisitors = await client.query(
      q.Map(
        q.Paginate(q.Documents(q.Collection('visitors')), { size: 10000 }),
        q.Lambda('x', q.Get(q.Var('x')))
      )
    );
    if (allVisitors.data.length > 0) {
      const deletePromises = allVisitors.data.map(v =>
        client.query(q.Delete(v.ref))
      );
      await Promise.all(deletePromises);
    }

    // 清空点击记录
    try {
      const allClicks = await client.query(
        q.Map(
          q.Paginate(q.Documents(q.Collection('clicks')), { size: 1000 }),
          q.Lambda('x', q.Get(q.Var('x')))
        )
      );
      if (allClicks.data.length > 0) {
        const deletePromises = allClicks.data.map(c =>
          client.query(q.Delete(c.ref))
        );
        await Promise.all(deletePromises);
      }
    } catch (e) {
      console.log('点击记录集合不存在，跳过清空');
    }

    // 清空事件记录
    try {
      const allEvents = await client.query(
        q.Map(
          q.Paginate(q.Documents(q.Collection('events')), { size: 1000 }),
          q.Lambda('x', q.Get(q.Var('x')))
        )
      );
      if (allEvents.data.length > 0) {
        const deletePromises = allEvents.data.map(e =>
          client.query(q.Delete(e.ref))
        );
        await Promise.all(deletePromises);
      }
    } catch (e) {
      console.log('事件记录集合不存在，跳过清空');
    }

    return true;
  } catch (error) {
    console.error('FaunaDB清空失败:', error);
    throw error;
  }
}
    return true;
  } catch (error) {
    console.error('FaunaDB清空失败:', error);
    throw error;
  }
}

// 使用内存存储（仅用于演示）
function getAllFromMemory() {
  return memoryStore;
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
      let visitors;

      if (client) {
        visitors = await getAllFromFaunaDB();
      } else {
        visitors = getAllFromMemory();
      }

      // 支持通过查询参数 ?real=true 来仅返回被标记为真实访客的记录
      const qs = event.queryStringParameters || {};
      if (qs.real === 'true') {
        visitors = (visitors || []).filter(v => v.isRealVisitor !== false);
      }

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
      if (client) {
        await clearAllFromFaunaDB();
      } else {
        clearAllFromMemory();
      }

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
