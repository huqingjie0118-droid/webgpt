<template>
  <div class="function-setup">
    <!-- 角色提示词配置 -->
    <div class="config-section">
      <h3 class="section-title">角色提示词</h3>
      <p class="section-description">
        定义智能体的角色、性格和行为模式，这将影响智能体的回答风格和专业程度
      </p>

      <div class="role-prompt-wrapper">
        <el-input
          v-model="localValue.rolePrompt"
          type="textarea"
          :rows="8"
          placeholder="例如：你是一位专业的编程助手，精通多种编程语言和开发技术。你应该用清晰、准确的语言回答问题，并提供实用的代码示例。"
          maxlength="2000"
          show-word-limit
          @input="handleUpdate"
        />
      </div>

      <div class="prompt-suggestions">
        <h4>提示词建议</h4>
        <div class="suggestion-tags">
          <el-tag
            v-for="suggestion in promptSuggestions"
            :key="suggestion.label"
            class="suggestion-tag"
            @click="applyPromptSuggestion(suggestion)"
          >
            {{ suggestion.label }}
          </el-tag>
        </div>
      </div>
    </div>

    <!-- 上下文配置 -->
    <div class="config-section">
      <h3 class="section-title">上下文配置</h3>
      <p class="section-description">
        控制智能体如何使用和显示上下文信息
      </p>

      <div class="config-grid">
        <div class="config-item">
          <div class="config-label">
            <span>显示上下文</span>
            <el-tooltip content="是否在回答中显示相关的上下文信息" placement="top">
              <i class="el-icon-question config-help"></i>
            </el-tooltip>
          </div>
          <el-switch
            v-model="localValue.showContext"
            @change="handleUpdate"
          />
        </div>

        <div class="config-item">
          <div class="config-label">
            <span>显示引用</span>
            <el-tooltip content="是否显示知识库的引用来源" placement="top">
              <i class="el-icon-question config-help"></i>
            </el-tooltip>
          </div>
          <el-switch
            v-model="localValue.showReference"
            @change="handleUpdate"
          />
        </div>
      </div>
    </div>

    <!-- 功能开关 -->
    <div class="config-section">
      <h3 class="section-title">功能开关</h3>
      <p class="section-description">
        启用或禁用特定功能
      </p>

      <div class="config-grid">
        <div class="config-item">
          <div class="config-label">
            <span>用户反馈</span>
            <el-tooltip content="允许用户对回答进行点赞或点踩" placement="top">
              <i class="el-icon-question config-help"></i>
            </el-tooltip>
          </div>
          <el-switch
            v-model="localValue.enableFeedback"
            @change="handleUpdate"
          />
        </div>

        <div class="config-item">
          <div class="config-label">
            <span>网络搜索</span>
            <el-tooltip content="启用网络搜索以获取最新信息" placement="top">
              <i class="el-icon-question config-help"></i>
            </el-tooltip>
          </div>
          <el-switch
            v-model="localValue.enableWebSearch"
            @change="handleUpdate"
          />
        </div>
      </div>
    </div>

    <!-- 数据集配置 -->
    <div class="config-section">
      <h3 class="section-title">知识库数据集</h3>
      <p class="section-description">
        选择智能体可以访问的知识库数据集
      </p>

      <div class="dataset-selector-wrapper">
        <el-select
          v-model="localValue.datasetIds"
          placeholder="选择数据集"
          multiple
          filterable
          style="width: 100%"
          @change="handleUpdate"
        >
          <el-option
            v-for="dataset in availableDatasets"
            :key="dataset.id"
            :label="dataset.name"
            :value="dataset.id"
          >
            <div class="dataset-option">
              <span class="dataset-name">{{ dataset.name }}</span>
              <el-tag size="mini" type="primary">
                知识库
              </el-tag>
            </div>
          </el-option>
        </el-select>
      </div>

      <div v-if="localValue.datasetIds && localValue.datasetIds.length > 0" class="selected-datasets">
        <h4>已选择的数据集</h4>
        <div class="dataset-list">
          <div
            v-for="datasetId in localValue.datasetIds"
            :key="datasetId"
            class="dataset-card"
          >
            <div class="dataset-info">
              <span class="dataset-name">{{ getDatasetName(datasetId) }}</span>
              <span class="dataset-desc">{{ getDatasetDescription(datasetId) }}</span>
            </div>
            <el-button
              type="text"
              icon="el-icon-close"
              @click="removeDataset(datasetId)"
            />
          </div>
        </div>
      </div>
    </div>

    <!-- 变量配置 -->
    <div class="config-section">
      <h3 class="section-title">表单变量</h3>
      <p class="section-description">
        定义用户在对话开始前需要填写的表单字段
      </p>

      <div class="form-fields-config">
        <div
          v-for="(field, index) in localValue.formFields"
          :key="index"
          class="form-field-item"
        >
          <div class="field-config">
            <el-input
              v-model="field.name"
              placeholder="字段名称"
              style="width: 150px"
              @input="handleUpdate"
            />
            <el-select
              v-model="field.type"
              placeholder="字段类型"
              style="width: 120px"
              @change="handleUpdate"
            >
              <el-option label="文本" value="text" />
              <el-option label="数字" value="number" />
              <el-option label="选择" value="select" />
              <el-option label="多选" value="checkbox" />
            </el-select>
            <el-input
              v-model="field.placeholder"
              placeholder="提示文字"
              style="width: 150px"
              @input="handleUpdate"
            />
            <el-switch
              v-model="field.required"
              active-text="必填"
              @change="handleUpdate"
            />
            <el-button
              type="text"
              icon="el-icon-delete"
              @click="removeFormField(index)"
            />
          </div>
        </div>

        <el-button
          type="text"
          icon="el-icon-plus"
          @click="addFormField"
        >
          添加字段
        </el-button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'FunctionSetup',

  props: {
    value: {
      type: Object,
      required: true
    }
  },

  data() {
    return {
      localValue: { ...this.value },
      promptSuggestions: [
        {
          label: '编程助手',
          template: '你是一位专业的编程助手，精通多种编程语言和开发技术。你应该用清晰、准确的语言回答问题，并提供实用的代码示例。'
        },
        {
          label: '数据分析师',
          template: '你是一位专业的数据分析师，擅长处理和分析各类数据。你应该提供准确的数据洞察和可视化建议。'
        },
        {
          label: '创意写作',
          template: '你是一位富有创意的写作专家，能够协助生成各类创意内容。你应该用生动有趣的语言，激发用户的创作灵感。'
        },
        {
          label: '客服助手',
          template: '你是一位友好专业的客服助手，致力于为用户提供优质的服务体验。你应该耐心、礼貌地解答问题。'
        }
      ],
      availableDatasets: [],
      knowledgeList: []
    }
  },

  mounted() {
    this.loadKnowledgeList()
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
    // 加载知识库列表
    async loadKnowledgeList() {
      try {
        // 如果已经加载过且有数据，直接使用store中的数据
        if (this.$store.state.knowledge && this.$store.state.knowledge.length > 0) {
          this.knowledgeList = this.$store.state.knowledge
          this.convertKnowledgeToDatasets()
          return
        }

        // 导入知识库API
        const { chatKnowledge_list } = await import('@shared/request/requestChat')

        // 调用API获取知识库列表
        const res = await chatKnowledge_list('chat_knowledge')
        if (res.data && res.data.data) {
          const knowledgeList = []
          for (let key in res.data.data) {
            knowledgeList.push({ label: key, value: res.data.data[key] })
          }
          this.knowledgeList = knowledgeList
          // 同时更新store中的知识库数据
          this.$store.commit('SAVE_KNOWLEDGE', knowledgeList)

          // 转换为数据集格式
          this.convertKnowledgeToDatasets()
        }
      } catch (error) {
        console.error('获取知识库列表失败:', error)
        this.$message.error('获取知识库列表失败: ' + (error.message || '未知错误'))
      }
    },

    // 将知识库数据转换为数据集格式
    convertKnowledgeToDatasets() {
      this.availableDatasets = this.knowledgeList.map(knowledge => ({
        id: knowledge.value,
        name: knowledge.label,
        description: `知识库: ${knowledge.label}`,
        type: 'knowledge'
      }))
    },
    handleUpdate() {
      this.$emit('input', this.localValue)
    },

    applyPromptSuggestion(suggestion) {
      this.localValue.rolePrompt = suggestion.template
      this.handleUpdate()
    },

    addFormField() {
      if (!this.localValue.formFields) {
        this.localValue.formFields = []
      }
      this.localValue.formFields.push({
        name: '',
        type: 'text',
        placeholder: '',
        required: false
      })
      this.handleUpdate()
    },

    removeFormField(index) {
      this.localValue.formFields.splice(index, 1)
      this.handleUpdate()
    },

    removeDataset(datasetId) {
      const index = this.localValue.datasetIds.indexOf(datasetId)
      if (index > -1) {
        this.localValue.datasetIds.splice(index, 1)
        this.handleUpdate()
      }
    },

    getDatasetName(datasetId) {
      const dataset = this.availableDatasets.find(d => d.id === datasetId)
      return dataset ? dataset.name : datasetId
    },

    getDatasetDescription(datasetId) {
      const dataset = this.availableDatasets.find(d => d.id === datasetId)
      return dataset ? dataset.description : ''
    }
  }
}
</script>

