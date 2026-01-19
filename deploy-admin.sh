#!/bin/bash

#############################################
# Admin 应用构建与部署脚本
# 功能：构建 admin-app 并部署到 nginx/html/web-admin
# 作者：胡庆杰
# 日期：2025-12-16
#############################################

set -e  # 遇到错误立即退出

# 颜色输出
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 项目根目录
PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
WEBGPT_ROOT="${PROJECT_ROOT}/webgpt"
ADMIN_APP_DIR="${WEBGPT_ROOT}/packages/admin-app"
NGINX_HTML_DIR="${PROJECT_ROOT}/nginx/html"
DEPLOY_DIR="${NGINX_HTML_DIR}/web-admin"
BACKUP_DIR="${NGINX_HTML_DIR}/web-admin-backup"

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

# 打印分隔线
print_separator() {
    echo "=================================================================="
}

# 显示帮助信息
show_help() {
    cat << EOF
使用方法: ./deploy-admin.sh [选项]

选项:
    -e, --env <env>      指定构建环境 (dev|prod|stage)，默认: prod
    -b, --backup         部署前备份旧文件
    -c, --clean          部署前清理旧的构建文件
    -s, --skip-build     跳过构建步骤，仅部署已有的 dist 文件
    -h, --help           显示此帮助信息

示例:
    ./deploy-admin.sh                        # 生产环境构建并部署
    ./deploy-admin.sh -e dev                 # 开发环境构建并部署
    ./deploy-admin.sh -e prod -b             # 生产环境构建，部署前备份
    ./deploy-admin.sh -s                     # 跳过构建，直接部署
    ./deploy-admin.sh -c -e prod             # 清理后重新构建并部署

EOF
}

# 解析命令行参数
BUILD_ENV="prod"
DO_BACKUP=false
DO_CLEAN=false
SKIP_BUILD=false

while [[ $# -gt 0 ]]; do
    case $1 in
        -e|--env)
            BUILD_ENV="$2"
            shift 2
            ;;
        -b|--backup)
            DO_BACKUP=true
            shift
            ;;
        -c|--clean)
            DO_CLEAN=true
            shift
            ;;
        -s|--skip-build)
            SKIP_BUILD=true
            shift
            ;;
        -h|--help)
            show_help
            exit 0
            ;;
        *)
            print_error "未知参数: $1"
            show_help
            exit 1
            ;;
    esac
done

# 验证环境参数
if [[ ! "$BUILD_ENV" =~ ^(dev|prod|stage)$ ]]; then
    print_error "无效的环境参数: $BUILD_ENV (必须是 dev, prod 或 stage)"
    exit 1
fi

# 开始部署
print_separator
print_info "Admin 应用构建与部署脚本"
print_info "构建环境: ${BUILD_ENV}"
print_info "项目根目录: ${PROJECT_ROOT}"
print_separator

# 步骤 1: 检查目录
print_info "步骤 1/6: 检查目录..."
if [ ! -d "$WEBGPT_ROOT" ]; then
    print_error "webgpt 目录不存在: $WEBGPT_ROOT"
    exit 1
fi

if [ ! -d "$ADMIN_APP_DIR" ]; then
    print_error "admin-app 目录不存在: $ADMIN_APP_DIR"
    exit 1
fi

if [ ! -d "$NGINX_HTML_DIR" ]; then
    print_error "nginx/html 目录不存在: $NGINX_HTML_DIR"
    exit 1
fi

print_success "目录检查完成"

# 步骤 2: 清理旧的构建文件（可选）
if [ "$DO_CLEAN" = true ]; then
    print_info "步骤 2/6: 清理旧的构建文件..."
    if [ -d "${ADMIN_APP_DIR}/dist" ]; then
        rm -rf "${ADMIN_APP_DIR}/dist"
        print_success "已清理 ${ADMIN_APP_DIR}/dist"
    else
        print_warning "构建目录不存在，跳过清理"
    fi
else
    print_info "步骤 2/6: 跳过清理步骤"
fi

