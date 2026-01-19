<template>
  <div class="agent-configuration">
    <div class="configuration-header">
      <h1 class="page-title">智能体配置</h1>
      <div class="header-actions">
        <el-button
          type="primary"
          icon="el-icon-check"
          :loading="saving"
          @click="handleSave"
        >
          保存配置
        </el-button>
      </div>
    </div>

    <div class="configuration-content">
      <!-- 左侧配置面板 -->
      <div class="config-panel">
        <!-- 配置标签页 -->
        <el-tabs v-model="activeTab" tab-position="top">
          <!-- 功能配置 -->
          <el-tab-pane label="功能配置" name="function">
            <function-setup v-model="configData" />
          </el-tab-pane>

          <!-- 用户体验 -->
          <el-tab-pane label="用户体验" name="user">
            <user-setup v-model="configData" />
          </el-tab-pane>

          <!-- 模型配置 -->
          <el-tab-pane label="模型参数" name="model">
            <model-setup v-model="configData" />
          </el-tab-pane>

          <!-- 高级设置 -->
          <el-tab-pane label="高级设置" name="advanced">
            <advanced-setup v-model="configData" />
          </el-tab-pane>
        </el-tabs>
      </div>

      <!-- 右侧预览面板 -->
      <div class="preview-panel">
        <div class="preview-header">
          <h3>聊天预览</h3>
          <div class="preview-actions">
            <el-button
              size="small"
              icon="el-icon-refresh"
              @click="clearChatHistory"
            >
              清空对话
            </el-button>
            <el-button
              size="small"
              icon="el-icon-setting"
              @click="showVariableInput = true"
            >
              变量设置
            </el-button>
          </div>
        </div>
        <preview-chat
          ref="previewChat"
          :config="configData"
          @message="handlePreviewMessage"
        />
      </div>
    </div>

    <!-- 变量输入弹窗 -->
    <variable-input-dialog
      v-if="showVariableInput"
      :visible.sync="showVariableInput"
      :form-fields="configData.formFields"
      v-model="formFieldsInputs"
    />
  </div>
</template>

<script>
import FunctionSetup from './FunctionSetup.vue'
import UserSetup from './UserSetup.vue'
import ModelSetup from './ModelSetup.vue'
import AdvancedSetup from './AdvancedSetup.vue'
import PreviewChat from './PreviewChat.vue'
import VariableInputDialog from './VariableInputDialog.vue'

const MAX_TOKEN_LIMIT = 32768

