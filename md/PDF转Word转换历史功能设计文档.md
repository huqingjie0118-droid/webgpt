# PDF 转 Word 转换历史功能设计文档

**署名作者：胡庆杰**
**创建日期：2026-01-14**

## 功能概述

为 PDF 转 Word 工具添加转换历史记录功能，记录每个用户的转换任务和转换结果，支持查看历史、重新下载和删除操作。

## 设计特点

- **安全性**：使用 JWT 认证，用户信息从 token 获取，不可伪造
- **用户隔离**：每个用户只能查看和操作自己的历史记录
- **紧凑设计**：UI 设计小巧优雅，与 Element UI 蓝色系保持一致
- **自动保存**：转换成功后自动添加历史记录
- **分页加载**：支持滚动加载更多历史记录

## 技术架构

### 前端架构

- **位置**：`/home/clark/project/webgpt/packages/user-app/src/components/tools/PdfToWordConverter.vue`
- **框架**：Vue.js 2 + Element UI
- **样式**：紧凑卡片式设计，使用 Element UI 蓝色系 (#409EFF)

**关键功能**：
1. 页面加载时自动获取历史记录
2. 转换完成后自动保存历史
3. 支持分页加载（默认每页10条）
4. 悬停显示操作按钮（下载、删除）
5. 状态颜色标识（成功绿色、失败红色、进行中蓝色）

### 后端架构

#### 数据库设计

- **数据库**：PostgreSQL (orientgpt_file)
- **表名**：`pdf_conversion_history`
- **迁移脚本**：`/home/clark/project/orientgpt-file/fileserver/file_manager/db/migrations/001_create_pdf_conversion_history.sql`

**表结构**：

```sql
CREATE TABLE pdf_conversion_history (
    id SERIAL PRIMARY KEY,
    user_id VARCHAR(50) NOT NULL,           -- 用户ID（从JWT获取）
    filename VARCHAR(255) NOT NULL,         -- 原始PDF文件名
    file_size BIGINT NOT NULL,             -- 文件大小（字节）
    pdf_type VARCHAR(20),                   -- PDF类型：text / scanned
    conversion_method VARCHAR(50),          -- 转换方法：pdf2docx / ocr-normal / ocr-accurate
    ocr_mode VARCHAR(20),                   -- OCR模式：normal / accurate
    status VARCHAR(20) NOT NULL DEFAULT 'processing',  -- 状态：success / failed / processing
    error_message TEXT,                     -- 错误信息
    output_path VARCHAR(500),               -- 转换后的Word文件路径
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 索引
CREATE INDEX idx_pdf_conversion_history_user_id ON pdf_conversion_history(user_id);
CREATE INDEX idx_pdf_conversion_history_created_at ON pdf_conversion_history(created_at DESC);
```

#### API 设计

**位置**：`/home/clark/project/orientgpt-file/fileserver/server/api/v1/pdf_conversion_history.py`

**端点列表**：

| 方法 | 路径 | 说明 | 认证 |
|------|------|------|------|
| GET | `/api/v1/pdf-conversion-history/` | 获取历史记录列表（分页） | JWT ✓ |
| POST | `/api/v1/pdf-conversion-history/` | 创建历史记录 | JWT ✓ |
| DELETE | `/api/v1/pdf-conversion-history/{id}` | 删除历史记录 | JWT ✓ |
| GET | `/api/v1/pdf-conversion-history/{id}/download` | 下载转换文件 | JWT ✓ |

**路由说明**：
- 使用 `/api/v1/pdf-conversion-history` 而不是 `/api/convert/history`
- 原因：前端的 `/api/convert` 已代理到 `orientgpt-fileloader` 服务（端口 5055）
- 转换历史功能在 `orientgpt-file` 服务（端口 8080）
- 前端 `vue.config.js` 中添加了专门的代理规则：
  ```javascript
  "/api/v1/pdf-conversion-history": {
    target: "http://localhost:8080",
    changeOrigin: true
  }
  ```

**安全机制**：
- 所有接口都使用 JWT 认证
- `user_id` 从 JWT token 获取，不接受前端传递
- 验证记录所有权，只能操作自己的记录
- 下载前验证文件存在性和所有权

## 部署步骤

### 1. 数据库初始化

```bash
# 连接到 PostgreSQL 数据库
psql -U postgres -d orientgpt_file

# 执行迁移脚本
\i /home/clark/project/orientgpt-file/fileserver/file_manager/db/migrations/001_create_pdf_conversion_history.sql
```

### 2. 后端配置

orientgpt-file 服务会自动加载新的数据库模型和 API 路由，无需额外配置。

重启服务：

```bash
cd /home/clark/project/orientgpt-file
./run.sh  # 或 python3 start.py --dev
```

### 3. 前端部署

前端代码已集成到 `PdfToWordConverter.vue`，无需额外配置。

重新构建用户端：

```bash
cd /home/clark/project/webgpt
npm run build:user
```

## API 使用示例

### 获取历史记录

```bash
curl -X GET "http://localhost:8080/api/v1/pdf-conversion-history/?page=1&page_size=10" \
  -H "Authorization: Bearer {JWT_TOKEN}"
```

**响应示例**：

```json
{
  "items": [
    {
      "id": 1,
      "user_id": "123",
      "filename": "document.pdf",
      "file_size": 1024000,
      "pdf_type": "text",
      "conversion_method": "pdf2docx",
      "ocr_mode": "normal",
      "status": "success",
      "error_message": null,
      "output_path": "/path/to/output.docx",
      "created_at": "2026-01-14T10:00:00",
      "updated_at": "2026-01-14T10:00:05"
    }
  ],
  "total": 25,
  "page": 1,
  "page_size": 10,
  "has_more": true
}
```

### 创建历史记录

```bash
curl -X POST "http://localhost:8080/api/v1/pdf-conversion-history/" \
  -H "Authorization: Bearer {JWT_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "filename": "document.pdf",
    "file_size": 1024000,
    "pdf_type": "text",
    "conversion_method": "pdf2docx",
    "ocr_mode": "normal",
    "status": "success",
    "output_path": "/path/to/output.docx"
  }'
```

### 删除历史记录

```bash
curl -X DELETE "http://localhost:8080/api/v1/pdf-conversion-history/1" \
  -H "Authorization: Bearer {JWT_TOKEN}"
```

### 下载转换文件

```bash
curl -X GET "http://localhost:8080/api/v1/pdf-conversion-history/1/download" \
  -H "Authorization: Bearer {JWT_TOKEN}" \
  -O -J
```

## JWT 认证集成

### ✅ 已完成

JWT 认证已完全集成到 orientgpt-file 项目，参考 orientgpt 项目的实现。

**实现文件**：

1. **JWT 处理器**：`/home/clark/project/orientgpt-file/fileserver/auth/jwt_handler.py`
   - 提供 JWT token 的解码和验证功能
   - 兼容 orientgpt-admin 的 JWT 实现

2. **认证模型**：`/home/clark/project/orientgpt-file/fileserver/auth/models.py`
   - `CurrentUser`: 当前用户信息模型
   - `TokenData`: JWT token 数据模型
   - `Role`: 用户角色模型

3. **依赖注入**：`/home/clark/project/orientgpt-file/fileserver/auth/dependencies.py`
   - `get_current_user()`: 从 JWT token 获取当前用户
   - `get_current_active_user()`: 获取活跃用户（状态检查）
   - `get_optional_user()`: 可选的用户认证

**初始化方式**：

在 `fileserver/main.py` 中自动初始化：

```python
# 从环境变量读取 JWT 配置
JWT_SECRET_KEY = os.environ.get('JWT_SECRET_KEY', 'your-secret-key-here')
JWT_ALGORITHM = os.environ.get('JWT_ALGORITHM', 'HS256')

# 初始化 JWT 处理器
from auth.jwt_handler import init_jwt_handler
init_jwt_handler(secret_key=JWT_SECRET_KEY, algorithm=JWT_ALGORITHM)
```

**配置说明**：

在 `.env` 文件中配置（参考 `.env.example`）：

```bash
# JWT 配置（必须与 orientgpt-admin 保持一致）
JWT_SECRET_KEY=your-secret-key-here-change-in-production
JWT_ALGORITHM=HS256
```

**使用方式**：

所有历史记录 API 都已使用 JWT 认证：

```python
from fileserver.auth.dependencies import get_current_user
from fileserver.auth.models import CurrentUser

@router.get("/")
async def list_conversion_history(
    current_user: CurrentUser = Depends(get_current_user)
):
    user_id = str(current_user.id)  # 从 JWT 获取，安全可靠
    # ...
```

**安全特性**：

- ✅ Token 自动解码和验证
- ✅ 过期时间检查
- ✅ 用户ID从token提取，不可伪造
- ✅ 所有历史记录API都受JWT保护
- ✅ 自动验证记录所有权

**JWT Token 格式**：

```json
{
  "sub": "username",      // 用户名（必需）
  "user_id": 123,         // 用户ID（必需）
  "exp": 1234567890       // 过期时间（Unix时间戳）
}
```

## 前端集成要点

### 1. 历史记录加载

在组件 `mounted` 钩子中自动加载：

```javascript
mounted() {
  this.loadHistory();
}
```

### 2. 自动保存历史

在转换成功后调用：

```javascript
handleConversionSuccess(result) {
  // ... 其他逻辑

  // 保存历史记录
  this.saveHistory(result);
}
```

### 3. 时间格式化

使用智能时间显示：
- 1分钟内：刚刚
- 1小时内：X分钟前
- 今天：HH:mm
- 昨天：昨天 HH:mm
- 更早：MM-DD HH:mm

## 测试清单

- [ ] 数据库迁移成功执行
- [ ] API 端点响应正常
- [ ] JWT 认证正确实现
- [ ] 前端历史列表正常显示
- [ ] 转换成功后自动保存历史
- [ ] 分页加载功能正常
- [ ] 下载历史文件功能正常
- [ ] 删除历史记录功能正常
- [ ] 用户隔离（只能看到自己的记录）
- [ ] 权限验证（不能删除/下载他人文件）

## 安全检查清单

- [x] 用户ID从JWT获取，不可伪造
- [x] 所有API都有JWT认证保护
- [x] 验证记录所有权
- [x] 下载前验证文件存在性
- [x] SQL注入防护（使用ORM参数化查询）
- [x] JWT认证已完全实现（参考orientgpt项目）
- [ ] 文件路径遍历防护（建议添加）
- [ ] 速率限制（防止滥用，建议添加）

## 性能优化建议

1. **数据库索引**：已创建 `user_id` 和 `created_at` 索引
2. **分页查询**：避免一次加载所有历史记录
3. **缓存机制**：可考虑 Redis 缓存热门查询
4. **文件清理**：定期清理过期的转换文件（可选）

## 未来扩展

1. **批量操作**：支持批量删除历史记录
2. **搜索过滤**：按文件名、日期范围搜索
3. **统计分析**：转换次数、成功率统计
4. **文件预览**：在线预览转换后的Word文档
5. **分享功能**：生成临时下载链接分享给他人

## 相关文件清单

### 前端文件
- `/home/clark/project/webgpt/packages/user-app/src/components/tools/PdfToWordConverter.vue`

### 后端文件
- `/home/clark/project/orientgpt-file/fileserver/file_manager/db/models.py` - 数据库模型
- `/home/clark/project/orientgpt-file/fileserver/file_manager/db/migrations/001_create_pdf_conversion_history.sql` - 迁移脚本
- `/home/clark/project/orientgpt-file/fileserver/server/api/v1/pdf_conversion_history.py` - API路由
- `/home/clark/project/orientgpt-file/fileserver/main.py` - 应用主文件（已注册路由）

### orientgpt-fileloader 文件
- `/home/clark/project/orientgpt-fileloader/fileloader/models/conversion_history.py` - 备用模型文件

## 故障排查

### 问题1：历史记录不显示

**可能原因**：
- JWT token 无效或过期
- API 端点未正确配置
- CORS 跨域问题

**解决方案**：
1. 检查浏览器控制台网络请求
2. 验证 JWT token 是否正确携带
3. 检查后端日志

### 问题2：无法下载文件

**可能原因**：
- 文件路径不存在
- 文件权限问题
- 记录所有权验证失败

**解决方案**：
1. 检查 `output_path` 字段是否正确
2. 验证文件系统权限
3. 确认用户ID匹配

### 问题3：数据库连接失败

**可能原因**：
- PostgreSQL 服务未启动
- 数据库连接配置错误
- 表未创建

**解决方案**：
1. 检查数据库服务状态
2. 验证连接字符串
3. 执行迁移脚本

## 维护建议

1. **定期备份**：备份 `pdf_conversion_history` 表数据
2. **日志监控**：监控API调用频率和错误率
3. **存储清理**：定期清理过期的转换文件（如30天前的）
4. **性能监控**：监控查询性能，必要时优化索引

## 版本历史

| 版本 | 日期 | 作者 | 说明 |
|------|------|------|------|
| 1.0.0 | 2026-01-14 | 胡庆杰 | 初始版本，包含基础CRUD功能 |

---

**注意事项**：
1. JWT 认证需要在实际部署前完成集成
2. 文件存储路径需要根据实际环境配置
3. 生产环境建议增加速率限制和监控
