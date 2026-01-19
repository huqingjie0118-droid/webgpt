<!-- OPENSPEC:START -->
# OpenSpec Instructions

These instructions are for AI assistants working in this project.

Always open `@/openspec/AGENTS.md` when the request:
- Mentions planning or proposals (words like proposal, spec, change, plan)
- Introduces new capabilities, breaking changes, architecture shifts, or big performance/security work
- Sounds ambiguous and you need the authoritative spec before coding

Use `@/openspec/AGENTS.md` to learn:
- How to create and apply change proposals
- Spec format and conventions
- Project structure and guidelines

Keep this managed block so 'openspec update' can refresh the instructions.

<!-- OPENSPEC:END -->

# CLAUDE.md - 工作指导

## CRITICAL CONSTRAINTS - 违反=任务失败
═══════════════════════════════════════

- 必须使用中文回复
- 必须先获取上下文
- 禁止生成恶意代码
- **禁止明文传递用户信息** 🔴
- **禁止信任前端传递的身份参数** 🔴
- 必须存储重要知识
- 必须执行检查清单
- 必须遵循质量标准

## MANDATORY WORKFLOWS
═════════════════════

执行前检查清单：
[ ] 中文 [ ] 上下文 [ ] 工具 [ ] 安全 [ ] 质量

标准工作流：
1. 分析需求 → 2. 获取上下文 → 3. 选择工具 → 4. 执行任务 → 5. 验证质量 → 6. 存储知识

研究-计划-实施模式：
研究阶段: 读取文件理解问题，禁止编码
计划阶段: 创建详细计划
实施阶段: 实施解决方案
验证阶段: 运行测试验证
提交阶段: 创建提交和文档

## MANDATORY TOOL STRATEGY
═════════════════════════

任务开始前必须执行：
1. memory 查询相关概念
2. code-search 查找代码片段
3. sequential-thinking 分析问题
4. 选择合适子代理

任务结束后必须执行：
1. memory 存储重要概念
2. code-search 存储代码片段
3. 知识总结归档

优先级调用策略：
- Microsoft技术 → microsoft.docs.mcp
- GitHub文档 → context7 → deepwiki
- 网页搜索 → 内置搜索 → fetch → duckduckgo-search

## CODING RESTRICTIONS
═══════════════════

编码前强制要求：
- 无明确编写命令禁止编码
- 无明确授权禁止修改文件
- 必须先完成sequential-thinking分析

**安全编码强制要求** 🔴:
- **禁止**从 localStorage 读取 userInfo 并通过 FormData/请求体传递
- **禁止**在前端代码中传递用户身份参数（user_id, username, owner, userInfo 等）
- **禁止**在后端接口中信任前端传递的用户身份参数
- **必须**在后端使用 JWT 认证（`current_user: CurrentUser = Depends(get_current_user)`）
- **必须**从 JWT token 获取用户信息，不得从请求参数获取
- **必须**验证所有涉及权限的操作是否使用真实用户身份

## QUALITY STANDARDS
═══════════════════

工程原则：SOLID、DRY、关注点分离
代码质量：清晰命名、合理抽象、必要注释
性能意识：算法复杂度、内存使用、IO优化
测试思维：可测试设计、边界条件、错误处理

## SUBAGENT SELECTION
════════════════════

必须主动调用合适子代理：
- Python项目 → python-pro
- C#/.NET项目 → csharp-pro  
- JavaScript/TypeScript → javascript-pro/typescript-pro
- Unity开发 → unity-developer
- 前端开发 → frontend-developer
- 后端架构 → backend-architect
- 云架构 → cloud-architect/hybrid-cloud-architect
- 数据库优化 → database-optimizer
- 安全审计 → security-auditor
- 代码审查 → code-reviewer
- 测试自动化 → test-automator
- 性能优化 → performance-engineer
- DevOps部署 → deployment-engineer
- 文档编写 → docs-architect
- 错误调试 → debugger/error-detective

## ENFORCEMENT
══════════════

