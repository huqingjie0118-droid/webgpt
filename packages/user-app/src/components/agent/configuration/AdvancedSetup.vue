<template>
  <div class="advanced-setup">
    <!-- 公开设置 -->
    <div class="config-section">
      <h3 class="section-title">公开设置</h3>
      <p class="section-description">
        控制智能体的可见性和访问权限
      </p>

      <div class="config-item">
        <div class="config-label">
          <span>公开智能体</span>
          <el-tooltip content="公开后其他用户可以发现和使用此智能体" placement="top">
            <i class="el-icon-question config-help"></i>
          </el-tooltip>
        </div>
        <el-switch
          v-model="localValue.isPublic"
          @change="handleUpdate"
        />
      </div>

      <div v-if="localValue.isPublic" class="public-settings">
        <el-form-item label="访问控制">
          <el-radio-group v-model="accessControl" @change="handleUpdate">
            <el-radio label="open">完全开放</el-radio>
            <el-radio label="whitelist">白名单访问</el-radio>
            <el-radio label="password">密码访问</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item v-if="accessControl === 'password'" label="访问密码">
          <el-input
            v-model="accessPassword"
            type="password"
            placeholder="设置访问密码"
            @input="handleUpdate"
          />
        </el-form-item>
      </div>
    </div>

    <!-- 计费配置 -->
    <div class="config-section">
      <h3 class="section-title">计费配置</h3>
      <p class="section-description">
        设置智能体的使用费用和计费模式
      </p>

      <div class="billing-config">
        <div class="config-item">
          <div class="config-label">
            <span>启用计费</span>
            <el-tooltip content="启用后用户使用智能体需要付费" placement="top">
              <i class="el-icon-question config-help"></i>
            </el-tooltip>
          </div>
          <el-switch
            v-model="billingEnabled"
            @change="handleBillingToggle"
          />
        </div>

        <div v-if="billingEnabled" class="billing-settings">
          <el-form-item label="计费模式">
            <el-radio-group v-model="billingMode" @change="handleUpdate">
              <el-radio label="per-message">按消息计费</el-radio>
              <el-radio label="per-token">按Token计费</el-radio>
              <el-radio label="monthly">包月订阅</el-radio>
            </el-radio-group>
          </el-form-item>

          <el-form-item label="价格设置">
            <div class="price-input">
              <el-input-number
                v-model="localValue.billingConfig.price"
                :min="0"
                :step="0.01"
                :precision="2"
                controls-position="right"
                @change="handleUpdate"
              />
              <span class="price-unit">
                {{ getPriceUnit() }}
              </span>
            </div>
          </el-form-item>

          <el-form-item label="免费额度">
            <el-input-number
              v-model="freeQuota"
              :min="0"
              controls-position="right"
              placeholder="每日免费使用次数"
              @change="handleUpdate"
            />
          </el-form-item>
        </div>
      </div>
    </div>

    <!-- API集成 -->
    <div class="config-section">
      <h3 class="section-title">API集成</h3>
      <p class="section-description">
        配置外部API和第三方服务集成
      </p>

      <div class="api-integrations">
        <div class="integration-item">
          <div class="integration-header">
            <span class="integration-name">Webhook</span>
            <el-switch
              v-model="webhookEnabled"
              @change="handleWebhookToggle"
            />
          </div>
          <div v-if="webhookEnabled" class="integration-config">
            <el-form-item label="Webhook URL">
              <el-input
                v-model="webhookUrl"
                placeholder="https://example.com/webhook"
                @input="handleUpdate"
              />
            </el-form-item>
            <el-form-item label="触发事件">
              <el-checkbox-group v-model="webhookEvents" @change="handleUpdate">
                <el-checkbox label="message_sent">消息发送</el-checkbox>
                <el-checkbox label="message_received">消息接收</el-checkbox>
                <el-checkbox label="conversation_start">对话开始</el-checkbox>
                <el-checkbox label="conversation_end">对话结束</el-checkbox>
              </el-checkbox-group>
            </el-form-item>
          </div>
        </div>

        <div class="integration-item">
          <div class="integration-header">
            <span class="integration-name">自定义插件</span>
            <el-switch
              v-model="pluginEnabled"
              @change="handlePluginToggle"
            />
          </div>
          <div v-if="pluginEnabled" class="integration-config">
            <el-form-item label="插件配置">
              <el-input
                v-model="pluginConfig"
                type="textarea"
                :rows="4"
                placeholder="请输入插件配置JSON..."
                @input="handleUpdate"
              />
            </el-form-item>
          </div>
        </div>
      </div>
    </div>

    <!-- 安全设置 -->
    <div class="config-section">
      <h3 class="section-title">安全设置</h3>
      <p class="section-description">
        配置安全策略和内容过滤
      </p>

      <div class="security-settings">
        <div class="config-item">
          <div class="config-label">
            <span>内容过滤</span>
            <el-tooltip content="自动过滤不当内容" placement="top">
              <i class="el-icon-question config-help"></i>
            </el-tooltip>
          </div>
          <el-switch
            v-model="contentFilter"
            @change="handleUpdate"
          />
        </div>

        <div class="config-item">
          <div class="config-label">
            <span>敏感词检测</span>
            <el-tooltip content="检测和拦截敏感词汇" placement="top">
              <i class="el-icon-question config-help"></i>
            </el-tooltip>
          </div>
          <el-switch
            v-model="sensitiveWordDetection"
            @change="handleUpdate"
          />
        </div>

        <div class="config-item">
          <div class="config-label">
            <span>访问频率限制</span>
            <el-tooltip content="限制用户访问频率防止滥用" placement="top">
              <i class="el-icon-question config-help"></i>
            </el-tooltip>
          </div>
          <el-switch
            v-model="rateLimitEnabled"
            @change="handleRateLimitToggle"
          />
        </div>

        <div v-if="rateLimitEnabled" class="rate-limit-config">
          <el-form-item label="频率限制">
            <div class="rate-limit-input">
              <el-input-number
                v-model="rateLimit"
                :min="1"
                controls-position="right"
                @change="handleUpdate"
              />
              <span>次/分钟</span>
            </div>
          </el-form-item>
        </div>
      </div>
    </div>

    <!-- 数据配置 -->
    <div class="config-section">
      <h3 class="section-title">数据配置</h3>
      <p class="section-description">
        配置数据存储和隐私设置
      </p>

      <div class="data-settings">
        <div class="config-item">
          <div class="config-label">
            <span>保存对话记录</span>
            <el-tooltip content="是否保存用户的对话记录" placement="top">
              <i class="el-icon-question config-help"></i>
            </el-tooltip>
          </div>
          <el-switch
            v-model="saveConversations"
            @change="handleUpdate"
          />
        </div>

        <div class="config-item">
          <div class="config-label">
            <span>数据加密</span>
            <el-tooltip content="对存储的数据进行加密" placement="top">
              <i class="el-icon-question config-help"></i>
            </el-tooltip>
          </div>
          <el-switch
            v-model="dataEncryption"
            @change="handleUpdate"
          />
        </div>

        <div class="config-item">
          <div class="config-label">
            <span>自动删除记录</span>
            <el-tooltip content="自动删除过期的对话记录" placement="top">
              <i class="el-icon-question config-help"></i>
            </el-tooltip>
          </div>
          <el-switch
            v-model="autoDeleteEnabled"
            @change="handleAutoDeleteToggle"
          />
        </div>

        <div v-if="autoDeleteEnabled" class="auto-delete-config">
          <el-form-item label="保留时间">
            <el-select v-model="retentionPeriod" @change="handleUpdate">
              <el-option label="7天" value="7" />
              <el-option label="30天" value="30" />
              <el-option label="90天" value="90" />
              <el-option label="1年" value="365" />
            </el-select>
          </el-form-item>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'AdvancedSetup',

  props: {
    value: {
      type: Object,
      required: true
    }
  },

  data() {
    return {
      localValue: { ...this.value },
      accessControl: 'open',
      accessPassword: '',
      billingEnabled: false,
      billingMode: 'per-message',
      freeQuota: 10,
      webhookEnabled: false,
      webhookUrl: '',
      webhookEvents: [],
      pluginEnabled: false,
      pluginConfig: '',
      contentFilter: true,
      sensitiveWordDetection: true,
      rateLimitEnabled: false,
      rateLimit: 60,
      saveConversations: true,
      dataEncryption: true,
      autoDeleteEnabled: false,
      retentionPeriod: '30'
    }
  },

  watch: {
    value: {
      handler(newValue) {
        this.localValue = { ...newValue }
        this.loadAdvancedSettings()
      },
      deep: true
    }
  },

  mounted() {
    this.loadAdvancedSettings()
  },

  methods: {
    loadAdvancedSettings() {
      // 从 localValue 中加载高级设置
      const advanced = this.localValue.advancedSettings || {}

      this.accessControl = advanced.accessControl || 'open'
      this.accessPassword = advanced.accessPassword || ''
      this.billingEnabled = (this.localValue.billingConfig?.price || 0) > 0
      this.billingMode = advanced.billingMode || 'per-message'
      this.freeQuota = advanced.freeQuota || 10

      // API集成设置
      this.webhookEnabled = !!advanced.webhookUrl
      this.webhookUrl = advanced.webhookUrl || ''
      this.webhookEvents = advanced.webhookEvents || []
      this.pluginEnabled = !!advanced.pluginConfig
      this.pluginConfig = advanced.pluginConfig || ''

      // 安全设置
      this.contentFilter = advanced.contentFilter !== false
      this.sensitiveWordDetection = advanced.sensitiveWordDetection !== false
      this.rateLimitEnabled = !!advanced.rateLimit
      this.rateLimit = advanced.rateLimit || 60

      // 数据设置
      this.saveConversations = advanced.saveConversations !== false
      this.dataEncryption = advanced.dataEncryption !== false
      this.autoDeleteEnabled = !!advanced.retentionPeriod
      this.retentionPeriod = advanced.retentionPeriod || '30'
    },

    handleUpdate() {
      // 更新高级设置到 localValue
      this.localValue.advancedSettings = {
        accessControl: this.accessControl,
        accessPassword: this.accessPassword,
        billingMode: this.billingMode,
        freeQuota: this.freeQuota,
        webhookUrl: this.webhookUrl,
        webhookEvents: this.webhookEvents,
        pluginConfig: this.pluginConfig,
        contentFilter: this.contentFilter,
        sensitiveWordDetection: this.sensitiveWordDetection,
        rateLimit: this.rateLimitEnabled ? this.rateLimit : null,
        saveConversations: this.saveConversations,
        dataEncryption: this.dataEncryption,
        retentionPeriod: this.autoDeleteEnabled ? this.retentionPeriod : null
      }

      this.$emit('input', this.localValue)
    },

    handleBillingToggle() {
      if (!this.billingEnabled) {
        this.localValue.billingConfig.price = 0
      }
      this.handleUpdate()
    },

    handleWebhookToggle() {
      if (!this.webhookEnabled) {
        this.webhookUrl = ''
        this.webhookEvents = []
      }
      this.handleUpdate()
    },

    handlePluginToggle() {
      if (!this.pluginEnabled) {
        this.pluginConfig = ''
      }
      this.handleUpdate()
    },

    handleRateLimitToggle() {
      this.handleUpdate()
    },

    handleAutoDeleteToggle() {
      this.handleUpdate()
    },

    getPriceUnit() {
      switch (this.billingMode) {
        case 'per-message':
          return '元/条消息'
        case 'per-token':
          return '元/千Token'
        case 'monthly':
          return '元/月'
        default:
          return '元'
      }
    }
  }
}
</script>