# 步骤 3: 构建应用
if [ "$SKIP_BUILD" = false ]; then
    print_info "步骤 3/6: 构建 admin 应用 (环境: ${BUILD_ENV})..."

    cd "$WEBGPT_ROOT"

    # 根据环境选择构建命令
    case $BUILD_ENV in
        dev)
            BUILD_CMD="npm run build:admin"
            ;;
        prod)
            BUILD_CMD="npm run build:prod:admin"
            ;;
        stage)
            BUILD_CMD="npm run build:stage:admin"
            ;;
    esac

    print_info "执行构建命令: $BUILD_CMD"

    if $BUILD_CMD; then
        print_success "构建完成"
    else
        print_error "构建失败"
        exit 1
    fi
else
    print_info "步骤 3/6: 跳过构建步骤（使用现有 dist 文件）"

    # 检查 dist 目录是否存在
    if [ ! -d "${ADMIN_APP_DIR}/dist" ]; then
        print_error "dist 目录不存在，无法跳过构建: ${ADMIN_APP_DIR}/dist"
        print_error "请先运行构建或移除 -s 参数"
        exit 1
    fi
fi

# 步骤 4: 验证构建产物
print_info "步骤 4/6: 验证构建产物..."
if [ ! -d "${ADMIN_APP_DIR}/dist" ]; then
    print_error "构建产物不存在: ${ADMIN_APP_DIR}/dist"
    exit 1
fi

# 检查关键文件
if [ ! -f "${ADMIN_APP_DIR}/dist/index.html" ]; then
    print_error "index.html 不存在，构建可能失败"
    exit 1
fi

DIST_SIZE=$(du -sh "${ADMIN_APP_DIR}/dist" | cut -f1)
print_success "构建产物验证成功 (大小: ${DIST_SIZE})"

# 步骤 5: 备份旧文件（可选）
if [ "$DO_BACKUP" = true ]; then
    print_info "步骤 5/6: 备份旧的部署文件..."

    if [ -d "$DEPLOY_DIR" ]; then
        TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
        BACKUP_PATH="${BACKUP_DIR}/${TIMESTAMP}"

        mkdir -p "$BACKUP_DIR"
        cp -r "$DEPLOY_DIR" "$BACKUP_PATH"

        print_success "备份完成: $BACKUP_PATH"

        # 只保留最近 5 个备份
        BACKUP_COUNT=$(ls -1d ${BACKUP_DIR}/* 2>/dev/null | wc -l)
        if [ "$BACKUP_COUNT" -gt 5 ]; then
            print_info "清理旧备份（保留最近 5 个）..."
            ls -1dt ${BACKUP_DIR}/* | tail -n +6 | xargs rm -rf
            print_success "旧备份已清理"
        fi
    else
        print_warning "部署目录不存在，跳过备份"
    fi
else
    print_info "步骤 5/6: 跳过备份步骤"
fi

# 步骤 6: 部署到 nginx
print_info "步骤 6/6: 部署到 nginx/html/web-admin..."

# 清空部署目录
if [ -d "$DEPLOY_DIR" ]; then
    print_info "清空旧的部署目录..."
    rm -rf "${DEPLOY_DIR:?}"/*
else
    print_info "创建部署目录..."
    mkdir -p "$DEPLOY_DIR"
fi

# 复制构建产物
print_info "复制构建产物..."
cp -r "${ADMIN_APP_DIR}"/dist/* "$DEPLOY_DIR/"

# 验证部署
if [ -f "${DEPLOY_DIR}/index.html" ]; then
    DEPLOY_SIZE=$(du -sh "$DEPLOY_DIR" | cut -f1)
    print_success "部署完成！"
    print_success "部署目录: $DEPLOY_DIR"
    print_success "部署大小: $DEPLOY_SIZE"
else
    print_error "部署验证失败: index.html 不存在"
    exit 1
fi

# 显示部署摘要
print_separator
print_success "✅ 部署成功！"
print_separator
echo -e "${GREEN}构建环境:${NC} ${BUILD_ENV}"
echo -e "${GREEN}构建产物:${NC} ${ADMIN_APP_DIR}/dist"
echo -e "${GREEN}部署位置:${NC} ${DEPLOY_DIR}"
echo -e "${GREEN}部署大小:${NC} ${DEPLOY_SIZE}"

if [ "$DO_BACKUP" = true ]; then
    echo -e "${GREEN}备份位置:${NC} ${BACKUP_PATH}"
fi

print_separator
print_info "重启nginx: docker restart nginx"
docker restart nginx
print_separator
