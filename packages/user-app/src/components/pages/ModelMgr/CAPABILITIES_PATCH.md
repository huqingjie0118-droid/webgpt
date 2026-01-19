# Vue 前端 Capabilities 支持补丁

## 修改说明

需要在 `ModelManagementImproved.vue` 中添加以下修改来支持 capabilities 功能。

---

## 1. 在表格中添加"模型能力"列

在**第 169 行**（描述列之后）添加新列：

```vue
<!-- 在 <el-table-column prop="description" label="描述" min-width="150"></el-table-column> 之后添加 -->

<!-- ✨ 新增：模型能力列 -->
<el-table-column label="模型能力" width="200">
  <template slot-scope="scope">
    <div class="capabilities-badges">
      <el-tag
        v-if="scope.row.capabilities && scope.row.capabilities.tools"
        type="primary"
        size="mini"
        effect="dark"
        style="margin-right: 4px; margin-bottom: 4px;"
      >
        <i class="el-icon-setting"></i> 工具调用
      </el-tag>
      <el-tag
        v-if="scope.row.capabilities && scope.row.capabilities.vision"
        type="warning"
        size="mini"
        effect="dark"
        style="margin-right: 4px; margin-bottom: 4px;"
      >
        <i class="el-icon-view"></i> 多模态
      </el-tag>
      <el-tag
        v-if="scope.row.capabilities && scope.row.capabilities.stream"
        type="success"
        size="mini"
        effect="plain"
        style="margin-right: 4px; margin-bottom: 4px;"
      >
        <i class="el-icon-connection"></i> 流式
      </el-tag>
      <el-tag
        v-if="scope.row.capabilities && scope.row.capabilities.chat"
        type="info"
        size="mini"
        effect="plain"
        style="margin-right: 4px; margin-bottom: 4px;"
      >
        <i class="el-icon-chat-dot-round"></i> 对话
      </el-tag>
      <span v-if="!scope.row.capabilities || Object.keys(scope.row.capabilities).length === 0" style="color: #999; font-size: 12px;">
        无能力信息
      </span>
    </div>
  </template>
</el-table-column>
```

---

## 2. 在平台模型表格中也添加能力列

在**第 215 行左右**（平台模型表格中）添加类似的列：

```vue
<!-- 在平台模型的 <el-table-column prop="status" label="状态"> 之后添加 -->

<!-- ✨ 新增：模型能力列 -->
<el-table-column label="模型能力" width="200">
  <template slot-scope="scope">
    <div class="capabilities-badges">
      <el-tag
        v-if="scope.row.capabilities && scope.row.capabilities.stream"
        type="success"
        size="mini"
        effect="plain"
        style="margin-right: 4px; margin-bottom: 4px;"
      >
        <i class="el-icon-connection"></i> 流式
      </el-tag>
      <el-tag
        v-if="scope.row.capabilities && scope.row.capabilities.chat"
        type="info"
        size="mini"
        effect="plain"
        style="margin-right: 4px; margin-bottom: 4px;"
      >
        <i class="el-icon-chat-dot-round"></i> 对话
      </el-tag>
      <span v-if="!scope.row.capabilities || Object.keys(scope.row.capabilities).length === 0" style="color: #999; font-size: 12px;">
        自动检测
      </span>
    </div>
  </template>
</el-table-column>
```

---

## 3. 在注册表单中添加能力设置

在**注册对话框表单**（大约第 250-300 行之间，`<el-form-item label="描述">` 之后）添加：

```vue
<!-- 在 description 表单项之后添加 -->

<el-divider content-position="left">模型能力设置</el-divider>

<!-- ✨ 新增：模型能力开关 -->
<el-form-item label="支持工具调用">
  <el-switch
    v-model="registerForm.capability_tools"
    active-text="是"
    inactive-text="否"
  ></el-switch>
  <span style="margin-left: 10px; color: #999; font-size: 12px;">
    (Function Calling) 模型是否支持调用外部工具/函数
  </span>
</el-form-item>

<el-form-item label="支持多模态">
  <el-switch
    v-model="registerForm.capability_vision"
    active-text="是"
    inactive-text="否"
  ></el-switch>
  <span style="margin-left: 10px; color: #999; font-size: 12px;">
    (Vision) 模型是否支持处理图片等多模态内容
  </span>
</el-form-item>

<el-form-item label="支持流式响应">
  <el-switch
    v-model="registerForm.capability_stream"
    active-text="是"
    inactive-text="否"
  ></el-switch>
  <span style="margin-left: 10px; color: #999; font-size: 12px;">
    模型是否支持流式输出（逐字返回）
  </span>
</el-form-item>

<el-form-item label="支持对话">
  <el-switch
    v-model="registerForm.capability_chat"
    active-text="是"
    inactive-text="否"
  ></el-switch>
  <span style="margin-left: 10px; color: #999; font-size: 12px;">
    模型是否支持多轮对话
  </span>
</el-form-item>
```

