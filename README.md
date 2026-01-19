# 智能化知识平台

面向企业内部知识运营、智能体编排与权限治理的统一门户。项目基于 Vue 2 + npm workspaces，将用户端、管理员端及共享能力拆分成独立包，在同一仓库内协同演进，让日常聊天问答、资源检索、工具编排与后台治理形成闭环。

## 系统架构
前端整体由三个 npm workspace 组成，依赖共享层提供的统一能力后与后端服务集成。核心架构如下：

```
                         +------------------------------+
                         |  后端服务 (认证 / 知识 / 工具等) |
                         +------------------------------+
                                     ^
                                     | Axios 调用
                            packages/shared/src/request
                                     ^
        +----------------------------+-----------------------------+
        |                                                          |
+-------------------------+                         +-------------------------+
| packages/user-app       |                         | packages/admin-app      |
| - 登录与工作台          |                         | - /sysMgr 治理控制台      |
| - 聊天 / 知识 / 工具    |                         | - 人员/角色/部门/日志     |
| - 智能体与资产运营      |                         | - 功能点配置              |
+-------------------------+                         +-------------------------+
        ^                                                          ^
        |                                                          |
        +--------------------+-----------------+-------------------+
                             | packages/shared |
                             | - api / utils   |
                             | - mixins / 指令  |
                             | - 组件与资源     |
                             +------------------+
```

- `packages/shared` 输出的 `request`、`api`、`utils`、`mixins`、`directive` 是双端的共同基座，通过 `@shared/*` 别名引用。
- 运行时配置由各端 `public/env.js` 写入 `window.project`，在登录与跳转逻辑中统一读取。
- 登录态与权限通过本地 `token` 与 `userInfo` 管理，`shared/request/request.js` 拦截器负责统一的鉴权失败处理和错误提示。

## 包职责详解
### `packages/user-app/`
- **路由与布局**：`src/router/index.js` 将聊天、知识库、工具、智能体、语料、模型、反馈等模块纳入同一工作台，并在路由守卫中校验登录态。
- **聊天与多模问答**：`src/components/chat` 聚合 `ChatWindow.vue`（普通/知识库/数据库/翻译模式）、`DifyChatWindow.vue`（Dify 智能体对话）等交互组件。
- **知识与资产运营**：`src/components/centerInlet` 提供知识库、SQL 查询、工具入口、资源检索等能力；`src/components/pages/CorpusMgr`、`ModelMgr`、`FeedbackMgr` 管理语料、模型与反馈全流程。
- **智能体与工具生态**：`src/components/agent` 负责智能体空间、列表、详情与分组；`src/components/pages/McpTools`、`ToolsBase` 管理自建工具与 MCP 工具接入。
- **公共组件**：`src/components/pages/Common` 收敛文件上传、树形选择、用户选择等可复用组件，配合 shared 层降低重复实现。

### `packages/admin-app/`
- **系统治理入口**：`src/router/index.js` 重定向至 `/sysMgr`，并在 `beforeEach` 中校验管理员账号（`userInfo.id ∈ [-1, -2, -3]`）后才允许访问。
- **治理模块编排**：`src/router/sysMgr.js` 描述系统管理菜单树，覆盖首页、人员管理、角色管理、日志管理、部门管理与功能点配置。
- **页面实现**：`src/components/pages/SysMgr` 内的 `UserMgr`、`RoleMgr`、`DeptMgr`、`LogMgr`、`FuncMgr` 分别实现列表、表单、权限动作等治理场景。

### `packages/shared/`
- **请求封装**：`src/request/request.js` 创建 Axios 实例并设置鉴权、错误码、异常提示；`requestChat.js`、`requestDify.js`、`requestMcp.js` 等按业务分类调用后端。
- **接口聚合**：`src/api` 目录按业务拆分智能体 (`Agent`)、Dify (`DifyClient`)、反馈 (`Feedback`)、登录 (`Login`)、系统 (`System`)、Xinference 等模块化 API。
- **通用工具**：`src/utils` 存放缓存、校验、格式化等函数；`src/mixins` 与 `src/directive` 提供组件级能力扩展；`src/components` 供双端复用 UI 组件。

## 功能模块地图
### 用户端工作台
- **聊天与协同**：`ChatWindow.vue` 支持模式切换、历史记录、提示词调用；`FloatingFeedback.vue` 在任何页面收集用户反馈。
- **知识运维**：`KnowledgeBase.vue`、`knowledgeList/Index.vue` 负责知识检索与详情管理；`SqlBase.vue` 将结构化查询能力整合到同一入口。
- **工具调用**：`ToolsBase/Index.vue`、`ToolsList/Index.vue` 列出可用工具，结合 `shared/api/Tools` 实现执行链路；`McpToolManager.vue` 管理 MCP 适配。
- **智能体管理**：`AgentSpaceManage.vue` 维护空间层级，`AgentList.vue` 与 `AgentDetail.vue` 提供配置、测试、上下线等操作。
- **资产治理**：`CorpusMgrNew.vue` 支撑语料导入、审核、更新；`ModelManagement.vue` 对接模型配置与状态监控；`FeedbackManage.vue` 回流用户反馈。

