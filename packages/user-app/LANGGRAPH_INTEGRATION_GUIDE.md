# LangGraph编辑器集成到WebGPT User-App 指南

## 概述

本指南说明如何将独立的React LangGraph编辑器集成到Vue 2的WebGPT User-App中。

## 集成方案

采用**iframe嵌入**方案,具有以下优势:
- 技术栈隔离(React和Vue 2互不干扰)
- 样式隔离(无CSS冲突)
- 独立部署和更新
- 通过postMessage实现通信

---

## 文件清单

### 新增Vue组件

1. **LangGraphManage.vue** - 工作流管理页面
   - 路径: `src/components/centerInlet/LangGraphManage.vue`
   - 功能: 列表展示、搜索、删除、跳转编辑

2. **LangGraphEditor.vue** - 编辑器嵌入页面
   - 路径: `src/components/centerInlet/LangGraphEditor.vue`
   - 功能: iframe嵌入React编辑器、全屏、刷新

### 修改的文件

1. **router/index.js**
   - 添加了2个新路由:
     - `/langGraphManage` - 工作流管理
     - `/langGraphEditor` - 工作流编辑器

---

## 部署步骤

### 步骤1: 构建LangGraph编辑器

```bash
# 进入LangGraph编辑器目录
cd D:\Project\langgraph-editor

# 配置生产环境变量
echo "VITE_API_BASE_URL=http://localhost:5000/api" > .env.production

# 构建生产版本
npm run build

# 构建结果在 dist/ 目录
```

### 步骤2: 部署LangGraph编辑器

**方案A: 开发环境(独立运行)**

在LangGraph编辑器目录单独运行:

```bash
cd D:\Project\langgraph-editor
npm run dev
# 运行在 http://localhost:5173
```

在user-app中会自动通过iframe访问 `http://localhost:5173`

**方案B: 生产环境(集成部署)**

将构建文件复制到webgpt的public目录:

```bash
# Windows
xcopy /E /I D:\Project\langgraph-editor\dist D:\Project\webgpt\packages\user-app\public\langgraph-editor

# Linux/Mac
cp -r D:/Project/langgraph-editor/dist D:/Project/webgpt/packages/user-app/public/langgraph-editor
```

然后修改 `LangGraphEditor.vue` 中的 `baseEditorUrl`:

```javascript
baseEditorUrl() {
  if (process.env.NODE_ENV === 'development') {
    return 'http://localhost:5173';
  }
  // 生产环境访问同域名下的子目录
  return window.location.origin + '/langgraph-editor';
}
```

### 步骤3: 启动User-App

```bash
cd D:\Project\webgpt\packages\user-app
npm run dev
```

---

## 访问路径

启动后,可通过以下路径访问:

1. **工作流管理页面**:
   - URL: `http://localhost:8080/#/langGraphManage`
   - 功能: 查看、编辑、删除工作流

2. **工作流编辑器**:
   - URL: `http://localhost:8080/#/langGraphEditor`
   - 功能: 创建、编辑工作流

---

## iframe通信机制

### 从React编辑器发送消息到Vue

在LangGraph编辑器中添加以下代码(src/utils/iframeMessaging.ts):

```typescript
export const sendMessageToParent = (type: string, data: any) => {
  if (window.parent !== window) {
    window.parent.postMessage({ type, data }, '*');
  }
};

// 使用示例
import { sendMessageToParent } from '@/utils/iframeMessaging';

// 保存成功时
sendMessageToParent('GRAPH_SAVED', {
  id: graphId,
  name: graphName,
});

// 删除成功时
sendMessageToParent('GRAPH_DELETED', {
  id: graphId,
});

// 错误时
sendMessageToParent('ERROR', {
  message: '保存失败',
});
```

### Vue接收消息

已在 `LangGraphEditor.vue` 中实现:

```javascript
handleIframeMessage(event) {
  const { type, data } = event.data;

  switch (type) {
    case 'GRAPH_SAVED':
      this.$message.success('工作流保存成功');
      break;
    case 'GRAPH_DELETED':
      this.$message.success('工作流删除成功');
      break;
    case 'ERROR':
      this.$message.error(data.message);
      break;
  }
}
```

---

## 路由参数传递

### 创建新工作流

```javascript
this.$router.push({
  path: '/langGraphEditor',
  query: { mode: 'create' }
});
```

编辑器URL: `http://localhost:5173?mode=create`

### 编辑已有工作流

```javascript
this.$router.push({
  path: '/langGraphEditor',
  query: {
    graphId: 'graph123',
    mode: 'edit'
  }
});
```

