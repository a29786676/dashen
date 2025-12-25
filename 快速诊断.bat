@echo off
chcp 65001 >nul
echo ========================================
echo   网站服务器诊断工具
echo ========================================
echo.

echo [检查 1] Node.js 安装状态...
where node >nul 2>&1
if %errorlevel% equ 0 (
    echo [✓] Node.js 已安装
    node --version
) else (
    echo [✗] Node.js 未安装
    echo     请访问 https://nodejs.org/ 下载安装
)
echo.

echo [检查 2] Python 安装状态...
python --version >nul 2>&1
if %errorlevel% equ 0 (
    echo [✓] Python 已安装
    python --version
) else (
    echo [✗] Python 未安装
)
echo.

echo [检查 3] 端口 8080 占用情况...
netstat -ano | findstr :8080 >nul 2>&1
if %errorlevel% equ 0 (
    echo [✗] 端口 8080 已被占用
    echo     正在查看占用进程...
    netstat -ano | findstr :8080
) else (
    echo [✓] 端口 8080 可用
)
echo.

echo [检查 4] 服务器文件...
if exist server.js (
    echo [✓] server.js 存在
) else (
    echo [✗] server.js 不存在
)
echo.

echo ========================================
echo   诊断完成
echo ========================================
echo.
echo 建议操作：
echo 1. 如果 Node.js 未安装，请先安装 Node.js
echo 2. 如果端口被占用，请关闭占用进程或修改端口
echo 3. 安装完成后，运行：启动服务器-部署版.bat
echo.
pause
