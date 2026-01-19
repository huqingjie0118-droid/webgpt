# LangGraph可视化编辑器 - 最终安装和测试指南

**更新日期**: 2025-10-01
**版本**: v1.1 (功能完善版)

---

## 🎉 本次更新内容

### 新增功能
1. ✅ **属性实时配置** - 修改节点属性立即生效
2. ✅ **Graph执行视图** - 流式展示执行过程和日志
3. ✅ **执行页面路由** - `/graphs/:graphId/execute`

### Bug修复
1. ✅ GraphEdge字段名称修复(`target` → `to`)
2. ✅ Ant Design locale导入路径修复
3. ✅ PropertyPanel onChange事件绑定

---

## 📦 安装步骤

### 1. 安装依赖

进入前端项目目录:

```bash
cd D:\Project\langgraph-editor
npm install
```

**预计时间**: 2-5分钟

**预期结果**: 在`node_modules/`目录下安装所有依赖包

### 2. 检查依赖安装

```bash
npm list --depth=0
```

应该看到以下主要依赖:
- react@18.x
- reactflow@11.x
- zustand@4.x
- antd@5.x
- axios@1.x
- react-router-dom@6.x

---

## 🚀 启动服务

### Step 1: 启动后端服务

在**第一个终端窗口**:

```bash
cd D:\Project\orientgpt
python pilot/server/application.py
```

**检查**: 访问 http://localhost:5000/docs 应该能看到API文档

### Step 2: 启动前端服务

在**第二个终端窗口**:

```bash
cd D:\Project\langgraph-editor
npm run dev
```

**检查**: 应该看到:
```
  VITE v5.0.8  ready in 500 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

### Step 3: 访问应用

打开浏览器访问: **http://localhost:5173**

---

## ✅ 功能测试清单

### 测试1: Graph列表页 (/)

- [ ] 页面加载成功,显示Graph列表(或空列表)
- [ ] 点击"创建 Graph"按钮,跳转到编辑器页面
- [ ] 搜索框可以输入
- [ ] 如果有数据,分页器显示正常

### 测试2: Graph创建 (/graphs/create)

**2.1 创建基础工作流**
- [ ] 从左侧"输入输出"类别拖拽"输入节点"到画布
- [ ] 从左侧"处理节点"类别拖拽"LLM调用"到画布
- [ ] 从左侧"输入输出"类别拖拽"输出节点"到画布

**2.2 连接节点**
- [ ] 点击"输入节点"下方的圆点,拖动到"LLM调用"上方的圆点
- [ ] 看到两个节点之间出现连线(带箭头动画)
- [ ] 点击"LLM调用"下方的圆点,拖动到"输出节点"上方的圆点
- [ ] 三个节点形成流程链

**2.3 配置节点属性** ✨新增测试
- [ ] 点击"LLM调用"节点
- [ ] 右侧属性面板显示配置项
- [ ] 在"模型名称"输入框输入: `gpt-3.5-turbo`
- [ ] 拖动"Temperature"滑块到0.9
- [ ] 修改"最大Token数"为1000
- [ ] **验证**: 属性已实时保存(可以再次点击节点查看)

**2.4 保存Graph**
- [ ] 点击顶部"保存"按钮
- [ ] 弹出对话框
- [ ] 输入Graph名称: `测试工作流`
- [ ] 输入描述: `这是一个测试Graph`
- [ ] 点击"确定"
- [ ] 看到成功提示,页面跳转到编辑模式

### 测试3: Graph编辑 (/graphs/:id/edit)

- [ ] 从列表页点击某个Graph的"编辑"按钮
- [ ] 页面加载已保存的节点和连线
- [ ] 可以拖拽新节点到画布
- [ ] 可以修改节点属性
- [ ] 点击"保存"按钮,更新成功

### 测试4: Graph执行 (/graphs/:id/execute) ✨新增测试

**4.1 进入执行页面**
- [ ] 从列表页点击某个Graph的"执行"按钮
- [ ] 跳转到执行页面
- [ ] 左侧显示输入框和"开始执行"按钮
- [ ] 右侧显示"暂无执行日志"

**4.2 执行Graph**
- [ ] 在"用户输入"文本框输入: `你好,请介绍一下LangGraph`
- [ ] 点击"开始执行"按钮
- [ ] 按钮变为"执行中..."(禁用状态)
- [ ] 右侧执行日志开始流式输出
- [ ] 看到Timeline时间线展示:
  - 节点ID + 节点类型标签
  - 状态标签(completed/running/failed)
  - 节点输出内容
  - 时间戳

**4.3 查看执行结果**
- [ ] 执行完成后,按钮恢复"开始执行"
- [ ] Timeline显示所有节点的执行记录
- [ ] 绿色勾号表示成功节点
- [ ] 如果有错误,红色叉号表示失败节点

### 测试5: 节点属性实时更新 ✨新增测试

**5.1 InputNode (输入节点)**
- [ ] 选中输入节点
- [ ] 修改"输入键名"为: `question`
- [ ] 属性实时保存

**5.2 LLMNode (LLM节点)**
- [ ] 选中LLM节点
- [ ] 修改模型名称: `gpt-4`
- [ ] 调整Temperature: 0.5
- [ ] 调整最大Token数: 3000
- [ ] 所有修改实时保存

**5.3 VectorSearchNode (向量检索)**
- [ ] 选中向量检索节点
- [ ] 选择知识库: `知识库1`, `知识库2`
- [ ] 修改Top K: 10
- [ ] 调整相似度阈值: 0.5
- [ ] 修改查询键名: `query`
- [ ] 所有修改实时保存

**5.4 ConditionalNode (条件分支)**
- [ ] 选中条件节点
- [ ] 修改条件键名: `score`
- [ ] 选择操作符: `>`
- [ ] 输入比较值: `0.8`
- [ ] 所有修改实时保存

---

## 🐛 故障排查

### 问题1: npm install失败

**症状**:
```
npm ERR! network request failed
npm ERR! code ECONNREFUSED
```

**解决**:
```bash
# 方案1: 使用淘宝镜像
npm install --registry=https://registry.npmmirror.com

