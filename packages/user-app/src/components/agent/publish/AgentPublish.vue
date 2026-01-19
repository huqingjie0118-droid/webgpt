<template>
  <div class="agent-publish">
    <!-- 发布状态 -->
    <div class="publish-status">
      <div class="status-card" :class="{ published: agent.isPublished }">
        <div class="status-icon">
          <i v-if="agent.isPublished" class="el-icon-check"></i>
          <i v-else class="el-icon-close"></i>
        </div>
        <div class="status-content">
          <h2>{{ agent.isPublished ? '已发布' : '未发布' }}</h2>
          <p>{{ agent.isPublished ? '您的智能体已成功发布，用户可以访问和使用。' : '您的智能体尚未发布，仅您可以预览和测试。' }}</p>
          <div class="status-actions">
            <el-button
              v-if="!agent.isPublished"
              type="primary"
              @click="publishAgent"
              :loading="publishing"
            >
              发布智能体
            </el-button>
            <el-button
              v-else
              type="danger"
              @click="unpublishAgent"
              :loading="unpublishing"
            >
              取消发布
            </el-button>
            <el-button @click="previewAgent">
              预览
            </el-button>
          </div>
        </div>
      </div>
    </div>

    <!-- 发布设置 -->
    <div class="publish-settings">
      <div class="settings-card">
        <h3>发布设置</h3>

        <!-- 可见性设置 -->
        <div class="setting-section">
          <h4>可见性</h4>
          <el-radio-group v-model="publishConfig.visibility">
            <el-radio label="public">
              <div class="radio-content">
                <div class="radio-title">公开</div>
                <div class="radio-desc">所有用户都可以发现和使用此智能体</div>
              </div>
            </el-radio>
            <el-radio label="unlisted">
              <div class="radio-content">
                <div class="radio-title">不公开</div>
                <div class="radio-desc">只有拥有链接的用户才能访问</div>
              </div>
            </el-radio>
            <el-radio label="private">
              <div class="radio-content">
                <div class="radio-title">私有</div>
                <div class="radio-desc">仅您和指定用户可以访问</div>
              </div>
            </el-radio>
          </el-radio-group>

          <!-- 私有访问设置 -->
          <div v-if="publishConfig.visibility === 'private'" class="private-settings">
            <el-form-item label="授权用户">
              <el-select
                v-model="publishConfig.authorizedUsers"
                multiple
                filterable
                allow-create
                placeholder="输入用户邮箱或用户名"
                style="width: 100%"
              >
                <el-option
                  v-for="user in suggestedUsers"
                  :key="user.id"
                  :label="user.name"
                  :value="user.id"
                />
              </el-select>
            </el-form-item>
          </div>
        </div>

        <!-- 访问控制 -->
        <div class="setting-section">
          <h4>访问控制</h4>
          <div class="control-options">
            <div class="control-item">
              <div class="control-label">
                <span>需要登录</span>
                <el-tooltip content="开启后只有登录用户才能使用" placement="top">
                  <i class="el-icon-question"></i>
                </el-tooltip>
              </div>
              <el-switch v-model="publishConfig.requireLogin" />
            </div>

            <div class="control-item">
              <div class="control-label">
                <span>访问密码</span>
                <el-tooltip content="设置访问密码增强安全性" placement="top">
                  <i class="el-icon-question"></i>
                </el-tooltip>
              </div>
              <el-switch v-model="publishConfig.hasPassword" />
            </div>

            <div v-if="publishConfig.hasPassword" class="password-setting">
              <el-input
                v-model="publishConfig.password"
                placeholder="请输入访问密码"
                show-password
              />
            </div>

            <div class="control-item">
              <div class="control-label">
                <span>使用频率限制</span>
                <el-tooltip content="限制每个用户的使用频率" placement="top">
                  <i class="el-icon-question"></i>
                </el-tooltip>
              </div>
              <el-switch v-model="publishConfig.hasRateLimit" />
            </div>

            <div v-if="publishConfig.hasRateLimit" class="rate-limit-setting">
              <el-form-item label="限制规则">
                <div class="rate-limit-config">
                  <el-input-number
                    v-model="publishConfig.rateLimit.requests"
                    :min="1"
                    :max="1000"
                    controls-position="right"
                  />
                  <span>次 / </span>
                  <el-select v-model="publishConfig.rateLimit.period" style="width: 100px">
                    <el-option label="分钟" value="minute" />
                    <el-option label="小时" value="hour" />
                    <el-option label="天" value="day" />
                  </el-select>
                </div>
              </el-form-item>
            </div>
          </div>
        </div>

        <!-- 分享链接 -->
        <div v-if="agent.isPublished" class="setting-section">
          <h4>分享链接</h4>
          <div class="share-links">
            <div class="link-item">
              <div class="link-label">直接访问链接</div>
              <div class="link-input">
                <el-input
                  :value="shareUrl"
                  readonly
                >
                  <el-button
                    slot="append"
                    icon="el-icon-document-copy"
                    @click="copyToClipboard(shareUrl)"
                  />
                </el-input>
              </div>
            </div>

            <div class="link-item">
              <div class="link-label">嵌入代码</div>
              <div class="link-input">
                <el-input
                  :value="embedCode"
                  type="textarea"
                  :rows="3"
                  readonly
                >
                  <el-button
                    slot="append"
                    icon="el-icon-document-copy"
                    @click="copyToClipboard(embedCode)"
                  />
                </el-input>
              </div>
            </div>
          </div>

          <!-- 二维码 -->
          <div class="qr-code-section">
            <h5>二维码分享</h5>
            <div class="qr-code-container">
              <div ref="qrCode" class="qr-code"></div>
              <div class="qr-code-actions">
                <el-button size="small" @click="downloadQRCode">下载二维码</el-button>
              </div>
            </div>
          </div>
        </div>

        <!-- 发布历史 -->
        <div class="setting-section">
          <h4>发布历史</h4>
          <div class="publish-history">
            <div
              v-for="(record, index) in publishHistory"
              :key="index"
              class="history-item"
            >
              <div class="history-icon">
                <i :class="record.action === 'publish' ? 'el-icon-upload' : 'el-icon-download'"></i>
              </div>
              <div class="history-content">
                <div class="history-text">{{ record.description }}</div>
                <div class="history-time">{{ formatTime(record.time) }}</div>
              </div>
              <div class="history-status">
                <el-tag :type="record.status === 'success' ? 'success' : 'danger'" size="small">
                  {{ record.status === 'success' ? '成功' : '失败' }}
                </el-tag>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import QRCode from 'qrcode'

