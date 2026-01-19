#!/bin/bash
# LangGraph可视化编辑器 - 启动脚本
# 版本: v1.0
# 日期: 2025-10-01

echo "===================================="
echo "LangGraph可视化编辑器 - 启动脚本"
echo "===================================="
echo ""

echo "检查依赖是否已安装..."
if [ ! -d "node_modules" ]; then
    echo "错误: 依赖未安装!"
    echo "请先运行: ./install.sh"
    exit 1
fi

echo "依赖检查通过!"
echo ""
echo "===================================="
echo "重要提示"
echo "===================================="
echo ""
echo "请确保后端服务已启动!"
echo ""
echo "后端启动命令:"
echo "  cd ../orientgpt"
echo "  python pilot/server/application.py"
echo ""
echo "后端地址: http://localhost:5000"
echo "API文档: http://localhost:5000/docs"
echo ""
echo "===================================="
echo ""

read -p "后端服务已启动? (Y/N): " confirm
if [ "$confirm" != "Y" ] && [ "$confirm" != "y" ]; then
    echo "已取消启动"
    exit 0
fi

echo ""
echo "正在启动前端开发服务器..."
echo ""
echo "===================================="
echo "服务信息"
echo "===================================="
echo "前端地址: http://localhost:5173"
echo "热更新: 已启用"
echo "===================================="
echo ""
echo "按 Ctrl+C 停止服务"
echo ""

npm run dev
