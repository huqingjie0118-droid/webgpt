<template>
  <div class="user-setup">
    <!-- 头像配置 -->
    <div class="config-section">
      <h3 class="section-title">智能体头像</h3>
      <p class="section-description">
        设置智能体在对话中显示的头像，支持上传自定义图片或选择预设头像
      </p>

      <div class="avatar-config">
        <div class="avatar-upload">
          <div class="current-avatar">
            <img
              v-if="localValue.chatAvatar"
              :src="localValue.chatAvatar"
              alt="智能体头像"
            />
            <img
              v-else
              :src="require('@/assets/avatars/1.png')"
              alt="默认头像"
            />
          </div>
          <div class="upload-actions">
            <el-button size="small" @click="showAvatarSelector = true">
              选择头像
            </el-button>
            <el-upload
              action="#"
              :show-file-list="false"
              :before-upload="beforeAvatarUpload"
              accept="image/*"
            >
              <el-button size="small" type="primary">上传头像</el-button>
            </el-upload>
          </div>
        </div>
      </div>
    </div>

    <!-- 开场白配置 -->
    <div class="config-section">
      <h3 class="section-title">开场白</h3>
      <p class="section-description">
        设置智能体与用户开始对话时的欢迎语
      </p>

      <div class="opening-statement-wrapper">
        <el-input
          v-model="localValue.openingStatement"
          type="textarea"
          :rows="3"
          placeholder="请输入开场白..."
          maxlength="200"
          show-word-limit
          @input="handleUpdate"
        />
      </div>

      <div class="opening-suggestions">
        <h4>开场白模板</h4>
        <div class="suggestion-list">
          <div
            v-for="template in openingTemplates"
            :key="template.id"
            class="suggestion-item"
            @click="applyOpeningTemplate(template)"
          >
            <div class="template-content">{{ template.content }}</div>
            <div class="template-type">{{ template.type }}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- 预设问题 -->
    <div class="config-section">
      <h3 class="section-title">预设问题</h3>
      <p class="section-description">
        设置用户可以快速选择的常见问题，最多5个
      </p>

      <div class="preset-questions">
        <div
          v-for="(question, index) in localValue.openingQuestions"
          :key="index"
          class="question-item"
        >
          <el-input
            v-model="localValue.openingQuestions[index]"
            placeholder="请输入预设问题..."
            maxlength="100"
            @input="handleUpdate"
          >
            <el-button
              slot="append"
              icon="el-icon-delete"
              @click="removeQuestion(index)"
              v-if="localValue.openingQuestions.length > 1"
            />
          </el-input>
        </div>

        <el-button
          v-if="localValue.openingQuestions.length < 5"
          type="text"
          icon="el-icon-plus"
          @click="addQuestion"
        >
          添加预设问题
        </el-button>
      </div>
    </div>

    <!-- 快捷命令 -->
    <div class="config-section">
      <h3 class="section-title">快捷命令</h3>
      <p class="section-description">
        设置用户可以快速执行的命令，提高对话效率
      </p>

      <div class="quick-commands">
        <div
          v-for="(command, index) in localValue.quickCommands"
          :key="index"
          class="command-item"
        >
          <div class="command-config">
            <el-input
              v-model="command.name"
              placeholder="命令名称"
              style="width: 150px"
              @input="handleUpdate"
            />
            <el-input
              v-model="command.description"
              placeholder="命令描述"
              style="width: 200px"
              @input="handleUpdate"
            />
            <el-input
              v-model="command.prompt"
              placeholder="命令提示词"
              style="width: 250px"
              @input="handleUpdate"
            />
            <el-button
              type="text"
              icon="el-icon-delete"
              @click="removeCommand(index)"
            />
          </div>
        </div>

        <el-button
          type="text"
          icon="el-icon-plus"
          @click="addCommand"
        >
          添加快捷命令
        </el-button>
      </div>
    </div>

    <!-- 自动提问配置 -->
    <div class="config-section">
      <h3 class="section-title">自动提问</h3>
      <p class="section-description">
        配置智能体主动向用户提问的行为
      </p>

      <div class="auto-questions-config">
        <div class="config-item">
          <div class="config-label">
            <span>启用自动提问</span>
            <el-tooltip content="智能体会在合适的时候主动向用户提问" placement="top">
              <i class="el-icon-question config-help"></i>
            </el-tooltip>
          </div>
          <el-switch
            v-model="localValue.autoQuestions.enabled"
            @change="handleUpdate"
          />
        </div>

        <div v-if="localValue.autoQuestions.enabled" class="auto-questions-settings">
          <div class="config-item">
            <div class="config-label">
              <span>自定义规则</span>
              <el-tooltip content="使用自定义规则控制提问时机" placement="top">
                <i class="el-icon-question config-help"></i>
              </el-tooltip>
            </div>
            <el-switch
              v-model="localValue.autoQuestions.customRuleEnabled"
              @change="handleUpdate"
            />
          </div>

          <div v-if="localValue.autoQuestions.customRuleEnabled" class="custom-rule">
            <el-form-item label="自定义规则">
              <el-input
                v-model="localValue.autoQuestions.customRule"
                type="textarea"
                :rows="3"
                placeholder="请输入自定义提问规则..."
                @input="handleUpdate"
              />
            </el-form-item>
          </div>
        </div>
      </div>
    </div>

    <!-- 头像选择弹窗 -->
    <el-dialog
      title="选择头像"
      :visible.sync="showAvatarSelector"
      width="600px"
      custom-class="avatar-selector-dialog"
    >
      <div class="avatar-grid">
        <div
          v-for="(avatar, index) in presetAvatars"
          :key="index"
          class="avatar-option"
          :class="{ selected: localValue.chatAvatar === avatar }"
          @click="selectAvatar(avatar)"
        >
          <img :src="avatar" :alt="`头像 ${index + 1}`" />
        </div>
      </div>
      <div slot="footer">
        <el-button @click="showAvatarSelector = false">取消</el-button>
        <el-button type="primary" @click="confirmAvatarSelection">确定</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'UserSetup',

  props: {
    value: {
      type: Object,
      required: true
    }
  },

  data() {
    return {
      localValue: { ...this.value },
      showAvatarSelector: false,
      selectedAvatar: '',
      presetAvatars: [],
      openingTemplates: [
        {
          id: 1,
          type: '友好型',
          content: '你好！我是您的AI助手，很高兴为您服务。有什么我可以帮助您的吗？'
        },
        {
          id: 2,
          type: '专业型',
          content: '欢迎使用智能助手服务。我将为您提供专业的咨询和帮助。'
        },
        {
          id: 3,
          type: '活泼型',
          content: '嗨！👋 我是您的专属AI小助手，准备好了吗？让我们开始聊天吧！'
        },
        {
          id: 4,
          type: '简洁型',
          content: '您好，有什么可以帮助您的吗？'
        }
      ]
    }
  },

  mounted() {
    this.loadPresetAvatars()
  },

  watch: {
    value: {
      handler(newValue) {
        this.localValue = { ...newValue }
      },
      deep: true
    }
  },

  methods: {
    loadPresetAvatars() {
      // 加载预设头像
      const avatars = []
      for (let i = 1; i <= 36; i++) {
        avatars.push(require(`@/assets/avatars/${i}.png`))
      }
      this.presetAvatars = avatars
    },

    handleUpdate() {
      this.$emit('input', this.localValue)
    },

    applyOpeningTemplate(template) {
      this.localValue.openingStatement = template.content
      this.handleUpdate()
    },

    addQuestion() {
      if (!this.localValue.openingQuestions) {
        this.localValue.openingQuestions = []
      }
      this.localValue.openingQuestions.push('')
      this.handleUpdate()
    },

    removeQuestion(index) {
      this.localValue.openingQuestions.splice(index, 1)
      this.handleUpdate()
    },

    addCommand() {
      if (!this.localValue.quickCommands) {
        this.localValue.quickCommands = []
      }
      this.localValue.quickCommands.push({
        name: '',
        description: '',
        prompt: ''
      })
      this.handleUpdate()
    },

    removeCommand(index) {
      this.localValue.quickCommands.splice(index, 1)
      this.handleUpdate()
    },

    beforeAvatarUpload(file) {
      const isImage = file.type.startsWith('image/')
      const isLt2M = file.size / 1024 / 1024 < 2

      if (!isImage) {
        this.$message.error('上传文件只能是图片格式!')
        return false
      }
      if (!isLt2M) {
        this.$message.error('上传图片大小不能超过 2MB!')
        return false
      }

      // 模拟上传
      const reader = new FileReader()
      reader.onload = (e) => {
        this.localValue.chatAvatar = e.target.result
        this.handleUpdate()
      }
      reader.readAsDataURL(file)

      return false // 阻止自动上传
    },

    selectAvatar(avatar) {
      this.selectedAvatar = avatar
    },

    confirmAvatarSelection() {
      if (this.selectedAvatar) {
        this.localValue.chatAvatar = this.selectedAvatar
        this.handleUpdate()
      }
      this.showAvatarSelector = false
      this.selectedAvatar = ''
    }
  }
}
</script>

