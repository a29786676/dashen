# Netlify 部署说明 - 访客记录功能

本指南将帮助您在Netlify上部署网站，并确保后端能正确记录和查看访客信息。

## 📋 目录

1. [部署前准备](#部署前准备)
2. [方案选择](#方案选择)
3. [方案一：使用FaunaDB（推荐）](#方案一使用faunadb推荐)
4. [方案二：使用Upstash Redis（简单）](#方案二使用upstash-redis简单)
5. [部署步骤](#部署步骤)
6. [验证部署](#验证部署)
7. [常见问题](#常见问题)

---

## 部署前准备

1. **GitHub账户** - 用于代码仓库
2. **Netlify账户** - 免费注册：https://www.netlify.com
3. **Node.js** - 本地开发需要（可选）

---

## 方案选择

访客记录需要持久化存储。Netlify Functions是无状态的，不能使用文件系统存储。我们提供两种方案：

### 方案一：FaunaDB（推荐）
- ✅ 免费额度充足（每月100,000次读取）
- ✅ 易于设置
- ✅ 数据持久化
- ✅ 自动备份

### 方案二：Upstash Redis（简单）
- ✅ 免费额度充足
- ✅ 设置更简单
- ✅ 性能更好
- ⚠️ 需要定期备份

---

## 方案一：使用FaunaDB（推荐）

### 步骤1：创建FaunaDB数据库

1. 访问 https://fauna.com 并注册账户
2. 创建新数据库，命名为 `npn-poker-visitors`
3. 在数据库中创建集合（Collection），命名为 `visitors`
4. 在 Security 标签页创建新的 API Key，复制密钥

### 步骤2：配置Netlify环境变量

1. 在Netlify Dashboard中，进入您的站点
2. 点击 **Site settings** > **Environment variables**
3. 添加新变量：
   - **Key**: `FAUNADB_SECRET`
   - **Value**: 您刚才复制的API密钥
4. 点击 **Save**

### 步骤3：更新Functions代码

Functions代码已经配置好支持FaunaDB，只需确保安装了依赖：

```bash
npm install faunadb
```

---

## 方案二：使用Upstash Redis（简单）

### 步骤1：创建Upstash Redis数据库

1. 访问 https://upstash.com 并注册账户
2. 创建新的Redis数据库（选择免费计划）
3. 复制 **REST API URL** 和 **REST API Token**

### 步骤2：配置Netlify环境变量

在Netlify Dashboard中添加：
- **Key**: `UPSTASH_REDIS_REST_URL`
- **Value**: 您的REST API URL

- **Key**: `UPSTASH_REDIS_REST_TOKEN`
- **Value**: 您的REST API Token

### 步骤3：更新Functions代码

需要修改Functions以使用Redis。我可以为您提供Redis版本的代码。

---

## 部署步骤

### 方法一：通过GitHub部署（推荐）

1. **创建GitHub仓库**
   ```bash
   cd "C:\Users\kwd\新建文件夹"
   git init
   git add .
   git commit -m "Initial commit"
   ```

2. **推送到GitHub**
   - 在GitHub创建新仓库
   - 按照GitHub提示推送代码

3. **连接Netlify**
   - 登录Netlify Dashboard
   - 点击 **Add new site** > **Import an existing project**
   - 选择您的GitHub仓库
   - 配置构建设置：
     - **Build command**: 留空（静态站点）
     - **Publish directory**: `.` (当前目录)
   - 点击 **Deploy site**

4. **配置环境变量**
   - 在站点设置中添加环境变量（见上方方案选择）

### 方法二：通过Netlify CLI部署

1. **安装Netlify CLI**
   ```bash
   npm install -g netlify-cli
   ```

2. **登录Netlify**
   ```bash
   netlify login
   ```

3. **初始化项目**
   ```bash
   cd "C:\Users\kwd\新建文件夹"
   netlify init
   ```

4. **部署**
   ```bash
   netlify deploy --prod
   ```

---

## 验证部署

### 1. 检查网站是否正常访问

访问您的Netlify域名（例如：`https://your-site.netlify.app`）

### 2. 测试访客记录API

打开浏览器控制台，应该能看到访客记录已发送的日志。

### 3. 检查管理后台

访问 `https://your-site.netlify.app/admin.html`，应该能看到访客记录。

### 4. 测试API端点

使用curl或Postman测试：

```bash
# 测试记录访客
curl -X POST https://your-site.netlify.app/api/visitor \
  -H "Content-Type: application/json" \
  -d '{"userAgent":"test","language":"zh-CN"}'

# 测试获取访客列表
curl https://your-site.netlify.app/api/visitors
```

---

## 常见问题

### Q1: 访客记录无法保存？

**A:** 检查以下几点：
1. 是否配置了环境变量（FAUNADB_SECRET或Redis配置）
2. 检查Netlify Functions日志：**Site settings** > **Functions** > 查看日志
3. 确保FaunaDB集合已创建

### Q2: 管理后台显示"加载数据失败"？

**A:** 
1. 检查浏览器控制台的错误信息
2. 确认API端点路径正确
3. 检查Netlify Functions是否正常部署

### Q3: Functions部署失败？

**A:**
1. 确保 `package.json` 包含 `faunadb` 依赖
2. 检查 `netlify.toml` 配置是否正确
3. 查看Netlify构建日志

### Q4: 如何查看访客记录？

**A:**
1. 访问 `/admin.html` 页面
2. 或直接调用API：`GET /api/visitors`

### Q5: 数据存储在哪里？

**A:**
- 如果使用FaunaDB：数据存储在FaunaDB云端数据库
- 如果使用Redis：数据存储在Upstash Redis
- 可以通过各自的管理界面查看数据

---

## 重要提示

1. **生产环境建议使用FaunaDB**，数据更安全可靠
2. **定期备份数据**，特别是使用Redis时
3. **监控API使用量**，避免超出免费额度
4. **保护管理后台**，建议添加密码保护

---

## 下一步

部署成功后，您可以：
- 自定义访客记录字段
- 添加数据分析功能
- 设置数据导出功能
- 配置邮件通知

如有问题，请查看Netlify文档或联系支持。
