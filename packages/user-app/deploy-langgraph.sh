#!/bin/bash
# LangGraph编辑器集成部署脚本 - Linux/Mac
# 版本: v1.0
# 日期: 2025-10-01

echo "===================================="
echo "LangGraph编辑器集成部署脚本"
echo "===================================="
echo ""

# 设置路径
LANGGRAPH_DIR="/d/Project/langgraph-editor"
WEBAPP_DIR="/d/Project/webgpt/packages/user-app"
DEPLOY_TARGET="$WEBAPP_DIR/public/langgraph-editor"

echo "[1/5] 检查LangGraph编辑器目录..."
if [ ! -d "$LANGGRAPH_DIR" ]; then
    echo "错误: LangGraph编辑器目录不存在: $LANGGRAPH_DIR"
    exit 1
fi
echo "目录检查通过: $LANGGRAPH_DIR"
echo ""

echo "[2/5] 进入LangGraph编辑器目录并构建..."
cd "$LANGGRAPH_DIR"

# 检查node_modules
if [ ! -d "node_modules" ]; then
    echo "警告: 依赖未安装,正在安装..."
    npm install
    if [ $? -ne 0 ]; then
        echo "错误: 依赖安装失败"
        exit 1
    fi
fi

# 构建生产版本
echo "正在构建生产版本..."
npm run build
if [ $? -ne 0 ]; then
    echo "错误: 构建失败"
    exit 1
fi
echo "构建成功!"
echo ""

echo "[3/5] 检查构建产物..."
if [ ! -f "dist/index.html" ]; then
    echo "错误: 构建产物不完整"
    exit 1
fi
echo "构建产物检查通过"
echo ""

echo "[4/5] 备份旧版本(如果存在)..."
if [ -d "$DEPLOY_TARGET" ]; then
    BACKUP_DIR="${DEPLOY_TARGET}.backup.$(date +%Y%m%d_%H%M%S)"
    echo "备份到: $BACKUP_DIR"
    mv "$DEPLOY_TARGET" "$BACKUP_DIR"
fi
echo ""

echo "[5/5] 部署到WebGPT User-App..."
echo "目标目录: $DEPLOY_TARGET"

# 创建目标目录
mkdir -p "$DEPLOY_TARGET"

# 复制构建文件
cp -r "$LANGGRAPH_DIR/dist/"* "$DEPLOY_TARGET/"
if [ $? -ne 0 ]; then
    echo "错误: 部署失败"
    exit 1
fi

echo ""
echo "===================================="
echo "部署成功!"
echo "===================================="
echo ""
echo "部署信息:"
echo "- 源目录: $LANGGRAPH_DIR/dist"
echo "- 目标目录: $DEPLOY_TARGET"
echo ""
echo "下一步操作:"
echo "1. 启动WebGPT User-App: cd $WEBAPP_DIR && npm run dev"
echo "2. 访问管理页面: http://localhost:8080/#/langGraphManage"
echo "3. 访问编辑器: http://localhost:8080/#/langGraphEditor"
echo ""
echo "===================================="
echo ""

# 询问是否启动User-App
read -p "是否立即启动User-App? (Y/N): " start_app
if [ "$start_app" = "Y" ] || [ "$start_app" = "y" ]; then
    echo ""
    echo "正在启动User-App..."
    cd "$WEBAPP_DIR"
    npm run dev
fi