---

## 4. 在编辑表单中添加能力设置

在**编辑对话框表单**（大约第 320-360 行之间）添加相同的能力设置字段：

```vue
<!-- 在 description 表单项之后添加 -->

<el-divider content-position="left">模型能力设置</el-divider>

<!-- ✨ 新增：模型能力开关 -->
<el-form-item label="支持工具调用">
  <el-switch
    v-model="editForm.capability_tools"
    active-text="是"
    inactive-text="否"
  ></el-switch>
  <span style="margin-left: 10px; color: #999; font-size: 12px;">
    (Function Calling)
  </span>
</el-form-item>

<el-form-item label="支持多模态">
  <el-switch
    v-model="editForm.capability_vision"
    active-text="是"
    inactive-text="否"
  ></el-switch>
  <span style="margin-left: 10px; color: #999; font-size: 12px;">
    (Vision)
  </span>
</el-form-item>

<el-form-item label="支持流式响应">
  <el-switch
    v-model="editForm.capability_stream"
    active-text="是"
    inactive-text="否"
  ></el-switch>
</el-form-item>

<el-form-item label="支持对话">
  <el-switch
    v-model="editForm.capability_chat"
    active-text="是"
    inactive-text="否"
  ></el-switch>
</el-form-item>
```

---

## 5. 更新 data() 中的表单对象

在 `data()` 方法中（第 425 行左右），更新 `registerForm` 和 `editForm`：

```javascript
registerForm: {
  model_uid: '',
  model_type: '',
  proxy_server_url: '',
  proxy_llm_backend: '',
  proxy_api_key: '',
  description: '',
  // ✨ 新增能力字段
  capability_tools: false,
  capability_vision: false,
  capability_stream: true,  // 默认支持流式
  capability_chat: true     // 默认支持对话
},

editForm: {
  model_uid: '',
  proxy_server_url: '',
  proxy_llm_backend: '',
  proxy_api_key: '',
  description: '',
  is_active: true,
  // ✨ 新增能力字段
  capability_tools: false,
  capability_vision: false,
  capability_stream: true,
  capability_chat: true
},
```

---

## 6. 更新注册模型方法

找到 `registerModelSubmit()` 方法（大约第 550-600 行），修改提交数据：

```javascript
registerModelSubmit() {
  this.$refs.registerFormRef.validate(async (valid) => {
    if (valid) {
      try {
        this.loading = true;

        // ✨ 构建 capabilities 对象
        const capabilities = {
          tools: this.registerForm.capability_tools,
          vision: this.registerForm.capability_vision,
          stream: this.registerForm.capability_stream,
          chat: this.registerForm.capability_chat
        };

        const payload = {
          model_uid: this.registerForm.model_uid,
          model_type: this.registerForm.model_type,
          proxy_server_url: this.registerForm.proxy_server_url,
          proxy_llm_backend: this.registerForm.proxy_llm_backend,
          proxy_api_key: this.registerForm.proxy_api_key || undefined,
          description: this.registerForm.description || undefined,
          capabilities: capabilities  // ✨ 添加 capabilities
        };

        await registerModel(payload);
        this.$message.success('模型注册成功');
        this.registerDialogVisible = false;
        this.refreshRegisteredModels();
      } catch (error) {
        this.$message.error('模型注册失败: ' + (error.message || error));
      } finally {
        this.loading = false;
      }
    }
  });
}
```

---

## 7. 更新编辑模型方法

找到 `editModel()` 方法（大约第 650 行左右），在加载模型数据时填充能力字段：

```javascript
async editModel(model) {
  try {
    this.loading = true;
    const response = await getRegisteredModelDetail(model.model_uid);
    const modelData = response.data || response;

    // ✨ 填充能力字段
    this.editForm = {
      model_uid: modelData.model_uid,
      proxy_server_url: modelData.proxy_server_url,
      proxy_llm_backend: modelData.proxy_llm_backend,
      proxy_api_key: modelData.proxy_api_key || '',
      description: modelData.description || '',
      is_active: modelData.is_active,
      // ✨ 新增能力字段
      capability_tools: modelData.capabilities?.tools || false,
      capability_vision: modelData.capabilities?.vision || false,
      capability_stream: modelData.capabilities?.stream || true,
      capability_chat: modelData.capabilities?.chat || true
    };

    this.editDialogVisible = true;
  } catch (error) {
    this.$message.error('获取模型详情失败: ' + (error.message || error));
  } finally {
    this.loading = false;
  }
}
```

---

## 8. 更新保存编辑方法

找到 `editModelSubmit()` 方法（大约第 680 行左右），修改提交数据：

