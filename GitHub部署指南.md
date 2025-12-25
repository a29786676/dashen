# GitHub 部署完整指南

本指南将帮助您将项目部署到GitHub仓库，然后可以连接到Netlify自动部署。

## 📋 目录

1. [安装Git](#安装git)
2. [配置Git](#配置git)
3. [创建GitHub仓库](#创建github仓库)
4. [推送代码到GitHub](#推送代码到github)
5. [连接Netlify自动部署](#连接netlify自动部署)

---

## 步骤1：安装Git

### Windows系统

1. **下载Git for Windows**
   - 访问：https://git-scm.com/download/win
   - 点击下载，会自动开始下载安装程序

2. **运行安装程序**
   - 双击下载的 `.exe` 文件
   - 点击 "Next" 使用默认设置
   - **重要**：在 "Adjusting your PATH environment" 页面，选择：
     - ✅ **"Git from the command line and also from 3rd-party software"** （推荐）
   - 其他选项保持默认，点击 "Next" 直到安装完成

3. **验证安装**
   - 关闭当前PowerShell窗口
   - 重新打开PowerShell
   - 运行以下命令验证：
     ```powershell
     git --version
     ```
   - 如果显示版本号（如 `git version 2.xx.x`），说明安装成功

---

## 步骤2：配置Git

首次使用Git需要配置用户名和邮箱：

```powershell
# 配置用户名（替换为您的GitHub用户名）
git config --global user.name "您的GitHub用户名"

# 配置邮箱（替换为您的GitHub邮箱）
git config --global user.email "your-email@example.com"

# 验证配置
git config --list
```

---

## 步骤3：创建GitHub仓库

### 方法A：通过网页创建（推荐）

1. **登录GitHub**
   - 访问：https://github.com
   - 如果没有账户，点击 "Sign up" 注册

2. **创建新仓库**
   - 点击右上角的 "+" 号
   - 选择 "New repository"

3. **填写仓库信息**
   - **Repository name**: `npn-poker-website`（或您喜欢的名称）
   - **Description**: `NPN Poker Website with Visitor Tracking`（可选）
   - **Visibility**: 选择 **Public**（公开）或 **Private**（私有）
   - ⚠️ **不要**勾选 "Initialize this repository with a README"
   - 点击 "Create repository"

4. **复制仓库URL**
   - 创建后会显示仓库页面
   - 复制HTTPS URL（例如：`https://github.com/your-username/npn-poker-website.git`）
   - 保存这个URL，下一步会用到

---

## 步骤4：推送代码到GitHub

### 在项目目录中执行以下命令：

```powershell
# 1. 进入项目目录
cd "C:\Users\kwd\新建文件夹"

# 2. 初始化Git仓库
git init

# 3. 添加所有文件到暂存区
git add .

# 4. 创建首次提交
git commit -m "Initial commit: NPN Poker Website with Visitor Tracking"

# 5. 添加远程仓库（替换为您的GitHub仓库URL）
git remote add origin https://github.com/your-username/npn-poker-website.git

# 6. 推送代码到GitHub
git branch -M main
git push -u origin main
```

### 如果遇到认证问题：

GitHub现在使用Personal Access Token而不是密码：

1. **创建Personal Access Token**
   - 访问：https://github.com/settings/tokens
   - 点击 "Generate new token" > "Generate new token (classic)"
   - **Note**: 输入描述，如 "Netlify Deployment"
   - **Expiration**: 选择过期时间（建议90天或更长）
   - **Select scopes**: 勾选 `repo`（完整仓库权限）
   - 点击 "Generate token"
   - **重要**：复制生成的token（只显示一次！）

2. **使用Token推送**
   - 当Git要求输入密码时，使用刚才复制的Token
   - 用户名输入您的GitHub用户名

---

## 步骤5：连接Netlify自动部署

### 方法A：通过GitHub集成（推荐）

1. **登录Netlify**
   - 访问：https://app.netlify.com
   - 使用GitHub账户登录（推荐）

2. **导入GitHub仓库**
   - 点击 "Add new site" > "Import an existing project"
   - 选择 "GitHub"
   - 授权Netlify访问您的GitHub账户
   - 选择您的仓库：`npn-poker-website`

3. **配置构建设置**
   - **Build command**: 留空（静态站点，无需构建）
   - **Publish directory**: `.`（当前目录）
   - 点击 "Deploy site"

4. **配置环境变量**
   - 部署完成后，进入 **Site settings** > **Environment variables**
   - 添加 `FAUNADB_SECRET` 或 Redis配置
   - 点击 "Save"
   - 重新部署：**Deploys** > **Trigger deploy**

### 方法B：通过Netlify CLI

```powershell
# 安装Netlify CLI
npm install -g netlify-cli

# 登录Netlify
netlify login

# 在项目目录中初始化
cd "C:\Users\kwd\新建文件夹"
netlify init

# 部署
netlify deploy --prod
```

---

## 📝 后续更新代码

以后更新代码时，只需：

```powershell
# 1. 进入项目目录
cd "C:\Users\kwd\新建文件夹"

# 2. 查看更改
git status

# 3. 添加更改
git add .

# 4. 提交更改
git commit -m "描述您的更改"

# 5. 推送到GitHub
git push

# Netlify会自动检测更改并重新部署
```

---

## ✅ 验证部署

1. **检查GitHub仓库**
   - 访问您的GitHub仓库页面
   - 确认所有文件都已上传

2. **检查Netlify部署**
   - 访问Netlify Dashboard
   - 查看部署状态和日志

3. **测试网站**
   - 访问Netlify提供的URL
   - 测试访客记录功能
   - 访问 `/admin.html` 查看记录

---

## 🔧 常见问题

### Q1: `git push` 提示认证失败？

**A:** 使用Personal Access Token而不是密码：
- 创建Token：https://github.com/settings/tokens
- 使用Token作为密码

### Q2: 如何更新已存在的仓库？

**A:** 如果仓库已存在且有README：
```powershell
git pull origin main --allow-unrelated-histories
git push -u origin main
```

### Q3: 忘记添加某些文件？

**A:** 
```powershell
git add 文件名
git commit -m "添加文件"
git push
```

### Q4: 如何撤销更改？

**A:**
```powershell
# 撤销未提交的更改
git checkout -- 文件名

# 撤销已提交但未推送的更改
git reset HEAD~1
```

---

## 📚 有用的Git命令

```powershell
# 查看状态
git status

# 查看提交历史
git log

# 查看更改内容
git diff

# 创建新分支
git checkout -b 分支名

# 切换分支
git checkout 分支名

# 合并分支
git merge 分支名
```

---

## 🎉 完成！

现在您的项目已经：
- ✅ 推送到GitHub
- ✅ 连接到Netlify自动部署
- ✅ 每次推送代码都会自动重新部署

**提示**：记得配置环境变量（FAUNADB_SECRET）才能使用访客记录功能！

