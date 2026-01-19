<template>
  <el-dialog
    :visible="visible"
    title="导入智能体配置"
    width="600px"
    :before-close="handleClose"
    @close="$emit('update:visible', false)"
  >
    <div class="import-content">
      <div class="import-tip">
        <el-alert
          title="导入说明"
          type="info"
          :closable="false"
          show-icon
        >
          <template slot="default">
            <p>请粘贴从其他智能体导出的JSON配置内容，系统将自动解析并创建新的智能体。</p>
            <p>导入后您可以进一步编辑配置信息。</p>
          </template>
        </el-alert>
      </div>

      <el-form ref="importForm" :model="formData" :rules="formRules" label-width="100px">
        <el-form-item label="配置内容" prop="configContent">
          <el-input
            v-model="formData.configContent"
            type="textarea"
            :rows="12"
            placeholder="请粘贴智能体配置的JSON内容..."
            @input="handleConfigChange"
          />
        </el-form-item>

        <!-- 预览配置信息 -->
        <div v-if="parsedConfig" class="config-preview">
          <h4>配置预览</h4>
          <div class="preview-content">
            <div class="preview-item">
              <label>名称：</label>
              <span>{{ parsedConfig.name || '未设置' }}</span>
            </div>
            <div class="preview-item">
              <label>描述：</label>
              <span>{{ parsedConfig.description || '未设置' }}</span>
            </div>
            <div class="preview-item">
              <label>聊天模式：</label>
              <span>{{ getChatModeText(parsedConfig.chat_mode) || '未设置' }}</span>
            </div>
            <div class="preview-item">
              <label>温度：</label>
              <span>{{ parsedConfig.temperature || '未设置' }}</span>
            </div>
            <div class="preview-item">
              <label>最大令牌：</label>
              <span>{{ parsedConfig.max_tokens || '未设置' }}</span>
            </div>
            <div class="preview-item">
              <label>公开状态：</label>
              <span>{{ parsedConfig.is_public ? '公开' : '私有' }}</span>
            </div>
          </div>
        </div>

        <!-- 错误信息 -->
        <div v-if="parseError" class="parse-error">
          <el-alert
            title="配置解析失败"
            type="error"
            :closable="false"
            show-icon
          >
            <template slot="default">
              <p>{{ parseError }}</p>
              <p>请检查JSON格式是否正确，或联系技术支持。</p>
            </template>
          </el-alert>
        </div>
      </el-form>
    </div>

    <div slot="footer" class="dialog-footer">
      <el-button @click="handleClose">取消</el-button>
      <el-button @click="handleLoadExample" type="info">加载示例</el-button>
      <el-button
        type="primary"
        @click="handleImport"
        :loading="importing"
        :disabled="!parsedConfig || !!parseError"
      >
        导入并创建
      </el-button>
    </div>
  </el-dialog>
</template>

<script>
import { importAgent } from '@shared/api/Agent'

export default {
  name: 'AgentImportDialog',
  props: {
    visible: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      importing: false,
      formData: {
        configContent: ''
      },
      formRules: {
        configContent: [
          { required: true, message: '请输入配置内容', trigger: 'blur' }
        ]
      },
      parsedConfig: null,
      parseError: null
    }
  },
  watch: {
    visible(val) {
      if (val) {
        this.resetForm()
      }
    }
  },
  methods: {
    handleConfigChange() {
      this.parseConfig()
    },

    parseConfig() {
      this.parsedConfig = null
      this.parseError = null

      if (!this.formData.configContent.trim()) {
        return
      }

      try {
        const config = JSON.parse(this.formData.configContent.trim())

        // 验证必要字段
        if (!config.name) {
          this.parseError = '配置中缺少必要字段：name'
          return
        }

        if (!config.chat_mode) {
          this.parseError = '配置中缺少必要字段：chat_mode'
          return
        }

        this.parsedConfig = config
      } catch (error) {
        this.parseError = `JSON格式错误: ${error.message}`
      }
    },

    resetForm() {
      this.formData.configContent = ''
      this.parsedConfig = null
      this.parseError = null
      this.$refs.importForm?.resetFields()
    },

    handleClose() {
      this.$emit('update:visible', false)
    },

    handleLoadExample() {
      const exampleConfig = {
        name: "示例智能体",
        description: "这是一个示例智能体配置",
        prompt: "你是一个友好的AI助手，请用专业且易懂的方式回答用户问题。",
        chat_mode: "chat_normal",
        temperature: 0.7,
        max_tokens: 2000,
        role_prompt: "请保持专业、友好的交流风格",
        show_context: true,
        show_reference: true,
        enable_feedback: false,
        enable_web_search: false,
        is_public: false,
        opening_statement: "您好！我是您的AI助手，有什么可以帮助您的吗？",
        opening_questions: [
          "我想了解人工智能的发展历史",
          "请帮我分析一下当前的技术趋势",
          "如何提高工作效率？"
        ]
      }

      this.formData.configContent = JSON.stringify(exampleConfig, null, 2)
      this.parseConfig()
    },

    async handleImport() {
      try {
        await this.$refs.importForm.validate()

        if (!this.parsedConfig) {
          this.$message.error('请先输入有效的配置内容')
          return
        }

        this.importing = true

        // 添加创建者信息
        const configWithMeta = {
          ...this.parsedConfig,
          created_by: String(this.$store.state.user.userInfo?.id || 'system')
        }

        const response = await importAgent(configWithMeta)
        const { data } = response

        if (data.success) {
          this.$message.success('智能体导入成功！')
          this.$emit('success')
          this.handleClose()
        } else {
          this.$message.error(data.msg || '导入失败')
        }
      } catch (error) {
        if (error !== false) {
          console.error('导入失败:', error)
          this.$message.error('导入失败')
        }
      } finally {
        this.importing = false
      }
    },

    getChatModeText(chatMode) {
      const modeMap = {
        chat_normal: '普通对话',
        chat_knowledge: '知识库问答',
        chat_with_db_execute: '数据库查询',
        chat_translate: '翻译'
      }
      return modeMap[chatMode] || chatMode
    }
  }
}
</script>

<style scoped>
.import-content {
  max-height: 70vh;
  overflow-y: auto;
}

.import-tip {
  margin-bottom: 20px;
}

.import-tip p {
  margin: 4px 0;
  line-height: 1.5;
}

.config-preview {
  margin-top: 20px;
  padding: 16px;
  background: #f8f9fa;
  border-radius: 4px;
  border: 1px solid #e9ecef;
}

.config-preview h4 {
  margin: 0 0 12px 0;
  font-size: 14px;
  font-weight: 600;
  color: #495057;
}

.preview-content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.preview-item {
  display: flex;
  align-items: center;
  font-size: 13px;
}

.preview-item label {
  font-weight: 500;
  color: #6c757d;
  min-width: 80px;
  margin-right: 8px;
}

.preview-item span {
  color: #495057;
  flex: 1;
  word-break: break-all;
}

.parse-error {
  margin-top: 20px;
}

.parse-error p {
  margin: 4px 0;
  line-height: 1.5;
}

.dialog-footer {
  text-align: right;
}

.dialog-footer .el-button {
  margin-left: 8px;
}
</style>