```javascript
editModelSubmit() {
  this.$refs.editFormRef.validate(async (valid) => {
    if (valid) {
      try {
        this.loading = true;

        // ✨ 构建 capabilities 对象
        const capabilities = {
          tools: this.editForm.capability_tools,
          vision: this.editForm.capability_vision,
          stream: this.editForm.capability_stream,
          chat: this.editForm.capability_chat
        };

        const payload = {
          proxy_server_url: this.editForm.proxy_server_url,
          proxy_llm_backend: this.editForm.proxy_llm_backend,
          proxy_api_key: this.editForm.proxy_api_key || undefined,
          description: this.editForm.description || undefined,
          is_active: this.editForm.is_active,
          capabilities: capabilities  // ✨ 添加 capabilities
        };

        await updateRegisteredModel(this.editForm.model_uid, payload);
        this.$message.success('模型更新成功');
        this.editDialogVisible = false;
        this.refreshRegisteredModels();
      } catch (error) {
        this.$message.error('模型更新失败: ' + (error.message || error));
      } finally {
        this.loading = false;
      }
    }
  });
}
```

---

## 9. 添加 CSS 样式

在 `<style scoped>` 部分（文件末尾）添加：

```css
/* ✨ 新增：能力标签样式 */
.capabilities-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  align-items: center;
}

.capabilities-badges .el-tag {
  margin: 0;
}

.capabilities-badges .el-tag i {
  margin-right: 2px;
}
```

---

## 10. 添加能力过滤功能（可选）

在表格上方添加过滤器（第 123 行左右，在 `<div class="table-actions">` 之前）：

```vue
<!-- ✨ 新增：能力过滤器 -->
<div class="capability-filters" style="margin-bottom: 16px;">
  <el-select
    v-model="capabilityFilter"
    placeholder="按能力过滤"
    clearable
    size="small"
    style="width: 200px;"
    @change="handleCapabilityFilterChange"
  >
    <el-option label="支持工具调用" value="tools"></el-option>
    <el-option label="支持多模态" value="vision"></el-option>
    <el-option label="支持流式" value="stream"></el-option>
    <el-option label="支持对话" value="chat"></el-option>
  </el-select>
  <span v-if="capabilityFilter" style="margin-left: 10px; color: #999; font-size: 12px;">
    当前过滤: {{ getCapabilityLabel(capabilityFilter) }}
  </span>
</div>
```

然后在 `data()` 中添加：

```javascript
capabilityFilter: '', // 能力过滤器
```

在 `methods` 中添加：

```javascript
// ✨ 新增：能力过滤处理
handleCapabilityFilterChange() {
  this.refreshRegisteredModels();
},

// ✨ 新增：获取能力标签文本
getCapabilityLabel(capability) {
  const labels = {
    tools: '支持工具调用',
    vision: '支持多模态',
    stream: '支持流式',
    chat: '支持对话'
  };
  return labels[capability] || capability;
},
```

修改 `refreshRegisteredModels()` 方法以支持过滤：

```javascript
async refreshRegisteredModels() {
  try {
    this.loading = true;
    // ✨ 添加 capability 参数
    const params = {};
    if (this.capabilityFilter) {
      params.capability = this.capabilityFilter;
    }

    const response = await getRegisteredModels(params);
    this.registeredModels = response.data || response;
    this.updateLastUpdateTime();
  } catch (error) {
    this.handleApiError('获取已注册模型失败', error);
  } finally {
    this.loading = false;
  }
}
```

---

## 完成清单

- [ ] 1. 在已注册模型表格添加"模型能力"列
- [ ] 2. 在平台模型表格添加"模型能力"列
- [ ] 3. 在注册表单添加能力设置开关
- [ ] 4. 在编辑表单添加能力设置开关
- [ ] 5. 更新 data() 中的表单对象
- [ ] 6. 更新 registerModelSubmit() 方法
- [ ] 7. 更新 editModel() 方法
- [ ] 8. 更新 editModelSubmit() 方法
- [ ] 9. 添加 CSS 样式
- [ ] 10. 添加能力过滤功能（可选）

---

## 测试步骤

1. **刷新页面**，确认无 JavaScript 错误
2. **查看已注册模型列表**，应显示"模型能力"列
3. **点击"注册新模型"**，应看到4个能力开关
4. **注册一个测试模型**，开启"工具调用"和"多模态"
5. **查看列表**，新模型应显示对应的能力标签
6. **编辑模型**，能力开关应正确显示现有值
7. **修改能力**并保存，确认更新成功
8. **使用能力过滤器**（如果实现），确认过滤正常工作

---

**创建日期**: 2026-01-05
**作者**: Claude Sonnet 4.5
**文件**: ModelManagementImproved.vue 补丁
