// 管理页面脚本 - 服务器版本
let currentPage = 1;
const itemsPerPage = 20;
let filteredVisitors = [];
let allVisitors = [];

// 页面加载时初始化
document.addEventListener('DOMContentLoaded', () => {
    loadData();
    setupEventListeners();
});

// 设置事件监听器
function setupEventListeners() {
    const searchInput = document.getElementById('searchInput');
    const filterBrowser = document.getElementById('filterBrowser');
    const filterPage = document.getElementById('filterPage');

    if (searchInput) {
        searchInput.addEventListener('input', () => {
            currentPage = 1;
            filterVisitors();
        });
    }

    if (filterBrowser) {
        filterBrowser.addEventListener('change', () => {
            currentPage = 1;
            filterVisitors();
        });
    }

    if (filterPage) {
        filterPage.addEventListener('change', () => {
            currentPage = 1;
            filterVisitors();
        });
    }
}

// 从服务器加载数据
async function loadData() {
    try {
        const response = await fetch('/api/visitors');
        if (!response.ok) {
            throw new Error('获取访客数据失败');
        }
        
        allVisitors = await response.json();
        const stats = getStatistics(allVisitors);

        // 更新统计信息
        updateStatistics(stats);

        // 更新浏览器图表
        updateBrowserChart(stats.browsers);

        // 更新筛选器选项
        updateFilterOptions(allVisitors);

        // 显示访客列表
        filteredVisitors = allVisitors;
        displayVisitors();
    } catch (error) {
        console.error('加载数据失败:', error);
        alert('加载访客数据失败，请确保服务器正在运行');
    }
}

// 获取统计信息
function getStatistics(visitors) {
    const today = new Date().toDateString();
    const todayVisitors = visitors.filter(v => {
        const visitDate = new Date(v.timestamp || v.serverTimestamp);
        return visitDate.toDateString() === today;
    });

    // 获取点击统计
    const clickStats = getClickStats(visitors);
    // 获取事件统计
    const eventStats = getEventStats(visitors);

    return {
        total: visitors.length,
        today: todayVisitors.length,
        uniqueIPs: new Set(visitors.map(v => v.ip || '未知IP')).size,
        browsers: getBrowserStats(visitors),
        pages: getPageStats(visitors),
        clicks: clickStats,
        events: eventStats
    };
}

// 获取浏览器统计
function getBrowserStats(visitors) {
    const browsers = {};
    visitors.forEach(v => {
        const browser = detectBrowser(v.userAgent);
        browsers[browser] = (browsers[browser] || 0) + 1;
    });
    return browsers;
}

// 获取页面统计
function getPageStats(visitors) {
    const pages = {};
    visitors.forEach(v => {
        const page = v.page || 'index.html';
        pages[page] = (pages[page] || 0) + 1;
    });
    return pages;
}

// 获取点击统计
function getClickStats(visitors) {
    const clicks = {
        whatsapp: 0,
        telegram: 0,
        wechat: 0,
        santiao: 0
    };

    visitors.forEach(v => {
        if (v.type === 'click' && v.clickType && v.count) {
            clicks[v.clickType] = v.count;
        }
    });

    return clicks;
}

// 获取事件统计
function getEventStats(visitors) {
    const events = {
        apk_download: 0,
        page_scroll_50: 0
    };

    visitors.forEach(v => {
        if (v.type === 'event' && v.eventType && v.count) {
            events[v.eventType] = v.count;
        }
    });

    return events;
}

// 检测浏览器类型
function detectBrowser(userAgent) {
    if (!userAgent) return '未知';
    if (userAgent.includes('Chrome') && !userAgent.includes('Edg')) return 'Chrome';
    if (userAgent.includes('Firefox')) return 'Firefox';
    if (userAgent.includes('Safari') && !userAgent.includes('Chrome')) return 'Safari';
    if (userAgent.includes('Edg')) return 'Edge';
    if (userAgent.includes('Opera') || userAgent.includes('OPR')) return 'Opera';
    return '其他';
}

