@echo off
REM LangGraph可视化编辑器 - Windows安装脚本
REM 版本: v1.0
REM 日期: 2025-10-01

echo ====================================
echo LangGraph可视化编辑器 - 安装脚本
echo ====================================
echo.

echo [1/3] 检查Node.js版本...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo 错误: 未检测到Node.js
    echo 请先安装Node.js ^(https://nodejs.org^)
    pause
    exit /b 1
)
node --version
echo.

echo [2/3] 检查npm版本...
npm --version
echo.

echo [3/3] 安装依赖包...
echo 这可能需要几分钟时间,请耐心等待...
echo.

npm install

if %errorlevel% neq 0 (
    echo.
    echo 安装失败! 尝试使用淘宝镜像重试...
    npm install --registry=https://registry.npmmirror.com
    if %errorlevel% neq 0 (
        echo.
        echo 安装失败! 请检查网络连接或手动运行: npm install
        pause
        exit /b 1
    )
)

echo.
echo ====================================
echo 安装成功!
echo ====================================
echo.
echo 下一步操作:
echo 1. 启动后端服务: cd D:\Project\orientgpt ^&^& python pilot/server/application.py
echo 2. 启动前端服务: npm run dev
echo 3. 访问应用: http://localhost:5173
echo.
echo 快捷启动: 运行 start.bat
echo.
pause