<style scoped>
.user-setup {
  max-width: 800px;
}

.config-section {
  margin-bottom: 32px;
  padding-bottom: 24px;
  border-bottom: 1px solid #f0f2f5;
}

.config-section:last-child {
  border-bottom: none;
}

.section-title {
  margin: 0 0 8px 0;
  font-size: 16px;
  font-weight: 600;
  color: #1f2937;
}

.section-description {
  margin: 0 0 20px 0;
  font-size: 14px;
  color: #6b7280;
  line-height: 1.5;
}

.avatar-config {
  display: flex;
  align-items: center;
  gap: 20px;
}

.avatar-upload {
  display: flex;
  align-items: center;
  gap: 16px;
}

.current-avatar {
  width: 80px;
  height: 80px;
  border-radius: 12px;
  overflow: hidden;
  border: 2px solid #e5e7eb;
  background: #f9fafb;
}

.current-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.upload-actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.config-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  background: #f9fafb;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
  margin-bottom: 16px;
}

.config-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 500;
  color: #374151;
}

.config-help {
  color: #9ca3af;
  cursor: help;
}

.opening-suggestions {
  margin-top: 16px;
}

.opening-suggestions h4 {
  margin: 0 0 12px 0;
  font-size: 14px;
  font-weight: 500;
  color: #374151;
}

