// Netlify Function: 删除单个访客记录
// 动态路由处理 /api/visitor/:id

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

// 使用内存存储（仅用于演示）
function deleteFromMemory(id) {
  memoryStore = memoryStore.filter(v => v.id !== id);
  return true;
}

// 主处理函数
exports.handler = async (event, context) => {
  // 设置CORS头
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'DELETE, OPTIONS',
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

  // 处理DELETE请求 - 删除单个访客记录
  if (event.httpMethod === 'DELETE') {
    try {
      // 从路径参数中获取ID
      const id = event.pathParameters?.id;

      if (!id) {
        return {
          statusCode: 400,
          headers,
          body: JSON.stringify({ success: false, error: '缺少访客ID' })
        };
      }

      if (client) {
        await deleteFromFaunaDB(id);
      } else {
        deleteFromMemory(id);
      }

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ success: true })
      };
    } catch (error) {
      console.error('删除访客记录失败:', error);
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