// 更新统计信息
function updateStatistics(stats) {
    const totalEl = document.getElementById('totalVisitors');
    const todayEl = document.getElementById('todayVisitors');
    const uniqueIPsEl = document.getElementById('uniqueIPs');
    const browserCountEl = document.getElementById('browserCount');
    const whatsappClicksEl = document.getElementById('whatsappClicks');
    const telegramClicksEl = document.getElementById('telegramClicks');
    const wechatClicksEl = document.getElementById('wechatClicks');
    const santiaoClicksEl = document.getElementById('santiaoClicks');
    const apkDownloadsEl = document.getElementById('apkDownloads');
    const pageScrollsEl = document.getElementById('pageScrolls');

    if (totalEl) totalEl.textContent = stats.total;
    if (todayEl) todayEl.textContent = stats.today;
    if (uniqueIPsEl) uniqueIPsEl.textContent = stats.uniqueIPs;
    if (browserCountEl) browserCountEl.textContent = Object.keys(stats.browsers || {}).length;
    if (whatsappClicksEl) whatsappClicksEl.textContent = stats.clicks?.whatsapp || 0;
    if (telegramClicksEl) telegramClicksEl.textContent = stats.clicks?.telegram || 0;
    if (wechatClicksEl) wechatClicksEl.textContent = stats.clicks?.wechat || 0;
    if (santiaoClicksEl) santiaoClicksEl.textContent = stats.clicks?.santiao || 0;
    if (apkDownloadsEl) apkDownloadsEl.textContent = stats.events?.apk_download || 0;
    if (pageScrollsEl) pageScrollsEl.textContent = stats.events?.page_scroll_50 || 0;
}

// 更新浏览器图表
function updateBrowserChart(browsers) {
    const chartContainer = document.getElementById('browserChart');
    if (!chartContainer) return;

    chartContainer.innerHTML = '';
    
    const sortedBrowsers = Object.entries(browsers)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5);

    sortedBrowsers.forEach(([browser, count]) => {
        const item = document.createElement('div');
        item.className = 'chart-item';
        item.innerHTML = `
            <span class="chart-label">${browser}</span>
            <div class="chart-bar">
                <div class="chart-fill" style="width: ${(count / Math.max(...sortedBrowsers.map(b => b[1]))) * 100}%"></div>
            </div>
            <span class="chart-value">${count}</span>
        `;
        chartContainer.appendChild(item);
    });
}

// 更新筛选器选项
function updateFilterOptions(visitors) {
    const browserFilter = document.getElementById('filterBrowser');
    const pageFilter = document.getElementById('filterPage');

    if (browserFilter) {
        const browsers = [...new Set(visitors.map(v => detectBrowser(v.userAgent)))];
        browserFilter.innerHTML = '<option value="">所有浏览器</option>' +
            browsers.map(b => `<option value="${b}">${b}</option>`).join('');
    }

    if (pageFilter) {
        const pages = [...new Set(visitors.map(v => v.page || 'index.html'))];
        pageFilter.innerHTML = '<option value="">所有页面</option>' +
            pages.map(p => `<option value="${p}">${p}</option>`).join('');
    }
}

// 筛选访客
function filterVisitors() {
    const searchInput = document.getElementById('searchInput');
    const filterBrowser = document.getElementById('filterBrowser');
    const filterPage = document.getElementById('filterPage');

    const searchTerm = searchInput ? searchInput.value.toLowerCase() : '';
    const browserFilter = filterBrowser ? filterBrowser.value : '';
    const pageFilter = filterPage ? filterPage.value : '';

    filteredVisitors = allVisitors.filter(visitor => {
        const matchesSearch = !searchTerm || 
            visitor.ip?.toLowerCase().includes(searchTerm) ||
            visitor.userAgent?.toLowerCase().includes(searchTerm) ||
            visitor.page?.toLowerCase().includes(searchTerm);

        const matchesBrowser = !browserFilter || detectBrowser(visitor.userAgent) === browserFilter;
        const matchesPage = !pageFilter || (visitor.page || 'index.html') === pageFilter;

        return matchesSearch && matchesBrowser && matchesPage;
    });

    currentPage = 1;
    displayVisitors();
}

