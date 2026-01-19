<template>
  <div class="preview-chat">
    <div class="chat-container">
      <!-- 聊天消息列表 -->
      <div class="message-list" ref="messageList">
        <!-- 开场白 -->
        <div v-if="config.openingStatement && messages.length === 0" class="opening-message">
          <div class="message-item assistant">
            <div class="message-avatar">
              <img
                v-if="config.chatAvatar"
                :src="config.chatAvatar"
                alt="智能体头像"
              />
              <img
                v-else
                :src="require('@/assets/avatars/1.png')"
                alt="默认头像"
              />
            </div>
            <div class="message-content">
              <div class="message-text">{{ config.openingStatement }}</div>
            </div>
          </div>

          <!-- 预设问题 -->
          <div v-if="config.openingQuestions && config.openingQuestions.length > 0" class="preset-questions">
            <div
              v-for="(question, index) in config.openingQuestions"
              :key="index"
              class="preset-question"
              @click="sendPresetQuestion(question)"
            >
              {{ question }}
            </div>
          </div>
        </div>

        <!-- 对话消息 -->
        <div
          v-for="(message, index) in messages"
          :key="index"
          class="message-item"
          :class="{ user: message.role === 'user', assistant: message.role === 'assistant' }"
        >
          <div class="message-avatar">
            <img
              v-if="message.role === 'assistant'"
              :src="config.chatAvatar || require('@/assets/avatars/1.png')"
              alt="智能体头像"
            />
            <div v-else class="user-avatar">
              <i class="el-icon-user"></i>
            </div>
          </div>
          <div class="message-content">
            <div class="message-text" v-html="formatMessage(message.content)"></div>
            <div class="message-time">{{ formatTime(message.timestamp) }}</div>

            <!-- 显示上下文引用 -->
            <div v-if="message.references && config.showReference" class="message-references">
              <div class="reference-title">相关引用：</div>
              <div
                v-for="(ref, refIndex) in message.references"
                :key="refIndex"
                class="reference-item"
              >
                <span class="reference-source">{{ ref.source }}</span>
                <span class="reference-content">{{ ref.content }}</span>
              </div>
            </div>

            <!-- 反馈按钮 -->
            <div v-if="message.role === 'assistant' && config.enableFeedback" class="message-actions">
              <el-button
                type="text"
                icon="el-icon-thumb-up"
                size="mini"
                :class="{ active: message.feedback === 'like' }"
                @click="handleFeedback(index, 'like')"
              />
              <el-button
                type="text"
                icon="el-icon-thumb-down"
                size="mini"
                :class="{ active: message.feedback === 'dislike' }"
                @click="handleFeedback(index, 'dislike')"
              />
            </div>
          </div>
        </div>

        <!-- 加载状态 -->
        <div v-if="isLoading" class="message-item assistant">
          <div class="message-avatar">
            <img :src="config.chatAvatar || require('@/assets/avatars/1.png')" alt="智能体头像" />
          </div>
          <div class="message-content">
            <div class="typing-indicator">
              <span></span>
              <span></span>
              <span></span>
            </div>
          </div>
        </div>
      </div>

      <!-- 快捷命令 -->
      <div v-if="config.quickCommands && config.quickCommands.length > 0" class="quick-commands">
        <div
          v-for="(command, index) in config.quickCommands"
          :key="index"
          class="quick-command"
          @click="sendQuickCommand(command)"
        >
          <span class="command-name">{{ command.name }}</span>
          <span class="command-desc">{{ command.description }}</span>
        </div>
      </div>

      <!-- 输入区域 -->
      <div class="input-area">
        <div class="input-container">
          <el-input
            v-model="inputMessage"
            type="textarea"
            :rows="1"
            :autosize="{ minRows: 1, maxRows: 4 }"
            placeholder="输入消息..."
            @keydown.enter.native="handleKeyDown"
          />
          <div class="input-actions">
            <el-button
              type="primary"
              icon="el-icon-s-promotion"
              circle
              size="small"
              :disabled="!inputMessage.trim() || isLoading"
              @click="sendMessage"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'PreviewChat',

  props: {
    config: {
      type: Object,
      required: true
    }
  },

  data() {
    return {
      messages: [],
      inputMessage: '',
      isLoading: false
    }
  },

  watch: {
    messages: {
      handler() {
        this.$nextTick(() => {
          this.scrollToBottom()
        })
      },
      deep: true
    }
  },

  methods: {
    sendMessage() {
      if (!this.inputMessage.trim() || this.isLoading) return

      const userMessage = {
        role: 'user',
        content: this.inputMessage.trim(),
        timestamp: new Date()
      }

      this.messages.push(userMessage)
      this.$emit('message', userMessage)

      this.inputMessage = ''
      this.simulateResponse(userMessage.content)
    },

    sendPresetQuestion(question) {
      this.inputMessage = question
      this.sendMessage()
    },

    sendQuickCommand(command) {
      this.inputMessage = command.prompt
      this.sendMessage()
    },

    handleKeyDown(event) {
      if (event.ctrlKey || event.metaKey) {
        this.sendMessage()
      }
    },

    simulateResponse(userInput) {
      this.isLoading = true

      // 模拟API响应延迟
      setTimeout(() => {
        const assistantMessage = {
          role: 'assistant',
          content: this.generateMockResponse(userInput),
          timestamp: new Date(),
          references: this.config.showReference ? this.generateMockReferences() : null
        }

        this.messages.push(assistantMessage)
        this.isLoading = false
      }, 1000 + Math.random() * 2000)
    },

    generateMockResponse(input) {
      const responses = [
        `根据您的问题"${input}"，我来为您解答。这是一个预览模式的回复示例。`,
        `感谢您的提问！关于"${input}"这个问题，让我来详细说明一下相关的概念和解决方案。`,
        `我理解您想了解"${input}"的相关信息。基于我的知识库，我可以为您提供以下信息。`,
        `这是一个很好的问题！关于"${input}"，我建议从以下几个方面来考虑。`
      ]
      return responses[Math.floor(Math.random() * responses.length)]
    },

    generateMockReferences() {
      const references = [
        {
          source: '技术文档 - API参考',
          content: '相关的技术文档内容摘要...'
        },
        {
          source: '知识库 - 常见问题',
          content: '从知识库中检索到的相关信息...'
        }
      ]
      return Math.random() > 0.5 ? [references[Math.floor(Math.random() * references.length)]] : []
    },

    handleFeedback(messageIndex, type) {
      const message = this.messages[messageIndex]
      if (message.feedback === type) {
        message.feedback = null
      } else {
        message.feedback = type
      }
      this.$forceUpdate()
    },

    formatMessage(content) {
      // 简单的消息格式化
      return content.replace(/\n/g, '<br>')
    },

    formatTime(timestamp) {
      return new Date(timestamp).toLocaleTimeString('zh-CN', {
        hour: '2-digit',
        minute: '2-digit'
      })
    },

    scrollToBottom() {
      const messageList = this.$refs.messageList
      if (messageList) {
        messageList.scrollTop = messageList.scrollHeight
      }
    },

    clearHistory() {
      this.messages = []
      this.inputMessage = ''
      this.isLoading = false
    }
  }
}
</script>

