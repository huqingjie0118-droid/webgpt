@echo off
REM LangGraph编辑器集成部署脚本 - Windows
REM 版本: v1.0
REM 日期: 2025-10-01

echo ====================================
echo LangGraph编辑器集成部署脚本
echo ====================================
echo.

REM 设置路径
set LANGGRAPH_DIR=D:\Project\langgraph-editor
set WEBAPP_DIR=D:\Project\webgpt\packages\user-app
set DEPLOY_TARGET=%WEBAPP_DIR%\public\langgraph-editor

echo [1/5] 检查LangGraph编辑器目录...
if not exist "%LANGGRAPH_DIR%" (
    echo 错误: LangGraph编辑器目录不存在: %LANGGRAPH_DIR%
    pause
    exit /b 1
)
echo 目录检查通过: %LANGGRAPH_DIR%
echo.

echo [2/5] 进入LangGraph编辑器目录并构建...
cd /d "%LANGGRAPH_DIR%"

REM 检查node_modules
if not exist "node_modules" (
    echo 警告: 依赖未安装,正在安装...
    call npm install
    if %errorlevel% neq 0 (
        echo 错误: 依赖安装失败
        pause
        exit /b 1
    )
)

REM 构建生产版本
echo 正在构建生产版本...
call npm run build
if %errorlevel% neq 0 (
    echo 错误: 构建失败
    pause
    exit /b 1
)
echo 构建成功!
echo.

echo [3/5] 检查构建产物...
if not exist "dist\index.html" (
    echo 错误: 构建产物不完整
    pause
    exit /b 1
)
echo 构建产物检查通过
echo.

echo [4/5] 备份旧版本(如果存在)...
if exist "%DEPLOY_TARGET%" (
    set BACKUP_DIR=%DEPLOY_TARGET%.backup.%date:~0,4%%date:~5,2%%date:~8,2%_%time:~0,2%%time:~3,2%%time:~6,2%
    set BACKUP_DIR=%BACKUP_DIR: =0%
    echo 备份到: %BACKUP_DIR%
    move "%DEPLOY_TARGET%" "%BACKUP_DIR%"
)
echo.

echo [5/5] 部署到WebGPT User-App...
echo 目标目录: %DEPLOY_TARGET%

REM 创建目标目录
if not exist "%DEPLOY_TARGET%" (
    mkdir "%DEPLOY_TARGET%"
)

REM 复制构建文件
xcopy /E /I /Y "%LANGGRAPH_DIR%\dist\*" "%DEPLOY_TARGET%"
if %errorlevel% neq 0 (
    echo 错误: 部署失败
    pause
    exit /b 1
)

echo.
echo ====================================
echo 部署成功!
echo ====================================
echo.
echo 部署信息:
echo - 源目录: %LANGGRAPH_DIR%\dist
echo - 目标目录: %DEPLOY_TARGET%
echo.
echo 下一步操作:
echo 1. 启动WebGPT User-App: cd %WEBAPP_DIR% ^&^& npm run dev
echo 2. 访问管理页面: http://localhost:8080/#/langGraphManage
echo 3. 访问编辑器: http://localhost:8080/#/langGraphEditor
echo.
echo ====================================
echo.

REM 询问是否启动User-App
set /p start_app="是否立即启动User-App? (Y/N): "
if /i "%start_app%"=="Y" (
    echo.
    echo 正在启动User-App...
    cd /d "%WEBAPP_DIR%"
    start cmd /k "npm run dev"
    echo.
    echo User-App已在新窗口启动
    echo 请稍等片刻,然后访问: http://localhost:8080/#/langGraphManage
)

echo.
pause
