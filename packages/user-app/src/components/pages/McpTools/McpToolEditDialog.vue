<template>
  <el-dialog
    :visible="visible"
    :title="mode === 'json' ? '导入 MCP 配置' : dialogTitle"
    width="720px"
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <div v-loading="loading">
      <el-form
        v-if="mode === 'form'"
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="120px"
      >
        <el-form-item label="名称" prop="name">
          <el-input v-model="formData.name" placeholder="请输入MCP服务名称" />
        </el-form-item>

        <el-form-item label="别名">
          <el-input v-model="formData.alias" placeholder="用于展示的名称，可选" />
        </el-form-item>

        <el-form-item label="服务地址" prop="url">
          <el-input
            v-model="formData.url"
            type="textarea"
            :rows="2"
            placeholder="例如：https://your-mcp-server.example.com"
            maxlength="500"
          />
        </el-form-item>

        <el-form-item label="请求头">
          <el-input
            v-model="formData.customHeadersText"
            type="textarea"
            :rows="3"
            placeholder="使用 key=value 格式，支持换行"
          />
          <div class="form-hint">
            多个请求头可使用换行分隔，例如：<br />Authorization=Bearer token
          </div>
        </el-form-item>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="供应商名称">
              <el-input
                v-model="formData.providerName"
                placeholder="可填写平台或厂商名称"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="供应商链接">
              <el-input
                v-model="formData.providerUrl"
                placeholder="https://"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="图标">
          <div class="icon-upload">
            <el-upload
              class="icon-upload__uploader"
              action=""
              :limit="1"
              :show-file-list="false"
              :auto-upload="false"
              :on-change="handleIconChange"
            >
              <div v-if="formData.icon" class="icon-preview">
                <img :src="formData.icon" alt="icon" />
                <div class="icon-preview__mask">
                  <el-button type="text" size="mini" @click.stop="clearIcon">移除</el-button>
                </div>
              </div>
              <div v-else class="icon-empty">
                <i class="el-icon-upload"></i>
                <span>上传图片</span>
              </div>
            </el-upload>
            <el-input
              v-model="formData.icon"
              placeholder="或填写图标URL"
              class="icon-upload__input"
            />
          </div>
        </el-form-item>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="排序权重">
              <el-input-number
                v-model="formData.sortOrder"
                :min="0"
                :max="9999"
                :step="1"
                controls-position="right"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="超时时间 (秒)">
              <el-input-number
                v-model="formData.timeout"
                :min="1"
                :max="600"
                :step="5"
                controls-position="right"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="状态">
              <el-switch
                v-model="formData.isDisabled"
                :active-value="false"
                :inactive-value="true"
                active-text="启用"
                inactive-text="禁用"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="快捷菜单">
              <el-switch
                v-model="formData.isQuickMenu"
                active-text="显示"
                inactive-text="隐藏"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="描述">
          <el-input
            v-model="formData.description"
            type="textarea"
            :rows="4"
            placeholder="用于展示给用户的说明"
            maxlength="500"
            show-word-limit
          />
        </el-form-item>
      </el-form>

      <el-form
        v-else
        ref="jsonFormRef"
        :model="jsonForm"
        :rules="jsonRules"
        label-width="0"
      >
        <el-form-item prop="jsonString">
          <el-input
            v-model="jsonForm.jsonString"
            type="textarea"
            :rows="14"
            placeholder="粘贴符合 MCP 规范的 JSON 配置"
          />
        </el-form-item>
        <div class="json-example">
          <div class="json-example__title">示例格式</div>
          <pre>{{ exampleJson }}</pre>
        </div>
      </el-form>
    </div>

    <span slot="footer" class="dialog-footer">
      <el-button @click="handleCancel">取消</el-button>
      <el-button type="primary" :loading="submitting" @click="handleSubmit">
        {{ mode === 'json' ? '导入' : mcpId ? '保存' : '创建' }}
      </el-button>
    </span>
  </el-dialog>
</template>

<script>
import {
  createMcpServer,
  importMcpServers,
  mcpServerDetail,
  updateMcpServer,
} from "@shared/request/requestMcp";

const DEFAULT_FORM = () => ({
  name: "",
  alias: "",
  url: "",
  providerName: "",
  providerUrl: "",
  description: "",
  icon: "",
  sortOrder: 0,
  timeout: 60,
  isDisabled: false,
  isQuickMenu: false,
  customHeadersText: "",
});

