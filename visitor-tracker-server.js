// 访客记录追踪系统 - 服务器版本
class VisitorTracker {
    constructor() {
        this.apiUrl = '/api/visitor';
        this.init();
    }

    init() {
        // 页面加载时记录访客信息
        this.trackVisitor();
    }

    // 获取访客信息
    getVisitorInfo() {
        return {
            userAgent: navigator.userAgent,
            language: navigator.language,
            platform: navigator.platform,
            screenWidth: window.screen.width,
            screenHeight: window.screen.height,
            referrer: document.referrer || '直接访问',
            timestamp: new Date().toISOString(),
            page: window.location.pathname || window.location.href.split('/').pop() || 'index.html',
            url: window.location.href
        };
    }

    // 记录访客（发送到服务器）
    async trackVisitor() {
        try {
            const visitorInfo = this.getVisitorInfo();
            
            // 发送到服务器
            const response = await fetch(this.apiUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(visitorInfo)
            });

            if (response.ok) {
                const result = await response.json();
                console.log('访客记录已发送到服务器:', result);
            } else {
                console.error('发送访客记录失败:', response.status);
            }
        } catch (error) {
            console.error('记录访客信息失败:', error);
            // 如果服务器不可用，静默失败，不影响用户体验
        }
    }
}

// 初始化访客追踪
const visitorTracker = new VisitorTracker();

// 导出供其他脚本使用
if (typeof module !== 'undefined' && module.exports) {
    module.exports = VisitorTracker;
}
