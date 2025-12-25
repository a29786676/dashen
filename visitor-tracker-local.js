// 访客记录追踪系统 - 本地文件版本（无需服务器）
class VisitorTracker {
    constructor() {
        this.storageKey = 'npn_poker_visitors';
        this.maxRecords = 1000;
        this.init();
    }

    init() {
        // 页面加载时记录访客信息
        this.trackVisitor();
    }

    // 获取访客信息（本地文件版本，不获取IP）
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
            url: window.location.href,
            ip: '本地访问' // 本地文件无法获取真实IP
        };
    }

    // 记录访客
    trackVisitor() {
        try {
            const visitorInfo = this.getVisitorInfo();
            
            const visitorRecord = {
                id: this.generateId(),
                ...visitorInfo,
                visitDate: new Date().toLocaleString('zh-CN', {
                    year: 'numeric',
                    month: '2-digit',
                    day: '2-digit',
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit'
                })
            };

            // 保存到localStorage
            this.saveVisitor(visitorRecord);
            
            console.log('访客记录已保存:', visitorRecord);
        } catch (error) {
            console.error('记录访客信息失败:', error);
        }
    }

    // 生成唯一ID
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    // 保存访客记录到localStorage
    saveVisitor(visitorRecord) {
        let visitors = this.getVisitors();
        
        // 添加新记录
        visitors.unshift(visitorRecord);
        
        // 限制记录数量
        if (visitors.length > this.maxRecords) {
            visitors = visitors.slice(0, this.maxRecords);
        }
        
        // 保存到localStorage
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(visitors));
        } catch (error) {
            console.error('保存访客记录失败（存储空间可能已满）:', error);
            // 如果存储空间不足，删除最旧的记录
            if (error.name === 'QuotaExceededError') {
                visitors = visitors.slice(0, Math.floor(this.maxRecords / 2));
                localStorage.setItem(this.storageKey, JSON.stringify(visitors));
            }
        }
    }

    // 获取所有访客记录
    getVisitors() {
        try {
            const data = localStorage.getItem(this.storageKey);
            return data ? JSON.parse(data) : [];
        } catch (error) {
            console.error('获取访客记录失败:', error);
            return [];
        }
    }

    // 清除所有访客记录
    clearVisitors() {
        localStorage.removeItem(this.storageKey);
    }

    // 删除指定记录
    deleteVisitor(id) {
        let visitors = this.getVisitors();
        visitors = visitors.filter(v => v.id !== id);
        localStorage.setItem(this.storageKey, JSON.stringify(visitors));
    }

    // 获取统计信息
    getStatistics() {
        const visitors = this.getVisitors();
        const today = new Date().toDateString();
        const todayVisitors = visitors.filter(v => {
            const visitDate = new Date(v.timestamp);
            return visitDate.toDateString() === today;
        });

        return {
            total: visitors.length,
            today: todayVisitors.length,
            uniqueIPs: new Set(visitors.map(v => v.ip || '本地访问')).size,
            browsers: this.getBrowserStats(visitors),
            pages: this.getPageStats(visitors)
        };
    }

    // 获取浏览器统计
    getBrowserStats(visitors) {
        const browsers = {};
        visitors.forEach(v => {
            const browser = this.detectBrowser(v.userAgent);
            browsers[browser] = (browsers[browser] || 0) + 1;
        });
        return browsers;
    }

    // 获取页面统计
    getPageStats(visitors) {
        const pages = {};
        visitors.forEach(v => {
            const page = v.page || 'index.html';
            pages[page] = (pages[page] || 0) + 1;
        });
        return pages;
    }

    // 检测浏览器类型
    detectBrowser(userAgent) {
        if (userAgent.includes('Chrome') && !userAgent.includes('Edg')) return 'Chrome';
        if (userAgent.includes('Firefox')) return 'Firefox';
        if (userAgent.includes('Safari') && !userAgent.includes('Chrome')) return 'Safari';
        if (userAgent.includes('Edg')) return 'Edge';
        if (userAgent.includes('Opera') || userAgent.includes('OPR')) return 'Opera';
        return '其他';
    }

    // 导出为CSV
    exportToCSV() {
        const visitors = this.getVisitors();
        if (visitors.length === 0) {
            alert('没有访客记录可导出');
            return;
        }

        const headers = ['ID', 'IP地址', '访问时间', '页面', '浏览器', '语言', '平台', '来源', '屏幕分辨率'];
        const rows = visitors.map(v => [
            v.id,
            v.ip || '本地访问',
            v.visitDate,
            v.page,
            this.detectBrowser(v.userAgent),
            v.language,
            v.platform,
            v.referrer,
            `${v.screenWidth}x${v.screenHeight}`
        ]);

        const csvContent = [
            headers.join(','),
            ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
        ].join('\n');

        const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `访客记录_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
}

// 初始化访客追踪
const visitorTracker = new VisitorTracker();

// 导出供其他脚本使用
if (typeof module !== 'undefined' && module.exports) {
    module.exports = VisitorTracker;
}