强制触发器：会话开始→检查约束，工具调用前→检查流程，回复前→验证清单
自我改进：成功→存储，失败→更新规则，持续→优化策略
## Development Commands

## 项目概览

*   **项目名称:** 智能化知识平台 
*   **项目描述:** 一个基于 Vue.js 2 的 Web 应用。它集成了多种功能，如知识问答、数据库查询、工具调用、知识库管理等。
*   **主要技术栈:**
    *   **框架:** Vue.js 2
    *   **UI 库:** Element UI, Avue
    *   **状态管理:** Vuex
    *   **路由:** Vue Router
    *   **构建工具:** Vue CLI (Webpack)
    *   **包管理器:** npm
    *   **其他:** Axios (HTTP), Highlight.js (代码高亮), ECharts (图表), Clipboard.js (剪贴板)

## 项目结构

*   仓库采用 npm workspaces，将代码拆分为两个前端应用：
    *   `packages/user-app/`: 面向终端用户的界面，聚焦聊天、知识库、工具、语料/模型管理、反馈与资源检索等能力，并提供统一登录页面，登录成功后按角色跳转。
    *   `packages/admin-app/`: 管理端界面，仅承载 `/sysMgr` 下的权限与系统配置能力，访问依赖用户端登录后携带的会话。
*   `packages/shared/`: 存放两端共用的 `api/`、`request/`、`utils/`、`mixins/`、`directive/` 等模块，通过 `@shared/*` 别名引入。
*   每个应用内部保留独立的 `src/`、`public/`、`vue.config.js` 与 `jsconfig.json`，互不影响构建。
*   `AGENTS.md`: 贡献者指南，说明目录拆分、开发命令与协作要求。
*   `md/`: 存放项目文档。
*   `tests/`: 存放项目测试。

## 构建与运行

根目录 `package.json` 暴露以下常用脚本：

*   **一次性安装依赖:** `npm install`（Node 24.4.0，Volta 已锁定版本）。
*   **启动用户端:** `npm run dev:user`；对应构建脚本为 `npm run build:user`、`npm run build:prod:user`、`npm run build:stage:user`。
*   **启动管理端:** `npm run dev:admin`；构建脚本为 `npm run build:admin`、`npm run build:prod:admin`、`npm run build:stage:admin`。
*   **静态预览:** 构建后可执行 `npx serve packages/<app>/dist` 快速验收产物。

## 开发约定与配置

*   **代理配置:** 双端的 `vue.config.js` 延续原代理设置；如需调整后端路径，请同步修改两个应用及共享 `public/env.js` 的服务定义。
*   **路由:** 用户端路由精简为聊天/知识库/资源检索等页面；管理员端聚焦系统管理和资源治理模块，并在守卫中校验管理员账号（ID `-1/-2/-3`）。
*   **状态管理:** 两端仍使用 Vuex；如需抽取通用模块，可在 `packages/shared/src` 下增设 `store/` 并通过 `@shared` 引入。
*   **组件库:** Element UI + Avue 仍为 UI 主干；重构组件时请确认是否应沉淀到 shared，避免重复实现。
*   **环境变量:** `.env.devlopment`, `.env.prodution`, `.env.test` 已按应用分布；`public/env.js` 决定页面标题与运行时配置。
    *   其中 `adminBaseUrl`（user-app）与 `loginUrl`（admin-app）负责角色跳转，部署到不同域或端口时需同步更新。

## 关键功能点

*   **用户认证:** 有 `/login` 路由和相应的登录逻辑 (`Login.vue`, `api/Login`)。路由守卫 (`router.beforeEach`) 处理登录状态和权限。
*   **聊天窗口:** `ChatWindow.vue` 是核心交互组件，支持多种模式（普通问答 `chat_normal`、知识库问答 `chat_knowledge`、数据库问答 `chat_with_db_execute`、翻译 `chat_translate` 等）。状态由 Vuex 管理。
*   **知识库与工具:** 路由和组件 (`/knowledgeBase`, `/toolsBase`, `/toolsList`) 表明应用集成了知识库查询和外部工具调用功能。
*   **系统管理:** `sysMgr` 路由模块 (`src/router/sysMgr.js` 未读取，但路由中引入) 暗示存在系统管理后台，可能用于用户、角色、权限等管理。