export default {
  name: 'AgentConfiguration',

  components: {
    FunctionSetup,
    UserSetup,
    ModelSetup,
    AdvancedSetup,
    PreviewChat,
    VariableInputDialog
  },

  props: {
    agent: {
      type: Object,
      required: true
    }
  },

  data() {
    return {
      saving: false,
      activeTab: 'function',
      showVariableInput: false,
      formFieldsInputs: {},
      configData: {
        // 基础信息
        name: '',
        description: '',
        avatar: '',
        chatAvatar: '',

        // 功能配置
        rolePrompt: '',
        showContext: true,
        showReference: true,
        enableFeedback: true,
        enableWebSearch: false,

        // 用户体验
        openingStatement: '你好，我是智能助手，有什么可以帮助您的吗？',
        openingQuestions: [
          '你能介绍一下自己吗？',
          '你能做什么？',
          '如何开始对话？'
        ],
        quickCommands: [],
        autoQuestions: {
          enabled: false,
          customRuleEnabled: false,
          customRule: ''
        },

        // 模型配置
        modelConfig: {
          model_uid: '',
          id: '',
          options: {}
        },
        temperature: 0.7,
        maxTokens: 2000,

        // 高级设置
        isPublic: false,
        billingConfig: {
          price: 0
        },
        formFields: [],
        thirdPartyIntegration: {},

        // 数据集配置
        datasetIds: []
      }
    }
  },

  watch: {
    agent: {
      handler(newAgent) {
        if (newAgent && newAgent.id) {
          this.loadAgentConfig()
        }
      },
      immediate: true
    }
  },

  methods: {
    loadAgentConfig() {
      // 从 agent prop 中加载配置数据
      const agent = this.agent
      this.configData = {
        name: agent.name || '',
        description: agent.description || '',
        avatar: agent.avatar || '',
        chatAvatar: agent.chatAvatar || '',
        rolePrompt: agent.rolePrompt || '',
        showContext: agent.showContext !== false,
        showReference: agent.showReference !== false,
        enableFeedback: agent.enableFeedback !== false,
        enableWebSearch: agent.enableWebSearch || false,
        openingStatement: agent.openingStatement || '你好，我是智能助手，有什么可以帮助您的吗？',
        openingQuestions: agent.openingQuestions || [
          '你能介绍一下自己吗？',
          '你能做什么？',
          '如何开始对话？'
        ],
        quickCommands: agent.quickCommands || [],
        autoQuestions: agent.autoQuestions || {
          enabled: false,
          customRuleEnabled: false,
          customRule: ''
        },
        modelConfig: this.normalizeModelConfig(agent.modelConfig),
        temperature: agent.temperature || 0.7,
        maxTokens: this.normalizeMaxTokens(agent.maxTokens),
        isPublic: agent.isPublic || false,
        billingConfig: agent.billingConfig || {
          price: 0
        },
        formFields: agent.formFields || [],
        thirdPartyIntegration: agent.thirdPartyIntegration || {},
        datasetIds: agent.datasetIds || []
      }
    },

    normalizeModelConfig(modelConfig) {
      const config = modelConfig && Object.keys(modelConfig || {}).length
        ? { ...modelConfig }
        : {}

      if (!config.model_uid && config.id) {
        config.model_uid = config.id
      }

      if (!config.model_uid) {
        config.model_uid = ''
      }

      if (!config.options) {
        config.options = {}
      }

      // 保持 id 字段与 model_uid 同步，兼容旧逻辑
      config.id = config.model_uid

      return config
    },

    normalizeMaxTokens(value) {
      const numeric = Number(value)
      if (!Number.isFinite(numeric) || numeric <= 0) {
        return 2000
      }
      return Math.min(numeric, MAX_TOKEN_LIMIT)
    },

    async handleSave() {
      this.saving = true
      try {
        const { updateAgent } = await import('@shared/api/Agent')
        const normalizedModelConfig = this.normalizeModelConfig(this.configData.modelConfig)
        this.configData.modelConfig = normalizedModelConfig
        const normalizedMaxTokens = this.normalizeMaxTokens(this.configData.maxTokens)
        this.configData.maxTokens = normalizedMaxTokens

        // 构建更新数据
        const updateData = {
          name: this.configData.name,
          description: this.configData.description,
          avatar: this.configData.avatar,
          chat_avatar: this.configData.chatAvatar,
          role_prompt: this.configData.rolePrompt,
          show_context: this.configData.showContext,
          show_reference: this.configData.showReference,
          enable_feedback: this.configData.enableFeedback,
          enable_web_search: this.configData.enableWebSearch,
          opening_statement: this.configData.openingStatement,
          opening_questions: this.configData.openingQuestions,
          quick_commands: this.configData.quickCommands,
          auto_questions: this.configData.autoQuestions,
          model_config: normalizedModelConfig,
          temperature: this.configData.temperature,
          max_tokens: normalizedMaxTokens,
          is_public: this.configData.isPublic,
          billing_config: this.configData.billingConfig,
          form_fields: this.configData.formFields,
          third_party_integration: this.configData.thirdPartyIntegration,
          dataset_ids: this.configData.datasetIds
        }

        const response = await updateAgent(this.agent.id, updateData)

        if (response.data.success) {
          // 触发更新事件
          this.$emit('update', this.configData)
          this.$message.success('配置保存成功')
        } else {
          throw new Error(response.data.err_msg || '保存失败')
        }
      } catch (error) {
        console.error('保存配置失败:', error)
        this.$message.error(error.message || '保存配置失败')
      } finally {
        this.saving = false
      }
    },

    clearChatHistory() {
      if (this.$refs.previewChat) {
        this.$refs.previewChat.clearHistory()
      }
    },

    handlePreviewMessage(message) {
      console.log('预览消息:', message)
    }
  }
}
</script>

<style scoped>
.agent-configuration {
  height: 100%;
  display: flex;
  flex-direction: column;
  background: #f8fafc;
}

.configuration-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24px;
  background: white;
  border-bottom: 1px solid #e5e7eb;
}

.page-title {
  margin: 0;
  font-size: 24px;
  font-weight: 600;
  color: #1f2937;
}

.configuration-content {
  flex: 1;
  display: flex;
  min-height: 0;
}

.config-panel {
  flex: 1;
  background: white;
  border-right: 1px solid #e5e7eb;
  overflow-y: auto;
}

.preview-panel {
  width: 400px;
  display: flex;
  flex-direction: column;
  background: #f1f5f9;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  margin: 16px;
  overflow: hidden;
}

.preview-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  background: white;
  border-bottom: 1px solid #e5e7eb;
}

.preview-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #1f2937;
}

.preview-actions {
  display: flex;
  gap: 8px;
}

::v-deep .el-tabs__header {
  margin: 0;
  background: #f9fafb;
  border-bottom: 1px solid #e5e7eb;
}

::v-deep .el-tabs__nav-wrap {
  padding: 0 24px;
}

::v-deep .el-tabs__content {
  padding: 24px;
}

::v-deep .el-tab-pane {
  outline: none;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .configuration-content {
    flex-direction: column;
  }

  .preview-panel {
    width: auto;
    height: 400px;
    margin: 16px;
  }
}

@media (max-width: 768px) {
  .configuration-header {
    flex-direction: column;
    gap: 16px;
    align-items: stretch;
  }

  .header-actions {
    display: flex;
    justify-content: flex-end;
  }

  .preview-panel {
    height: 300px;
    margin: 8px;
  }

  ::v-deep .el-tabs__content {
    padding: 16px;
  }
}
</style>
