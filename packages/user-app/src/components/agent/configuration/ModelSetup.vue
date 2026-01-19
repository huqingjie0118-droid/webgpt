<template>
  <div class="model-setup">
    <!-- 模型选择 -->
    <div class="config-section">
      <h3 class="section-title">模型选择</h3>
      <p class="section-description">
        选择智能体使用的语言模型，不同模型有不同的特点和能力
      </p>

      <div v-if="modelLoadError" class="model-load-error">
        <el-alert
          :title="modelLoadError"
          type="error"
          show-icon
          closable
          @close="modelLoadError = null"
        />
      </div>

      <div class="model-select-wrapper">
        <el-select
          v-model="localValue.modelConfig.model_uid"
          placeholder="选择模型"
          style="width: 100%"
          :loading="modelsLoading"
          :disabled="modelsLoading || !modelGroups.length"
          @change="handleModelChange"
        >
          <el-option-group
            v-for="group in modelGroups"
            :key="group.label"
            :label="group.label"
          >
            <el-option
              v-for="model in group.models"
              :key="model.model_uid"
              :label="model.name"
              :value="model.model_uid"
            >
              <div class="model-option">
                <div class="model-info">
                  <span class="model-name">{{ model.name }}</span>
                  <span class="model-desc">{{ model.description }}</span>
                </div>
                <el-tag size="mini" :type="model.type">{{ model.typeLabel }}</el-tag>
              </div>
            </el-option>
          </el-option-group>
        </el-select>
      </div>

      <div v-if="selectedModel" class="model-info-card">
        <h4>{{ selectedModel.name }}</h4>
        <p>{{ selectedModel.description }}</p>
        <div class="model-specs">
          <div class="spec-item">
            <span class="spec-label">最大Token:</span>
            <span class="spec-value">{{ selectedModel.maxTokens }}</span>
          </div>
          <div class="spec-item">
            <span class="spec-label">支持功能:</span>
            <div class="spec-tags">
              <el-tag
                v-for="feature in selectedModel.features"
                :key="feature"
                size="mini"
                type="info"
              >
                {{ feature }}
              </el-tag>
              <span v-if="!selectedModel.features.length" class="empty-feature">暂无标注</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 模型参数 -->
    <div class="config-section">
      <h3 class="section-title">模型参数</h3>
      <p class="section-description">
        调整模型的行为参数，影响回答的风格和质量
      </p>

      <div class="parameter-grid">
        <!-- 温度参数 -->
        <div class="parameter-item">
          <div class="parameter-header">
            <span class="parameter-label">温度 (Temperature)</span>
            <span class="parameter-value">{{ localValue.temperature }}</span>
          </div>
          <el-slider
            v-model="localValue.temperature"
            :min="0"
            :max="1"
            :step="0.1"
            :format-tooltip="formatTemperatureTooltip"
            @change="handleUpdate"
          />
          <div class="parameter-desc">
            控制回答的随机性和创造性。值越高越有创意，值越低越准确。
          </div>
        </div>

        <!-- 最大Token数 -->
        <div class="parameter-item">
          <div class="parameter-header">
            <span class="parameter-label">最大Token数</span>
            <span class="parameter-value">{{ localValue.maxTokens }}</span>
          </div>
          <el-slider
            v-model="localValue.maxTokens"
            :min="100"
            :max="maxTokenSliderMax"
            :step="100"
            @change="handleUpdate"
          />
          <div class="parameter-desc">
            控制单次回答的最大长度。Token数越多，回答可以越详细。
          </div>
        </div>

        <!-- Top P -->
        <div class="parameter-item">
          <div class="parameter-header">
            <span class="parameter-label">Top P</span>
            <span class="parameter-value">{{ localValue.modelConfig.options.topP || 1 }}</span>
          </div>
          <el-slider
            v-model="topP"
            :min="0"
            :max="1"
            :step="0.1"
            @change="handleTopPChange"
          />
          <div class="parameter-desc">
            控制生成文本的多样性。值越小，输出越集中；值越大，输出越多样。
          </div>
        </div>

        <!-- Frequency Penalty -->
        <div class="parameter-item">
          <div class="parameter-header">
            <span class="parameter-label">频率惩罚</span>
            <span class="parameter-value">{{ localValue.modelConfig.options.frequencyPenalty || 0 }}</span>
          </div>
          <el-slider
            v-model="frequencyPenalty"
            :min="0"
            :max="2"
            :step="0.1"
            @change="handleFrequencyPenaltyChange"
          />
          <div class="parameter-desc">
            减少重复内容的出现。值越高，越不容易重复相同的词汇和短语。
          </div>
        </div>

        <!-- Presence Penalty -->
        <div class="parameter-item">
          <div class="parameter-header">
            <span class="parameter-label">存在惩罚</span>
            <span class="parameter-value">{{ localValue.modelConfig.options.presencePenalty || 0 }}</span>
          </div>
          <el-slider
            v-model="presencePenalty"
            :min="0"
            :max="2"
            :step="0.1"
            @change="handlePresencePenaltyChange"
          />
          <div class="parameter-desc">
            鼓励模型谈论新话题。值越高，越倾向于引入新的概念和主题。
          </div>
        </div>
      </div>
    </div>

    <!-- 高级选项 -->
    <div class="config-section">
      <h3 class="section-title">高级选项</h3>
      <p class="section-description">
        更多模型配置选项
      </p>

      <div class="advanced-options">
        <div class="option-item">
          <div class="option-label">
            <span>流式输出</span>
            <el-tooltip content="启用后回答会逐字显示，提供更好的用户体验" placement="top">
              <i class="el-icon-question option-help"></i>
            </el-tooltip>
          </div>
          <el-switch
            v-model="streamOutput"
            @change="handleStreamOutputChange"
          />
        </div>

        <div class="option-item">
          <div class="option-label">
            <span>JSON模式</span>
            <el-tooltip content="强制模型输出有效的JSON格式" placement="top">
              <i class="el-icon-question option-help"></i>
            </el-tooltip>
          </div>
          <el-switch
            v-model="jsonMode"
            @change="handleJsonModeChange"
          />
        </div>

        <div class="option-item">
          <div class="option-label">
            <span>种子值</span>
            <el-tooltip content="设置随机种子以获得一致的输出" placement="top">
              <i class="el-icon-question option-help"></i>
            </el-tooltip>
          </div>
          <el-input-number
            v-model="seed"
            :min="0"
            :max="999999"
            controls-position="right"
            placeholder="随机"
            @change="handleSeedChange"
          />
        </div>
      </div>
    </div>

    <!-- 参数预设 -->
    <div class="config-section">
      <h3 class="section-title">参数预设</h3>
      <p class="section-description">
        快速应用常用的参数配置
      </p>

      <div class="preset-grid">
        <div
          v-for="preset in parameterPresets"
          :key="preset.name"
          class="preset-card"
          @click="applyPreset(preset)"
        >
          <h4>{{ preset.name }}</h4>
          <p>{{ preset.description }}</p>
          <div class="preset-params">
            <span>温度: {{ preset.temperature }}</span>
            <span>Token: {{ preset.maxTokens }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { getAllLLMModels } from '@shared/api/Xinference'

const MAX_TOKEN_LIMIT = 32768

export default {
  name: 'ModelSetup',

  props: {
    value: {
      type: Object,
      required: true
    }
  },

  data() {
    return {
      localValue: this.initLocalValue(),
      modelGroups: [],
      modelsLoading: false,
      modelLoadError: null,
      parameterPresets: [
        {
          name: '精确模式',
          description: '适合需要准确信息的场景',
          temperature: 0.2,
          maxTokens: 1000,
          topP: 0.8
        },
        {
          name: '平衡模式',
          description: '适合大多数日常对话场景',
          temperature: 0.7,
          maxTokens: 2000,
          topP: 1.0
        },
        {
          name: '创意模式',
          description: '适合创意写作和头脑风暴',
          temperature: 0.9,
          maxTokens: 3000,
          topP: 1.0
        }
      ]
    }
  },

  mounted() {
    this.loadModelOptions()
  },

  computed: {
    selectedModel() {
      if (!this.localValue.modelConfig || !this.localValue.modelConfig.model_uid) {
        return null
      }
      for (const group of this.modelGroups) {
        const model = group.models.find(m => m.model_uid === this.localValue.modelConfig.model_uid)
        if (model) return model
      }
      return null
    },

    maxTokenSliderMax() {
      return this.getMaxTokensCap(this.selectedModel)
    },

    topP: {
      get() {
        return (this.localValue.modelConfig && this.localValue.modelConfig.options && this.localValue.modelConfig.options.topP) || 1
      },
      set(value) {
        if (!this.localValue.modelConfig.options) {
          this.localValue.modelConfig.options = {}
        }
        this.localValue.modelConfig.options.topP = value
      }
    },

    frequencyPenalty: {
      get() {
        return (this.localValue.modelConfig && this.localValue.modelConfig.options && this.localValue.modelConfig.options.frequencyPenalty) || 0
      },
      set(value) {
        if (!this.localValue.modelConfig.options) {
          this.localValue.modelConfig.options = {}
        }
        this.localValue.modelConfig.options.frequencyPenalty = value
      }
    },

    presencePenalty: {
      get() {
        return (this.localValue.modelConfig && this.localValue.modelConfig.options && this.localValue.modelConfig.options.presencePenalty) || 0
      },
      set(value) {
        if (!this.localValue.modelConfig.options) {
          this.localValue.modelConfig.options = {}
        }
        this.localValue.modelConfig.options.presencePenalty = value
      }
    },

    streamOutput: {
      get() {
        return (this.localValue.modelConfig && this.localValue.modelConfig.options && this.localValue.modelConfig.options.stream) || false
      },
      set(value) {
        if (!this.localValue.modelConfig.options) {
          this.localValue.modelConfig.options = {}
        }
        this.localValue.modelConfig.options.stream = value
      }
    },

    jsonMode: {
      get() {
        return (this.localValue.modelConfig && this.localValue.modelConfig.options && this.localValue.modelConfig.options.responseFormat) === 'json_object'
      },
      set(value) {
        if (!this.localValue.modelConfig.options) {
          this.localValue.modelConfig.options = {}
        }
        this.localValue.modelConfig.options.responseFormat = value ? 'json_object' : 'text'
      }
    },

    seed: {
      get() {
        return (this.localValue.modelConfig && this.localValue.modelConfig.options && this.localValue.modelConfig.options.seed) || null
      },
      set(value) {
        if (!this.localValue.modelConfig.options) {
          this.localValue.modelConfig.options = {}
        }
        this.localValue.modelConfig.options.seed = value
      }
    }
  },

  watch: {
    value: {
      handler(newValue) {
        this.localValue = this.initLocalValue(newValue)
        this.ensureSelectedModel()
      },
      deep: true
    },

    modelGroups: {
      handler() {
        this.ensureSelectedModel()
      },
      deep: true
    }
  },

  methods: {
    initLocalValue(val = this.value) {
      const source = val || {}
      const modelConfig = {
        ...(source.modelConfig || {}),
        options: {
          ...((source.modelConfig && source.modelConfig.options) || {})
        }
      }

      if (!modelConfig.model_uid && modelConfig.id) {
        modelConfig.model_uid = modelConfig.id
      }
      if (!modelConfig.model_uid) {
        modelConfig.model_uid = ''
      }
      // 保持 id 与 model_uid 对齐，兼容旧逻辑
      modelConfig.id = modelConfig.model_uid

      return {
        ...source,
        modelConfig
      }
    },

    handleUpdate() {
      this.$emit('input', this.localValue)
    },

    async loadModelOptions() {
      this.modelsLoading = true
      this.modelLoadError = null
      try {
        const response = await getAllLLMModels()
        const rawModels = Array.isArray(response?.data) ? response.data : Array.isArray(response) ? response : []
        this.modelGroups = this.buildModelGroups(rawModels)
        this.ensureSelectedModel()
      } catch (error) {
        console.error('加载模型列表失败:', error)
        this.modelGroups = []
        this.modelLoadError = error?.message || '加载模型列表失败'
      } finally {
        this.modelsLoading = false
      }
    },

    buildModelGroups(models) {
      const groupsMap = new Map()

      models.forEach(model => {
        const normalized = this.normalizeModelOption(model)
        if (!normalized) return

        if (!groupsMap.has(normalized.groupKey)) {
          groupsMap.set(normalized.groupKey, {
            label: normalized.groupLabel,
            models: []
          })
        }

        groupsMap.get(normalized.groupKey).models.push(normalized.option)
      })

      return Array.from(groupsMap.values()).map(group => ({
        ...group,
        models: group.models.sort((a, b) => a.name.localeCompare(b.name, 'zh-Hans-CN'))
      }))
    },

    normalizeModelOption(model) {
      const id = model?.model_uid || model?.id || model?.name
      if (!id) {
        return null
      }

      const name = model?.model_name || model?.name || id
      const description = model?.description || (model?.model_type ? `${model.model_type} 模型` : '')
      const maxTokens = model?.max_tokens || model?.context_length || model?.max_context_length || 2000
      const features = Array.isArray(model?.capabilities) ? model.capabilities : []

      const groupKey = model?.model_source || (model?.proxy_server_url ? 'proxy' : 'xinference')
      const groupLabel = this.resolveGroupLabel(groupKey, model)
      const typeLabel = this.resolveTypeLabel(groupKey, model)
      const tagType = this.resolveTagType(groupKey)

      return {
        groupKey: `${groupKey}::${groupLabel}`,
        groupLabel,
        option: {
          model_uid: id,
          name,
          description,
          type: tagType,
          typeLabel,
          maxTokens,
          features,
          raw: model
        }
      }
    },

    resolveGroupLabel(groupKey, model) {
      if (model?.provider) {
        return model.provider
      }
      if (model?.vendor) {
        return model.vendor
      }
      const preset = {
        xinference: 'Xinference 平台',
        proxy: '代理服务接入'
      }
      if (preset[groupKey]) {
        return preset[groupKey]
      }
      if (typeof groupKey === 'string' && groupKey.trim()) {
        return groupKey
      }
      return '模型列表'
    },

    resolveTypeLabel(groupKey, model) {
      if (model?.model_type) {
        return model.model_type.toUpperCase()
      }
      const preset = {
        xinference: '平台',
        proxy: '代理'
      }
      return preset[groupKey] || '可用'
    },

    resolveTagType(groupKey) {
      const preset = {
        xinference: 'success',
        proxy: 'warning'
      }
      return preset[groupKey] || 'info'
    },

    getMaxTokensCap(model) {
      const limit = MAX_TOKEN_LIMIT
      if (!model) {
        return limit
      }

      const numbers = [
        model.maxTokens,
        model.max_tokens,
        model.context_length,
        model.max_context_length
      ]
        .map(value => Number(value))
        .filter(value => Number.isFinite(value) && value > 0)

      const candidate = numbers.length ? numbers[0] : limit
      return Math.min(candidate, limit)
    },

    clampMaxTokens(model = this.selectedModel) {
      const cap = this.getMaxTokensCap(model)
      if (!this.localValue.maxTokens || this.localValue.maxTokens > cap) {
        this.localValue.maxTokens = cap
        return true
      }
      return false
    },

    ensureSelectedModel() {
      const allModels = this.modelGroups.reduce((acc, group) => acc.concat(group.models), [])
      if (!allModels.length) {
        const changed = this.clampMaxTokens()
        if (changed) {
          this.handleUpdate()
        }
        return
      }

      const currentUid = this.localValue.modelConfig.model_uid
      const currentModel = allModels.find(model => model.model_uid === currentUid)

      if (!currentModel) {
        const [firstModel] = allModels
        if (firstModel) {
          this.$set(this.localValue.modelConfig, 'model_uid', firstModel.model_uid)
          this.$set(this.localValue.modelConfig, 'id', firstModel.model_uid)
          this.clampMaxTokens(firstModel)
          this.handleUpdate()
        }
        return
      }

      if (this.localValue.modelConfig) {
        this.$set(this.localValue.modelConfig, 'id', currentModel.model_uid)
      }

      const changed = this.clampMaxTokens(currentModel)
      if (changed) {
        this.handleUpdate()
      }
    },

    handleModelChange() {
      this.clampMaxTokens(this.selectedModel)
      if (this.localValue.modelConfig) {
        const uid = this.localValue.modelConfig.model_uid || ''
        this.$set(this.localValue.modelConfig, 'id', uid)
      }
      this.handleUpdate()
    },

    handleTopPChange() {
      this.handleUpdate()
    },

    handleFrequencyPenaltyChange() {
      this.handleUpdate()
    },

    handlePresencePenaltyChange() {
      this.handleUpdate()
    },

    handleStreamOutputChange() {
      this.handleUpdate()
    },

    handleJsonModeChange() {
      this.handleUpdate()
    },

    handleSeedChange() {
      this.handleUpdate()
    },

    applyPreset(preset) {
      if (!this.localValue.modelConfig.options) {
        this.$set(this.localValue.modelConfig, 'options', {})
      }
      this.localValue.temperature = preset.temperature
      const maxTokensLimit = this.getMaxTokensCap(this.selectedModel)
      this.localValue.maxTokens = Math.min(preset.maxTokens, maxTokensLimit)
      this.localValue.modelConfig.options.topP = preset.topP
      this.handleUpdate()
      this.$message.success(`已应用${preset.name}预设`)
    },

    formatTemperatureTooltip(value) {
      const descriptions = {
        0: '完全确定性',
        0.3: '较为保守',
        0.5: '平衡',
        0.7: '适度创新',
        1: '高度随机'
      }
      return descriptions[value] || `创造性: ${value}`
    }
  }
}
</script>

<style scoped>
.model-setup {
  max-width: 800px;
}

.model-select-wrapper {
  margin-bottom: 16px;
}

.model-load-error {
  margin-bottom: 12px;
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

.model-option {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}

.model-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.model-name {
  font-weight: 500;
  color: #1f2937;
}

.model-desc {
  font-size: 12px;
  color: #6b7280;
}

.model-info-card {
  margin-top: 16px;
  padding: 16px;
  background: #f8fafc;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
}

.model-info-card h4 {
  margin: 0 0 8px 0;
  font-size: 16px;
  font-weight: 600;
  color: #1f2937;
}

.model-info-card p {
  margin: 0 0 12px 0;
  color: #6b7280;
  font-size: 14px;
}

.model-specs {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.spec-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.spec-label {
  font-size: 12px;
  color: #9ca3af;
  min-width: 80px;
}

.spec-value {
  font-size: 14px;
  color: #1f2937;
  font-weight: 500;
}

.spec-tags {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
}

.empty-feature {
  font-size: 12px;
  color: #9ca3af;
}

.parameter-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 24px;
}

.parameter-item {
  padding: 20px;
  background: #f9fafb;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
}

.parameter-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.parameter-label {
  font-size: 14px;
  font-weight: 500;
  color: #374151;
}

.parameter-value {
  font-size: 14px;
  font-weight: 600;
  color: #3b82f6;
}

.parameter-desc {
  margin-top: 8px;
  font-size: 12px;
  color: #6b7280;
  line-height: 1.4;
}

.advanced-options {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 16px;
}

.option-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  background: #f9fafb;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
}

.option-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 500;
  color: #374151;
}

