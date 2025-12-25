@echo off
chcp 65001
title 诊断工具
color 0E
echo ========================================
echo    网站启动问题诊断工具
echo ========================================
echo.

echo [1] 检查Python安装...
python --version >nul 2>&1
if errorlevel 1 (
    echo     ❌ Python未安装或未添加到PATH
    echo     解决方案: 安装Python并添加到PATH
) else (
    python --version
    echo     ✅ Python已安装
)
echo.

echo [2] 检查Node.js安装...
where node >nul 2>&1
if errorlevel 1 (
    echo     ❌ Node.js未安装
    echo     解决方案: 安装Node.js (可选)
) else (
    node --version
    echo     ✅ Node.js已安装
)
echo.

echo [3] 检查文件是否存在...
if exist "index.html" (
    echo     ✅ index.html 存在
) else (
    echo     ❌ index.html 不存在
)
if exist "admin.html" (
    echo     ✅ admin.html 存在
) else (
    echo     ❌ admin.html 不存在
)
if exist "visitor-tracker.js" (
    echo     ✅ visitor-tracker.js 存在
) else (
    echo     ❌ visitor-tracker.js 不存在
)
echo.

echo [4] 检查端口占用情况...
netstat -ano | findstr :8080 >nul 2>&1
if errorlevel 1 (
    echo     ✅ 8080端口未被占用
) else (
    echo     ⚠️  8080端口已被占用
    echo     解决方案: 使用其他端口或关闭占用端口的程序
    netstat -ano | findstr :8080
)
echo.

echo [5] 检查防火墙状态...
netsh advfirewall show allprofiles state | findstr "ON\|OFF"
echo.

echo ========================================
echo 诊断完成！
echo ========================================
echo.
echo 建议的解决方案:
echo 1. 如果Python未安装: 下载安装 https://www.python.org/downloads/
echo 2. 如果端口被占用: 修改批处理文件中的端口号
echo 3. 如果文件缺失: 检查文件是否在正确位置
echo 4. 手动启动: 双击 "启动服务器-简单版.bat"
echo.
pause