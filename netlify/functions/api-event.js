// Netlify Function: 记录事件（APK下载、滚动等）
// 支持发送到 Facebook Conversions API

const faunadb = require('faunadb');
const q = faunadb.query;
const https = require('https');

// 初始化FaunaDB客户端
let client = null;
if (process.env.FAUNADB_SECRET) {
  client = new faunadb.Client({ secret: process.env.FAUNADB_SECRET });
}

// Facebook 配置
const FACEBOOK_PIXEL_ID = process.env.FACEBOOK_PIXEL_ID || '899438465852059';
const FACEBOOK_ACCESS_TOKEN = process.env.FACEBOOK_ACCESS_TOKEN;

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
    const eventType = data.eventType;

    if (!eventType) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ success: false, error: 'Missing eventType' })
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
        // 查找或创建事件记录
        const existingRecord = await client.query(
          q.Map(
            q.Paginate(q.Match(q.Index('events_by_type'), eventType)),
            q.Lambda('ref', q.Get(q.Var('ref')))
          )
        );

        let record;
        if (existingRecord.data.length > 0) {
          // 更新现有记录
          record = existingRecord.data[0];
          const newCount = record.data.count + 1;
          const newEvents = [...record.data.events, {
            timestamp: new Date().toISOString(),
            ip: ip,
            userAgent: userAgent
          }];

          await client.query(
            q.Update(record.ref, {
              data: {
                count: newCount,
                lastEvent: new Date().toISOString(),
                events: newEvents.slice(-1000) // 保留最近1000条记录
              }
            })
          );

          // 发送到 Facebook Conversions API
          if (FACEBOOK_ACCESS_TOKEN) {
            await sendToFacebookConversionsAPI(eventType, { ip, userAgent }, { event_type: eventType });
          }

          return {
            statusCode: 200,
            headers,
            body: JSON.stringify({ success: true, count: newCount })
          };
        } else {
          // 创建新记录
          record = await client.query(
            q.Create(q.Collection('events'), {
              data: {
                type: 'event',
                eventType: eventType,
                count: 1,
                firstEvent: new Date().toISOString(),
                lastEvent: new Date().toISOString(),
                events: [{
                  timestamp: new Date().toISOString(),
                  ip: ip,
                  userAgent: userAgent
                }]
              }
            })
          );

          // 发送到 Facebook Conversions API
          if (FACEBOOK_ACCESS_TOKEN) {
            await sendToFacebookConversionsAPI(eventType, { ip, userAgent }, { event_type: eventType });
          }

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
      let eventRecord = memoryStore.find(r => r.type === 'event' && r.eventType === eventType);

      if (!eventRecord) {
        eventRecord = {
          id: 'event_' + eventType + '_' + Date.now().toString(36),
          type: 'event',
          eventType: eventType,
          count: 0,
          firstEvent: new Date().toISOString(),
          lastEvent: new Date().toISOString(),
          events: []
        };
        memoryStore.push(eventRecord);
      }

      eventRecord.count += 1;
      eventRecord.lastEvent = new Date().toISOString();
      eventRecord.events.push({
        timestamp: new Date().toISOString(),
        ip: ip,
        userAgent: userAgent
      });

      console.log(`事件记录: ${eventType}, 总计: ${eventRecord.count}`);

      // 发送到 Facebook Conversions API
      if (FACEBOOK_ACCESS_TOKEN) {
        try {
          await sendToFacebookConversionsAPI(eventType, { ip, userAgent }, { event_type: eventType });
        } catch (fbError) {
          console.error('Facebook API error:', fbError);
          // 不影响主要功能
        }
      }

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ success: true, count: eventRecord.count })
      };
    }
  } catch (error) {
    console.error('处理事件记录失败:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ success: false, error: error.message })
    };
  }
};

// 发送事件到 Facebook Conversions API
function sendToFacebookConversionsAPI(eventType, userData, customData = {}) {
  return new Promise((resolve, reject) => {
    const eventData = {
      data: [{
        event_name: getFacebookEventName(eventType),
        event_time: Math.floor(Date.now() / 1000),
        user_data: {
          client_ip_address: userData.ip,
          client_user_agent: userData.userAgent || '',
          ...userData
        },
        custom_data: customData
      }]
    };

    const postData = JSON.stringify(eventData);
    const options = {
      hostname: 'graph.facebook.com',
      port: 443,
      path: `/v18.0/${FACEBOOK_PIXEL_ID}/events?access_token=${FACEBOOK_ACCESS_TOKEN}`,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      },
      timeout: 10000
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        try {
          const response = JSON.parse(data);
          if (response.error) {
            console.error('Facebook API 错误:', response.error);
            reject(new Error(response.error.message));
          } else {
            console.log('Facebook 事件发送成功:', eventType);
            resolve(response);
          }
        } catch (e) {
          console.error('解析 Facebook 响应失败:', e);
          reject(e);
        }
      });
    });

    req.on('timeout', () => {
      console.log('Facebook API 请求超时');
      req.destroy();
      reject(new Error('Timeout'));
    });

    req.on('error', (e) => {
      console.error('发送到 Facebook 失败:', e);
      reject(e);
    });

    req.write(postData);
    req.end();
  });
}

// 获取 Facebook 事件名称映射
function getFacebookEventName(eventType) {
  switch (eventType) {
    case 'apk_download':
      return 'Lead';
    case 'page_scroll_50':
      return 'ViewContent';
    default:
      return 'CustomEvent';
  }
}