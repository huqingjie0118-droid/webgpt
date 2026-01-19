# LangGraph可视化编辑器

基于React + TypeScript + React Flow构建的LangGraph工作流可视化编辑器。

## 功能特性

- 🎨 **可视化编辑**: 拖拽式节点编辑,直观的连线操作
- 🔌 **节点类型丰富**: 支持输入/输出/LLM/向量检索/工具调用/条件/合并7种节点
- ⚙️ **动态配置**: 节点属性动态配置面板,实时验证
- 💾 **云端存储**: Graph配置云端保存/加载,版本管理
- 🚀 **实时执行**: 流式执行展示,节点状态可视化
- 📊 **执行日志**: 完整的节点执行日志和状态历史

## 技术栈

- **React 18** - UI框架
- **TypeScript** - 类型安全
- **Vite** - 构建工具
- **React Flow** - 流程图可视化
- **Zustand** - 状态管理
- **Ant Design** - UI组件库
- **Axios** - HTTP客户端

## 项目结构

```
langgraph-editor/
├── src/
│   ├── api/              # API调用封装
│   │   ├── client.ts     # Axios客户端配置
│   │   ├── graph.ts      # Graph CRUD API
│   │   └── execute.ts    # Graph执行API
│   ├── components/       # React组件
│   │   ├── GraphEditor/  # Graph编辑器
│   │   ├── Nodes/        # 自定义节点组件
│   │   ├── GraphList/    # Graph列表
│   │   └── ExecutionView/# 执行视图
│   ├── stores/           # Zustand状态管理
│   │   └── graphStore.ts # Graph配置store
│   ├── types/            # TypeScript类型
│   │   ├── graph.ts      # Graph相关类型
│   │   ├── node.ts       # Node相关类型
│   │   └── execution.ts  # 执行相关类型
│   ├── utils/            # 工具函数
│   │   └── graphConversion.ts  # Graph数据转换
│   └── App.tsx           # 应用入口
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

## 快速开始

### 前置要求

- Node.js >= 16
- npm >= 8

### 安装依赖

**Windows**:
```bash
install.bat
```

**Linux/Mac**:
```bash
chmod +x install.sh
./install.sh
```

或手动安装:
```bash
npm install
```

### 启动开发服务器

**Windows**:
```bash
start.bat
```

**Linux/Mac**:
```bash
chmod +x start.sh
./start.sh
```

或手动启动:
```bash
npm run dev
```

访问 http://localhost:5173

### 构建生产版本

```bash
npm run build
```

生成的文件位于 `dist/` 目录。

## 环境配置

创建 `.env` 文件:

```env
# API基础URL
VITE_API_BASE_URL=http://localhost:5000/api
```

## API接口对接

前端通过以下API与后端OrientGPT对接:

### Graph管理

- `POST /api/langgraph/graph/create` - 创建Graph
- `GET /api/langgraph/graph/:id` - 获取Graph详情
- `POST /api/langgraph/graph/update` - 更新Graph
- `POST /api/langgraph/graph/delete` - 删除Graph
- `POST /api/langgraph/graph/list` - 查询Graph列表
- `POST /api/langgraph/graph/validate` - 验证Graph配置

### Graph执行

- `POST /api/langgraph/graph/execute` - 执行Graph(流式)

详见 [API文档](http://localhost:5000/docs)

## 核心组件

### GraphEditor

Graph可视化编辑器主组件。

```typescript
<GraphEditor graphId={graphId} mode="edit" />
```

**Props**:
- `graphId?: string` - 要编辑的Graph ID(可选)
- `mode?: 'create' | 'edit'` - 编辑模式

**功能**:
- 节点拖拽到画布
- 节点连线
- **节点删除** (选中节点按Delete键)
- **边删除** (选中连线按Delete键)
- 节点属性配置(实时更新)
- 画布缩放/平移
- 保存/加载Graph配置

### NodePanel

节点面板,展示所有可用节点类型。

**节点分类**:
- **输入输出**: InputNode, OutputNode
- **处理节点**: LLMNode, VectorSearchNode, ToolCallNode
- **控制节点**: ConditionalNode, MergeNode

### PropertyPanel

属性配置面板,根据选中节点类型动态渲染配置表单。

**支持的配置项**:
- 文本输入: 模型名称、工具名称等
- 数值输入: top_k、max_tokens等
- 滑块: temperature、score_threshold等
- 下拉选择: 知识库选择、操作符选择等

### ExecutionView

Graph执行视图,实时展示节点执行过程。

**功能**:
- 流式接收节点执行事件
- 高亮当前执行节点
- 展示节点输出日志
- 展示状态变化历史

## 数据流

```
用户操作 → React组件
    ↓
Zustand Store (状态管理)
    ↓
API Layer (graphApi / executeApi)
    ↓
OrientGPT后端 (FastAPI)
    ↓
GraphEngine执行
    ↓
流式返回NodeEvent
    ↓
前端实时展示
```

## 开发指南

### 添加新节点类型

1. 在 `src/types/node.ts` 的 `NODE_TEMPLATES` 中添加节点定义
2. 创建节点组件 `src/components/Nodes/YourNode.tsx`
3. 在 `PropertyPanel` 中添加对应的配置表单
4. 后端 `graph_engine.py` 中注册新节点类型

### 自定义节点样式

在 `src/components/Nodes/` 中创建节点组件:

```typescript
const CustomNode = ({ data }: NodeProps<CustomNodeData>) => {
  return (
    <div className="custom-node">
      <Handle type="target" position={Position.Top} />
      <div>{data.label}</div>
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
};
```

### 状态管理

使用Zustand管理Graph配置状态:

```typescript
const { graphConfig, addNode, updateNode } = useGraphStore();

// 添加节点
addNode({
  id: 'node1',
  type: 'llm',
  config: { temperature: 0.7 }
});

// 更新节点
updateNode('node1', { config: { temperature: 0.8 } });
```

## 部署

### Nginx配置

```nginx
server {
    listen 80;
    server_name your-domain.com;

    root /var/www/langgraph-editor/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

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

### Docker部署

```dockerfile
FROM node:18-alpine as build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

## 常见问题

### Q: API请求失败?

A: 检查 `.env` 中的 `VITE_API_BASE_URL` 配置是否正确,确保后端服务已启动。

### Q: 节点拖拽不生效?

A: 确保在 `NodePanel` 中正确设置了 `draggable` 属性和 `onDragStart` 事件。

### Q: 流式执行没有输出?

A: 检查后端 `/langgraph/graph/execute` 接口是否返回正确的 `StreamingResponse`。

## 后续优化

- [ ] 快捷键支持(Ctrl+C/V/Z)
- [ ] 节点分组和子图
- [ ] 版本历史和回滚
- [ ] 协同编辑(WebSocket)
- [ ] 导入/导出(JSON/YAML)
- [ ] 模板库(预定义工作流)
- [ ] 性能优化(虚拟化)

## 贡献

欢迎提交Issue和Pull Request!

## 许可证

MIT

---

**版本**: v1.0.0
**最后更新**: 2025-10-01
