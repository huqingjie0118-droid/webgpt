# LangGraph Editor - 开发指南

## 安装和运行

### 1. 安装依赖

```bash
cd D:\Project\langgraph-editor
npm install
```

### 2. 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:5173

### 3. 确保后端服务运行

前端需要连接到OrientGPT后端服务,确保后端已启动在 http://localhost:5000

### 4. 构建生产版本

```bash
npm run build
```

构建产物位于 `dist/` 目录。

## 项目结构概览

```
langgraph-editor/
├── src/
│   ├── api/              # API调用层
│   ├── components/       # React组件
│   │   └── GraphEditor/  # Graph编辑器核心组件
│   ├── pages/            # 页面组件
│   ├── stores/           # Zustand状态管理
│   ├── types/            # TypeScript类型定义
│   └── utils/            # 工具函数
├── index.html
├── package.json
├── vite.config.ts
└── .env                  # 环境配置
```

## 功能说明

### Graph列表页 (/graphs)
- 查看所有Graph配置
- 搜索、分页
- 创建、编辑、删除Graph

### Graph编辑器 (/graphs/create, /graphs/:id/edit)
- 左侧: 节点面板 - 拖拽节点到画布
- 中间: React Flow画布 - 节点连线
- 右侧: 属性配置面板 - 配置选中节点

### 节点类型
1. **InputNode** - 输入节点
2. **OutputNode** - 输出节点
3. **LLMNode** - LLM调用节点
4. **VectorSearchNode** - 向量检索节点
5. **ToolCallNode** - 工具调用节点
6. **ConditionalNode** - 条件分支节点
7. **MergeNode** - 合并节点

## 开发注意事项

1. **类型安全**: 项目使用TypeScript严格模式,所有API调用都有类型定义
2. **状态管理**: 使用Zustand管理Graph配置状态,保持组件解耦
3. **错误处理**: API调用统一在axios拦截器中处理错误
4. **数据转换**: Graph配置和React Flow数据格式通过utils/graphConversion.ts转换

## 待实现功能

- [ ] ExecutionView - Graph执行视图
- [ ] 属性配置实时更新(当前只是展示)
- [ ] 节点删除功能
- [ ] 边删除功能
- [ ] 设置入口节点功能
- [ ] Graph验证功能完善
- [ ] 快捷键支持
- [ ] 撤销/重做功能

## 故障排查

### 问题: npm install失败
解决: 检查Node.js版本(需要>=16),尝试清除npm缓存: `npm cache clean --force`

### 问题: API请求失败
解决:
1. 检查`.env`中的`VITE_API_BASE_URL`配置
2. 确保OrientGPT后端服务已启动
3. 检查浏览器控制台网络请求

### 问题: 节点拖拽不生效
解决: 检查`onDragStart`事件是否正确设置`dataTransfer`

## 相关文档

- [React Flow文档](https://reactflow.dev/)
- [Ant Design文档](https://ant.design/)
- [Zustand文档](https://zustand-demo.pmnd.rs/)
- [后端API文档](http://localhost:5000/docs)