.suggestion-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 12px;
}

.suggestion-item {
  padding: 12px;
  background: #f3f4f6;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 1px solid #e5e7eb;
}

.suggestion-item:hover {
  background: #e5e7eb;
  border-color: #3b82f6;
}

.template-content {
  font-size: 14px;
  color: #1f2937;
  margin-bottom: 4px;
}

.template-type {
  font-size: 12px;
  color: #6b7280;
}

.preset-questions,
.quick-commands {
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 16px;
  background: #f9fafb;
}

.question-item,
.command-item {
  margin-bottom: 12px;
}

.command-config {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.auto-questions-config {
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 16px;
  background: #f9fafb;
}

.auto-questions-settings {
  margin-top: 16px;
}

.custom-rule {
  margin-top: 16px;
}

.avatar-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(80px, 1fr));
  gap: 16px;
  max-height: 400px;
  overflow-y: auto;
}

.avatar-option {
  width: 80px;
  height: 80px;
  border-radius: 12px;
  overflow: hidden;
  border: 2px solid #e5e7eb;
  cursor: pointer;
  transition: all 0.3s ease;
}

.avatar-option:hover {
  border-color: #3b82f6;
  transform: scale(1.05);
}

.avatar-option.selected {
  border-color: #3b82f6;
  box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.2);
}

.avatar-option img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

::v-deep .avatar-selector-dialog .el-dialog__body {
  padding: 20px;
}

@media (max-width: 768px) {
  .avatar-config {
    flex-direction: column;
    align-items: flex-start;
  }

  .avatar-upload {
    width: 100%;
    justify-content: space-between;
  }

  .command-config {
    flex-direction: column;
    align-items: stretch;
  }

  .command-config .el-input {
    width: 100% !important;
  }

  .suggestion-list {
    grid-template-columns: 1fr;
  }

  .avatar-grid {
    grid-template-columns: repeat(auto-fill, minmax(60px, 1fr));
  }

  .avatar-option {
    width: 60px;
    height: 60px;
  }
}
</style>