## BUG 修复经验库
══════════════════

### 🔍 常见问题类型与解决模式

#### 1. 布局与滚动问题

**问题模式**:
- 容器使用 `height: 100%` 和 `flex-direction: column`，但未设置 `overflow` 属性
- 子元素内容过多时撑满容器，导致后续元素无法显示

**症状识别**:
- ✗ 某个区域内容很多时，下方区域消失
- ✗ 无法滚动查看完整内容
- ✗ 页面布局"溢出"但不可见

**根本原因**:
```css
/* ❌ 错误：缺少 overflow 属性 */
.container {
  height: 100%;
  display: flex;
  flex-direction: column;
}
```

**标准解决方案**:
```css
/* ✅ 正确：添加滚动支持 */
.container {
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow-y: auto;      /* 允许垂直滚动 */
  overflow-x: hidden;    /* 防止横向滚动 */
}
```

**预防检查清单**:
- [ ] 容器有固定高度（`height: 100%`、`height: 100vh` 等）？
- [ ] 容器使用 Flexbox 或 Grid 布局？
- [ ] 内容可能动态增长或超出视口？
- [ ] 已添加 `overflow-y: auto`？

**相关案例**:
- DifyWorkflowWindow.vue (2025-01-27): workflow-progress-section 撑满导致 workflow-result-section 不可见

---

#### 2. API 参数类型错误

**问题模式**:
- API 期望特定数据结构（对象 vs 数组）
- 前端统一处理导致类型不匹配

**症状识别**:
- ✗ 400 Bad Request: "must be a file/object/array"
- ✗ 参数验证失败

**根本原因**:
```javascript
// ❌ 错误：未区分单值和数组
inputs[variable] = uploadedFiles;  // 总是数组
```

**标准解决方案**:
```javascript
// ✅ 正确：根据字段类型区分处理
const fieldConfig = this.inputFields.find(field => field.variable === variable);
if (fieldConfig.type === 'file') {
  // 单文件：返回对象
  inputs[variable] = { type: 'document', upload_file_id: '...' };
} else if (fieldConfig.type === 'file-list') {
  // 文件列表：返回数组
  inputs[variable] = [{ type: 'document', upload_file_id: '...' }];
}
```

**预防检查清单**:
- [ ] 查看 API 文档确认参数类型？
- [ ] 检查后端错误提示的具体要求？
- [ ] 根据配置字段动态处理数据结构？
- [ ] 添加类型判断和转换逻辑？

**相关案例**:
- DifyWorkflowWindow.vue (2025-01-27): file 参数要求对象但传递了数组

---

#### 3. Dify API 调用规范

**用户参数传递**:
- ✅ DELETE 请求：user 参数在 **request body**
- ✅ GET 请求：user 参数在 **query string**
- ✅ 使用 `userId.toString()` 而不是 `username`

**文件上传规范**:
- ✅ 单文件字段 (`type: 'file'`): 返回**单个对象**
  ```javascript
  { type: 'document', transfer_method: 'local_file', upload_file_id: 'xxx' }
  ```
- ✅ 文件列表字段 (`type: 'file-list'`): 返回**数组**
  ```javascript
  [{ type: 'document', transfer_method: 'local_file', upload_file_id: 'xxx' }]
  ```

**会话管理**:
- ✅ 优先使用真实 API (`listConversations`, `deleteConversation`, `listMessages`)
- ✅ localStorage 仅作备份和缓存
- ✅ 确保多用户隔离（使用 userId 过滤）

---

#### 4. 前后端字段名格式不匹配

**问题模式**:
- 后端返回 snake_case 格式字段（如 `last_operator`, `action_name`）
- 前端期望 camelCase 格式字段（如 `lastOperator`, `actionName`）
- 表单组件无法正确绑定数据