// 显示访客列表
function displayVisitors() {
    const tbody = document.getElementById('visitorsTableBody');
    if (!tbody) return;

    const start = (currentPage - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    const pageVisitors = filteredVisitors.slice(start, end);

    tbody.innerHTML = '';

    if (pageVisitors.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" style="text-align: center;">没有访客记录</td></tr>';
        updatePagination();
        return;
    }

    pageVisitors.forEach(visitor => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${visitor.visitDate || new Date(visitor.timestamp || visitor.serverTimestamp).toLocaleString('zh-CN')}</td>
            <td>${visitor.ip || '未知IP'}</td>
            <td>${visitor.page || 'index.html'}</td>
            <td>${detectBrowser(visitor.userAgent)}</td>
            <td>${visitor.language || 'N/A'}</td>
            <td>${visitor.platform || 'N/A'}</td>
            <td>${visitor.referrer || '直接访问'}</td>
            <td>${visitor.screenWidth || 'N/A'}x${visitor.screenHeight || 'N/A'}</td>
            <td>
                <button class="btn-delete" onclick="deleteVisitor('${visitor.id}')" title="删除">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });

    updatePagination();
}

// 更新分页
function updatePagination() {
    const totalPages = Math.ceil(filteredVisitors.length / itemsPerPage);
    const pageInfo = document.getElementById('pageInfo');
    const prevBtn = document.getElementById('prevPage');
    const nextBtn = document.getElementById('nextPage');

    if (pageInfo) {
        pageInfo.textContent = `第 ${currentPage} 页，共 ${totalPages} 页`;
    }

    if (prevBtn) {
        prevBtn.disabled = currentPage === 1;
    }

    if (nextBtn) {
        nextBtn.disabled = currentPage === totalPages || totalPages === 0;
    }
}

// 切换页面
function changePage(direction) {
    const totalPages = Math.ceil(filteredVisitors.length / itemsPerPage);
    const newPage = currentPage + direction;
    
    if (newPage >= 1 && newPage <= totalPages) {
        currentPage = newPage;
        displayVisitors();
    }
}

// 刷新数据
async function refreshData() {
    await loadData();
    alert('数据已刷新');
}

// 删除访客记录
async function deleteVisitor(id) {
    if (!confirm('确定要删除这条记录吗？')) return;

    try {
        const response = await fetch(`/api/visitor/${id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            await loadData();
        } else {
            alert('删除失败');
        }
    } catch (error) {
        console.error('删除失败:', error);
        alert('删除失败');
    }
}

// 清空所有记录
async function clearData() {
    if (!confirm('确定要清空所有访客记录吗？此操作不可恢复！')) return;

    try {
        const response = await fetch('/api/visitors', {
            method: 'DELETE'
        });

        if (response.ok) {
            await loadData();
            alert('所有记录已清空');
        } else {
            alert('清空失败');
        }
    } catch (error) {
        console.error('清空失败:', error);
        alert('清空失败');
    }
}

// 导出数据
function exportData() {
    if (filteredVisitors.length === 0) {
        alert('没有访客记录可导出');
        return;
    }

    const headers = ['ID', 'IP地址', '访问时间', '页面', '浏览器', '语言', '平台', '来源', '屏幕分辨率'];
    const rows = filteredVisitors.map(v => [
        v.id || 'N/A',
        v.ip || '未知IP',
        v.visitDate || new Date(v.timestamp || v.serverTimestamp).toLocaleString('zh-CN'),
        v.page || 'index.html',
        detectBrowser(v.userAgent),
        v.language || 'N/A',
        v.platform || 'N/A',
        v.referrer || '直接访问',
        `${v.screenWidth || 'N/A'}x${v.screenHeight || 'N/A'}`
    ]);

    const csvContent = [
        headers.join(','),
        ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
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
