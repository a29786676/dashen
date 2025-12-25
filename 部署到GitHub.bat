@echo off
chcp 65001 >nul
echo ========================================
echo     GitHub 部署助手
echo ========================================
echo.

REM 检查 Git 是否安装
where git >nul 2>&1
if %errorlevel% neq 0 (
    echo [错误] 未检测到 Git！
    echo.
    echo 请先安装 Git：
    echo 1. 访问 https://git-scm.com/download/win
    echo 2. 下载并安装 Git for Windows
    echo 3. 安装完成后重新运行此脚本
    echo.
    pause
    exit /b 1
)

echo [✓] Git 已安装
echo.

REM 检查是否已初始化 Git 仓库
if exist .git (
    echo [信息] Git 仓库已存在
    echo.
) else (
    echo [步骤 1/6] 初始化 Git 仓库...
    git init
    if %errorlevel% neq 0 (
        echo [错误] Git 初始化失败！
        pause
        exit /b 1
    )
    echo [✓] Git 仓库初始化成功
    echo.
)

REM 检查 Git 配置
echo [步骤 2/6] 检查 Git 配置...
git config user.name >nul 2>&1
if %errorlevel% neq 0 (
    echo [警告] 未配置 Git 用户名
    echo.
    set /p GIT_USERNAME="请输入您的 GitHub 用户名: "
    git config user.name "%GIT_USERNAME%"
)

git config user.email >nul 2>&1
if %errorlevel% neq 0 (
    echo [警告] 未配置 Git 邮箱
    echo.
    set /p GIT_EMAIL="请输入您的 GitHub 邮箱: "
    git config user.email "%GIT_EMAIL%"
)
echo [✓] Git 配置检查完成
echo.

REM 添加文件
echo [步骤 3/6] 添加文件到暂存区...
git add .
if %errorlevel% neq 0 (
    echo [错误] 添加文件失败！
    pause
    exit /b 1
)
echo [✓] 文件已添加到暂存区
echo.

REM 检查是否有未提交的更改
git diff --cached --quiet
if %errorlevel% equ 0 (
    echo [信息] 没有需要提交的更改
    echo.
) else (
    echo [步骤 4/6] 创建提交...
    git commit -m "Initial commit: NPN Poker Website with Visitor Tracking"
    if %errorlevel% neq 0 (
        echo [错误] 提交失败！
        pause
        exit /b 1
    )
    echo [✓] 提交创建成功
    echo.
)

REM 检查远程仓库
echo [步骤 5/6] 检查远程仓库配置...
git remote get-url origin >nul 2>&1
if %errorlevel% neq 0 (
    echo [信息] 未配置远程仓库
    echo.
    echo 请先在 GitHub 上创建仓库：
    echo 1. 访问 https://github.com
    echo 2. 点击右上角 "+" 号，选择 "New repository"
    echo 3. 输入仓库名称（例如：npn-poker-website）
    echo 4. 选择 Public 或 Private
    echo 5. 不要勾选 "Initialize this repository with a README"
    echo 6. 点击 "Create repository"
    echo.
    set /p REPO_URL="请输入您的 GitHub 仓库 URL (例如: https://github.com/username/repo.git): "
    if "%REPO_URL%"=="" (
        echo [错误] 未输入仓库 URL！
        pause
        exit /b 1
    )
    git remote add origin "%REPO_URL%"
    if %errorlevel% neq 0 (
        echo [错误] 添加远程仓库失败！
        pause
        exit /b 1
    )
    echo [✓] 远程仓库已配置
    echo.
) else (
    git remote get-url origin
    echo [✓] 远程仓库已配置
    echo.
)

REM 设置主分支
echo [步骤 6/6] 设置主分支并推送到 GitHub...
git branch -M main
if %errorlevel% neq 0 (
    echo [警告] 设置主分支失败，继续...
)

echo.
echo ========================================
echo     准备推送到 GitHub
echo ========================================
echo.
echo 注意：推送时可能需要输入 GitHub 用户名和密码
echo 如果使用密码认证，请使用 Personal Access Token：
echo 1. 访问 https://github.com/settings/tokens
echo 2. 点击 "Generate new token" > "Generate new token (classic)"
echo 3. 勾选 "repo" 权限
echo 4. 生成后复制 Token，在输入密码时使用 Token
echo.
pause

git push -u origin main
if %errorlevel% neq 0 (
    echo.
    echo [错误] 推送失败！
    echo.
    echo 可能的原因：
    echo 1. 认证失败 - 请使用 Personal Access Token 作为密码
    echo 2. 网络问题 - 请检查网络连接
    echo 3. 仓库 URL 错误 - 请检查仓库 URL 是否正确
    echo.
    pause
    exit /b 1
)

echo.
echo ========================================
echo     ✓ 部署成功！
echo ========================================
echo.
echo 您的代码已成功推送到 GitHub！
echo.
echo 下一步：连接 Netlify 自动部署
echo 1. 访问 https://app.netlify.com
echo 2. 点击 "Add new site" > "Import an existing project"
echo 3. 选择 "GitHub" 并授权
echo 4. 选择您的仓库
echo 5. 配置环境变量（FAUNADB_SECRET）
echo.
pause

