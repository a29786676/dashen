// NPN Poker 网站服务器 - 带访客追踪功能
const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');
const https = require('https');

const PORT = 8080;
const VISITORS_FILE = path.join(__dirname, 'visitors.json');

// Facebook 配置
const FACEBOOK_PIXEL_ID = '899438465852059';
const FACEBOOK_ACCESS_TOKEN = 'EAAS7KDZBuwzQBQYSLl3NujCcAeNZBuWFQ1I1kCkv28ZBKPVMgH1BFlZBQ9ICyJrly2EB6M3c4TTyo5sUE36tiZCYigdFDCTDVtcxSp1ZAsi8EceBbKld9aEixATTWabDULQwKl3XFzcFhnUdfkoMI4UMbe8b0BisurvkstigecbR1RvtZCPL6Tgk7eZBll0V6gZDZD';

// 确保访客数据文件存在
if (!fs.existsSync(VISITORS_FILE)) {
    fs.writeFileSync(VISITORS_FILE, JSON.stringify([]));
}

// 读取访客数据
function readVisitors() {
    try {
        const data = fs.readFileSync(VISITORS_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('读取访客数据失败:', error);
        return [];
    }
}

// 保存访客数据
function saveVisitors(visitors) {
    try {
        // 限制最多保存10000条记录
        if (visitors.length > 10000) {
            visitors = visitors.slice(0, 10000);
        }
        fs.writeFileSync(VISITORS_FILE, JSON.stringify(visitors, null, 2));
        return true;
    } catch (error) {
        console.error('保存访客数据失败:', error);
        return false;
    }
}

// 发送事件到 Facebook Conversions API
function sendToFacebookConversionsAPI(eventType, userData, customData = {}) {
    const eventData = {
        data: [{
            event_name: eventType,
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
        }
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
                } else {
                    console.log('Facebook 事件发送成功:', eventType);
                }
            } catch (e) {
                console.error('解析 Facebook 响应失败:', e);
            }
        });
    });

    req.on('error', (e) => {
        console.error('发送到 Facebook 失败:', e);
    });

    req.write(postData);
    req.end();
}

// 获取客户端IP地址
function getClientIP(req) {
    return req.headers['x-forwarded-for']?.split(',')[0] ||
           req.headers['x-real-ip'] ||
           req.connection.remoteAddress ||
           req.socket.remoteAddress ||
           '未知IP';
}

