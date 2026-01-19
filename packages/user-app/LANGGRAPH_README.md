# LangGraph可视化编辑器 - WebGPT集成版

## 快速开始

### 1. 启动后端服务

```bash
cd D:\Project\orientgpt
python pilot/server/application.py
```

确保后端运行在 `http://localhost:5000`

### 2. 开发环境(推荐)

**启动LangGraph编辑器**:
```bash
cd D:\Project\langgraph-editor
npm run dev
```

**启动WebGPT User-App**:
```bash
cd D:\Project\webgpt\packages\user-app
npm run dev
```

**访问**:
- 工作流管理: http://localhost:8080/#/langGraphManage
- 工作流编辑器: http://localhost:8080/#/langGraphEditor

### 3. 生产环境部署

**Windows**:
```bash
cd D:\Project\webgpt\packages\user-app
deploy-langgraph.bat
```

**Linux/Mac**:
```bash
cd D:\Project\webgpt\packages\user-app
chmod +x deploy-langgraph.sh
./deploy-langgraph.sh
```

---

## 功能说明

### 工作流管理页面 (`/langGraphManage`)

- 查看所有工作流列表
- 搜索和筛选工作流
- 创建新工作流
- 编辑、查看、执行、删除工作流
- 分页浏览

### 工作流编辑器 (`/langGraphEditor`)

- 可视化拖拽编辑
- 7种节点类型:
  - InputNode - 输入节点
  - OutputNode - 输出节点
  - LLMNode - 大语言模型节点
  - VectorSearchNode - 向量检索节点
  - ToolCallNode - 工具调用节点
  - ConditionalNode - 条件分支节点
  - MergeNode - 结果合并节点
- 实时属性配置
- 流式执行展示
- 全屏编辑

---

## 集成架构

采用**iframe嵌入**方案:
- React LangGraph编辑器运行在iframe中
- Vue页面通过postMessage与iframe通信
- 技术栈完全隔离,互不干扰

---

## 文档

- **INTEGRATION_SUMMARY.md** - 集成完成报告
- **LANGGRAPH_INTEGRATION_GUIDE.md** - 详细集成指南
- **langgraph-editor/README.md** - 编辑器功能文档

---

## 常见问题

### Q: iframe显示空白?

A: 确认LangGraph编辑器已启动(开发环境)或已部署(生产环境)

### Q: CORS错误?

A: 开发环境使用iframe嵌入,确保编辑器启动在 `http://localhost:5173`

### Q: 无法保存工作流?

A: 检查后端API是否正常,查看浏览器控制台错误信息

---

**版本**: v1.0.0
**更新日期**: 2025-10-01
