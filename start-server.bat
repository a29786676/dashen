@echo off
chcp 65001 >nul
echo 正在启动本地服务器...
echo.
echo 服务器地址: http://localhost:8080
echo 主页: http://localhost:8080/index.html
echo 管理页面: http://localhost:8080/admin.html
echo.
echo 按 Ctrl+C 停止服务器
echo.
cd /d "%~dp0"
python -m http.server 8080
pause