.option-help {
  color: #9ca3af;
  cursor: help;
}

.preset-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}

.preset-card {
  padding: 16px;
  background: #f3f4f6;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
  cursor: pointer;
  transition: all 0.3s ease;
}

.preset-card:hover {
  border-color: #3b82f6;
  background: #eff6ff;
  transform: translateY(-2px);
}

.preset-card h4 {
  margin: 0 0 8px 0;
  font-size: 14px;
  font-weight: 600;
  color: #1f2937;
}

.preset-card p {
  margin: 0 0 12px 0;
  font-size: 12px;
  color: #6b7280;
  line-height: 1.4;
}

.preset-params {
  display: flex;
  gap: 12px;
  font-size: 11px;
  color: #9ca3af;
}

::v-deep .el-slider__runway {
  background: #f1f5f9;
}

::v-deep .el-slider__bar {
  background: #3b82f6;
}

::v-deep .el-slider__button {
  border-color: #3b82f6;
}

@media (max-width: 768px) {
  .parameter-grid {
    gap: 16px;
  }

  .advanced-options {
    grid-template-columns: 1fr;
  }

  .preset-grid {
    grid-template-columns: 1fr;
  }

  .spec-item {
    flex-direction: column;
    align-items: flex-start;
  }

  .option-item {
    flex-direction: column;
    gap: 12px;
    align-items: stretch;
  }
}
</style>