// 创建HTTP服务器
const server = http.createServer((req, res) => {
    const parsedUrl = url.parse(req.url, true);
    const pathname = parsedUrl.pathname;
    const method = req.method;

    // 设置CORS头
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    // 处理OPTIONS请求
    if (method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
    }

    // API路由：记录访客
    if (pathname === '/api/visitor' && method === 'POST') {
        let body = '';
        req.on('data', chunk => {
            body += chunk.toString();
        });
        req.on('end', () => {
            try {
                const visitorData = JSON.parse(body);
                const visitors = readVisitors();
                
                // 添加服务器端信息
                const visitorRecord = {
                    id: Date.now().toString(36) + Math.random().toString(36).substr(2),
                    ...visitorData,
                    ip: getClientIP(req),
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

                visitors.unshift(visitorRecord);
                saveVisitors(visitors);

                console.log('新访客记录:', visitorRecord.ip, visitorRecord.visitDate);

                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ success: true, id: visitorRecord.id }));
            } catch (error) {
                console.error('处理访客记录失败:', error);
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ success: false, error: error.message }));
            }
        });
        return;
    }

    // API路由：记录点击事件
    if (pathname === '/api/click' && method === 'POST') {
        let body = '';
        req.on('data', chunk => {
            body += chunk.toString();
        });
        req.on('end', () => {
            try {
                const clickData = JSON.parse(body);
                const visitors = readVisitors();
                
                // 查找或创建点击记录
                let clickRecord = visitors.find(v => v.type === 'click' && v.clickType === clickData.clickType);
                if (!clickRecord) {
                    clickRecord = {
                        id: 'click_' + clickData.clickType + '_' + Date.now().toString(36),
                        type: 'click',
                        clickType: clickData.clickType,
                        count: 0,
                        firstClick: new Date().toISOString(),
                        lastClick: new Date().toISOString(),
                        ip: getClientIP(req),
                        clicks: []
                    };
                    visitors.unshift(clickRecord);
                }
                
                // 更新点击记录
                clickRecord.count += 1;
                clickRecord.lastClick = new Date().toISOString();
                clickRecord.clicks.push({
                    timestamp: new Date().toISOString(),
                    ip: getClientIP(req),
                    userAgent: req.headers['user-agent'] || 'Unknown'
                });
                
                saveVisitors(visitors);

                console.log(`点击记录: ${clickData.clickType}, 总计: ${clickRecord.count}`);

                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ success: true, count: clickRecord.count }));
            } catch (error) {
                console.error('处理点击记录失败:', error);
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ success: false, error: error.message }));
            }
        });
        return;
    }

    // API路由：记录事件（APK下载、滚动等）
    if (pathname === '/api/event' && method === 'POST') {
        let body = '';
        req.on('data', chunk => {
            body += chunk.toString();
        });
        req.on('end', () => {
            try {
                const eventData = JSON.parse(body);
                const visitors = readVisitors();
                
                // 查找或创建事件记录
                let eventRecord = visitors.find(v => v.type === 'event' && v.eventType === eventData.eventType);
                if (!eventRecord) {
                    eventRecord = {
                        id: 'event_' + eventData.eventType + '_' + Date.now().toString(36),
                        type: 'event',
                        eventType: eventData.eventType,
                        count: 0,
                        firstEvent: new Date().toISOString(),
                        lastEvent: new Date().toISOString(),
                        ip: getClientIP(req),
                        events: []
                    };
                    visitors.unshift(eventRecord);
                }
                
                // 更新事件记录
                eventRecord.count += 1;
                eventRecord.lastEvent = new Date().toISOString();
                eventRecord.events.push({
                    timestamp: new Date().toISOString(),
                    ip: getClientIP(req),
                    userAgent: req.headers['user-agent'] || 'Unknown'
                });
                
                saveVisitors(visitors);

                // 发送到 Facebook Conversions API
                const userData = {
                    ip: getClientIP(req),
                    userAgent: req.headers['user-agent'] || ''
                };
                
                let fbEventName = 'CustomEvent';
                if (eventData.eventType === 'apk_download') {
                    fbEventName = 'Lead';
                } else if (eventData.eventType === 'page_scroll_50') {
                    fbEventName = 'ViewContent';
                }
                
                sendToFacebookConversionsAPI(fbEventName, userData, { event_type: eventData.eventType });

                console.log(`事件记录: ${eventData.eventType}, 总计: ${eventRecord.count}`);

                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ success: true, count: eventRecord.count }));
            } catch (error) {
                console.error('处理事件记录失败:', error);
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ success: false, error: error.message }));
            }
        });
        return;
    }
    if (pathname === '/api/visitors' && method === 'GET') {
        const visitors = readVisitors();
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(visitors));
        return;
    }

    // API路由：删除访客记录
    if (pathname.startsWith('/api/visitor/') && method === 'DELETE') {
        const visitorId = pathname.split('/')[3];
        const visitors = readVisitors();
        const filtered = visitors.filter(v => v.id !== visitorId);
        
        if (saveVisitors(filtered)) {
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ success: true }));
        } else {
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ success: false }));
        }
        return;
    }

    // API路由：清空所有访客记录
    if (pathname === '/api/visitors' && method === 'DELETE') {
        if (saveVisitors([])) {
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ success: true }));
        } else {
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ success: false }));
        }
        return;
    }

    // 静态文件服务
    let filePath = path.join(__dirname, pathname === '/' ? 'index.html' : pathname);
    
    // 安全检查：防止路径遍历
    if (!filePath.startsWith(__dirname)) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
    }

    // 检查文件是否存在
    fs.stat(filePath, (err, stats) => {
        if (err || !stats.isFile()) {
            // 文件不存在，返回404
            res.writeHead(404);
            res.end('File not found');
            return;
        }

        // 根据文件扩展名设置Content-Type
        const ext = path.extname(filePath);
        const contentTypes = {
            '.html': 'text/html',
            '.css': 'text/css',
            '.js': 'application/javascript',
            '.json': 'application/json',
            '.png': 'image/png',
            '.jpg': 'image/jpeg',
            '.jpeg': 'image/jpeg',
            '.gif': 'image/gif',
            '.svg': 'image/svg+xml',
            '.ico': 'image/x-icon',
            '.apk': 'application/vnd.android.package-archive'
        };

        const contentType = contentTypes[ext] || 'application/octet-stream';

        // 读取并返回文件
        fs.readFile(filePath, (err, data) => {
            if (err) {
                res.writeHead(500);
                res.end('Server error');
                return;
            }

            res.writeHead(200, { 'Content-Type': contentType });
            res.end(data);
        });
    });
});

// 启动服务器
server.listen(PORT, () => {
    console.log(`\n========================================`);
    console.log(`  NPN Poker 网站服务器已启动`);
    console.log(`========================================`);
    console.log(`  访问地址: http://localhost:${PORT}`);
    console.log(`  管理后台: http://localhost:${PORT}/admin.html`);
    console.log(`  访客数据文件: ${VISITORS_FILE}`);
    console.log(`========================================\n`);
});

// 优雅关闭
process.on('SIGINT', () => {
    console.log('\n正在关闭服务器...');
    server.close(() => {
        console.log('服务器已关闭');
        process.exit(0);
    });
});
