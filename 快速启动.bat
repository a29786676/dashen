@echo off
chcp 65001
title 快速启动网站
color 0A
echo ========================================
echo    快速启动 - 直接打开HTML文件
echo ========================================
echo.
echo 正在打开主页...
start "" "%~dp0index.html"
timeout /t 2 >nul
echo.
echo 正在打开管理页面...
start "" "%~dp0admin.html"
echo.
echo 已打开浏览器！
echo.
echo 注意: 直接打开HTML文件时，某些功能可能受限。
echo 如需完整功能，请使用服务器方式。
echo.
pause