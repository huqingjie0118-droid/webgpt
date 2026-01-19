<template>
  <el-dialog
    :visible="visible"
    :title="isEdit ? '编辑智能体' : '创建智能体'"
    width="800px"
    :before-close="handleClose"
    @close="$emit('update:visible', false)"
  >
    <el-form
      ref="agentForm"
      :model="formData"
      :rules="formRules"
      label-width="120px"
      v-loading="loading"
    >
      <!-- 基础信息 -->
      <div class="form-section">
        <h3 class="section-title">基础信息</h3>

        <el-form-item label="智能体名称" prop="name">
          <el-input
            v-model="formData.name"
            placeholder="请输入智能体名称"
            maxlength="50"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="描述" prop="description">
          <el-input
            v-model="formData.description"
            type="textarea"
            :rows="3"
            placeholder="请输入智能体描述"
            maxlength="200"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="头像">
          <div class="avatar-upload">
            <el-upload
              class="avatar-uploader"
              action="/api/upload"
              :show-file-list="false"
              :on-success="handleAvatarSuccess"
              :before-upload="beforeAvatarUpload"
            >
              <img v-if="formData.avatar" :src="formData.avatar" class="avatar" />
              <i v-else class="el-icon-plus avatar-uploader-icon"></i>
            </el-upload>
            <div class="avatar-tip">
              <p>建议尺寸：120x120px</p>
              <p>支持 JPG、PNG 格式，文件 <2MB</p>
            </div>
          </div>
        </el-form-item>
      </div>

      <!-- 对话配置 -->
      <div class="form-section">
        <h3 class="section-title">对话配置</h3>

        <el-form-item label="聊天模式" prop="chat_mode">
          <el-select v-model="formData.chat_mode" placeholder="请选择聊天模式">
            <el-option label="普通对话" value="chat_normal" />
            <el-option label="知识库问答" value="chat_knowledge" />
            <el-option label="数据库查询" value="chat_with_db_execute" />
            <el-option label="翻译" value="chat_translate" />
          </el-select>
        </el-form-item>

        <el-form-item label="系统提示词" prop="prompt">
          <el-input
            v-model="formData.prompt"
            type="textarea"
            :rows="6"
            placeholder="请输入系统提示词，定义智能体的角色和行为"
            maxlength="2000"
            show-word-limit
          />
          <div class="form-tip">
            提示词将帮助智能体理解其角色和任务，建议详细描述期望的行为和回答风格
          </div>
        </el-form-item>

        <el-form-item label="角色提示词">
          <el-input
            v-model="formData.role_prompt"
            type="textarea"
            :rows="4"
            placeholder="请输入角色提示词，进一步细化智能体的专业领域和风格"
            maxlength="1000"
            show-word-limit
          />
        </el-form-item>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="温度" prop="temperature">
              <el-slider
                v-model="formData.temperature"
                :min="0"
                :max="1"
                :step="0.1"
                show-tooltip
                :format-tooltip="formatTemperatureTooltip"
              />
              <div class="form-tip">控制回答的创造性，0为严格，1为创新</div>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="最大令牌数" prop="max_tokens">
              <el-input-number
                v-model="formData.max_tokens"
                :min="100"
                :max="4000"
                :step="100"
                controls-position="right"
                style="width: 100%"
              />
              <div class="form-tip">控制单次回答的最大长度</div>
            </el-form-item>
          </el-col>
        </el-row>
      </div>

      <!-- 知识库配置 -->
      <div class="form-section" v-if="formData.chat_mode === 'chat_knowledge'">
        <h3 class="section-title">知识库配置</h3>

        <el-form-item label="知识空间">
          <el-select
            v-model="formData.knowledge_space"
            placeholder="请选择知识空间"
            clearable
          >
            <el-option
              v-for="space in knowledgeSpaces"
              :key="space.id"
              :label="space.name"
              :value="space.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="数据集">
          <el-select
            v-model="formData.dataset_ids"
            placeholder="请选择数据集"
            multiple
            clearable
          >
            <el-option
              v-for="dataset in datasets"
              :key="dataset.id"
              :label="dataset.name"
              :value="dataset.id"
            />
          </el-select>
        </el-form-item>
      </div>

      <!-- 高级设置 -->
      <div class="form-section">
        <h3 class="section-title">高级设置</h3>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="显示上下文">
              <el-switch v-model="formData.show_context" />
              <div class="form-tip">是否在回答中显示上下文信息</div>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="显示引用">
              <el-switch v-model="formData.show_reference" />
              <div class="form-tip">是否显示知识库引用来源</div>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="启用反馈">
              <el-switch v-model="formData.enable_feedback" />
              <div class="form-tip">允许用户对回答进行反馈</div>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="网络搜索">
              <el-switch v-model="formData.enable_web_search" />
              <div class="form-tip">启用网络搜索增强回答</div>
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="公开设置">
          <el-switch v-model="formData.is_public" />
          <div class="form-tip">公开后其他用户可以发现和使用此智能体</div>
        </el-form-item>

        <el-form-item label="开场白">
          <el-input
            v-model="formData.opening_statement"
            type="textarea"
            :rows="3"
            placeholder="请输入智能体的开场白"
            maxlength="500"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="预设问题">
          <div class="question-list">
            <div
              v-for="(question, index) in formData.opening_questions"
              :key="index"
              class="question-item"
            >
              <el-input
                v-model="formData.opening_questions[index]"
                placeholder="请输入预设问题"
                maxlength="100"
              />
              <el-button
                type="text"
                icon="el-icon-delete"
                @click="removeQuestion(index)"
                style="color: #f56c6c;"
              />
            </div>
            <el-button
              type="text"
              icon="el-icon-plus"
              @click="addQuestion"
              v-if="formData.opening_questions.length < 5"
            >
              添加问题
            </el-button>
          </div>
        </el-form-item>
      </div>
    </el-form>

    <div slot="footer" class="dialog-footer">
      <el-button @click="handleClose">取消</el-button>
      <el-button type="primary" @click="handleSubmit" :loading="submitting">
        {{ isEdit ? '保存' : '创建' }}
      </el-button>
    </div>
  </el-dialog>