### 管理员端治理中心
- **账号与权限**：`UserMgr/UserMgr.vue` 维护人员信息，`RoleMgr/RoleMgr.vue` 管理角色与权限关系。
- **组织结构**：`DeptMgr/DeptMgr.vue` 提供部门树维护能力，支撑人员归属。
- **安全审计**：`LogMgr/LogMgr.vue` 聚合操作日志，便于审计追踪。
- **功能点开关**：`FuncMgr/FuncMgrBackground.vue` 控制功能点可见与授权，保障灰度与合规。

### 共享设施
- **统一鉴权**：所有接口调用经由 `shared/request` 注入 `Authorization` 头，遇到 401/403/10011039 等状态码时统一退出并提示。
- **API 版本治理**：接口模块按照业务领域拆分，便于在多端共享与版本管控；例如 `shared/api/DifyClient` 汇总与 Dify 服务的交互。
- **工具与指令**：自定义指令、混入与基础组件统一在 shared 层，减少用户端与管理员端的重复维护成本。

## 数据与通信流程
1. 用户在 user-app 登录（`src/views/Login.vue`），成功后将 `token`、`userInfo` 缓存到 `localStorage`。
2. 双端后续请求通过 `shared/request/request.js` 自动附带 `Authorization` 头，与后端网关交互。
3. 如果后端返回鉴权异常，拦截器调用 `toLogin` 清理缓存并提示重新登录；用户端会将访问重定向到 `/login`，管理员端则强制跳转 `/login` 并阻断非法账号。
4. 运行时配置（接口域名、页面标题、跨端跳转 URL 等）由 `public/env.js` 注入，页面读取 `window.project` 进行差异化配置。

## 技术栈
- **框架与语言**：Vue.js 2.x、Vue Router、Vuex、ES2015+
- **UI 体系**：Element UI、Avue，自定义样式在各端 `src/assets` 内维护。
- **辅助库**：Axios、Clipboard.js、Highlight.js、ECharts 等，通过 shared 封装统一引入。
- **构建与工具**：Vue CLI (Webpack)、npm workspaces、Volta 锁定 Node 24.4.0。

## 开发流程
1. 安装依赖：`npm install`
2. 启动用户端：`npm run dev:user`
3. 启动管理员端：`npm run dev:admin`
4. 构建：`npm run build:user` / `npm run build:prod:user` / `npm run build:stage:user`（管理员端同理，将 `user` 替换为 `admin`）
5. 静态预览：构建完成后使用 `npx serve packages/<app>/dist`
6. 推荐手工验收：登录流程、聊天模式切换、知识库检索、工具执行、智能体配置、管理员权限验证与日志查询。

## 配置规范
- 环境变量文件：`packages/*/ .env.devlopment`、`.env.prodution`、`.env.test`。
- 运行时注入：`packages/*/public/env.js` 写入 `window.project`，包括 `name`、`adminBaseUrl`、`loginUrl` 等关键字段。
- 登录与跳转：`user-app` 的路由守卫根据 `token` 判断是否重定向 `/login`；管理员端额外校验 `userInfo.id` 是否属于管理员白名单。
- 构建配置：各端拥有独立的 `vue.config.js`、`jsconfig.json`，确保代理、路径别名、打包策略互不冲突。

## 目录结构
```
webgpt
├── package.json            # npm workspaces 根配置
├── packages
│   ├── user-app/           # 终端用户门户
│   │   ├── src/components  # 聊天、智能体、知识、工具等模块
│   │   ├── src/router      # 工作台路由与守卫
│   │   └── src/store       # Vuex 状态管理
│   ├── admin-app/          # 系统治理后台
│   │   ├── src/router      # /sysMgr 菜单与管理员校验
│   │   └── src/components  # 人员、角色、日志、部门、功能配置
│   └── shared/             # 跨端共享能力
│       ├── src/api         # 业务 API 封装
│       ├── src/request     # Axios 实例与业务请求
│       ├── src/utils       # 工具方法
│       ├── src/mixins      # Vue mixins
│       └── src/components  # 复用组件
└── README.md
```

## 协作建议
- 共享优先：新增通用逻辑请放入 `packages/shared`，通过 `@shared/*` 在两端复用，避免复制粘贴。
- 组件规范：保持 Vue 2 单文件组件格式、PascalCase 组件名与 2 空格缩进；状态、action、getter 使用 camelCase。
- 日志策略：关键流程通过 `shared/request` 的错误处理及时反馈；如需额外日志，请使用合适的日志级别并避免泄露敏感信息。
- 发布前检查：由于暂无自动化测试，务必手动完成核心链路的冒烟测试，并同步更新相关使用文档或截图。

该 README 覆盖项目的核心结构、模块分工与协作规范，便于新成员快速对齐背景并定位到对应代码实现。