编辑器URL: `http://localhost:5173?graphId=graph123&mode=edit`

### 查看工作流

```javascript
this.$router.push({
  path: '/langGraphEditor',
  query: {
    graphId: 'graph123',
    mode: 'view'
  }
});
```

编辑器URL: `http://localhost:5173?graphId=graph123&mode=view`

---

## 导航菜单集成

需要在user-app的导航菜单中添加入口。查找菜单配置文件(通常在 `src/views/Home.vue` 或 `src/components/layout/` 目录下),添加:

```javascript
{
  name: 'LangGraph工作流',
  path: '/langGraphManage',
  icon: 'el-icon-s-operation'
}
```

---

## 常见问题

### Q1: iframe显示空白

**原因**: LangGraph编辑器未启动或URL配置错误

**解决方案**:
1. 确认LangGraph编辑器已启动(开发环境)
2. 检查浏览器控制台是否有CORS错误
3. 验证 `baseEditorUrl` 配置正确

### Q2: CORS错误

**原因**: 跨域资源共享被阻止

**解决方案**:

开发环境:在LangGraph编辑器的 `vite.config.ts` 中添加:

```typescript
export default defineConfig({
  server: {
    cors: true,
    headers: {
      'Access-Control-Allow-Origin': '*',
    }
  }
});
```

生产环境:使用同域名部署(方案B)

### Q3: postMessage不工作

**原因**: origin验证失败

**解决方案**:

在 `LangGraphEditor.vue` 中暂时放宽验证:

```javascript
handleIframeMessage(event) {
  // 开发环境暂时允许所有来源
  // if (event.origin !== this.baseEditorUrl) {
  //   return;
  // }

  const { type, data } = event.data;
  // ...
}
```

### Q4: API请求失败

**原因**: API地址配置错误

**解决方案**:

确保LangGraph编辑器的 `.env` 配置正确:

```env
# 开发环境
VITE_API_BASE_URL=http://localhost:5000/api

# 生产环境
VITE_API_BASE_URL=https://your-domain.com/api
```

---

## 生产部署

### 使用Nginx反向代理

```nginx
server {
    listen 80;
    server_name your-domain.com;

    # User-App
    location / {
        root /var/www/webgpt/user-app;
        try_files $uri $uri/ /index.html;
    }

    # LangGraph编辑器
    location /langgraph-editor {
        alias /var/www/langgraph-editor;
        try_files $uri $uri/ /langgraph-editor/index.html;
    }

    # API代理
    location /api {
        proxy_pass http://localhost:5000/api;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### 使用Docker Compose

```yaml
version: '3.8'

services:
  user-app:
    image: webgpt-user-app:latest
    ports:
      - "8080:80"
    volumes:
      - ./langgraph-editor/dist:/usr/share/nginx/html/langgraph-editor
    depends_on:
      - backend

  backend:
    image: orientgpt:latest
    ports:
      - "5000:5000"
```

---

## 测试清单

- [ ] 访问 `/langGraphManage` 页面正常显示
- [ ] 点击"创建工作流"跳转到编辑器
- [ ] 编辑器iframe加载正常
- [ ] 可以拖拽节点创建工作流
- [ ] 保存工作流成功
- [ ] 返回管理页面,工作流出现在列表中
- [ ] 点击"编辑"按钮,正确加载工作流
- [ ] 点击"删除"按钮,确认删除成功
- [ ] 全屏功能正常
- [ ] 刷新功能正常
- [ ] postMessage通信正常

---

## 维护和升级

### 更新LangGraph编辑器

1. 修改LangGraph编辑器代码
2. 重新构建: `npm run build`
3. 复制dist到user-app/public (生产环境)
4. 清除浏览器缓存测试

### 回滚

保留上一版本的构建文件:

```bash
# 备份当前版本
cp -r public/langgraph-editor public/langgraph-editor.backup

# 如需回滚
rm -rf public/langgraph-editor
mv public/langgraph-editor.backup public/langgraph-editor
```

---

## 性能优化

1. **启用Gzip压缩** (已在LangGraph编辑器构建中配置)
2. **CDN加速**: 将构建文件上传到CDN
3. **懒加载**: 仅在访问 `/langGraphManage` 时加载组件
4. **缓存策略**: 设置静态资源长期缓存

---

## 联系和支持

如遇到集成问题:
1. 查看浏览器控制台错误
2. 检查网络请求(F12 -> Network)
3. 参考TROUBLESHOOTING.md
4. 提交Issue到GitHub

---

**版本**: v1.0.0
**最后更新**: 2025-10-01
