@echo off
chcp 65001 >nul
echo ========================================
echo   NPN Poker 网站服务器启动
echo ========================================
echo.

REM 检查Node.js是否安装
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo [错误] 未检测到 Node.js！
    echo.
    echo 请先安装 Node.js:
    echo 1. 访问 https://nodejs.org/
    echo 2. 下载并安装 LTS 版本
    echo 3. 重新运行此脚本
    echo.
    pause
    exit /b 1
)

echo [信息] Node.js 已安装
node --version
echo.

REM 启动服务器
echo [信息] 正在启动服务器...
echo.
node server.js

pause
