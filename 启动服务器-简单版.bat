@echo off
chcp 65001
title NPN Poker 本地服务器
color 0A
echo ========================================
echo    NPN Poker 本地服务器
echo ========================================
echo.
echo 正在检查Python...
python --version
if errorlevel 1 (
    echo.
    echo [错误] 未找到Python！请先安装Python。
    echo 下载地址: https://www.python.org/downloads/
    pause
    exit
)
echo.
echo Python已找到！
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
python -m http.server 8080
pause