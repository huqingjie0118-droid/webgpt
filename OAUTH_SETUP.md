# OAuth 2.0 客户端配置指南

## 概述

前端应用已适配新的OAuth 2.0标准认证接口。本文档说明如何配置OAuth客户端凭证。

## 快速配置

### 1. 后端配置（OrientGPT Admin）

在 `/home/clark/project/orientgpt-admin/orientgpt_admin/.env` 文件中设置：

```bash
# OAuth 2.0 客户端配置
OAUTH_DEFAULT_CLIENT_ID=orientgpt-admin-default
OAUTH_DEFAULT_CLIENT_SECRET=your-secure-secret-here
```

**生成安全密钥**（推荐）：

```bash
# 使用Python生成随机密钥
python -c "import secrets; print(secrets.token_urlsafe(32))"
```

### 2. 初始化OAuth客户端

运行数据库初始化脚本：

```bash
cd /home/clark/project/orientgpt-admin/orientgpt_admin
python scripts/init_db.py --init
```

初始化后会显示：

```
✓ OAuth客户端创建成功
  Client ID: orientgpt-admin-default
  Client Secret: [你设置的密钥]
  ⚠️  请妥善保存client_secret，它不会再次显示！
```

### 3. 前端配置（WebGPT）

**重要**：前端代码中已配置默认client_secret为 `default-secret-change-in-production`。

**推荐方式1：通过环境变量（推荐）**

在前端构建时传入环境变量：

```bash
# 在 packages/admin-app/.env.devlopment 中添加
VUE_APP_OAUTH_CLIENT_ID=orientgpt-admin-default
VUE_APP_OAUTH_CLIENT_SECRET=your-secure-secret-here

# 在 packages/user-app/.env.devlopment 中添加
VUE_APP_OAUTH_CLIENT_ID=orientgpt-admin-default
VUE_APP_OAUTH_CLIENT_SECRET=your-secure-secret-here
```

然后修改 `LoginPage.vue` 使用环境变量：

```javascript
loginForm: {
  username: "",
  permit: "",
  grant_type: "password",
  client_id: process.env.VUE_APP_OAUTH_CLIENT_ID || "orientgpt-admin-default",
  client_secret: process.env.VUE_APP_OAUTH_CLIENT_SECRET || "default-secret-change-in-production",
  firstTabPath: "",
},
```

**推荐方式2：后端代理（最安全）**

不在前端存储client_secret，而是通过后端代理进行认证：

1. 在后端添加代理接口：`/webapi/auth/proxy-login`
2. 前端调用代理接口，只传username和password
3. 后端在代理接口中自动添加client_id和client_secret

**开发环境快速配置（仅用于开发）**

如果只是开发测试，可以直接在前端代码中硬编码：

```javascript
// packages/shared/src/components/login/LoginPage.vue
loginForm: {
  username: "",
  permit: "",
  grant_type: "password",
  client_id: "orientgpt-admin-default",
  client_secret: "test-secret-123456", // 与后端.env保持一致
  firstTabPath: "",
},
```

**⚠️ 警告**：生产环境绝对不要在前端硬编码client_secret！

## 主要变更说明

### 接口变更

| 项目 | 旧版本 | 新版本 |
|------|--------|--------|
| **URL** | `/api/login/webapi/auth/open/oauth-token` | `/api/login/oauth/token` |
| **HTTP方法** | GET | POST |
| **Content-Type** | Query参数 | `application/x-www-form-urlencoded` |
| **密码编码** | Base64编码 | 明文（依赖HTTPS） |

### 代码变更

**前端文件**：
- `packages/admin-app/src/store/modules/user.js` - 改为POST请求
- `packages/user-app/src/store/modules/user.js` - 改为POST请求
- `packages/shared/src/components/login/LoginPage.vue` - 移除Base64编码

**后端文件**：
- `orientgpt_admin/app/api/endpoints/auth.py` - 新OAuth 2.0端点
- `orientgpt_admin/app/services/oauth_service.py` - OAuth客户端管理
- `orientgpt_admin/app/services/oauth_token_service.py` - Token服务

## 测试验证

### 测试登录

1. 启动后端服务：

```bash
cd /home/clark/project/orientgpt-admin/orientgpt_admin
python main.py
```

2. 启动前端服务：

```bash
cd /home/clark/project/webgpt/packages/admin-app
npm run serve
```

3. 访问 http://localhost:7084 并使用测试账号登录：

```
用户名: testUser
密码: 12345678Aa!
```

### 测试OAuth接口

使用curl测试：

```bash
curl -X POST "http://localhost:8001/oauth/token" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "grant_type=password" \
  -d "username=testUser" \
  -d "password=12345678Aa!" \
  -d "client_id=orientgpt-admin-default" \
  -d "client_secret=your-secure-secret-here" \
  -d "scope=all"
```

预期响应：

```json
{
  "access_token": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "token_type": "bearer",
  "expires_in": 3600,
  "refresh_token": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "scope": "all",
  "id": 1,
  "jti": "uuid"
}
```

## 常见问题

### Q1: 前端报错 "invalid_client"

**原因**: client_id或client_secret不匹配

**解决**:
1. 检查后端.env中的`OAUTH_DEFAULT_CLIENT_SECRET`
2. 确保前端使用相同的client_secret
3. 运行 `python scripts/init_db.py --init` 重新初始化

### Q2: 前端报错 "invalid_grant"

**原因**: 用户名或密码错误

**解决**:
1. 确认用户账号存在且未被锁定
2. 检查密码是否正确
3. 查看后端日志获取详细错误信息

### Q3: 跨域问题

**解决**: 在后端main.py中已配置CORS，确保：

```python
allow_origins=os.getenv('CORS_ALLOW_ORIGINS', '*').split(','),
```

### Q4: 生产环境安全建议

1. ✅ 使用HTTPS传输
2. ✅ client_secret使用强密码（32+字符）
3. ✅ 定期轮换client_secret
4. ✅ 使用后端代理模式，不在前端存储secret
5. ✅ 设置 `OAUTH_FORCE_HTTPS=true`

## 刷新令牌使用

新OAuth 2.0接口支持刷新令牌，可以在access_token过期后获取新token：

```javascript
// 使用refresh_token获取新token
const formData = new URLSearchParams();
formData.append('grant_type', 'refresh_token');
formData.append('refresh_token', storedRefreshToken);
formData.append('client_id', 'orientgpt-admin-default');
formData.append('client_secret', 'your-secret');

const response = await axios.post('/api/login/oauth/token', formData, {
  headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
});
```

## 参考文档

- OAuth 2.0迁移指南: `/home/clark/project/orientgpt-admin/docs/OAUTH2_MIGRATION_GUIDE.md`
- OAuth 2.0规范: RFC 6749

---

**文档版本**: 1.0
**最后更新**: 2026-01-08
**适用版本**: OrientGPT Admin v1.0.1+ / WebGPT v1.0+