<style scoped>
.preview-chat {
  height: 100%;
  display: flex;
  flex-direction: column;
  background: white;
}

.chat-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  height: 100%;
}

.message-list {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
  background: #f8fafc;
}

.opening-message {
  margin-bottom: 20px;
}

.message-item {
  display: flex;
  margin-bottom: 16px;
  align-items: flex-start;
}

.message-item.user {
  flex-direction: row-reverse;
}

.message-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  overflow: hidden;
  flex-shrink: 0;
  margin: 0 12px;
}

.message-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.user-avatar {
  width: 36px;
  height: 36px;
  background: #3b82f6;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 16px;
}

.message-content {
  flex: 1;
  max-width: 70%;
}

.message-item.user .message-content {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.message-text {
  padding: 12px 16px;
  border-radius: 12px;
  background: white;
  border: 1px solid #e5e7eb;
  line-height: 1.5;
  word-wrap: break-word;
}

.message-item.user .message-text {
  background: #3b82f6;
  color: white;
  border-color: #3b82f6;
}

.message-time {
  font-size: 12px;
  color: #9ca3af;
  margin-top: 4px;
}

.message-item.user .message-time {
  text-align: right;
}

.message-references {
  margin-top: 8px;
  padding: 8px;
  background: #f3f4f6;
  border-radius: 6px;
  border: 1px solid #e5e7eb;
}

.reference-title {
  font-size: 12px;
  color: #6b7280;
  margin-bottom: 4px;
}

.reference-item {
  display: flex;
  gap: 8px;
  margin-bottom: 4px;
  font-size: 12px;
}

.reference-source {
  color: #3b82f6;
  font-weight: 500;
  min-width: 100px;
}

.reference-content {
  color: #6b7280;
  flex: 1;
}

.message-actions {
  margin-top: 8px;
  display: flex;
  gap: 4px;
}

.message-actions .el-button.active {
  color: #3b82f6;
}

.preset-questions {
  margin-top: 12px;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.preset-question {
  padding: 8px 12px;
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 16px;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 14px;
  color: #374151;
}

.preset-question:hover {
  border-color: #3b82f6;
  color: #3b82f6;
}

.quick-commands {
  padding: 8px 16px;
  background: #f8fafc;
  border-top: 1px solid #e5e7eb;
  display: flex;
  gap: 8px;
  overflow-x: auto;
}

.quick-command {
  flex-shrink: 0;
  padding: 6px 12px;
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.quick-command:hover {
  border-color: #3b82f6;
}

.command-name {
  font-size: 12px;
  font-weight: 500;
  color: #1f2937;
  display: block;
}

.command-desc {
  font-size: 11px;
  color: #6b7280;
}

.input-area {
  padding: 16px;
  background: white;
  border-top: 1px solid #e5e7eb;
}

.input-container {
  display: flex;
  align-items: flex-end;
  gap: 8px;
}

.input-container .el-textarea {
  flex: 1;
}

.input-actions {
  display: flex;
  align-items: center;
}

.typing-indicator {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 12px 16px;
}

.typing-indicator span {
  width: 6px;
  height: 6px;
  background: #9ca3af;
  border-radius: 50%;
  animation: typing 1.4s infinite ease-in-out;
}

.typing-indicator span:nth-child(2) {
  animation-delay: 0.2s;
}

.typing-indicator span:nth-child(3) {
  animation-delay: 0.4s;
}

@keyframes typing {
  0%, 80%, 100% {
    transform: scale(1);
    opacity: 0.5;
  }
  40% {
    transform: scale(1.2);
    opacity: 1;
  }
}

/* 滚动条样式 */
.message-list::-webkit-scrollbar {
  width: 4px;
}

.message-list::-webkit-scrollbar-track {
  background: #f1f5f9;
}

.message-list::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 2px;
}

.message-list::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .message-content {
    max-width: 85%;
  }

  .preset-questions {
    flex-direction: column;
  }

  .quick-commands {
    flex-direction: column;
  }

  .quick-command {
    width: 100%;
  }
}
</style>