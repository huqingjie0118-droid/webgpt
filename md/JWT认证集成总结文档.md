# JWT 认证集成总结文档

**署名作者：胡庆杰**
**创建日期：2026-01-14**
**参考项目：orientgpt/pilot/server/auth**

## 概述

成功将 orientgpt 项目中的 JWT 认证机制集成到 orientgpt-file 项目中，用于 PDF 转 Word 转换历史记录功能的安全认证。

## 集成内容

### 1. 认证模块文件

| 文件 | 说明 | 参考来源 |
|------|------|---------|
| `fileserver/auth/__init__.py` | 模块导出 | - |
| `fileserver/auth/models.py` | 认证数据模型 | `orientgpt/pilot/server/auth/models.py` |
| `fileserver/auth/jwt_handler.py` | JWT处理器 | `orientgpt/pilot/server/auth/jwt_handler.py` |
| `fileserver/auth/dependencies.py` | FastAPI依赖注入 | `orientgpt/pilot/server/auth/dependencies.py` |

### 2. 核心组件

#### JWTHandler 类

**功能**：
- JWT token 解码和验证
- 过期时间检查
- 错误处理

**关键方法**：
```python
def decode_token(token: str) -> TokenData
def verify_token(token: str) -> bool
```

#### CurrentUser 模型

**字段**：
- `id`: 用户ID（从JWT获取）
- `username`: 用户名
- `full_name`: 全名
- `email`: 邮箱
- `roles`: 角色列表
- `state`: 用户状态（1=正常, 0=禁用, -1=锁定）

**方法**：
- `has_role(role_name)`: 检查是否拥有指定角色
- `has_any_role(*role_names)`: 检查是否拥有任一角色
- `is_active()`: 检查用户状态

#### 依赖注入函数

| 函数 | 说明 | 使用场景 |
|------|------|---------|
| `get_current_user()` | 获取当前用户 | 需要用户认证的接口 |
| `get_current_active_user()` | 获取活跃用户 | 需要验证用户状态的接口 |
| `get_optional_user()` | 可选用户认证 | 允许匿名访问的接口 |

### 3. 初始化配置

在 `fileserver/main.py` 中初始化：

```python
# JWT 配置
JWT_SECRET_KEY = os.environ.get('JWT_SECRET_KEY', 'your-secret-key-here')
JWT_ALGORITHM = os.environ.get('JWT_ALGORITHM', 'HS256')

# 初始化JWT处理器
if JWT_SECRET_KEY and JWT_SECRET_KEY != 'your-secret-key-here':
    from auth.jwt_handler import init_jwt_handler
    init_jwt_handler(secret_key=JWT_SECRET_KEY, algorithm=JWT_ALGORITHM)
    print(f"✅ JWT 认证已启用: algorithm={JWT_ALGORITHM}")
```

### 4. 环境变量配置

在 `.env` 文件中配置：

```bash
# JWT 认证配置（必须与 orientgpt-admin 保持一致）
JWT_SECRET_KEY=your-secret-key-here-change-in-production
JWT_ALGORITHM=HS256
```

⚠️ **重要**：JWT_SECRET_KEY 必须与 orientgpt-admin 的密钥一致，否则无法解析 token。

## 使用方式

### API 接口中使用

```python
from fastapi import APIRouter, Depends
from fileserver.auth.dependencies import get_current_user
from fileserver.auth.models import CurrentUser

router = APIRouter()

@router.get("/api/endpoint")
async def my_endpoint(
    current_user: CurrentUser = Depends(get_current_user)
):
    """
    需要JWT认证的接口
    """
    user_id = current_user.id  # 从 JWT 获取，安全可靠
    username = current_user.username

    # 业务逻辑...
    return {"message": f"Hello, {username}"}
```

### 客户端请求示例

```bash
# 在请求头中携带 JWT token
curl -X GET "http://localhost:8080/api/endpoint" \
  -H "Authorization: Bearer {JWT_TOKEN}"
```

### 前端 Axios 配置