</template>

<script>
import { addAgent, updateAgent, getAgentDetail } from '@shared/api/Agent'

export default {
  name: 'AgentEditDialog',
  props: {
    visible: {
      type: Boolean,
      default: false
    },
    agentId: {
      type: String,
      default: null
    }
  },
  data() {
    return {
      loading: false,
      submitting: false,
      formData: {
        name: '',
        description: '',
        avatar: '',
        chat_mode: 'chat_normal',
        prompt: '',
        role_prompt: '',
        temperature: 0.7,
        max_tokens: 2000,
        knowledge_space: '',
        dataset_ids: [],
        show_context: true,
        show_reference: true,
        enable_feedback: false,
        enable_web_search: false,
        is_public: false,
        opening_statement: '',
        opening_questions: []
      },
      formRules: {
        name: [
          { required: true, message: '请输入智能体名称', trigger: 'blur' },
          { min: 2, max: 50, message: '长度在 2 到 50 个字符', trigger: 'blur' }
        ],
        description: [
          { required: true, message: '请输入智能体描述', trigger: 'blur' },
          { max: 200, message: '描述不能超过 200 个字符', trigger: 'blur' }
        ],
        chat_mode: [
          { required: true, message: '请选择聊天模式', trigger: 'change' }
        ],
        prompt: [
          { required: true, message: '请输入系统提示词', trigger: 'blur' },
          { max: 2000, message: '提示词不能超过 2000 个字符', trigger: 'blur' }
        ],
        temperature: [
          { required: true, message: '请设置温度值', trigger: 'change' }
        ],
        max_tokens: [
          { required: true, message: '请设置最大令牌数', trigger: 'change' }
        ]
      },
      knowledgeSpaces: [],
      datasets: []
    }
  },
  computed: {
    isEdit() {
      return !!this.agentId
    }
  },
  watch: {
    visible(val) {
      if (val) {
        this.initForm()
      } else {
        this.resetForm()
      }
    },
    'formData.chat_mode'(val) {
      if (val === 'chat_knowledge') {
        this.loadKnowledgeResources()
      }
    }
  },
  methods: {
    async initForm() {
      if (this.isEdit) {
        await this.loadAgentDetail()
      } else {
        this.resetFormData()
      }
    },

    async loadAgentDetail() {
      try {
        this.loading = true
        const response = await getAgentDetail(this.agentId)

        if (response.data.success) {
          const agent = response.data.data
          this.formData = {
            name: agent.name || '',
            description: agent.description || '',
            avatar: agent.avatar || '',
            chat_mode: agent.chat_mode || 'chat',
            prompt: agent.prompt || '',
            role_prompt: agent.role_prompt || '',
            temperature: agent.temperature || 0.7,
            max_tokens: agent.max_tokens || 2000,
            knowledge_space: agent.knowledge_space || '',
            dataset_ids: agent.dataset_ids || [],
            show_context: agent.show_context !== false,
            show_reference: agent.show_reference !== false,
            enable_feedback: agent.enable_feedback || false,
            enable_web_search: agent.enable_web_search || false,
            is_public: agent.visibility === 'public',
            opening_statement: agent.opening_statement || '',
            opening_questions: agent.opening_questions || []
          }
        } else {
          this.$message.error(response.data.err_msg || '获取智能体详情失败')
        }
      } catch (error) {
        console.error('获取智能体详情失败:', error)
        this.$message.error('获取智能体详情失败')
      } finally {
        this.loading = false
      }
    },

    async loadKnowledgeResources() {
      // TODO: 加载知识空间和数据集列表
      // 这里应该调用相应的API获取知识空间和数据集数据
    },

    resetFormData() {
      this.formData = {
        name: '',
        description: '',
        avatar: '',
        chat_mode: 'chat_normal',
        prompt: '',
        role_prompt: '',
        temperature: 0.7,
        max_tokens: 2000,
        knowledge_space: '',
        dataset_ids: [],
        show_context: true,
        show_reference: true,
        enable_feedback: false,
        enable_web_search: false,
        is_public: false,
        opening_statement: '',
        opening_questions: []
      }
    },

    resetForm() {
      this.$refs.agentForm?.resetFields()
      this.resetFormData()
    },

    handleClose() {
      this.$emit('update:visible', false)
    },

    async handleSubmit() {
      try {
        await this.$refs.agentForm.validate()
        this.submitting = true

        // 转换数据格式以匹配后端API
        const submitData = {
          name: this.formData.name,
          description: this.formData.description,
          chat_mode: this.formData.chat_mode,
          prompt: this.formData.prompt,
          role_prompt: this.formData.role_prompt,
          temperature: this.formData.temperature,
          max_tokens: this.formData.max_tokens,
          visibility: this.formData.is_public ? 'public' : 'private',
          avatar: this.formData.avatar,
          opening_statement: this.formData.opening_statement,
          opening_questions: this.formData.opening_questions,
          model_config: {
            temperature: this.formData.temperature,
            max_tokens: this.formData.max_tokens
          },
          created_by: String(this.$store.state.user.userInfo?.id || 'system')
        }

        // 如果是知识库模式，添加相关配置
        if (this.formData.chat_mode === 'chat_knowledge') {
          submitData.knowledge_config = {
            knowledge_space: this.formData.knowledge_space,
            dataset_ids: this.formData.dataset_ids
          }
        }

        let response
        if (this.isEdit) {
          response = await updateAgent(this.agentId, submitData)
        } else {
          response = await addAgent(submitData)
        }

        if (response.data.success) {
          this.$message.success(this.isEdit ? '更新成功' : '创建成功')
          this.$emit('success')
          this.handleClose()
        } else {
          this.$message.error(response.data.err_msg || '操作失败')
        }
      } catch (error) {
        if (error !== false) {
          console.error('提交失败:', error)
          this.$message.error(error.message || '操作失败')
        }
      } finally {
        this.submitting = false
      }
    },

    handleAvatarSuccess(res) {
      if (res.success) {
        this.formData.avatar = res.data.url
      } else {
        this.$message.error('上传失败')
      }
    },

    beforeAvatarUpload(file) {
      const isJPGOrPNG = file.type === 'image/jpeg' || file.type === 'image/png'
      const isLt2M = file.size / 1024 / 1024 < 2

      if (!isJPGOrPNG) {
        this.$message.error('头像只能是 JPG 或 PNG 格式!')
        return false
      }
      if (!isLt2M) {
        this.$message.error('头像大小不能超过 2MB!')
        return false
      }
      return true
    },

    addQuestion() {
      this.formData.opening_questions.push('')
    },

    removeQuestion(index) {
      this.formData.opening_questions.splice(index, 1)
    },

    formatTemperatureTooltip(val) {
      const descriptions = {
        0: '严格准确',
        0.3: '较为保守',
        0.5: '平衡',
        0.7: '较为创新',
        1: '高度创新'
      }
      return descriptions[val] || `${val} (创造性)`
    },

    fillFormData(data) {
      Object.assign(this.formData, data)
    }
  }
}
</script>

<style scoped>
.form-section {
  margin-bottom: 32px;
}

.section-title {
  margin: 0 0 20px 0;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  border-bottom: 1px solid #e4e7ed;
  padding-bottom: 8px;
}

.form-tip {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
}

.avatar-upload {
  display: flex;
  align-items: flex-start;
  gap: 16px;
}

.avatar-uploader .el-upload {
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  width: 120px;
  height: 120px;
}

.avatar-uploader .el-upload:hover {
  border-color: #409eff;
}

.avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 120px;
  height: 120px;
  line-height: 120px;
  text-align: center;
}

.avatar {
  width: 120px;
  height: 120px;
  display: block;
  object-fit: cover;
}

.avatar-tip {
  flex: 1;
}

.avatar-tip p {
  margin: 0 0 4px 0;
  font-size: 12px;
  color: #909399;
}

.question-list {
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  padding: 12px;
  background: #fafafa;
}

.question-item {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.question-item:last-child {
  margin-bottom: 0;
}

.dialog-footer {
  text-align: right;
}
</style>