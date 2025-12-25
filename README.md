# NPN Poker Website

NPN Poker 网站，包含访客追踪功能和管理后台。

## 功能特性

- 🎯 访客访问记录
- 📊 管理后台查看访客数据
- 📈 数据统计和导出
- 🔒 支持 FaunaDB 和 Redis 数据存储

## 快速开始

### 本地开发

1. **使用 Python 服务器（推荐）**
   ```bash
   # Windows
   启动服务器-简单版.bat
   ```

2. **使用 Node.js 服务器**
   ```bash
   npm install
   npm start
   ```

3. 访问 `http://localhost:8080`

### 部署到 Netlify

1. 将代码推送到 GitHub（使用 `部署到GitHub.bat`）
2. 在 Netlify 连接 GitHub 仓库
3. 配置环境变量：
   - `FAUNADB_SECRET` - FaunaDB API 密钥（推荐）
   - 或使用 Redis 配置

详细部署说明请参考：
- [GitHub部署指南.md](./GitHub部署指南.md)
- [NETLIFY部署说明.md](./NETLIFY部署说明.md)
- [部署检查清单.md](./部署检查清单.md)

## 项目结构

```
├── index.html          # 主页
├── admin.html          # 管理后台
├── netlify/
│   └── functions/      # Netlify Functions
│       └── api/        # API 端点
├── images/             # 图片资源
└── package.json        # 项目配置
```

## 技术栈

- HTML/CSS/JavaScript
- Node.js
- FaunaDB / Redis
- Netlify Functions

## 许可证

ISC

