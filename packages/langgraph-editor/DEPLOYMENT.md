# LangGraph可视化编辑器 - 生产环境部署指南

## 概述

本指南详细说明如何将LangGraph可视化编辑器部署到生产环境,包括构建、配置、部署和监控。

---

## 目录

1. [部署前准备](#部署前准备)
2. [构建生产版本](#构建生产版本)
3. [Nginx部署](#nginx部署)
4. [Docker部署](#docker部署)
5. [Docker Compose部署](#docker-compose部署)
6. [云平台部署](#云平台部署)
7. [环境变量配置](#环境变量配置)
8. [HTTPS配置](#https配置)
9. [性能优化](#性能优化)
10. [监控和日志](#监控和日志)
11. [备份和恢复](#备份和恢复)
12. [故障排除](#故障排除)

---

## 部署前准备

### 1. 系统要求

**服务器配置**:
- CPU: 2核心以上
- 内存: 4GB以上
- 磁盘: 20GB以上可用空间
- 操作系统: Ubuntu 20.04+, CentOS 7+, 或 Windows Server 2016+

**软件依赖**:
- Node.js 16+ (构建使用)
- Nginx 1.18+ 或 Docker 20.10+
- OrientGPT后端服务

### 2. 网络要求

- 后端API可访问(通常为http://backend-host:5000)
- 如果使用CDN,确保静态资源可访问
- 开放端口: 80 (HTTP), 443 (HTTPS)

### 3. 域名和SSL证书

- 准备域名(例如: langgraph.example.com)
- 准备SSL证书(推荐使用Let's Encrypt)
- 配置DNS解析到服务器IP

---

## 构建生产版本

### 1. 克隆代码

```bash
git clone <repository-url>
cd langgraph-editor
```

### 2. 配置环境变量

创建 `.env.production` 文件:

```env
# 生产环境API地址
VITE_API_BASE_URL=https://api.example.com

# 其他配置
VITE_APP_TITLE=LangGraph可视化编辑器
VITE_APP_VERSION=1.0.0
```

### 3. 安装依赖

```bash
npm install --production
```

### 4. 构建

```bash
npm run build
```

构建完成后,生产文件位于 `dist/` 目录:

```
dist/
├── index.html
├── assets/
│   ├── index-[hash].js
│   ├── index-[hash].css
│   └── ...
└── favicon.ico
```

### 5. 验证构建

```bash
# 本地预览构建结果
npm run preview
```

访问 http://localhost:4173 验证构建正常。

---

## Nginx部署

### 1. 安装Nginx

**Ubuntu/Debian**:
```bash
sudo apt update
sudo apt install nginx
```

**CentOS/RHEL**:
```bash
sudo yum install epel-release
sudo yum install nginx
```

### 2. 复制构建文件

```bash
# 创建部署目录
sudo mkdir -p /var/www/langgraph-editor

# 复制构建文件
sudo cp -r dist/* /var/www/langgraph-editor/

# 设置权限
sudo chown -R www-data:www-data /var/www/langgraph-editor
sudo chmod -R 755 /var/www/langgraph-editor
```

### 3. 配置Nginx

创建配置文件 `/etc/nginx/sites-available/langgraph-editor`:

```nginx
server {
    listen 80;
    server_name langgraph.example.com;

    # 静态文件目录
    root /var/www/langgraph-editor;
    index index.html;

    # Gzip压缩
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript
               application/x-javascript application/xml+rss
               application/javascript application/json;

    # 前端路由支持
    location / {
        try_files $uri $uri/ /index.html;
    }

    # 静态资源缓存
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # API代理(可选)
    location /api {
        proxy_pass http://localhost:5000/api;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;

        # SSE流式响应支持
        proxy_buffering off;
        proxy_cache off;
    }

    # 安全头
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "no-referrer-when-downgrade" always;
}
```

### 4. 启用配置

```bash
# 创建符号链接
sudo ln -s /etc/nginx/sites-available/langgraph-editor /etc/nginx/sites-enabled/

# 测试配置
sudo nginx -t

# 重启Nginx
sudo systemctl restart nginx
```

### 5. 设置开机自启

```bash
sudo systemctl enable nginx
```

---

## Docker部署

### 1. 创建Dockerfile

在项目根目录创建 `Dockerfile`:

```dockerfile
# 阶段1: 构建
FROM node:18-alpine AS build

WORKDIR /app

# 复制依赖文件
COPY package*.json ./

# 安装依赖
RUN npm ci --only=production

# 复制源代码
COPY . .

# 构建
RUN npm run build

# 阶段2: 生产镜像
FROM nginx:alpine

# 复制构建文件
COPY --from=build /app/dist /usr/share/nginx/html

# 复制Nginx配置
COPY nginx.conf /etc/nginx/conf.d/default.conf

# 暴露端口
EXPOSE 80

# 健康检查
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget --quiet --tries=1 --spider http://localhost/ || exit 1

# 启动Nginx
CMD ["nginx", "-g", "daemon off;"]
```

### 2. 创建Nginx配置

创建 `nginx.conf`:

```nginx
server {
    listen 80;
    server_name localhost;

    root /usr/share/nginx/html;
    index index.html;

    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript
               application/x-javascript application/xml+rss
               application/javascript application/json;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # API代理配置(根据实际情况调整)
    location /api {
        proxy_pass http://orientgpt-backend:5000/api;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_buffering off;
        proxy_cache off;
    }
}
```

### 3. 构建Docker镜像

```bash
docker build -t langgraph-editor:1.0.0 .
```

### 4. 运行容器

```bash
docker run -d \
  --name langgraph-editor \
  -p 80:80 \
  --restart unless-stopped \
  langgraph-editor:1.0.0
```

### 5. 验证部署

```bash
# 查看容器状态
docker ps

# 查看日志
docker logs langgraph-editor

# 访问应用
curl http://localhost
```

---

## Docker Compose部署

### 1. 创建docker-compose.yml

```yaml
version: '3.8'

services:
  # 前端服务
  langgraph-editor:
    build:
      context: .
      dockerfile: Dockerfile
    container_name: langgraph-editor
    ports:
      - "80:80"
    environment:
      - VITE_API_BASE_URL=http://orientgpt-backend:5000/api
    depends_on:
      - orientgpt-backend
    restart: unless-stopped
    networks:
      - langgraph-network
    healthcheck:
      test: ["CMD", "wget", "--quiet", "--tries=1", "--spider", "http://localhost/"]
      interval: 30s
      timeout: 3s
      retries: 3
      start_period: 5s

  # 后端服务(示例,根据实际情况调整)
  orientgpt-backend:
    image: orientgpt:latest
    container_name: orientgpt-backend
    ports:
      - "5000:5000"
    environment:
      - DATABASE_URL=postgresql://user:password@db:5432/orientgpt
      - REDIS_URL=redis://redis:6379/0
    depends_on:
      - db
      - redis
    restart: unless-stopped
    networks:
      - langgraph-network

  # 数据库
  db:
    image: postgres:14-alpine
    container_name: orientgpt-db
    environment:
      - POSTGRES_USER=user
      - POSTGRES_PASSWORD=password
      - POSTGRES_DB=orientgpt
    volumes:
      - postgres_data:/var/lib/postgresql/data
    restart: unless-stopped
    networks:
      - langgraph-network

  # Redis缓存
  redis:
    image: redis:7-alpine
    container_name: orientgpt-redis
    restart: unless-stopped
    networks:
      - langgraph-network

networks:
  langgraph-network:
    driver: bridge

volumes:
  postgres_data:
```

### 2. 启动服务

```bash
# 构建并启动所有服务
docker-compose up -d

# 查看服务状态
docker-compose ps

# 查看日志
docker-compose logs -f

# 停止服务
docker-compose down

# 停止并删除数据
docker-compose down -v
```

---

## 云平台部署

### AWS (Amazon Web Services)

#### 使用S3 + CloudFront

1. **构建应用**
```bash
npm run build
```

2. **创建S3存储桶**
```bash
aws s3 mb s3://langgraph-editor
```

3. **上传构建文件**
```bash
aws s3 sync dist/ s3://langgraph-editor --delete
```

4. **配置S3为静态网站**
```bash
aws s3 website s3://langgraph-editor \
  --index-document index.html \
  --error-document index.html
```

5. **创建CloudFront分发**
- Origin Domain: langgraph-editor.s3.amazonaws.com
- Viewer Protocol Policy: Redirect HTTP to HTTPS
- Compress Objects Automatically: Yes

6. **配置自定义域名**
- 在Route 53创建A记录指向CloudFront
- 在CloudFront绑定SSL证书

### Azure

#### 使用Azure Static Web Apps

1. **安装Azure CLI**
```bash
npm install -g @azure/static-web-apps-cli
```

2. **部署**
```bash
swa deploy \
  --app-location "./" \
  --output-location "dist" \
  --api-location "" \
  --app-name "langgraph-editor"
```

### Google Cloud Platform

#### 使用Cloud Storage + Cloud CDN

1. **创建存储桶**
```bash
gsutil mb gs://langgraph-editor
```

2. **上传文件**
```bash
gsutil -m rsync -r dist/ gs://langgraph-editor
```

3. **设置公开访问**
```bash
gsutil iam ch allUsers:objectViewer gs://langgraph-editor
```

4. **配置Cloud CDN**
- 创建负载均衡器
- 添加后端存储桶
- 启用Cloud CDN

---

## 环境变量配置

### 开发环境 (.env.development)

```env
VITE_API_BASE_URL=http://localhost:5000/api
VITE_APP_TITLE=LangGraph编辑器 [开发]
VITE_ENABLE_DEBUG=true
```

### 测试环境 (.env.staging)

```env
VITE_API_BASE_URL=https://api-staging.example.com/api
VITE_APP_TITLE=LangGraph编辑器 [测试]
VITE_ENABLE_DEBUG=true
```

### 生产环境 (.env.production)

```env
VITE_API_BASE_URL=https://api.example.com/api
VITE_APP_TITLE=LangGraph可视化编辑器
VITE_ENABLE_DEBUG=false
VITE_SENTRY_DSN=https://xxx@sentry.io/xxx
```

### 构建时使用特定环境

```bash
# 开发环境
npm run dev

# 测试环境
npm run build -- --mode staging

# 生产环境
npm run build
```

---

## HTTPS配置

### 使用Let's Encrypt (免费SSL证书)

#### 1. 安装Certbot

**Ubuntu/Debian**:
```bash
sudo apt install certbot python3-certbot-nginx
```

**CentOS/RHEL**:
```bash
sudo yum install certbot python3-certbot-nginx
```

#### 2. 获取证书

```bash
sudo certbot --nginx -d langgraph.example.com
```

按提示完成配置,Certbot会自动修改Nginx配置。

#### 3. 自动续期

Certbot会自动创建续期计划,验证:

```bash
sudo certbot renew --dry-run
```

### 手动配置SSL证书

如果使用购买的SSL证书:

```nginx
server {
    listen 443 ssl http2;
    server_name langgraph.example.com;

    # SSL证书
    ssl_certificate /etc/ssl/certs/langgraph.example.com.crt;
    ssl_certificate_key /etc/ssl/private/langgraph.example.com.key;

    # SSL配置
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 10m;

    # HSTS
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;

    # 其他配置...
    root /var/www/langgraph-editor;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}

# HTTP重定向到HTTPS
server {
    listen 80;
    server_name langgraph.example.com;
    return 301 https://$server_name$request_uri;
}
```

---

## 性能优化

### 1. 资源压缩

**Gzip压缩** (已在Nginx配置中启用):
```nginx
gzip on;
gzip_vary on;
gzip_min_length 1024;
gzip_types text/plain text/css text/xml text/javascript
           application/x-javascript application/xml+rss
           application/javascript application/json;
```

**Brotli压缩** (更高压缩率):
```bash
# 安装Brotli模块
sudo apt install nginx-module-brotli
```

```nginx
load_module modules/ngx_http_brotli_filter_module.so;
load_module modules/ngx_http_brotli_static_module.so;

http {
    brotli on;
    brotli_comp_level 6;
    brotli_types text/plain text/css text/xml text/javascript
                 application/x-javascript application/xml+rss
                 application/javascript application/json;
}
```

### 2. 缓存策略

**浏览器缓存**:
```nginx
# 长期缓存(1年)
location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
}

# index.html不缓存
location = /index.html {
    add_header Cache-Control "no-cache, no-store, must-revalidate";
    add_header Pragma "no-cache";
    add_header Expires "0";
}
```

### 3. CDN加速

**使用CDN缓存静态资源**:

1. 将构建文件上传到CDN
2. 修改 `vite.config.ts`:

```typescript
export default defineConfig({
  base: 'https://cdn.example.com/langgraph-editor/',
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom'],
          'reactflow-vendor': ['reactflow'],
          'antd-vendor': ['antd'],
        }
      }
    }
  }
});
```

### 4. 代码分割

在 `vite.config.ts` 中配置:

```typescript
export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            return 'vendor';
          }
        }
      }
    },
    chunkSizeWarningLimit: 1000
  }
});
```

### 5. 预加载关键资源

在 `index.html` 中添加:

```html
<link rel="preconnect" href="https://api.example.com">
<link rel="dns-prefetch" href="https://api.example.com">
<link rel="preload" href="/assets/index-[hash].js" as="script">
```

---

## 监控和日志

### 1. Nginx访问日志

查看访问日志:
```bash
tail -f /var/log/nginx/access.log
```

自定义日志格式:
```nginx
log_format main_json escape=json '{'
    '"time_local":"$time_local",'
    '"remote_addr":"$remote_addr",'
    '"request":"$request",'
    '"status":$status,'
    '"body_bytes_sent":$body_bytes_sent,'
    '"http_referer":"$http_referer",'
    '"http_user_agent":"$http_user_agent",'
    '"request_time":$request_time'
'}';

access_log /var/log/nginx/access.log main_json;
```

### 2. 错误监控 (Sentry)

安装Sentry:
```bash
npm install @sentry/react @sentry/tracing
```

配置 `src/main.tsx`:
```typescript
import * as Sentry from "@sentry/react";

Sentry.init({
  dsn: import.meta.env.VITE_SENTRY_DSN,
  environment: import.meta.env.MODE,
  tracesSampleRate: 1.0,
});
```

### 3. 性能监控

**Google Analytics**:
```html
<script async src="https://www.googletagmanager.com/gtag/js?id=GA_MEASUREMENT_ID"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'GA_MEASUREMENT_ID');
</script>
```

**自定义性能监控**:
```typescript
// 监控页面加载时间
window.addEventListener('load', () => {
  const perfData = window.performance.timing;
  const pageLoadTime = perfData.loadEventEnd - perfData.navigationStart;
  console.log('Page load time:', pageLoadTime);
});
```

### 4. 健康检查

创建健康检查端点:

```nginx
location /health {
    access_log off;
    return 200 "OK\n";
    add_header Content-Type text/plain;
}
```

使用监控工具定期检查:
```bash
# 使用cron定时检查
*/5 * * * * curl -f http://localhost/health || systemctl restart nginx
```

---

## 备份和恢复

### 1. 备份策略

**自动备份脚本** (`backup.sh`):

```bash
#!/bin/bash
# LangGraph编辑器备份脚本

BACKUP_DIR="/backup/langgraph-editor"
DATE=$(date +%Y%m%d_%H%M%S)

# 创建备份目录
mkdir -p $BACKUP_DIR

# 备份静态文件
tar -czf $BACKUP_DIR/static_$DATE.tar.gz /var/www/langgraph-editor

# 备份Nginx配置
tar -czf $BACKUP_DIR/nginx_config_$DATE.tar.gz /etc/nginx/sites-available/langgraph-editor

# 保留最近30天的备份
find $BACKUP_DIR -name "*.tar.gz" -mtime +30 -delete

echo "Backup completed: $DATE"
```

设置定时备份:
```bash
# 添加到crontab
crontab -e

# 每天凌晨2点备份
0 2 * * * /path/to/backup.sh >> /var/log/backup.log 2>&1
```

### 2. 恢复流程

```bash
# 停止Nginx
sudo systemctl stop nginx

# 恢复静态文件
tar -xzf /backup/langgraph-editor/static_20250101_020000.tar.gz -C /

# 恢复Nginx配置
tar -xzf /backup/langgraph-editor/nginx_config_20250101_020000.tar.gz -C /

# 重启Nginx
sudo systemctl start nginx

# 验证
curl http://localhost
```

---

## 故障排除

### 1. 应用无法访问

**检查Nginx状态**:
```bash
sudo systemctl status nginx
sudo nginx -t
```

**检查端口占用**:
```bash
sudo netstat -tulpn | grep :80
```

**检查防火墙**:
```bash
# Ubuntu
sudo ufw status
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

# CentOS
sudo firewall-cmd --list-all
sudo firewall-cmd --add-service=http --permanent
sudo firewall-cmd --add-service=https --permanent
sudo firewall-cmd --reload
```

### 2. API请求失败

**检查API代理配置**:
```nginx
location /api {
    proxy_pass http://localhost:5000/api;
    # ...
}
```

**测试后端连接**:
```bash
curl http://localhost:5000/api/health
```

**查看Nginx错误日志**:
```bash
tail -f /var/log/nginx/error.log
```

### 3. 静态资源404

**检查文件权限**:
```bash
ls -la /var/www/langgraph-editor
sudo chown -R www-data:www-data /var/www/langgraph-editor
```

**检查Nginx配置**:
```nginx
root /var/www/langgraph-editor;
```

### 4. CORS错误

在Nginx配置中添加:
```nginx
add_header 'Access-Control-Allow-Origin' '*' always;
add_header 'Access-Control-Allow-Methods' 'GET, POST, PUT, DELETE, OPTIONS' always;
add_header 'Access-Control-Allow-Headers' 'Content-Type, Authorization' always;

if ($request_method = 'OPTIONS') {
    return 204;
}
```

### 5. 内存不足

**增加Nginx worker_connections**:
```nginx
events {
    worker_connections 4096;
}
```

**使用swap**:
```bash
sudo fallocate -l 2G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
```

---

## 安全检查清单

- [ ] 使用HTTPS (SSL/TLS)
- [ ] 配置HSTS
- [ ] 设置安全头(X-Frame-Options, X-Content-Type-Options等)
- [ ] 禁用目录浏览
- [ ] 限制请求速率(rate limiting)
- [ ] 配置WAF (Web Application Firewall)
- [ ] 定期更新依赖包
- [ ] 定期备份数据
- [ ] 监控异常流量
- [ ] 配置日志审计

---

## 维护建议

### 日常维护
- 每天检查日志
- 每周检查磁盘空间
- 每周检查Nginx状态

### 定期维护
- 每月更新系统补丁
- 每月检查SSL证书有效期
- 每季度进行性能测试
- 每年进行安全审计

### 应急预案
- 准备回滚脚本
- 保持最近3个版本的备份
- 建立故障通知机制
- 准备应急联系人列表

---

## 版本更新流程

1. **准备新版本**
```bash
git pull origin main
npm install
npm run build
```

2. **备份当前版本**
```bash
sudo cp -r /var/www/langgraph-editor /var/www/langgraph-editor.bak
```

3. **部署新版本**
```bash
sudo cp -r dist/* /var/www/langgraph-editor/
```

4. **验证部署**
```bash
curl http://localhost
```

5. **回滚(如果需要)**
```bash
sudo rm -rf /var/www/langgraph-editor
sudo mv /var/www/langgraph-editor.bak /var/www/langgraph-editor
sudo systemctl reload nginx
```

---

## 联系支持

如遇到部署问题,请联系:
- 邮箱: support@example.com
- 技术支持文档: https://docs.example.com
- GitHub Issues: https://github.com/your-org/langgraph-editor/issues

---

**版本**: v1.0.0
**最后更新**: 2025-10-01
