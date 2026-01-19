# LangGraph可视化编辑器 - 快速开始指南

## 📦 第一步: 安装依赖

打开终端,进入前端项目目录:

```bash
cd D:\Project\langgraph-editor
npm install
```

**预计安装时间**: 2-5分钟(取决于网络速度)

**如果遇到网络问题**,可以使用淘宝镜像:

```bash
npm install --registry=https://registry.npmmirror.com
```

## 🚀 第二步: 启动后端服务

前端需要连接到OrientGPT后端API。确保后端服务已启动:

```bash
cd D:\Project\orientgpt
python pilot/server/application.py
```

后端默认运行在: `http://localhost:5000`

## 💻 第三步: 启动前端开发服务器

在新的终端窗口中:

```bash
cd D:\Project\langgraph-editor
npm run dev
```

看到以下输出表示启动成功:

```
  VITE v5.0.8  ready in 500 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

## 🌐 第四步: 访问应用

打开浏览器访问: **http://localhost:5173**

你将看到LangGraph可视化编辑器的Graph列表页面。

## ✅ 功能测试清单

### 1. Graph列表页 (/)
- [ ] 查看空列表或已有Graph列表
- [ ] 点击"创建 Graph"按钮进入编辑器
- [ ] 搜索功能测试(如果有数据)
- [ ] 分页功能测试(如果有数据)

### 2. Graph编辑器 (/graphs/create)
- [ ] 从左侧节点面板拖拽节点到画布中央
- [ ] 拖拽多个不同类型的节点
- [ ] 连接两个节点(点击第一个节点的下方圆点,拖动到第二个节点的上方圆点)
- [ ] 点击节点,右侧属性面板显示配置项
- [ ] 点击"保存"按钮,输入Graph名称,创建Graph
- [ ] 创建成功后自动跳转到编辑模式

### 3. Graph编辑器 (/graphs/:id/edit)
- [ ] 从列表页点击"编辑"进入
- [ ] 查看已保存的节点和连线
- [ ] 添加新节点
- [ ] 修改后点击"保存"按钮更新

### 4. 节点类型测试
测试所有7种节点类型的拖拽和配置:

- [ ] **InputNode** (输入节点) - 配置input_key
- [ ] **OutputNode** (输出节点) - 配置output_key
- [ ] **LLMNode** (LLM节点) - 配置model_name, temperature, max_tokens
- [ ] **VectorSearchNode** (向量检索) - 配置知识库、top_k、score_threshold
- [ ] **ToolCallNode** (工具调用) - 配置tool_name
- [ ] **ConditionalNode** (条件分支) - 配置condition_key, operator, value
- [ ] **MergeNode** (合并节点) - 配置merge_keys

## 🐛 常见问题排查

### 问题1: npm install失败

**错误信息**: `npm ERR! network request failed`

**解决方案**:
1. 检查网络连接
2. 使用淘宝镜像: `npm install --registry=https://registry.npmmirror.com`
3. 清除npm缓存: `npm cache clean --force`

### 问题2: 端口被占用

**错误信息**: `Port 5173 is already in use`

**解决方案**:
1. 修改`vite.config.ts`中的端口号:
```typescript
server: {
  port: 5174, // 改为其他端口
}
```

### 问题3: API请求失败

**错误信息**: 浏览器控制台显示 `Failed to fetch` 或 `Network Error`

**解决方案**:
1. 确认后端服务已启动: `http://localhost:5000/docs` 应该可以访问
2. 检查`.env`文件中的`VITE_API_BASE_URL`配置
3. 检查浏览器控制台Network标签,查看具体请求错误

### 问题4: 页面空白

**解决方案**:
1. 打开浏览器开发者工具(F12)
2. 查看Console标签中的错误信息
3. 检查是否有TypeScript编译错误
4. 重启开发服务器: `Ctrl+C` 然后重新 `npm run dev`

### 问题5: 节点拖拽不生效

**解决方案**:
1. 检查浏览器控制台是否有JavaScript错误
2. 确认从节点面板拖拽(而不是点击)
3. 确认拖拽到画布的白色区域

## 📝 开发模式下的文件监听

Vite开发服务器支持热更新(HMR),修改代码后浏览器会自动刷新:

- 修改`.tsx`文件 → 组件热更新
- 修改`.css`文件 → 样式热更新
- 修改`types/*.ts`文件 → 页面重新加载

## 🏗️ 构建生产版本

开发完成后,构建生产版本:

```bash
npm run build
```

构建产物位于`dist/`目录,可以部署到任何静态服务器(Nginx、CDN等)。

### 部署到Nginx示例

```nginx
server {
    listen 80;
    server_name langgraph-editor.example.com;

    root /var/www/langgraph-editor/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api {
        proxy_pass http://localhost:5000/api;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
    }
}
```

## 📚 相关文档

- [DEVELOPMENT.md](./DEVELOPMENT.md) - 开发指南
- [README.md](./README.md) - 项目说明
- [LANGGRAPH_FRONTEND_DESIGN.md](../orientgpt/LANGGRAPH_FRONTEND_DESIGN.md) - 设计文档
- [OrientGPT后端文档](http://localhost:5000/docs) - API文档

## 🎉 成功标志

如果你能完成以下操作,说明前端已经成功运行:

1. ✅ 访问 http://localhost:5173 看到Graph列表页
2. ✅ 点击"创建 Graph"进入编辑器
3. ✅ 从左侧拖拽一个"输入节点"到画布
4. ✅ 再拖拽一个"LLM调用"节点到画布
5. ✅ 连接两个节点(从输入节点的下方圆点拖动到LLM节点的上方圆点)
6. ✅ 点击LLM节点,右侧显示配置面板
7. ✅ 点击"保存"按钮,输入名称"测试Graph",成功创建
8. ✅ 返回列表页,看到刚创建的"测试Graph"

恭喜! 🎊 前端已经成功运行并集成后端API!

---

**文档版本**: v1.0
**最后更新**: 2025-10-01
