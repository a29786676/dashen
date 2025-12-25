// Netlify Function: 记录点击事件
// 支持 WhatsApp, Telegram, WeChat, Santiao 点击记录

const faunadb = require('faunadb');
const q = faunadb.query;

// 初始化FaunaDB客户端
let client = null;
if (process.env.FAUNADB_SECRET) {
  client = new faunadb.Client({ secret: process.env.FAUNADB_SECRET });
}

// 如果没有配置FaunaDB，使用简单的内存存储
let memoryStore = [];

exports.handler = async (event, context) => {
  // 设置CORS头
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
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

  // 只允许POST请求
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ success: false, error: 'Method not allowed' })
    };
  }

  try {
    const data = JSON.parse(event.body);
    const clickType = data.clickType;

    if (!clickType) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ success: false, error: 'Missing clickType' })
      };
    }

    // 获取客户端信息
    const ip = event.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
               event.headers['x-real-ip'] ||
               event.headers['client-ip'] ||
               '未知IP';

    const userAgent = event.headers['user-agent'] || 'Unknown';

    if (client) {
      // 使用FaunaDB存储
      try {
        // 查找或创建点击记录
        const existingRecord = await client.query(
          q.Map(
            q.Paginate(q.Match(q.Index('clicks_by_type'), clickType)),
            q.Lambda('ref', q.Get(q.Var('ref')))
          )
        );

        let record;
        if (existingRecord.data.length > 0) {
          // 更新现有记录
          record = existingRecord.data[0];
          const newCount = record.data.count + 1;
          const newClicks = [...record.data.clicks, {
            timestamp: new Date().toISOString(),
            ip: ip,
            userAgent: userAgent
          }];

          await client.query(
            q.Update(record.ref, {
              data: {
                count: newCount,
                lastClick: new Date().toISOString(),
                clicks: newClicks.slice(-1000) // 保留最近1000条记录
              }
            })
          );

          return {
            statusCode: 200,
            headers,
            body: JSON.stringify({ success: true, count: newCount })
          };
        } else {
          // 创建新记录
          record = await client.query(
            q.Create(q.Collection('clicks'), {
              data: {
                type: 'click',
                clickType: clickType,
                count: 1,
                firstClick: new Date().toISOString(),
                lastClick: new Date().toISOString(),
                clicks: [{
                  timestamp: new Date().toISOString(),
                  ip: ip,
                  userAgent: userAgent
                }]
              }
            })
          );

          return {
            statusCode: 200,
            headers,
            body: JSON.stringify({ success: true, count: 1 })
          };
        }
      } catch (dbError) {
        console.error('FaunaDB error:', dbError);
        return {
          statusCode: 500,
          headers,
          body: JSON.stringify({ success: false, error: 'Database error' })
        };
      }
    } else {
      // 使用内存存储（仅用于演示）
      let clickRecord = memoryStore.find(r => r.type === 'click' && r.clickType === clickType);

      if (!clickRecord) {
        clickRecord = {
          id: 'click_' + clickType + '_' + Date.now().toString(36),
          type: 'click',
          clickType: clickType,
          count: 0,
          firstClick: new Date().toISOString(),
          lastClick: new Date().toISOString(),
          clicks: []
        };
        memoryStore.push(clickRecord);
      }

      clickRecord.count += 1;
      clickRecord.lastClick = new Date().toISOString();
      clickRecord.clicks.push({
        timestamp: new Date().toISOString(),
        ip: ip,
        userAgent: userAgent
      });

      console.log(`点击记录: ${clickType}, 总计: ${clickRecord.count}`);

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ success: true, count: clickRecord.count })
      };
    }
  } catch (error) {
    console.error('处理点击记录失败:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ success: false, error: error.message })
    };
  }
};