```javascript
// axios 拦截器自动添加 token
axios.interceptors.request.use(config => {
  const token = localStorage.getItem('jwt_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

## 与 orientgpt 的差异

### 简化点

1. **不依赖用户数据库**：
   - orientgpt 从数据库查询完整用户信息
   - orientgpt-file 直接使用 JWT token 中的信息创建简化用户对象
   - 原因：文件服务不需要完整的用户信息，只需要身份标识

2. **移除复杂权限检查**：
   - 移除了 `require_roles()` 和 `require_dept_manager()` 等权限检查装饰器
   - 原因：文件服务的权限模型更简单，只需验证记录所有权

### 保留功能

- ✅ JWT token 解码和验证
- ✅ 过期时间检查
- ✅ 用户状态验证（`get_current_active_user`）
- ✅ 可选认证支持（`get_optional_user`）

## 安全特性

### ✅ 已实现

1. **Token 自动验证**：
   - 自动解码 JWT token
   - 验证签名和过期时间
   - 提取用户信息

2. **身份不可伪造**：
   - 用户ID从token获取，前端无法伪造
   - 所有API都使用 `Depends(get_current_user)`
   - 不接受前端传递的 user_id 参数

3. **所有权验证**：
   - 查询时只返回当前用户的记录
   - 删除和下载前验证记录所有权
   - 防止越权访问

4. **错误处理**：
   - Token无效：返回 401 Unauthorized
   - Token过期：返回 401 Unauthorized
   - 权限不足：返回 403 Forbidden

### 🔧 建议增强

1. **速率限制**：
   - 防止暴力破解和滥用
   - 可使用 `slowapi` 库实现

2. **Token刷新机制**：
   - 当前实现不包括 token 刷新
   - 建议添加 refresh token 机制

3. **日志审计**：
   - 记录所有认证失败尝试
   - 监控异常访问模式

## 测试要点

### 单元测试

```python
# test_jwt_handler.py
def test_decode_valid_token():
    """测试解码有效token"""
    handler = JWTHandler(secret_key="test-secret")
    # ...

def test_decode_expired_token():
    """测试过期token"""
    # ...

def test_decode_invalid_token():
    """测试无效token"""
    # ...
```

### 集成测试

```python
# test_api_auth.py
def test_api_without_token():
    """测试未携带token访问"""
    response = client.get("/api/v1/pdf-conversion-history/")
    assert response.status_code == 401

def test_api_with_invalid_token():
    """测试无效token"""
    headers = {"Authorization": "Bearer invalid-token"}
    response = client.get("/api/v1/pdf-conversion-history/", headers=headers)
    assert response.status_code == 401

def test_api_with_valid_token():
    """测试有效token"""
    token = create_test_token(user_id=1, username="testuser")
    headers = {"Authorization": f"Bearer {token}"}
    response = client.get("/api/v1/pdf-conversion-history/", headers=headers)
    assert response.status_code == 200
```

## 故障排查

### 问题1：JWT 认证失败

**症状**：
- API 返回 401 Unauthorized
- 日志显示 "JWT解码失败"

**排查步骤**：
1. 检查 JWT_SECRET_KEY 是否与 orientgpt-admin 一致
2. 验证 token 是否正确携带在请求头中
3. 检查 token 是否过期

### 问题2：JWT 处理器未初始化

**症状**：
- RuntimeError: "JWT处理器未初始化"

**解决方案**：
1. 检查 .env 文件中的 JWT_SECRET_KEY 配置
2. 确保不是默认值 "your-secret-key-here"
3. 重启服务

### 问题3：用户信息不正确

**症状**：
- user_id 或 username 为空或错误

**排查步骤**：
1. 检查 JWT token payload 格式
2. 验证 token 中包含 "sub"（username）和 "user_id" 字段
3. 使用 jwt.io 在线工具解码 token 查看内容

## 依赖库

```txt
# requirements.txt
fastapi>=0.104.0
python-jose[cryptography]>=3.3.0
```

安装命令：
```bash
pip install fastapi python-jose[cryptography]
```

## 相关文件清单

### orientgpt-file 项目

- `/home/clark/project/orientgpt-file/fileserver/auth/__init__.py`
- `/home/clark/project/orientgpt-file/fileserver/auth/models.py`
- `/home/clark/project/orientgpt-file/fileserver/auth/jwt_handler.py`
- `/home/clark/project/orientgpt-file/fileserver/auth/dependencies.py`
- `/home/clark/project/orientgpt-file/fileserver/main.py` (JWT 初始化)
- `/home/clark/project/orientgpt-file/.env.example` (配置示例)
- `/home/clark/project/orientgpt-file/fileserver/server/api/v1/pdf_conversion_history.py` (使用示例)

### 参考项目 (orientgpt)

- `/home/clark/project/orientgpt/pilot/server/auth/jwt_handler.py`
- `/home/clark/project/orientgpt/pilot/server/auth/models.py`
- `/home/clark/project/orientgpt/pilot/server/auth/dependencies.py`
- `/home/clark/project/orientgpt/pilot/server/application.py` (初始化示例)

## 版本历史

| 版本 | 日期 | 说明 |
|------|------|------|
| 1.0.0 | 2026-01-14 | 初始版本，完整集成 JWT 认证 |

---

**总结**：JWT 认证已完全集成并可投入使用，所有 PDF 转换历史 API 都受到 JWT 保护，安全可靠。