<style scoped>
.advanced-setup {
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

.public-settings,
.billing-settings,
.integration-config,
.rate-limit-config,
.auto-delete-config {
  margin-top: 16px;
  padding: 16px;
  background: #f3f4f6;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
}

.billing-config,
.security-settings,
.data-settings {
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 16px;
  background: #f9fafb;
}

.price-input,
.rate-limit-input {
  display: flex;
  align-items: center;
  gap: 8px;
}

.price-unit {
  font-size: 14px;
  color: #6b7280;
  white-space: nowrap;
}

.api-integrations {
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 16px;
  background: #f9fafb;
}

.integration-item {
  margin-bottom: 20px;
}

.integration-item:last-child {
  margin-bottom: 0;
}

.integration-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  background: white;
  border-radius: 6px;
  border: 1px solid #e5e7eb;
}

.integration-name {
  font-size: 14px;
  font-weight: 500;
  color: #374151;
}

::v-deep .el-form-item {
  margin-bottom: 16px;
}

::v-deep .el-form-item__label {
  font-size: 14px;
  font-weight: 500;
  color: #374151;
}

::v-deep .el-checkbox-group {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}

@media (max-width: 768px) {
  .config-item {
    flex-direction: column;
    gap: 12px;
    align-items: stretch;
  }

  .price-input,
  .rate-limit-input {
    flex-direction: column;
    align-items: stretch;
  }

  .integration-header {
    flex-direction: column;
    gap: 12px;
    align-items: stretch;
  }
}
</style>