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

# Repository Guidelines

- Monorepo layout under `packages/`: `user-app/` serves end users, `admin-app/` hosts系统治理视图, and `shared/` exposes cross-cutting code (`api/`, `request/`, `utils/`, `mixins/`, `directive/`).
- Each app keeps its own `src/`, `public/`, `vue.config.js`, and `jsconfig.json`. 用户端承载聊天、知识库、语料/模型管理、反馈与资源检索；管理员端聚焦 `/sysMgr` 下的权限与系统配置，登陆入口统一位于 user-app，由登录逻辑按角色跳转。
- Shared modules importable via `@shared/*`; avoid duplicating helpers inside the app packages. Place new common assets in `packages/shared/src` and surface them through the alias.

## Build, Test, and Development Commands
- Install once at the repo root: `npm install` (npm workspaces, Node 24.4.0 via Volta).
- Run user workspace: `npm run dev:user`; build variants with `npm run build:user`, `npm run build:prod:user`, `npm run build:stage:user`.
- Run admin workspace: `npm run dev:admin`; build via `npm run build:admin` (or `:prod:admin`, `:stage:admin`).
- Preview bundles with `npx serve packages/<app>/dist` after each build to validate assets and shared imports.

## Coding Style & Naming Conventions
- Keep Vue 2 SFC conventions, 2-space indentation, and `PascalCase` component names. Use `camelCase` for state/actions and `SCREAMING_SNAKE_CASE` for env constants.
- Align new code with Element UI + Avue patterns; encapsulate complex layouts in reusable components inside the relevant package.
- When touching shared utilities, document intent with concise comments—changes affect both apps simultaneously.

## Testing Guidelines
- No automated runner yet. Smoke-test关键路径：
  - 用户端：登录、聊天模式切换、知识库查询、工具/资源检索。
  - 管理端：`/sysMgr` 各模块、语料/模型管理、反馈处理与智能体空间。
- If you add Jest/Vitest, colocate specs under the corresponding package (`packages/<app>/src/__tests__`) and wire npm scripts per workspace.
- Capture UI evidence (screenshots/GIF) whenever updating shared components or权限逻辑。

## Commit & Pull Request Guidelines
- Follow Conventional Commits (`type(scope): summary`), e.g., `feat(user-app): support workflow diff view` or `refactor(shared): dedupe request wrapper`.
- PRs must list impacted packages, env variables touched, local verification steps (`npm run dev:admin` etc.), and attach UI/API contrasts when behaviour changes.
- Breaking changes to shared code require notifying both app owners; update `README.md` and relevant onboarding docs alongside the code.

## Environment & Security Notes
- Keep `.env.devlopment`, `.env.prodution`, `.env.test` scoped per app; never commit sensitive values.
- `public/env.js` controls runtime branding/endpoint injection—update each app’s copy and rebuild to confirm `window.project` stays in sync.
- `window.project.adminBaseUrl` 与 `window.project.loginUrl` 驱动角色跳转（用户端 -> 管理端）；不同域名或端口部署时务必调整为正确地址。