export default {
  name: 'AgentPublish',

  props: {
    agent: {
      type: Object,
      required: true
    }
  },

  data() {
    return {
      publishing: false,
      unpublishing: false,
      publishConfig: {
        visibility: 'public',
        requireLogin: false,
        hasPassword: false,
        password: '',
        hasRateLimit: false,
        rateLimit: {
          requests: 100,
          period: 'hour'
        },
        authorizedUsers: []
      },
      suggestedUsers: [
        { id: 'user1', name: 'zhangsan@example.com' },
        { id: 'user2', name: 'lisi@example.com' },
        { id: 'user3', name: 'wangwu@example.com' }
      ],
      publishHistory: [
        {
          action: 'publish',
          description: '智能体已发布',
          time: new Date(Date.now() - 2 * 60 * 60 * 1000),
          status: 'success'
        },
        {
          action: 'unpublish',
          description: '智能体已取消发布',
          time: new Date(Date.now() - 24 * 60 * 60 * 1000),
          status: 'success'
        },
        {
          action: 'publish',
          description: '智能体发布失败 - 配置验证错误',
          time: new Date(Date.now() - 48 * 60 * 60 * 1000),
          status: 'failed'
        }
      ]
    }
  },

  computed: {
    shareUrl() {
      return `${window.location.origin}/agent/${this.agent.id}`
    },

    embedCode() {
      return `<iframe src="${this.shareUrl}" width="400" height="600" frameborder="0"></iframe>`
    }
  },

  mounted() {
    if (this.agent.isPublished) {
      this.generateQRCode()
    }
  },

  watch: {
    'agent.isPublished'(newVal) {
      if (newVal) {
        this.$nextTick(() => {
          this.generateQRCode()
        })
      }
    }
  },

  methods: {
    async publishAgent() {
      this.publishing = true
      try {
        // 模拟发布API调用
        await new Promise(resolve => setTimeout(resolve, 2000))

        this.agent.isPublished = true
        this.publishHistory.unshift({
          action: 'publish',
          description: '智能体已发布',
          time: new Date(),
          status: 'success'
        })

        this.$message.success('智能体发布成功')
        this.$emit('published', this.agent)

        // 生成二维码
        this.$nextTick(() => {
          this.generateQRCode()
        })
      } catch (error) {
        this.$message.error('发布失败，请重试')
        console.error('发布失败:', error)
      } finally {
        this.publishing = false
      }
    },

    async unpublishAgent() {
      this.$confirm('确定要取消发布吗？取消后用户将无法访问此智能体。', '确认操作', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        this.unpublishing = true
        try {
          // 模拟取消发布API调用
          await new Promise(resolve => setTimeout(resolve, 1000))

          this.agent.isPublished = false
          this.publishHistory.unshift({
            action: 'unpublish',
            description: '智能体已取消发布',
            time: new Date(),
            status: 'success'
          })

          this.$message.success('已取消发布')
          this.$emit('unpublished', this.agent)
        } catch (error) {
          this.$message.error('取消发布失败，请重试')
          console.error('取消发布失败:', error)
        } finally {
          this.unpublishing = false
        }
      })
    },

    previewAgent() {
      const previewUrl = `${this.shareUrl}?preview=true`
      window.open(previewUrl, '_blank')
    },

    async generateQRCode() {
      try {
        const qrCodeDataURL = await QRCode.toDataURL(this.shareUrl, {
          width: 200,
          margin: 2,
          color: {
            dark: '#000000',
            light: '#FFFFFF'
          }
        })

        const qrContainer = this.$refs.qrCode
        if (qrContainer) {
          qrContainer.innerHTML = `<img src="${qrCodeDataURL}" alt="二维码" />`
        }
      } catch (error) {
        console.error('生成二维码失败:', error)
      }
    },

    async copyToClipboard(text) {
      try {
        await navigator.clipboard.writeText(text)
        this.$message.success('已复制到剪贴板')
      } catch (error) {
        // 降级方案
        const textArea = document.createElement('textarea')
        textArea.value = text
        document.body.appendChild(textArea)
        textArea.select()
        document.execCommand('copy')
        document.body.removeChild(textArea)
        this.$message.success('已复制到剪贴板')
      }
    },

    downloadQRCode() {
      const qrImage = this.$refs.qrCode.querySelector('img')
      if (qrImage) {
        const link = document.createElement('a')
        link.download = `${this.agent.name}-qrcode.png`
        link.href = qrImage.src
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        this.$message.success('二维码已下载')
      }
    },

    formatTime(time) {
      return new Date(time).toLocaleString('zh-CN')
    }
  }
}
</script>

