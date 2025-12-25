@echo off
chcp 65001
title NPN Poker 服务器 (Node.js)
color 0A
echo ========================================
echo    NPN Poker 本地服务器 (Node.js)
echo ========================================
echo.
echo 正在检查Node.js...
where node >nul 2>&1
if errorlevel 1 (
    echo.
    echo [错误] 未找到Node.js！
    echo.
    echo 请先安装Node.js: https://nodejs.org/
    echo 或者使用 "启动服务器-简单版.bat" (需要Python)
    echo.
    pause
    exit
)
echo.
echo Node.js已找到！
echo.
echo ========================================
echo 正在启动服务器...
echo ========================================
echo.
echo 服务器地址: http://localhost:8080
echo 主页: http://localhost:8080/index.html
echo 管理页面: http://localhost:8080/admin.html
echo.
echo 按 Ctrl+C 停止服务器
echo ========================================
echo.
cd /d "%~dp0"
npx http-server -p 8080 -o
pause