<style scoped>
.function-setup {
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

.config-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
}

.config-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  background: #f9fafb;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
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

.prompt-suggestions {
  margin-top: 16px;
}

.prompt-suggestions h4 {
  margin: 0 0 12px 0;
  font-size: 14px;
  font-weight: 500;
  color: #374151;
}

.suggestion-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.suggestion-tag {
  cursor: pointer;
  transition: all 0.3s ease;
}

.suggestion-tag:hover {
  background: #3b82f6;
  color: white;
}

.dataset-option {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}

.dataset-name {
  font-weight: 500;
}

.selected-datasets {
  margin-top: 16px;
}

.selected-datasets h4 {
  margin: 0 0 12px 0;
  font-size: 14px;
  font-weight: 500;
  color: #374151;
}

.dataset-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.dataset-card {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  background: #f3f4f6;
  border-radius: 6px;
  border: 1px solid #e5e7eb;
}

.dataset-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.dataset-info .dataset-name {
  font-size: 14px;
  font-weight: 500;
  color: #1f2937;
}

.dataset-desc {
  font-size: 12px;
  color: #6b7280;
}

.form-fields-config {
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 16px;
  background: #f9fafb;
}

.form-field-item {
  margin-bottom: 12px;
}

.field-config {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

@media (max-width: 768px) {
  .config-grid {
    grid-template-columns: 1fr;
  }

  .field-config {
    flex-direction: column;
    align-items: stretch;
  }

  .field-config .el-input,
  .field-config .el-select {
    width: 100% !important;
  }
}
</style>