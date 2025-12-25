@echo off
chcp 65001 >nul
cd /d "%~dp0"
start http://localhost:8080/index.html
start http://localhost:8080/admin.html
echo 已在浏览器中打开网站！
pause