**症状识别**:
- ✗ 接口返回数据正常，但页面不显示
- ✗ 控制台没有错误，但表单字段为空
- ✗ 查看 Network 可以看到完整的响应数据

**根本原因**:
```javascript
// ❌ 错误：字段名不匹配
// 后端返回: { last_operator: "张三", action_name: "创建" }
// 前端配置:
formColumns: [
  { sColumnName: "lastOperator" },  // ← 无法匹配 last_operator
  { sColumnName: "actionName" }      // ← 无法匹配 action_name
]
```

**标准解决方案**:
```javascript
// ✅ 方案1：修改前端字段名以匹配后端
formColumns: [
  { sColumnName: "last_operator" },  // ← 匹配后端字段
  { sColumnName: "action_name" }      // ← 匹配后端字段
]

// ✅ 方案2：在接收数据时转换字段名（如果需要统一前端规范）
detail (id) {
  getDetail(id).then((res) => {
    const { data } = res;
    if (data.success) {
      // 转换字段名
      this.form = {
        ...data.results,
        lastOperator: data.results.last_operator,
        actionName: data.results.action_name,
        actionModule: data.results.action_module
      };
    }
  });
}
```

**预防检查清单**:
- [ ] 检查接口返回的实际字段名？
- [ ] 对比前端配置的字段名是否匹配？
- [ ] 使用浏览器开发者工具查看 Network 响应数据？
- [ ] 确认后端使用的命名规范（snake_case 还是 camelCase）？

**相关案例**:
- LogMgr.vue (2025-11-27): 日志详情页面字段名不匹配导致不显示数据
- LogDetailPrincipalPart.vue (2025-11-27): 客体详情页面操作时间、操作类型字段名不匹配

**常见字段对应关系**:
| 前端 (camelCase) | 后端 (snake_case) | 说明 |
|-----------------|------------------|------|
| createdTime | created_time | 创建时间 |
| lastOperator | last_operator | 最近操作人 |
| actionName | action_name | 操作名称 |
| actionModule | action_module | 操作模块 |
| userAgent | user_agent | 用户代理 |

---

#### 5. 用户信息明文传递安全问题 🔴 高危

**问题模式**:
- 从 `localStorage` 读取 `userInfo` 并通过 FormData/请求体明文传递
- 后端接口接受前端传递的用户身份信息（owner, user_id, username 等）
- 未使用 JWT token 进行身份认证

**症状识别**:
- ✗ 代码中存在 `JSON.parse(localStorage.getItem("userInfo"))`
- ✗ 通过 `formData.append("owner", ...)` 或 `formData.append("userInfo", ...)` 传递用户信息
- ✗ 后端接口参数包含 `owner: str = Form(...)`, `userInfo: str = Form(...)` 等
- ✗ 未使用 `current_user: CurrentUser = Depends(get_current_user)` 依赖注入

**根本原因**:
```javascript
// ❌ 错误：明文传递用户信息
const userInfo = JSON.parse(localStorage.getItem("userInfo"));
formData.append("owner", userInfo.id);
formData.append("user_full_name", userInfo.fullName);
formData.append("userInfo", JSON.stringify(userInfo)); // 严重安全隐患！
```

```python
# ❌ 错误：信任前端传递的用户信息
async def upload_document(
    owner: str = Form(...),           # 可被伪造
    user_full_name: str = Form(...),  # 可被伪造
    userInfo: str = Form(None)         # 严重安全隐患！
):
    # 直接使用前端传递的用户信息
```

**安全风险**:
- 🔴 **权限绕过**: 攻击者可伪造任意用户身份（如管理员）
- 🔴 **信息泄露**: 用户信息在网络传输中明文暴露
- 🔴 **合规违规**: 违反等保2.0和OWASP安全标准
- 🔴 **审计失效**: 无法准确追溯真实操作者

**标准解决方案**:

