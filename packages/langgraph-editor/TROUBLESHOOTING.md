# LangGraph可视化编辑器 - 故障排除指南

## 概述

本指南涵盖LangGraph可视化编辑器使用过程中可能遇到的常见问题及解决方案。

---

## 目录

1. [安装问题](#安装问题)
2. [启动问题](#启动问题)
3. [界面问题](#界面问题)
4. [节点操作问题](#节点操作问题)
5. [连线问题](#连线问题)
6. [属性配置问题](#属性配置问题)
7. [保存加载问题](#保存加载问题)
8. [执行问题](#执行问题)
9. [API问题](#api问题)
10. [性能问题](#性能问题)
11. [浏览器兼容性](#浏览器兼容性)
12. [部署问题](#部署问题)

---

## 安装问题

### 问题1: npm install失败

**症状**:
```
npm ERR! code ECONNREFUSED
npm ERR! errno ECONNREFUSED
npm ERR! FetchError: request to https://registry.npmjs.org failed
```

**原因**: 网络连接问题或npm镜像源访问受限

**解决方案**:

1. 使用淘宝镜像:
```bash
npm install --registry=https://registry.npmmirror.com
```

2. 或永久设置镜像源:
```bash
npm config set registry https://registry.npmmirror.com
npm install
```

3. 检查网络连接:
```bash
ping registry.npmjs.org
```

---

### 问题2: Node.js版本不兼容

**症状**:
```
error @vitejs/plugin-react@4.0.0: The engine "node" is incompatible with this module
```

**原因**: Node.js版本低于要求(需要>=16)

**解决方案**:

1. 检查当前版本:
```bash
node --version
```

2. 升级Node.js:
   - 访问 https://nodejs.org 下载最新LTS版本
   - 或使用nvm管理:
```bash
# 安装nvm
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash

# 安装Node 18
nvm install 18
nvm use 18
```

3. 重新安装依赖:
```bash
rm -rf node_modules package-lock.json
npm install
```

---

### 问题3: 安装速度极慢

**症状**: npm install执行数分钟仍未完成

**解决方案**:

1. 使用cnpm:
```bash
npm install -g cnpm --registry=https://registry.npmmirror.com
cnpm install
```

2. 使用yarn:
```bash
npm install -g yarn
yarn install
```

3. 清除npm缓存:
```bash
npm cache clean --force
npm install
```

---

### 问题4: 权限错误 (Windows)

**症状**:
```
EPERM: operation not permitted
```

**解决方案**:

1. 以管理员身份运行命令提示符
2. 或禁用实时防病毒扫描(临时)
3. 将项目目录添加到杀毒软件白名单

---

### 问题5: 权限错误 (Linux/Mac)

**症状**:
```
EACCES: permission denied
```

**解决方案**:

1. 不要使用sudo安装全局包
2. 修复npm权限:
```bash
mkdir ~/.npm-global
npm config set prefix '~/.npm-global'
echo 'export PATH=~/.npm-global/bin:$PATH' >> ~/.bashrc
source ~/.bashrc
```

3. 使用nvm管理Node.js(推荐)

---

## 启动问题

### 问题6: npm run dev失败

**症状**:
```
sh: vite: command not found
```

**原因**: 依赖未安装或安装不完整

**解决方案**:
```bash
npm install
npm run dev
```

---

### 问题7: 端口被占用

**症状**:
```
Error: Port 5173 is already in use
```

**解决方案**:

1. 查找占用端口的进程:
```bash
# Windows
netstat -ano | findstr :5173
taskkill /PID <PID> /F

# Linux/Mac
lsof -i :5173
kill -9 <PID>
```

2. 或修改端口:
编辑 `vite.config.ts`:
```typescript
export default defineConfig({
  server: {
    port: 3000, // 修改为其他端口
  }
});
```

---

### 问题8: 后端服务未启动

**症状**:
启动脚本提示 "请确保后端服务已启动"

**解决方案**:

1. 启动OrientGPT后端:
```bash
cd D:\Project\orientgpt
python pilot/server/application.py
```

2. 验证后端可访问:
```bash
curl http://localhost:5000/health
```

3. 检查后端日志:
```bash
tail -f logs/application.log
```

---

### 问题9: 白屏或空白页面

**症状**: 浏览器打开后显示空白页面

**解决方案**:

1. 检查浏览器控制台错误(F12)
2. 清除浏览器缓存:
   - Chrome: Ctrl+Shift+Delete
   - 选择"缓存的图片和文件"
   - 清除数据
3. 重启开发服务器:
```bash
# Ctrl+C停止服务
npm run dev
```

---

## 界面问题

### 问题10: 界面显示混乱

**症状**: 节点面板、画布、属性面板位置错乱

**解决方案**:

1. 刷新页面: F5或Ctrl+R
2. 清除浏览器缓存
3. 调整浏览器窗口大小
4. 检查浏览器缩放比例(应为100%)

---

### 问题11: 节点面板不显示

**症状**: 左侧节点面板空白或不显示

**解决方案**:

1. 检查控制台错误
2. 验证 `NODE_TEMPLATES` 配置正确:
```typescript
// src/types/node.ts
export const NODE_TEMPLATES = [
  { type: 'input', label: '输入节点', ... },
  // ...
];
```

3. 重启开发服务器

---

### 问题12: 中文显示为乱码

**症状**: 界面中文字符显示为方框或乱码

**解决方案**:

1. 检查 `src/main.tsx` 中的locale配置:
```typescript
import zhCN from 'antd/es/locale/zh_CN';

<ConfigProvider locale={zhCN}>
  <App />
</ConfigProvider>
```

2. 确保文件编码为UTF-8
3. 检查浏览器字符编码设置

---

### 问题13: 图标不显示

**症状**: 节点图标显示为空白或占位符

**解决方案**:

1. 检查Ant Design图标导入:
```typescript
import { ApiOutlined } from '@ant-design/icons';
```

2. 确保 `@ant-design/icons` 已安装:
```bash
npm install @ant-design/icons
```

3. 清除缓存并重启

---

## 节点操作问题

### 问题14: 节点无法拖拽

**症状**: 从节点面板拖拽节点到画布无反应

**解决方案**:

1. 检查 `NodePanel` 配置:
```typescript
<div
  draggable
  onDragStart={(event) => onDragStart(event, nodeTemplate.type)}
>
  {nodeTemplate.label}
</div>
```

2. 检查 `onDrop` 事件处理:
```typescript
const onDrop = useCallback((event: React.DragEvent) => {
  event.preventDefault();
  const type = event.dataTransfer.getData('application/reactflow');
  // ...
});
```

3. 清除浏览器缓存

---

### 问题15: 节点删除不生效

**症状**: 选中节点按Delete键,节点未删除

**解决方案**:

1. 确保节点已选中(节点高亮)
2. 检查 `deleteKeyCode` 配置:
```typescript
<ReactFlow
  nodes={nodes}
  edges={edges}
  onNodesDelete={onNodesDelete}
  deleteKeyCode="Delete"
/>
```

3. 验证 `onNodesDelete` 回调:
```typescript
const onNodesDelete = useCallback(
  (deletedNodes: CustomNode[]) => {
    deletedNodes.forEach((node) => {
      deleteNode(node.id);
    });
  },
  [deleteNode]
);
```

4. 检查浏览器焦点是否在画布上(点击画布空白处)

---

### 问题16: 节点ID冲突

**症状**:
```
Warning: Encountered two children with the same key
```

**原因**: 节点ID重复

**解决方案**:

1. 确保使用唯一ID生成:
```typescript
const newNodeId = `${type}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
```

2. 检查加载的Graph配置中是否有重复ID
3. 重新保存Graph

---

### 问题17: 节点位置错乱

**症状**: 节点拖拽后位置跳动或错位

**解决方案**:

1. 禁用网格对齐(如果启用):
```typescript
<ReactFlow
  snapToGrid={false}
/>
```

2. 检查坐标转换:
```typescript
const position = reactFlowInstance.project({
  x: event.clientX,
  y: event.clientY,
});
```

3. 刷新页面重置画布状态

---

## 连线问题

### 问题18: 无法创建连线

**症状**: 拖拽节点端点无法连接

**解决方案**:

1. 确保使用正确的端点:
   - 从输出端点(底部)拖出
   - 连接到输入端点(顶部)

2. 检查Handle配置:
```typescript
<Handle type="source" position={Position.Bottom} />
<Handle type="target" position={Position.Top} />
```

3. 检查连线验证规则:
```typescript
const isValidConnection = useCallback((connection: Connection) => {
  // 不允许自循环
  if (connection.source === connection.target) {
    return false;
  }
  return true;
}, []);

<ReactFlow
  isValidConnection={isValidConnection}
/>
```

---

### 问题19: 连线删除失败

**症状**: 选中连线按Delete键无反应

**解决方案**:

1. 确保连线已选中(连线变粗或变色)
2. 检查 `onEdgesDelete` 回调:
```typescript
const onEdgesDelete = useCallback(
  (deletedEdges: Edge[]) => {
    deletedEdges.forEach((edge) => {
      deleteEdge(edge.source, edge.target);
    });
  },
  [deleteEdge]
);

<ReactFlow
  onEdgesDelete={onEdgesDelete}
  deleteKeyCode="Delete"
/>
```

---

### 问题20: 连线显示错乱

**症状**: 连线位置不正确或重叠

**解决方案**:

1. 刷新页面
2. 点击画布 "适应画布" 按钮
3. 重新加载Graph配置
4. 检查节点坐标是否正确

---

## 属性配置问题

### 问题21: 属性面板不更新

**症状**: 选中节点后,属性面板不显示或显示错误配置

**解决方案**:

1. 检查 `onNodeClick` 事件:
```typescript
const onNodeClick = useCallback((_: React.MouseEvent, node: Node) => {
  setSelectedNode(node);
}, []);
```

2. 检查PropertyPanel接收props:
```typescript
<PropertyPanel
  selectedNode={selectedNode}
  onNodeUpdate={handleNodeUpdate}
/>
```

3. 刷新页面

---

### 问题22: 属性修改不保存

**症状**: 修改节点属性后,配置未更新

**解决方案**:

1. 检查 `handleConfigChange` 实现:
```typescript
const handleConfigChange = (key: string, value: any) => {
  const newConfig = { ...selectedNode.data.config, [key]: value };
  updateNode(selectedNode.id, { config: newConfig });
};
```

2. 验证onChange绑定:
```typescript
<Input
  value={config.model_name}
  onChange={(e) => handleConfigChange('model_name', e.target.value)}
/>
```

3. 检查Zustand store的updateNode实现

---

### 问题23: 下拉选项不显示

**症状**: 知识库下拉框空白或无选项

**原因**: 知识库列表未从后端加载

**解决方案**:

1. 检查API调用:
```typescript
useEffect(() => {
  fetchKnowledgeBases().then(setKnowledgeBases);
}, []);
```

2. 验证后端接口:
```bash
curl http://localhost:5000/api/knowledge/list
```

3. 检查网络请求(F12 -> Network)
4. 查看控制台错误信息

---

### 问题24: 滑块值不更新

**症状**: 拖动Temperature滑块,显示值不变

**解决方案**:

1. 检查滑块配置:
```typescript
<Slider
  min={0}
  max={1}
  step={0.1}
  value={config.temperature || 0.7}
  onChange={(value) => handleConfigChange('temperature', value)}
/>
```

2. 确保 `value` 是受控属性
3. 检查 `onChange` 回调是否触发

---

## 保存加载问题

### 问题25: 保存Graph失败

**症状**:
```
Error: Failed to save graph
Network Error
```

**原因**: 后端API不可访问或配置错误

**解决方案**:

1. 检查后端服务状态:
```bash
curl http://localhost:5000/api/health
```

2. 验证API URL配置:
```env
# .env
VITE_API_BASE_URL=http://localhost:5000/api
```

3. 检查网络请求详情(F12 -> Network):
   - 请求URL是否正确
   - 请求体数据是否完整
   - 响应状态码和错误信息

4. 查看后端日志:
```bash
tail -f logs/application.log
```

---

### 问题26: 加载Graph后节点丢失

**症状**: 加载Graph后,画布上只显示部分节点或无节点

**原因**: 数据转换错误或配置不完整

**解决方案**:

1. 检查 `convertToReactFlowElements` 实现:
```typescript
export const convertToReactFlowNodes = (graphNodes: GraphNode[]): Node[] => {
  return graphNodes.map((node) => ({
    id: node.id,
    type: node.type,
    position: node.position,
    data: {
      label: node.label || node.type,
      config: node.config || {},
    },
  }));
};
```

2. 验证后端返回的数据格式:
```json
{
  "nodes": [
    {
      "id": "input_1",
      "type": "input",
      "position": {"x": 100, "y": 100},
      "config": {}
    }
  ],
  "edges": []
}
```

3. 检查控制台错误
4. 使用 `console.log` 调试数据流

---

### 问题27: GraphEdge字段错误

**症状**:
```
Error: Invalid edge format
```

**原因**: edge字段名称不匹配(target vs to)

**解决方案**:

1. 确保使用正确的字段名:
```typescript
// 正确
export const convertFromReactFlowEdges = (edges: Edge[]): GraphEdge[] => {
  return edges.map((edge) => ({
    from: edge.source,
    to: edge.target,  // 使用 'to', 不是 'target'
    condition: edge.label as string | undefined,
  }));
};
```

2. 检查后端GraphEdge定义
3. 更新代码并重新保存Graph

---

### 问题28: Graph列表为空

**症状**: 点击加载Graph,列表无内容

**解决方案**:

1. 验证API调用:
```bash
curl -X POST http://localhost:5000/api/langgraph/graph/list \
  -H "Content-Type: application/json" \
  -d '{"owner": "user1"}'
```

2. 检查数据库:
```sql
SELECT * FROM graph_config;
```

3. 确认owner参数正确:
```typescript
const response = await graphApi.listGraphs({
  owner: currentUser,
});
```

---

## 执行问题

### 问题29: Graph执行失败

**症状**:
```
Error: Graph execution failed
```

**可能原因**:
1. Graph配置无效
2. 节点配置缺失
3. 后端执行异常

**解决方案**:

1. 先验证Graph配置:
```typescript
const validation = await graphApi.validateGraph(graphConfig);
if (!validation.valid) {
  console.error(validation.errors);
}
```

2. 检查必需配置:
   - InputNode: input_field
   - LLMNode: model_name
   - VectorSearchNode: knowledge_spaces

3. 查看后端执行日志:
```bash
tail -f logs/graph_execution.log
```

4. 检查NodeEvent响应:
```typescript
for await (const event of stream()) {
  console.log(event);
  if (event.status === 'failed') {
    console.error(event.error);
  }
}
```

---

### 问题30: 流式输出中断

**症状**: 执行过程中突然停止,未显示完整结果

**原因**: SSE连接中断或超时

**解决方案**:

1. 增加超时时间:
```typescript
// src/api/execute.ts
const response = await axiosInstance.post('/langgraph/graph/execute', data, {
  timeout: 300000, // 5分钟
});
```

2. 检查网络连接
3. 验证后端SSE实现:
```python
async def stream_execute(graph_id: str, user_input: str):
    async for event in graph_engine.stream_execute():
        yield f"data: {json.dumps(event)}\n\n"
```

4. 使用EventSource重连机制

---

### 问题31: 节点状态不更新

**症状**: 执行时节点状态未高亮或未变化

**解决方案**:

1. 检查NodeEvent处理:
```typescript
for await (const event of stream()) {
  setEvents((prev) => [...prev, event]);
  setCurrentNode(event.node_id);
}
```

2. 验证节点高亮逻辑:
```typescript
const nodeClassName = (nodeId: string) => {
  if (currentNode === nodeId) {
    return 'node-executing';
  }
  // ...
};
```

3. 检查CSS样式
4. 刷新页面重新执行

---

### 问题32: 执行日志不显示

**症状**: 执行完成但无日志输出

**解决方案**:

1. 检查事件存储:
```typescript
const [events, setEvents] = useState<NodeEvent[]>([]);

for await (const event of stream()) {
  setEvents((prev) => [...prev, event]);
}
```

2. 验证日志渲染:
```typescript
{events.map((event, index) => (
  <div key={index}>
    {event.node_id}: {event.status}
  </div>
))}
```

3. 检查后端是否返回完整事件

---

## API问题

### 问题33: CORS错误

**症状**:
```
Access to fetch at 'http://localhost:5000/api' from origin 'http://localhost:5173' has been blocked by CORS policy
```

**原因**: 后端未配置CORS

**解决方案**:

1. 后端添加CORS中间件:
```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

2. 或使用Vite代理:
```typescript
// vite.config.ts
export default defineConfig({
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      }
    }
  }
});
```

---

### 问题34: 401未授权错误

**症状**:
```
Error: Request failed with status code 401
```

**原因**: 后端需要认证但未提供token

**解决方案**:

1. 添加token到请求头:
```typescript
// src/api/client.ts
axiosInstance.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

2. 实现登录流程获取token
3. 处理token过期和刷新

---

### 问题35: 请求超时

**症状**:
```
Error: timeout of 30000ms exceeded
```

**解决方案**:

1. 增加全局超时:
```typescript
// src/api/client.ts
const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 60000, // 60秒
});
```

2. 特定请求单独设置:
```typescript
await axiosInstance.post('/api/endpoint', data, {
  timeout: 120000, // 2分钟
});
```

3. 检查后端性能
4. 优化请求数据大小

---

### 问题36: 响应数据格式错误

**症状**:
```
TypeError: Cannot read property 'nodes' of undefined
```

**原因**: 响应数据结构不符合预期

**解决方案**:

1. 打印响应数据:
```typescript
const response = await graphApi.getGraph(id);
console.log('Response:', response);
```

2. 添加数据验证:
```typescript
if (!response.data || !Array.isArray(response.data.nodes)) {
  throw new Error('Invalid response format');
}
```

3. 与后端对齐数据格式
4. 使用TypeScript类型检查

---

## 性能问题

### 问题37: 页面加载缓慢

**症状**: 首次打开应用需要10秒以上

**解决方案**:

1. 检查网络面板(F12 -> Network):
   - 找出大文件
   - 检查是否有失败请求

2. 优化构建配置:
```typescript
// vite.config.ts
export default defineConfig({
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

3. 启用Gzip压缩(Nginx):
```nginx
gzip on;
gzip_types text/plain text/css application/json application/javascript;
```

4. 使用CDN加载大库

---

### 问题38: 画布操作卡顿

**症状**: 拖动节点或缩放画布时卡顿

**解决方案**:

1. 减少节点数量(如果超过50个)
2. 禁用不必要的动画:
```typescript
<ReactFlow
  nodes={nodes}
  edges={edges}
  defaultEdgeOptions={{
    animated: false,
  }}
/>
```

3. 启用虚拟化(如果React Flow支持)
4. 检查浏览器性能(F12 -> Performance)

---

### 问题39: 内存泄漏

**症状**: 长时间使用后浏览器变慢,内存占用持续增长

**解决方案**:

1. 清理事件监听器:
```typescript
useEffect(() => {
  const handler = () => { /* ... */ };
  window.addEventListener('resize', handler);

  return () => {
    window.removeEventListener('resize', handler);
  };
}, []);
```

2. 取消未完成的请求:
```typescript
useEffect(() => {
  const controller = new AbortController();

  fetch('/api/data', { signal: controller.signal });

  return () => {
    controller.abort();
  };
}, []);
```

3. 使用React DevTools Profiler检测

---

## 浏览器兼容性

### 问题40: Safari无法使用

**症状**: 在Safari浏览器中功能异常

**解决方案**:

1. 检查是否使用了不支持的API
2. 添加polyfill:
```bash
npm install core-js
```

```typescript
// src/main.tsx
import 'core-js/stable';
```

3. 更新Safari到最新版本
4. 使用Autoprefixer处理CSS

---

### 问题41: IE11兼容性

**症状**: IE11无法打开应用

**说明**: 本应用不支持IE11,最低要求Chrome 90+, Firefox 88+, Edge 90+, Safari 14+

**建议**: 升级到现代浏览器

---

## 部署问题

### 问题42: 生产环境白屏

**症状**: npm run build后部署显示白屏

**解决方案**:

1. 检查base配置:
```typescript
// vite.config.ts
export default defineConfig({
  base: './', // 使用相对路径
});
```

2. 检查Nginx配置:
```nginx
location / {
    try_files $uri $uri/ /index.html;
}
```

3. 查看浏览器控制台错误
4. 检查静态资源路径

---

### 问题43: Docker容器无法访问

**症状**: Docker部署后无法访问应用

**解决方案**:

1. 检查容器状态:
```bash
docker ps
docker logs langgraph-editor
```

2. 检查端口映射:
```bash
docker run -d -p 80:80 langgraph-editor
```

3. 检查防火墙:
```bash
sudo ufw allow 80/tcp
```

4. 检查容器内Nginx:
```bash
docker exec -it langgraph-editor nginx -t
```

---

### 问题44: 环境变量不生效

**症状**: 生产环境API地址仍然是localhost

**原因**: Vite构建时环境变量未注入

**解决方案**:

1. 确保 `.env.production` 存在
2. 变量名以 `VITE_` 开头
3. 重新构建:
```bash
rm -rf dist
npm run build
```

4. 验证构建结果:
```bash
grep -r "VITE_API_BASE_URL" dist/
```

---

## 调试技巧

### 技巧1: 启用调试日志

```typescript
// src/config.ts
export const DEBUG = import.meta.env.MODE === 'development';

// 使用
if (DEBUG) {
  console.log('Debug info:', data);
}
```

### 技巧2: React DevTools

安装React DevTools浏览器扩展,检查组件状态和props

### 技巧3: Redux DevTools (for Zustand)

```typescript
import { devtools } from 'zustand/middleware';

export const useGraphStore = create<GraphStore>()(
  devtools(
    (set, get) => ({
      // store implementation
    }),
    { name: 'GraphStore' }
  )
);
```

### 技巧4: 网络请求调试

```typescript
// src/api/client.ts
axiosInstance.interceptors.request.use((config) => {
  console.log('Request:', config.method, config.url, config.data);
  return config;
});

axiosInstance.interceptors.response.use(
  (response) => {
    console.log('Response:', response.status, response.data);
    return response;
  },
  (error) => {
    console.error('Error:', error.message, error.response?.data);
    return Promise.reject(error);
  }
);
```

---

## 获取帮助

如果以上方案无法解决问题:

1. **查看文档**
   - README.md - 快速开始
   - DEPLOYMENT.md - 部署指南
   - TESTING_CHECKLIST.md - 测试清单

2. **查看日志**
   - 浏览器控制台(F12)
   - 后端日志: `tail -f logs/application.log`
   - Nginx错误日志: `tail -f /var/log/nginx/error.log`

3. **提交Issue**
   - 访问: https://github.com/your-org/langgraph-editor/issues
   - 提供详细错误信息
   - 包含复现步骤
   - 附上日志截图

4. **联系支持**
   - 邮箱: support@example.com
   - 企业微信/钉钉群

---

## 常用命令速查

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build

# 预览生产构建
npm run preview

# 清除缓存
rm -rf node_modules package-lock.json dist
npm install

# 检查端口占用
netstat -ano | findstr :5173  # Windows
lsof -i :5173                 # Linux/Mac

# 查看日志
tail -f logs/application.log

# 重启Nginx
sudo systemctl restart nginx

# Docker命令
docker ps
docker logs langgraph-editor
docker restart langgraph-editor
```

---

**版本**: v1.0.0
**最后更新**: 2025-10-01