export default {
  name: "McpToolEditDialog",
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    mcpId: {
      type: [String, Number],
      default: "",
    },
    mode: {
      type: String,
      default: "form",
      validator: (val) => ["form", "json"].includes(val),
    },
  },
  data() {
    return {
      loading: false,
      submitting: false,
      formData: DEFAULT_FORM(),
      jsonForm: {
        jsonString: "",
      },
      formRules: {
        name: [{ required: true, message: "请输入名称", trigger: "blur" }],
        url: [
          { required: true, message: "请输入服务地址", trigger: "blur" },
          { validator: this.validateUrl, trigger: "blur" },
        ],
      },
      jsonRules: {
        jsonString: [
          { required: true, message: "请输入JSON配置", trigger: "blur" },
          { validator: this.validateJson, trigger: "blur" },
        ],
      },
      exampleJson: `{
  "mcpServers": {
    "Example Server": {
      "url": "https://example.com/mcp",
      "headers": {
        "Authorization": "Bearer token"
      },
      "timeout": 60
    }
  }
}`,
    };
  },
  computed: {
    dialogTitle() {
      return this.mcpId ? "编辑 MCP 服务" : "新增 MCP 服务";
    },
  },
  watch: {
    visible(value) {
      if (value) {
        this.initialize();
      }
    },
    mode() {
      if (this.visible) {
        this.initialize();
      }
    },
  },
  methods: {
    handleClose() {
      this.resetState();
      this.$emit("close");
      this.$emit("update:visible", false);
    },
    handleCancel() {
      this.resetState();
      this.$emit("close");
      this.$emit("update:visible", false);
    },
    async initialize() {
      this.resetForms();
      if (this.mode === "form" && this.mcpId) {
        await this.fetchDetail();
      }
    },
    resetForms() {
      this.formData = DEFAULT_FORM();
      this.jsonForm = { jsonString: "" };
      this.$nextTick(() => {
        this.$refs.formRef && this.$refs.formRef.clearValidate();
        this.$refs.jsonFormRef && this.$refs.jsonFormRef.clearValidate();
      });
    },
    resetState() {
      this.loading = false;
      this.submitting = false;
      this.resetForms();
    },
    async fetchDetail() {
      this.loading = true;
      try {
        const response = await mcpServerDetail(this.mcpId);
        const { data } = response;
        if (data?.success === false) {
          this.$message.error(data?.msg || "获取详情失败");
          return;
        }
        const detail = data?.data || data?.result || data?.results || data;
        if (!detail) {
          return;
        }
        const target = { ...DEFAULT_FORM(), ...detail };
        if (typeof detail.customHeaders === "object" && detail.customHeaders) {
          target.customHeadersText = Object.entries(detail.customHeaders)
            .map(([k, v]) => `${k}=${v}`)
            .join("\n");
        } else if (typeof detail.customHeaders === "string") {
          target.customHeadersText = detail.customHeaders;
        }
        if (typeof detail.isDisabled !== "undefined") {
          target.isDisabled = detail.isDisabled;
        }
        if (typeof detail.isQuickMenu !== "undefined") {
          target.isQuickMenu = detail.isQuickMenu;
        }
        this.formData = target;
      } catch (error) {
        console.error("fetch mcp detail failed", error);
        this.$message.error("获取详情失败");
      } finally {
        this.loading = false;
      }
    },
    validateUrl(rule, value, callback) {
      if (!value) {
        callback();
        return;
      }
      const trimmed = value.trim();
      const urlPattern = /^(https?:\/\/)?[\w.-]+(:\d+)?(\/.*)?$/i;
      if (!urlPattern.test(trimmed)) {
        callback(new Error("请输入正确的URL"));
        return;
      }
      callback();
    },
    validateJson(rule, value, callback) {
      if (!value) {
        callback();
        return;
      }
      try {
        JSON.parse(value);
        callback();
      } catch (error) {
        callback(new Error("JSON格式错误"));
      }
    },
    parseCustomHeaders(text) {
      if (!text) return undefined;
      const headers = {};
      text
        .split(/\n|,/)
        .map((item) => item.trim())
        .filter(Boolean)
        .forEach((pair) => {
          const [key, ...rest] = pair.split("=");
          if (!key || rest.length === 0) return;
          headers[key.trim()] = rest.join("=").trim();
        });
      return Object.keys(headers).length ? headers : undefined;
    },
    buildPayload() {
      const payload = {
        name: this.formData.name.trim(),
        alias: this.formData.alias?.trim() || undefined,
        url: this.formData.url.trim(),
        providerName: this.formData.providerName?.trim() || undefined,
        providerUrl: this.formData.providerUrl?.trim() || undefined,
        description: this.formData.description?.trim() || undefined,
        icon: this.formData.icon || undefined,
        sortOrder: Number(this.formData.sortOrder) || 0,
        timeout: Number(this.formData.timeout) || 60,
        isDisabled: this.formData.isDisabled,
        isQuickMenu: this.formData.isQuickMenu,
      };
      const headers = this.parseCustomHeaders(this.formData.customHeadersText);
      if (headers) {
        payload.customHeaders = headers;
      }
      return payload;
    },
    async handleSubmit() {
      if (this.mode === "json") {
        this.submitJsonImport();
        return;
      }
      if (!this.$refs.formRef) return;
      this.$refs.formRef.validate(async (valid) => {
        if (!valid) return;
        this.submitting = true;
        try {
          const payload = this.buildPayload();
          let response;
          if (this.mcpId) {
            response = await updateMcpServer(this.mcpId, payload);
          } else {
            response = await createMcpServer(payload);
          }
          const { data } = response;
          if (data?.success === false) {
            this.$message.error(data?.msg || "保存失败");
            return;
          }
          const resData = data?.data || data?.result || data;
          const targetId = resData?.id || this.mcpId;
          this.$message.success(this.mcpId ? "保存成功" : "创建成功");
          this.$emit("success", {
            ids: targetId ? [targetId] : [],
          });
          this.$emit("update:visible", false);
          this.resetState();
        } catch (error) {
          console.error("submit mcp form failed", error);
          this.$message.error("保存失败");
        } finally {
          this.submitting = false;
        }
      });
    },
    async submitJsonImport() {
      if (!this.$refs.jsonFormRef) return;
      this.$refs.jsonFormRef.validate(async (valid) => {
        if (!valid) return;
        this.submitting = true;
        try {
          const response = await importMcpServers(this.jsonForm.jsonString);
          const { data } = response;
          if (data?.success === false) {
            this.$message.error(data?.msg || "导入失败");
            return;
          }
          const payload = data?.data || data;
          const ids = Array.isArray(payload?.results)
            ? payload.results.map((item) => item.id).filter(Boolean)
            : [];
          const total = payload?.total ?? ids.length;
          const created = payload?.created ?? 0;
          const updated = payload?.updated ?? 0;
          const message = `导入完成，共处理 ${total} 条，新增 ${created} 条，更新 ${updated} 条`;
          this.$message.success(message);
          this.$emit("success", { ids });
          this.$emit("update:visible", false);
          this.resetState();
        } catch (error) {
          console.error("import mcp json failed", error);
          this.$message.error("导入失败");
        } finally {
          this.submitting = false;
        }
      });
    },
    handleIconChange(file) {
      const raw = file?.raw;
      if (!raw) return;
      const reader = new FileReader();
      reader.onload = (event) => {
        this.formData.icon = event.target?.result || "";
      };
      reader.onerror = () => {
        this.$message.error("图标读取失败");
      };
      reader.readAsDataURL(raw);
    },
    clearIcon() {
      this.formData.icon = "";
    },
  },
};
</script>