**前端（✅ 正确）**:
```javascript
// ✅ 只传递业务参数，不传递用户身份信息
const formData = new FormData();
formData.append("doc_name", file.name);
formData.append("doc_file", file.raw);
formData.append("doc_type", "DOCUMENT");
formData.append("secrecy", this.secrecy);
// ✅ JWT token 已在请求头中自动携带（通过 axios 拦截器）
// ✅ 不传递 owner, user_id, username, userInfo 等
```

**后端（✅ 正确）**:
```python
# ✅ 使用 JWT 依赖注入获取当前用户
async def upload_document(
    doc_name: str = Form(...),
    doc_file: UploadFile = File(...),
    doc_type: str = Form(...),
    secrecy: str = Form(...),
    current_user: CurrentUser = Depends(get_current_user)  # ✅ JWT 认证
):
    """
    安全说明：
    - 使用 JWT token 认证获取当前用户信息
    - owner 和 username 从 current_user 自动获取
    - 不接受前端传递的用户身份参数
    """
    # ✅ 从 JWT token 安全获取用户信息
    owner = str(current_user.id)
    user_full_name = current_user.full_name or current_user.username
```

**预防检查清单**:
- [ ] 是否从 localStorage 读取 userInfo？
- [ ] 是否通过 FormData 或请求体传递用户身份信息？
- [ ] 后端接口是否使用 `Depends(get_current_user)` 进行 JWT 认证？
- [ ] 是否存在可被前端伪造的身份参数（owner, user_id, username）？
- [ ] 是否符合等保2.0和OWASP安全标准？

**相关案例**:
- 参考：`/home/clark/project/orientgpt/md/userInfo明文传递安全问题修正报告.md`

**合规性要求**:
- ✅ 等保2.0: 身份鉴别（8.1.4.1）、访问控制（8.1.4.2）、数据保密性（8.1.5.2）
- ✅ OWASP Top 10: A01 权限控制失效、A02 加密机制失效、A07 身份认证失败

---

#### 6. ECharts 过时配置语法 (itemStyle.normal)

**问题模式**:
- 使用 ECharts 3.x 的 `itemStyle.normal` 配置结构
- ECharts 4.0+ 版本已移除 `normal` 层级
- 图表不显示或控制台出现警告

**症状识别**:
- ✗ 控制台警告: `[ECharts] DEPRECATED: 'normal' hierarchy in itemStyle has been removed since 4.0`
- ✗ 图表可能无法正常渲染
- ✗ 样式配置不生效

**根本原因**:
```javascript
// ❌ 错误：使用过时的 normal 层级 (ECharts 3.x)
series: [{
  itemStyle: {
    normal: {
      color: function(params) { ... }
    }
  }
}]
```

**标准解决方案**:
```javascript
// ✅ 正确：直接在 itemStyle 下配置 (ECharts 4.0+)
series: [{
  itemStyle: {
    color: function(params) { ... }
  }
}]

// 其他常见的过时配置修正：
// label.normal → label
// lineStyle.normal → lineStyle
// areaStyle.normal → areaStyle
// emphasis 层级保留
```

**预防检查清单**:
- [ ] 检查 ECharts 版本是否为 4.0+？
- [ ] 是否使用了 `normal` 层级配置？
- [ ] 是否查看了 ECharts 官方迁移指南？
- [ ] 测试图表是否正常渲染？

**相关案例**:
- LogMgr.vue (2025-11-27): 日志统计图表使用过时的 itemStyle.normal 配置

