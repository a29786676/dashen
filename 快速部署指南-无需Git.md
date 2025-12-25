# 快速部署指南 - 无需Git（拖拽部署）

由于您的系统未安装Git，可以使用Netlify的拖拽部署功能，这是最简单的方法！

## 📦 步骤1：准备部署文件

1. 确保您在项目目录：`C:\Users\kwd\新建文件夹`
2. 所有文件已经准备好，可以直接部署

## 🚀 步骤2：使用Netlify拖拽部署

### 方法A：通过网页拖拽（推荐）

1. **访问Netlify**
   - 打开浏览器，访问：https://app.netlify.com
   - 如果没有账户，点击 "Sign up" 免费注册

2. **登录后**
   - 在Netlify Dashboard页面
   - 找到 "Sites" 区域
   - 将整个项目文件夹拖拽到页面上
   - 或者点击 "Add new site" > "Deploy manually"

3. **选择文件夹**
   - 选择 `C:\Users\kwd\新建文件夹` 这个文件夹
   - Netlify会自动上传并部署

4. **等待部署完成**
   - 部署通常需要1-2分钟
   - 完成后会显示您的网站URL（例如：`https://random-name-123.netlify.app`）

### 方法B：使用Netlify CLI（如果喜欢命令行）

如果您想使用命令行，可以安装Netlify CLI：

```powershell
# 安装Netlify CLI
npm install -g netlify-cli

# 登录Netlify
netlify login

# 进入项目目录
cd "C:\Users\kwd\新建文件夹"

# 部署
netlify deploy --prod
```

## ⚙️ 步骤3：配置环境变量

部署完成后，**必须配置环境变量**才能使用访客记录和Facebook广告优化功能：

1. 在Netlify Dashboard中，点击您的站点
2. 进入 **Site settings** > **Environment variables**
3. 添加环境变量：

### 必需的环境变量：

#### 数据库配置（选择其中一个）：
- **FaunaDB（推荐）**:
  - **Key**: `FAUNADB_SECRET`
  - **Value**: 您的FaunaDB API密钥

- **Redis（可选）**:
  - **Key**: `UPSTASH_REDIS_REST_URL`
  - **Value**: Redis REST API URL
  - **Key**: `UPSTASH_REDIS_REST_TOKEN`  
  - **Value**: Redis REST API Token

#### Facebook广告优化（可选）：
- **Key**: `FACEBOOK_PIXEL_ID`
- **Value**: `899438465852059` （已预设）
- **Key**: `FACEBOOK_ACCESS_TOKEN`
- **Value**: `EAAS7KDZBuwzQBQYSLl3NujCcAeNZBuWFQ1I1kCkv28ZBKPVMgH1BFlZBQ9ICyJrly2EB6M3c4TTyo5sUE36tiZCYigdFDCTDVtcxSp1ZAsi8EceBbKld9aEixATTWabDULQwKl3XFzcFhnUdfkoMI4UMbe8b0BisurvkstigecbR1RvtZCPL6Tgk7eZBll0V6gZDZD`

4. 点击 **Save**
5. **重要**：配置环境变量后，需要重新部署站点
   - 点击 **Deploys** 标签
   - 点击 **Trigger deploy** > **Deploy site**

## ✅ 步骤4：验证部署

1. 访问您的网站URL
2. 打开浏览器控制台（F12），应该看到 "访客记录已发送到服务器"
3. 访问 `/admin.html` 查看访客记录

## 📝 注意事项

- 拖拽部署后，每次更新代码需要重新拖拽上传
- 如果经常更新，建议安装Git使用GitHub集成
- 环境变量配置后需要重新部署才能生效

---

## 🔧 可选：安装Git（推荐用于长期使用）

如果您以后想使用Git进行版本控制，可以安装Git：

1. **下载Git for Windows**
   - 访问：https://git-scm.com/download/win
   - 下载并运行安装程序

2. **安装时选择**
   - 使用默认选项即可
   - 确保勾选 "Add Git to PATH"

3. **安装完成后**
   - 重新打开PowerShell
   - 运行 `git --version` 验证安装

4. **然后可以使用Git命令**
   ```powershell
   git init
   git add .
   git commit -m "Initial commit"
   ```

---

**提示**：拖拽部署是最快的方法，适合快速测试。如果项目需要频繁更新，建议安装Git使用GitHub集成。