<style scoped>
.agent-publish {
  padding: 24px;
  background: #f8fafc;
  min-height: calc(100vh - 64px);
}

.publish-status {
  margin-bottom: 24px;
}

.status-card {
  background: white;
  border-radius: 12px;
  padding: 32px;
  display: flex;
  align-items: center;
  gap: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  border-left: 4px solid #ef4444;
}

.status-card.published {
  border-left-color: #10b981;
}

.status-icon {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  color: white;
  background: #ef4444;
}

.status-card.published .status-icon {
  background: #10b981;
}

.status-content {
  flex: 1;
}

.status-content h2 {
  margin: 0 0 8px 0;
  font-size: 24px;
  font-weight: 600;
  color: #1f2937;
}

.status-content p {
  margin: 0 0 16px 0;
  color: #6b7280;
  line-height: 1.5;
}

.status-actions {
  display: flex;
  gap: 12px;
}

.publish-settings {
  margin-bottom: 24px;
}

.settings-card {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.settings-card h3 {
  margin: 0 0 24px 0;
  font-size: 18px;
  font-weight: 600;
  color: #1f2937;
}

.setting-section {
  margin-bottom: 32px;
  padding-bottom: 24px;
  border-bottom: 1px solid #f3f4f6;
}

.setting-section:last-child {
  border-bottom: none;
  margin-bottom: 0;
}

.setting-section h4 {
  margin: 0 0 16px 0;
  font-size: 16px;
  font-weight: 500;
  color: #1f2937;
}

.setting-section h5 {
  margin: 0 0 12px 0;
  font-size: 14px;
  font-weight: 500;
  color: #374151;
}

.radio-content {
  margin-left: 8px;
}

.radio-title {
  font-weight: 500;
  color: #1f2937;
  margin-bottom: 2px;
}

.radio-desc {
  font-size: 12px;
  color: #6b7280;
}

.private-settings {
  margin-top: 16px;
  padding: 16px;
  background: #f9fafb;
  border-radius: 8px;
}

.control-options {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.control-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  background: #f9fafb;
  border-radius: 8px;
}

.control-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 500;
  color: #374151;
}

.control-label i {
  color: #9ca3af;
  cursor: help;
}

.password-setting,
.rate-limit-setting {
  margin-top: 12px;
  padding: 12px;
  background: #f3f4f6;
  border-radius: 6px;
}

.rate-limit-config {
  display: flex;
  align-items: center;
  gap: 8px;
}

.share-links {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.link-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.link-label {
  font-size: 14px;
  font-weight: 500;
  color: #374151;
}

.qr-code-section {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #f3f4f6;
}

.qr-code-container {
  display: flex;
  align-items: center;
  gap: 16px;
}

.qr-code img {
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.qr-code-actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.publish-history {
  max-height: 300px;
  overflow-y: auto;
}

.history-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: #f9fafb;
  border-radius: 8px;
  margin-bottom: 8px;
}

.history-item:last-child {
  margin-bottom: 0;
}

.history-icon {
  width: 32px;
  height: 32px;
  background: #3b82f6;
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  flex-shrink: 0;
}

.history-content {
  flex: 1;
}

.history-text {
  font-size: 14px;
  color: #1f2937;
  margin-bottom: 2px;
}

.history-time {
  font-size: 12px;
  color: #6b7280;
}

.history-status {
  flex-shrink: 0;
}

/* 滚动条样式 */
.publish-history::-webkit-scrollbar {
  width: 4px;
}

.publish-history::-webkit-scrollbar-track {
  background: #f1f5f9;
}

.publish-history::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 2px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .agent-publish {
    padding: 16px;
  }

  .status-card {
    flex-direction: column;
    text-align: center;
    padding: 24px;
  }

  .status-actions {
    flex-direction: column;
    width: 100%;
  }

  .status-actions .el-button {
    width: 100%;
  }

  .settings-card {
    padding: 16px;
  }

  .control-item {
    flex-direction: column;
    align-items: stretch;
    gap: 8px;
  }

  .qr-code-container {
    flex-direction: column;
    align-items: center;
  }

  .rate-limit-config {
    flex-direction: column;
    align-items: stretch;
  }
}
</style>