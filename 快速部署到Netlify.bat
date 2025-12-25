@echo off
chcp 65001 >nul
echo ========================================
echo     Netlify 快速部署脚本
echo ========================================
echo.
echo 这个脚本将帮助您快速部署项目到 Netlify
echo.
echo 步骤：
echo 1. 确保您已注册 Netlify 账户
echo 2. 运行此脚本
echo 3. 按照提示操作
echo.
pause

echo.
echo 正在检查 Node.js...
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo [错误] 未检测到 Node.js！
    echo.
    echo 请先安装 Node.js：
    echo 1. 访问 https://nodejs.org
    echo 2. 下载并安装 LTS 版本
    echo 3. 安装完成后重新运行此脚本
    echo.
    pause
    exit /b 1
)

echo [✓] Node.js 已安装
echo.

echo 正在检查 Netlify CLI...
where netlify >nul 2>&1
if %errorlevel% neq 0 (
    echo 正在安装 Netlify CLI...
    npm install -g netlify-cli
    if %errorlevel% neq 0 (
        echo [错误] Netlify CLI 安装失败！
        pause
        exit /b 1
    )
)

echo [✓] Netlify CLI 已安装
echo.

echo 正在登录 Netlify...
netlify login
if %errorlevel% neq 0 (
    echo [错误] Netlify 登录失败！
    echo 请手动访问 https://app.netlify.com 完成登录
    pause
    exit /b 1
)

echo [✓] Netlify 登录成功
echo.

echo 正在部署到 Netlify...
netlify deploy --prod --dir .
if %errorlevel% neq 0 (
    echo [错误] 部署失败！
    echo 请检查网络连接和文件权限
    pause
    exit /b 1
)

echo.
echo ========================================
echo     部署成功！🎉
echo ========================================
echo.
echo 您的网站已成功部署到 Netlify
echo 请访问上方显示的 URL 查看网站
echo.
echo 重要提醒：
echo 1. 登录 Netlify Dashboard
echo 2. 进入 Site settings → Environment variables
echo 3. 添加 FAUNADB_SECRET 环境变量
echo 4. 可选：添加 Facebook 相关环境变量
echo 5. 重新部署站点
echo.
echo 管理后台：https://your-site-url.netlify.app/admin.html
echo.
pause