// 管理页面脚本
let currentPage = 1;
const itemsPerPage = 20;
let filteredVisitors = [];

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

    searchInput.addEventListener('input', () => {
        currentPage = 1;
        filterVisitors();
    });

    filterBrowser.addEventListener('change', () => {
        currentPage = 1;
        filterVisitors();
    });

    filterPage.addEventListener('change', () => {
        currentPage = 1;
        filterVisitors();
    });
}

// 加载数据
function loadData() {
    const visitors = visitorTracker.getVisitors();
    const stats = visitorTracker.getStatistics();

    // 更新统计信息
    updateStatistics(stats);

    // 更新浏览器图表
    updateBrowserChart(stats.browsers);

    // 更新筛选器选项
    updateFilterOptions(visitors);

    // 显示访客列表
    filteredVisitors = visitors;
    displayVisitors();
}

// 更新统计信息
function updateStatistics(stats) {
    document.getElementById('totalVisitors').textContent = stats.total;
    document.getElementById('todayVisitors').textContent = stats.today;
    document.getElementById('uniqueIPs').textContent = stats.uniqueIPs;
    document.getElementById('browserCount').textContent = Object.keys(stats.browsers).length;
}

// 更新浏览器图表
function updateBrowserChart(browsers) {
    const chartContainer = document.getElementById('browserChart');
    chartContainer.innerHTML = '';

    if (Object.keys(browsers).length === 0) {
        chartContainer.innerHTML = '<p class="empty-state">暂无数据</p>';
        return;
    }

    // 按数量排序
    const sortedBrowsers = Object.entries(browsers)
        .sort((a, b) => b[1] - a[1]);

    sortedBrowsers.forEach(([browser, count]) => {
        const browserItem = document.createElement('div');
        browserItem.className = 'browser-item';
        browserItem.innerHTML = `
            <span class="browser-name">${browser}</span>
            <span class="browser-count">${count}</span>
        `;
        chartContainer.appendChild(browserItem);
    });
}

// 更新筛选器选项
function updateFilterOptions(visitors) {
    const filterBrowser = document.getElementById('filterBrowser');
    const filterPage = document.getElementById('filterPage');

    // 获取所有唯一的浏览器
    const browsers = [...new Set(visitors.map(v => visitorTracker.detectBrowser(v.userAgent)))];
    browsers.forEach(browser => {
        const option = document.createElement('option');
        option.value = browser;
        option.textContent = browser;
        filterBrowser.appendChild(option);
    });

    // 获取所有唯一的页面
    const pages = [...new Set(visitors.map(v => v.page || '/'))];
    pages.forEach(page => {
        const option = document.createElement('option');
        option.value = page;
        option.textContent = page;
        filterPage.appendChild(option);
    });
}

// 筛选访客
function filterVisitors() {
    const visitors = visitorTracker.getVisitors();
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const filterBrowser = document.getElementById('filterBrowser').value;
    const filterPage = document.getElementById('filterPage').value;

    filteredVisitors = visitors.filter(visitor => {
        const matchesSearch = !searchTerm || 
            visitor.ip.toLowerCase().includes(searchTerm) ||
            (visitor.page || '/').toLowerCase().includes(searchTerm) ||
            visitorTracker.detectBrowser(visitor.userAgent).toLowerCase().includes(searchTerm);

        const matchesBrowser = !filterBrowser || 
            visitorTracker.detectBrowser(visitor.userAgent) === filterBrowser;

        const matchesPage = !filterPage || 
            (visitor.page || '/') === filterPage;

        return matchesSearch && matchesBrowser && matchesPage;
    });

    displayVisitors();
}

// 显示访客列表
function displayVisitors() {
    const tbody = document.getElementById('visitorsTableBody');
    
    if (filteredVisitors.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" class="empty-state">没有找到访客记录</td></tr>';
        updatePagination();
        return;
    }

    // 计算分页
    const totalPages = Math.ceil(filteredVisitors.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const pageVisitors = filteredVisitors.slice(startIndex, endIndex);

    tbody.innerHTML = pageVisitors.map(visitor => {
        const browser = visitorTracker.detectBrowser(visitor.userAgent);
        return `
            <tr>
                <td>${visitor.visitDate}</td>
                <td><span class="ip-address">${visitor.ip}</span></td>
                <td>${visitor.page || '/'}</td>
                <td><span class="browser-badge">${browser}</span></td>
                <td>${visitor.language}</td>
                <td>${visitor.platform}</td>
                <td>${visitor.referrer.length > 30 ? visitor.referrer.substring(0, 30) + '...' : visitor.referrer}</td>
                <td>${visitor.screenWidth}x${visitor.screenHeight}</td>
                <td>
                    <button class="delete-btn" onclick="deleteVisitor('${visitor.id}')">
                        <i class="fas fa-trash"></i> 删除
                    </button>
                </td>
            </tr>
        `;
    }).join('');

    updatePagination();
}

// 更新分页信息
function updatePagination() {
    const totalPages = Math.ceil(filteredVisitors.length / itemsPerPage);
    document.getElementById('pageInfo').textContent = `第 ${currentPage} 页，共 ${totalPages} 页`;
    
    document.getElementById('prevPage').disabled = currentPage === 1;
    document.getElementById('nextPage').disabled = currentPage === totalPages || totalPages === 0;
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

// 删除访客记录
function deleteVisitor(id) {
    if (confirm('确定要删除这条访客记录吗？')) {
        visitorTracker.deleteVisitor(id);
        loadData();
    }
}

// 刷新数据
function refreshData() {
    loadData();
    alert('数据已刷新！');
}

// 导出数据
function exportData() {
    visitorTracker.exportToCSV();
}

// 清空数据
function clearData() {
    if (confirm('确定要清空所有访客记录吗？此操作不可恢复！')) {
        visitorTracker.clearVisitors();
        loadData();
        alert('所有访客记录已清空！');
    }
}