# 方案2: 清除缓存重试
npm cache clean --force
npm install
```

### 问题2: 前端启动失败

**症状**: `Port 5173 is already in use`

**解决**: 修改vite.config.ts:
```typescript
server: {
  port: 5174, // 改为其他端口
}
```

### 问题3: API请求失败

**症状**: 浏览器控制台显示`Failed to fetch`

**检查清单**:
1. 后端是否启动? 访问 http://localhost:5000/docs
2. 前端`.env`文件是否存在? 内容是否正确?
3. 浏览器Network标签查看请求详情

**解决**: 确保`.env`文件内容:
```
VITE_API_BASE_URL=http://localhost:5000/api
```

### 问题4: 节点拖拽不生效

**症状**: 从节点面板拖拽,画布没有反应

**检查**:
1. 是否拖拽到画布的白色区域(不是侧边栏)
2. 浏览器控制台是否有JavaScript错误

**解决**: 刷新页面重试,确保GraphEditor组件正确加载

### 问题5: 执行按钮点击无反应

**症状**: 点击"开始执行"按钮,没有任何响应

**检查**:
1. 用户输入框是否为空?(空输入会禁用按钮)
2. 浏览器控制台是否有错误?
3. 后端API是否正常?(检查`/api/langgraph/graph/execute`)

---

## 📸 预期效果截图说明

### Graph列表页
- 顶部: LangGraph可视化编辑器标题 + "创建 Graph"按钮
- 中间: 搜索框
- 下方: Graph列表表格(名称/描述/节点数/入口节点/可见性/创建时间/操作)
- 操作列: 编辑、执行、删除按钮

### Graph编辑器
- 左侧: 节点面板(节点库),按类别折叠展示7种节点
- 中间: React Flow画布,显示节点和连线
- 右侧: 属性配置面板,选中节点时显示配置项
- 顶部: 工具栏(返回、保存、执行测试按钮)

### 执行页面
- 左侧: 输入面板(用户输入框 + 开始执行按钮)
- 右侧: 执行日志Timeline
  - 每个节点一条记录
  - 绿色勾号=成功,红色叉号=失败
  - 显示输出内容、错误信息、元数据

---

## 🎊 成功标志

如果完成以下所有测试,说明前端已完美运行:

1. ✅ Graph列表页加载
2. ✅ 创建新Graph并保存成功
3. ✅ 拖拽3个节点(输入→LLM→输出)
4. ✅ 连接节点形成流程链
5. ✅ 修改LLM节点属性(模型名称、Temperature)
6. ✅ 保存Graph成功
7. ✅ 进入执行页面
8. ✅ 输入内容并执行Graph
9. ✅ 看到流式执行日志
10. ✅ 执行完成,显示所有节点状态

**恭喜!** 🎉 前端已完整运行,所有核心功能正常!

---

## 📝 已知限制

当前版本已知的限制(非bug):
1. 节点删除需要手动实现(可用React Flow的`onNodesDelete`事件)
2. 边删除需要手动实现(可用React Flow的`onEdgesDelete`事件)
3. 入口节点默认为第一个节点(可添加UI设置)
4. 知识库列表是硬编码的(需要从后端API获取)
5. 执行视图暂不支持节点高亮(可后续添加)

---

## 🔗 相关文档

- [README.md](./README.md) - 项目说明
- [DEVELOPMENT.md](./DEVELOPMENT.md) - 开发指南
- [PROJECT_REPORT.md](./PROJECT_REPORT.md) - 完成报告
- [后端API文档](http://localhost:5000/docs)

---

**文档版本**: v1.1
**最后更新**: 2025-10-01
**维护者**: 胡庆杰