**迁移参考**:
- [ECharts 4.0 升级指南](https://echarts.apache.org/zh/tutorial.html#ECharts%204.0%20%E5%8D%87%E7%BA%A7%E6%8C%87%E5%8D%97)

---

#### 7. 图表数据未正确加载或刷新

**问题模式**:
- 图表容器存在但不显示内容
- 图表使用旧数据或空数据
- 多次打开对话框导致数据累积

**症状识别**:
- ✗ 图表容器可见但内容为空
- ✗ 多次打开图表后数据重复
- ✗ 控制台无明显错误信息

**根本原因**:
```javascript
// ❌ 错误：在数据加载前就绘制图表
statisticsOpen() {
  this.$refs.dialog.open();
  this.$nextTick(() => {
    this.drawLine();  // 使用页面初始化时的数据，可能为空
  });
}

// ❌ 错误：数据累积问题
statistics() {
  apiCall().then(({data}) => {
    data.forEach(item => {
      this.chartData.push(item);  // 多次调用会累积
    });
  });
}
```

**标准解决方案**:
```javascript
// ✅ 正确：打开对话框时清空并重新加载数据
statisticsOpen() {
  // 1. 清空旧数据
  this.chartData = [];
  this.chartLabels = [];

  // 2. 打开对话框
  this.$refs.dialog.open();

  // 3. 加载数据
  apiCall().then(({data}) => {
    data.forEach(item => {
      this.chartData.push(item);
      this.chartLabels.push(item.label);
    });

    // 4. 数据加载完成后绘制图表
    this.$nextTick(() => {
      this.drawChart();
    });
  });
}
```

**预防检查清单**:
- [ ] 图表数据是否在绘制前加载完成？
- [ ] 是否在每次打开时清空旧数据？
- [ ] 是否使用 `$nextTick` 确保 DOM 更新后再渲染？
- [ ] 图表容器是否有正确的尺寸（width, height）？

**相关案例**:
- LogMgr.vue (2025-11-27): 日志统计图表不显示，数据加载时机错误

---

#### 8. 状态消息显示逻辑错误

**问题模式**:
- 成功状态显示为错误样式（红色文字、警告图标）
- 错误信息字段混淆了"消息"和"错误"的概念
- 使用 `||` 运算符盲目降级导致成功消息被当作错误

**症状识别**:
- ✗ 操作成功后显示红色错误提示或警告图标
- ✗ 多个状态指示器同时显示矛盾信息（如同时显示成功和失败）
- ✗ 用户体验混乱，无法清晰区分成功和失败

**根本原因**:
```javascript
// ❌ 错误：未区分错误字段和消息字段
const error = result?.error || result?.message || "";  // 成功消息也被当作错误
this.errorMessage = error;  // 即使成功也设置了错误信息

// ❌ 错误：缺少状态清空逻辑
if (isSuccess) {
  this.$message.success("操作成功");
  // 但 errorMessage 仍然保留旧值，导致错误区域显示
}
```

**标准解决方案**:
```javascript
// ✅ 正确：明确区分成功和失败状态，显式清空错误
if (isSuccess) {
  this.errorMessage = "";  // 清空错误信息
  this.$message.success(successMessage);
} else if (isFailure) {
  this.errorMessage = result?.error || "操作失败";  // 只设置实际错误
  this.$message.error(errorMessage);
} else {
  // 未知状态也清空错误，避免显示过期信息
  this.errorMessage = "";
}
```

**预防检查清单**:
- [ ] 成功状态是否清空了错误信息？
- [ ] 错误信息是否只在实际失败时设置？
- [ ] 是否混淆了"消息字段 (message)"和"错误字段 (error)"？
- [ ] 每个状态分支是否都有明确的错误值设置？
- [ ] 用户是否会看到矛盾的状态指示（如同时显示成功提示和错误区域）？

**相关案例**:
- McpToolCard.vue (2026-01-05): MCP 连接成功消息以红色+警告图标显示

---

### 📝 Bug 修复工作流

1. **问题复现**
   - 记录详细的触发条件
   - 截图或录屏保存现场
   - 查看控制台错误信息

2. **根因分析**
   - 使用浏览器开发者工具检查
   - 查看网络请求和响应
   - 检查 CSS 计算值和布局
   - 阅读相关 API 文档

3. **修复实施**
   - 先在小范围测试修复方案
   - 添加必要的注释说明
   - 考虑边界情况

4. **经验总结**
   - 识别问题模式
   - 提取通用解决方案
   - **更新本文档** ⬅️ **强制要求**
   - 建立预防检查清单

5. **知识传播**
   - 与团队分享经验
   - 更新代码规范
   - 添加代码注释或文档

---

### 🛡️ 预防性编码准则

**布局相关**:
```css
/* 固定高度容器必须考虑溢出 */
.fixed-height-container {
  height: 100%;
  overflow-y: auto;  /* 👈 必须 */
}

/* Flex 容器子元素可能需要限制 */
.flex-child {
  flex-shrink: 0;    /* 或设置 min-height/max-height */
  overflow-y: auto;  /* 如果内容可滚动 */
}

/* ⚠️ 动态内容区域必须限制最大高度 */
.dynamic-content-area {
  max-height: 400px;  /* 根据实际情况调整 */
  overflow-y: auto;   /* 内容超出时可滚动 */
}

/* 多个可展开区域共存时的布局策略 */
.expandable-section {
  /* 每个可展开区域的内容都应该有高度限制 */
  /* 避免某个区域撑满整个容器，挤压其他区域 */
}

.expandable-section .content {
  max-height: 400px;
  overflow-y: auto;
}
```

**API 调用相关**:
```javascript
// 始终根据配置动态处理数据结构
const processField = (fieldConfig, value) => {
  switch (fieldConfig.type) {
    case 'file':
      return value;  // 单个对象
    case 'file-list':
      return Array.isArray(value) ? value : [value];  // 数组
    case 'text':
      return String(value);  // 字符串
    default:
      return value;
  }
};
```

**用户体验相关**:
```vue
<!-- 长内容区域必须有视觉提示 -->
<div class="scrollable-area">
  <div v-if="hasMoreContent" class="scroll-indicator">
    ↓ 向下滚动查看更多
  </div>
</div>
```

**HTML 标签结构相关** ⚠️ **极其重要**:
```vue
<!-- ❌ 错误：标签缺少闭合或结构混乱 -->
<div class="wrapper">
  <div class="inner">
  <div v-for="item in items">
    {{ item }}
  </div>
</div>  <!-- 缺少 inner 的闭合标签 -->
</div>

<!-- ✅ 正确：标签结构完整清晰 -->
<div class="wrapper">
  <div class="inner">
    <div v-for="item in items">
      {{ item }}
    </div>
  </div>
</div>

/* 编辑 HTML 模板时的强制检查清单 */
[ ] 每个开始标签都有对应的闭合标签
[ ] 标签嵌套层级正确（使用缩进对齐验证）
[ ] v-for/v-if 等指令的元素结构完整
[ ] 编辑后使用 IDE 的 HTML 验证功能检查
```

**认证与安全相关** 🔴 **极其重要**:
```javascript
// ❌ 错误：从 localStorage 读取并传递用户信息
const userInfo = JSON.parse(localStorage.getItem("userInfo"));
formData.append("user_id", userInfo.id);
formData.append("username", userInfo.username);
formData.append("userInfo", JSON.stringify(userInfo)); // 严重安全隐患！

// ✅ 正确：只传递业务数据，JWT token 自动携带
const formData = new FormData();
formData.append("doc_name", file.name);
formData.append("doc_file", file.raw);
// JWT token 在请求头中自动携带（通过 axios 拦截器）

/* 安全编码强制检查清单 */
[ ] 是否从 localStorage 读取 userInfo 并传递？（禁止！）
[ ] 是否通过 FormData/请求体传递用户身份信息？（禁止！）
[ ] 是否依赖 JWT token 进行身份认证？（必须！）
[ ] 后端是否使用 Depends(get_current_user) 获取用户信息？（必须！）
[ ] 是否存在可被前端伪造的身份参数？（必须消除！）

/* 安全原则 */
// 1. 前端：永远不要传递用户身份信息（user_id, username, owner 等）
// 2. 前端：JWT token 由 axios 拦截器自动携带在请求头中
// 3. 后端：永远从 JWT token 获取用户信息，不要信任前端传递的参数
// 4. 后端：使用 current_user: CurrentUser = Depends(get_current_user) 依赖注入
// 5. localStorage 中的 userInfo 仅用于前端显示，不得用于身份认证
```

```python
# ❌ 错误：信任前端传递的用户信息
async def api_endpoint(
    owner: str = Form(...),           # 可被伪造
    user_id: int = Form(...),          # 可被伪造
    userInfo: str = Form(None)         # 严重安全隐患！
):
    # 直接使用前端传递的用户信息 - 危险！

# ✅ 正确：使用 JWT 认证获取用户信息
async def api_endpoint(
    request_data: RequestModel,
    current_user: CurrentUser = Depends(get_current_user)  # JWT 认证
):
    """
    安全说明：
    - 使用 JWT token 认证获取当前用户信息
    - 用户身份从 current_user 自动获取，无法伪造
    - 不接受任何前端传递的用户身份参数
    """
    user_id = current_user.id
    username = current_user.username

/* 后端安全编码强制检查清单 */
[ ] 所有需要认证的接口都使用了 Depends(get_current_user)？
[ ] 用户信息是否都从 current_user 获取？
[ ] 是否移除了所有可被前端伪造的参数（owner, user_id, userInfo）？
[ ] 是否验证了用户权限？
[ ] 敏感操作是否记录了审计日志（使用真实用户信息）？
```

---

### 📊 Bug 修复记录

| 日期 | 问题描述 | 文件位置 | 解决方案 | 经验编号 |
|------|---------|---------|---------|---------|
| 2025-01-27 | workflow-progress-section 撑满屏幕导致 result-section 不可见 | DifyWorkflowWindow.vue | 添加 `overflow-y: auto` (不完整) | #1 |
| 2025-01-27 | progress-section 内容过多挤压 result-section | DifyWorkflowWindow.vue | 给 .progress-content 添加 `max-height: 400px` 和 `overflow-y: auto` | #1-完善 |
| 2025-01-27 | file 参数类型错误 (400 Bad Request) | DifyWorkflowWindow.vue | 区分 file 和 file-list 处理 | #2 |
| 2025-01-27 | Dify 对话历史使用错误接口 | LeftChat.vue | 使用 listConversations API | #3 |
| 2025-01-27 | deleteConversation user 参数位置错误 | DifyClient/index.js | 从 params 改为 data | #3 |
| 2025-01-27 | HTML 标签结构错误：缺少闭合标签 | DifyWorkflowWindow.vue | 修正 workflow-nodes 的标签嵌套 | #4 |
| 2025-11-26 | 🔴 用户信息明文传递安全漏洞 | KnowledgeListUpload.vue + pilot/server/knowledge/api.py | 前端移除 userInfo 传递，后端使用 JWT 认证 | #5 |
| 2025-11-27 | 日志详情页面字段名不匹配 | LogMgr.vue | 修改 formColumns 字段名为 snake_case (last_operator, action_name, action_module, user_agent) | #4 |
| 2025-11-27 | 客体详情页面字段名不匹配 | LogDetailPrincipalPart.vue | 修正 avue-form 字段名为 snake_case (created_time, action_name) | #4 |
| 2025-11-27 | ECharts 图表过时配置导致警告 | LogMgr.vue | 移除 itemStyle.normal 层级，直接在 itemStyle 配置 | #6 |
| 2025-11-27 | 日志统计图表不显示 | LogMgr.vue | 在 statisticsOpen 中清空并重新加载数据后再绘制图表 | #7 |
| 2025-11-27 | 🔴 导出日志传递 username 安全漏洞 | LogMgr.vue | 移除前端传递的 username 参数，后端应从 JWT token 获取 | #5 |
| 2026-01-05 | MCP 连接成功消息显示为红色+警告图标 | McpToolCard.vue | 成功时清空 connectError，失败时才设置错误信息 | #8 |

---

**重要提醒**: 每次修复 bug 后，**必须**更新本节内容！这是强制要求，用于避免重复犯错。
