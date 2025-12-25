# 🚀 Netlify 部署完整指南

## 功能概述

本项目包含以下功能：
- ✅ 静态网站（HTML/CSS/JS）
- ✅ 访客跟踪和记录
- ✅ 点击事件跟踪（WhatsApp、Telegram、微信、Santiao）
- ✅ 事件跟踪（APK下载、页面滚动）
- ✅ Facebook Pixel 和 Conversions API 集成
- ✅ 管理后台统计面板

## 📦 快速部署步骤

### 步骤1：准备部署环境

确保您在项目目录：`C:\Users\kwd\新建文件夹`

### 步骤2：选择部署方式

#### 方式A：拖拽部署（推荐，无需Git）

1. **访问 Netlify**
   - 打开浏览器访问：https://app.netlify.com
   - 注册或登录 Netlify 账户

2. **部署站点**
   - 点击 "Add new site" → "Deploy manually"
   - 将整个 `新建文件夹` 拖拽到页面上
   - 等待部署完成

3. **获取网站URL**
   - 部署完成后会显示类似 `https://random-name-123.netlify.app` 的URL

#### 方式B：使用GitHub（需要安装Git）

如果您想使用GitHub进行版本控制：

1. 运行 `部署到GitHub.bat` 创建GitHub仓库
2. 在Netlify中连接GitHub仓库自动部署

### 步骤3：配置环境变量

部署完成后必须配置环境变量：

1. 在Netlify Dashboard点击您的站点
2. 进入 **Site settings** → **Environment variables**
3. 添加以下变量：

#### 必需：数据库配置
```
FAUNADB_SECRET = your_faunadb_secret_key
```

#### 可选：Facebook广告优化
```
FACEBOOK_PIXEL_ID = 899438465852059
FACEBOOK_ACCESS_TOKEN = EAAS7KDZBuwzQBQYSLl3NujCcAeNZBuWFQ1I1kCkv28ZBKPVMgH1BFlZBQ9ICyJrly2EB6M3c4TTyo5sUE36tiZCYigdFDCTDVtcxSp1ZAsi8EceBbKld9aEixATTWabDULQwKl3XFzcFhnUdfkoMI4UMbe8b0BisurvkstigecbR1RvtZCPL6Tgk7eZBll0V6gZDZD
```

4. 保存后重新部署站点

### 步骤4：设置数据库（FaunaDB）

1. 访问 https://fauna.com 注册账户
2. 创建数据库 `npn-poker-visitors`
3. 创建集合：
   - `visitors` （访客记录）
   - `clicks` （点击记录）
   - `events` （事件记录）
4. 创建API Key并复制到Netlify环境变量

### 步骤5：验证部署

1. 访问您的网站URL
2. 测试功能：
   - 点击各种按钮
   - 下载APK
   - 滚动页面
3. 访问 `https://your-site.netlify.app/admin.html` 查看统计

## 🔧 功能说明

### 前端功能
- 响应式设计
- 多语言支持
- Facebook Pixel 跟踪
- 实时事件记录

### 后端功能（Netlify Functions）
- 访客跟踪 API
- 点击事件 API
- 自定义事件 API
- Facebook Conversions API 集成

### 管理功能
- 实时统计面板
- 数据可视化
- 导出功能

## 📊 统计指标

管理后台显示：
- 总访客数
- 今日访客数
- 独立IP数
- 浏览器类型统计
- WhatsApp点击数
- Telegram点击数
- 微信点击数
- Santiao点击数
- APK下载数
- 页面滚动数

## ⚠️ 注意事项

1. **环境变量**：必须配置数据库密钥才能使用跟踪功能
2. **重新部署**：修改环境变量后需要重新部署
3. **Facebook API**：网络问题可能导致Facebook事件发送失败，不影响核心功能
4. **数据存储**：使用FaunaDB免费额度每月10万个请求

## 🆘 故障排除

### 常见问题

1. **部署失败**
   - 检查文件大小是否超过Netlify限制（100MB）
   - 确认所有文件都已包含

2. **功能不工作**
   - 检查环境变量是否正确配置
   - 查看浏览器控制台错误信息

3. **Facebook事件不发送**
   - 检查网络连接
   - 确认Access Token有效性

### 获取帮助

如果遇到问题，请检查：
- Netlify部署日志
- 浏览器开发者工具控制台
- FaunaDB控制台

---

**恭喜！您的NPN Poker网站现在已经成功部署到Netlify！** 🎉