@echo off
chcp 65001 >nul
echo ========================================
echo   使用 Python 启动网站服务器
echo ========================================
echo.
echo [注意] 此方式不支持访客追踪功能
echo [建议] 安装 Node.js 以获得完整功能
echo.
echo ========================================
echo.

REM 检查Python是否安装
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [错误] 未检测到 Python！
    echo.
    echo 请选择以下方案之一：
    echo 1. 安装 Node.js（推荐，支持访客追踪）
    echo    下载地址: https://nodejs.org/
    echo.
    echo 2. 安装 Python
    echo    下载地址: https://www.python.org/
    echo.
    pause
    exit /b 1
)

echo [信息] Python 已安装
python --version
echo.
echo [信息] 正在启动服务器...
echo [信息] 访问地址: http://localhost:8080
echo [信息] 按 Ctrl+C 停止服务器
echo.
echo ========================================
echo.

cd /d "%~dp0"
python -m http.server 8080

pause