<style lang="scss" scoped>
.icon-upload {
  display: flex;
  flex-direction: column;
  gap: 8px;

  &__uploader {
    width: 104px;
    height: 104px;
    border: 1px dashed #d1d5db;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;

    &:hover {
      border-color: #6366f1;
    }
  }

  .icon-empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 4px;
    color: #6b7280;

    i {
      font-size: 24px;
    }

    span {
      font-size: 12px;
    }
  }

  .icon-preview {
    position: relative;
    width: 100%;
    height: 100%;

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      border-radius: 8px;
    }

    &__mask {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      background: rgba(0, 0, 0, 0.4);
      opacity: 0;
      transition: opacity 0.2s ease;
      border-radius: 8px;
    }

    &:hover .icon-preview__mask {
      opacity: 1;
    }
  }

  &__input {
    max-width: 300px;
  }
}

.form-hint {
  font-size: 12px;
  color: #6b7280;
  margin-top: 6px;
  line-height: 18px;
}

.json-example {
  margin-top: 16px;
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 12px;

  &__title {
    font-size: 13px;
    font-weight: 600;
    margin-bottom: 8px;
  }

  pre {
    margin: 0;
    font-size: 12px;
    line-height: 18px;
    white-space: pre-wrap;
    word-break: break-all;
  }
}
</style>
