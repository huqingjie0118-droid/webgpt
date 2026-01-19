# Admin 应用部署脚本使用指南

## 快速开始

### 基本用法

```bash
# 生产环境构建并部署（默认）
./deploy-admin.sh

# 开发环境构建并部署
./deploy-admin.sh -e dev

# 测试环境构建并部署
./deploy-admin.sh -e stage
```

### 带备份的部署

```bash
# 部署前自动备份旧文件
./deploy-admin.sh -b

# 生产环境 + 备份
./deploy-admin.sh -e prod -b
```

### 清理后重新构建

```bash
# 清理旧的 dist 文件后重新构建
./deploy-admin.sh -c

# 清理 + 备份 + 生产环境
./deploy-admin.sh -c -b -e prod
```

### 仅部署（跳过构建）

```bash
# 使用现有的 dist 文件直接部署
./deploy-admin.sh -s

# 跳过构建 + 备份
./deploy-admin.sh -s -b
```

## 参数说明

| 参数 | 长格式 | 说明 | 示例 |
|------|--------|------|------|
| `-e` | `--env` | 指定构建环境 (dev/prod/stage) | `-e prod` |
| `-b` | `--backup` | 部署前备份旧文件 | `-b` |
| `-c` | `--clean` | 清理旧的构建文件 | `-c` |
| `-s` | `--skip-build` | 跳过构建，仅部署 | `-s` |
| `-h` | `--help` | 显示帮助信息 | `-h` |

## 构建环境说明

### dev（开发环境）
- 构建命令：`npm run build:admin`
- 配置文件：`.env.devlopment`
- 用途：开发测试

### prod（生产环境）
- 构建命令：`npm run build:prod:admin`
- 配置文件：`.env.prodution`
- 用途：生产部署（默认）

### stage（预发布环境）
- 构建命令：`npm run build:stage:admin`
- 配置文件：`.env.test`
- 用途：预发布测试

## 目录结构

```
webgpt/
├── deploy-admin.sh              # 主部署脚本
├── quick-deploy-*.sh            # 快捷脚本（见下方）
└── packages/
    └── admin-app/
        └── dist/                # 构建产物

nginx/
└── html/
    ├── web-admin/               # 部署目录
    └── web-admin-backup/        # 备份目录
        ├── 20251216_120000/     # 备份时间戳
        ├── 20251216_143000/
        └── ...（最多保留5个）
```

## 工作流程

1. **检查目录** - 验证所有必要目录存在
2. **清理（可选）** - 删除旧的 dist 文件
3. **构建应用** - 执行 npm 构建命令
4. **验证构建** - 检查构建产物是否正确
5. **备份（可选）** - 备份当前部署的文件
6. **部署** - 复制构建产物到 nginx/html/web-admin

## 常见场景

### 场景 1：日常开发部署

```bash
# 快速部署开发版本
./deploy-admin.sh -e dev
```

### 场景 2：生产发布

```bash
# 清理 + 备份 + 生产构建 + 部署
./deploy-admin.sh -c -b -e prod
```

### 场景 3：紧急修复

```bash
# 使用已构建的文件快速部署 + 备份
./deploy-admin.sh -s -b
```

### 场景 4：验证构建

```bash
# 仅构建，不部署
cd /home/clark/project/webgpt
npm run build:prod:admin

# 检查构建产物
ls -lh packages/admin-app/dist/
```

### 场景 5：回滚部署

```bash
# 1. 查看备份
ls -lt /home/clark/project/nginx/html/web-admin-backup/

# 2. 手动恢复
cp -r /home/clark/project/nginx/html/web-admin-backup/20251216_120000/* \
      /home/clark/project/nginx/html/web-admin/
```

## 快捷脚本

为了方便使用，可以创建以下快捷脚本：

### quick-deploy-dev.sh
```bash
#!/bin/bash
./deploy-admin.sh -e dev
```

### quick-deploy-prod.sh
```bash
#!/bin/bash
./deploy-admin.sh -c -b -e prod
```

### quick-deploy-only.sh
```bash
#!/bin/bash
./deploy-admin.sh -s -b
```

使用方法：
```bash
chmod +x quick-deploy-*.sh
./quick-deploy-prod.sh
```

## 故障排查

### 问题 1：构建失败

```bash
# 检查 Node 版本
node -v  # 应该是 24.4.0

# 重新安装依赖
cd /home/clark/project/webgpt
npm install

# 手动构建测试
npm run build:prod:admin
```

### 问题 2：部署后页面空白

```bash
# 检查 nginx 配置
cat /home/clark/project/nginx/nginx.conf

# 检查部署文件
ls -la /home/clark/project/nginx/html/web-admin/

# 检查 nginx 日志
docker-compose logs nginx
```

### 问题 3：权限问题

```bash
# 添加执行权限
chmod +x deploy-admin.sh

# 检查目录权限
ls -la /home/clark/project/nginx/html/
```

### 问题 4：备份过多占用空间

```bash
# 手动清理旧备份（脚本自动保留最近5个）
rm -rf /home/clark/project/nginx/html/web-admin-backup/旧时间戳/
```

## 注意事项

1. **备份策略**：脚本自动保留最近 5 个备份，更早的会被清理
2. **磁盘空间**：确保有足够空间存储构建产物和备份
3. **构建时间**：生产构建可能需要 2-5 分钟
4. **Nginx 重启**：部署后可能需要重启 nginx 清除缓存
5. **环境变量**：确保 `.env.*` 文件配置正确

## 集成 CI/CD

### GitHub Actions 示例

```yaml
name: Deploy Admin App

on:
  push:
    branches: [ main ]
    paths:
      - 'webgpt/packages/admin-app/**'

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Setup Node.js
        uses: actions/setup-node@v2
        with:
          node-version: '24.4.0'
      - name: Build and Deploy
        run: |
          cd webgpt
          ./deploy-admin.sh -e prod -b
```

## 相关文档

- [项目 README](../README.md)
- [Admin App 开发指南](packages/admin-app/README.md)
- [Nginx 配置说明](../nginx/README.md)

## 更新日志

### v1.0.0 (2025-12-16)
- ✅ 初始版本
- ✅ 支持多环境构建（dev/prod/stage）
- ✅ 自动备份功能（保留最近5个）
- ✅ 清理旧构建选项
- ✅ 跳过构建选项
- ✅ 彩色输出和详细日志
- ✅ 错误处理和验证

## 贡献者

- 胡庆杰 - 初始实现
