#!/bin/bash

# 智能化知识平台 - 一键启动脚本
# 功能：同时启动用户端和管理端，并将日志输出到 logs 文件夹

# 颜色定义
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# 打印带颜色的消息
print_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# 创建 logs 目录
print_info "创建 logs 目录..."
mkdir -p logs

# 清理旧的 PID 文件
rm -f logs/user-app.pid logs/admin-app.pid

# 获取当前时间戳
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")

# 日志文件路径
USER_LOG="logs/user-app_${TIMESTAMP}.log"
ADMIN_LOG="logs/admin-app_${TIMESTAMP}.log"

print_info "日志文件："
echo "  - 用户端: $USER_LOG"
echo "  - 管理端: $ADMIN_LOG"
echo ""

# 清理函数 - 优雅地停止所有子进程
cleanup() {
    print_warning "\n收到停止信号，正在关闭服务..."

    # 读取 PID 并终止进程
    if [ -f logs/user-app.pid ]; then
        USER_PID=$(cat logs/user-app.pid)
        if kill -0 $USER_PID 2>/dev/null; then
            print_info "停止用户端 (PID: $USER_PID)..."
            kill $USER_PID 2>/dev/null
        fi
        rm -f logs/user-app.pid
    fi

    if [ -f logs/admin-app.pid ]; then
        ADMIN_PID=$(cat logs/admin-app.pid)
        if kill -0 $ADMIN_PID 2>/dev/null; then
            print_info "停止管理端 (PID: $ADMIN_PID)..."
            kill $ADMIN_PID 2>/dev/null
        fi
        rm -f logs/admin-app.pid
    fi

    print_success "所有服务已停止"
    exit 0
}

# 注册信号处理
trap cleanup SIGINT SIGTERM

print_success "开始启动服务..."
echo ""

# 启动用户端
print_info "启动用户端 (npm run dev:user)..."
npm run dev:user > "$USER_LOG" 2>&1 &
USER_PID=$!
echo $USER_PID > logs/user-app.pid
print_success "用户端已启动 (PID: $USER_PID)"

# 启动管理端
print_info "启动管理端 (npm run dev:admin)..."
npm run dev:admin > "$ADMIN_LOG" 2>&1 &
ADMIN_PID=$!
echo $ADMIN_PID > logs/admin-app.pid
print_success "管理端已启动 (PID: $ADMIN_PID)"

echo ""
print_success "所有服务启动完成！"
echo ""
print_info "查看日志："
echo "  - 用户端: tail -f $USER_LOG"
echo "  - 管理端: tail -f $ADMIN_LOG"
echo "  - 所有日志: tail -f logs/*.log"
echo ""
print_warning "按 Ctrl+C 停止所有服务"
echo ""

# 实时显示两个日志文件
print_info "实时显示日志输出 (最近100行)..."
echo "=========================================="

# 使用 tail 同时监控两个日志文件
tail -f "$USER_LOG" "$ADMIN_LOG" &
TAIL_PID=$!

# 等待子进程
wait $USER_PID $ADMIN_PID

# 如果进程意外退出，清理
print_error "检测到服务异常退出！"
kill $TAIL_PID 2>/dev/null
cleanup
