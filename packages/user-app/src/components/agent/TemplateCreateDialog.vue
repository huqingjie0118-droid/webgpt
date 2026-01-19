<template>
  <el-dialog
    :visible="visible"
    title="创建智能体"
    width="600px"
    :before-close="handleClose"
    @close="$emit('update:visible', false)"
  >
    <el-form
      ref="templateForm"
      :model="formData"
      :rules="formRules"
      label-width="100px"
    >
      <el-form-item label="选择模板" prop="templateId">
        <el-select
          v-model="formData.templateId"
          placeholder="请选择智能体模板"
          style="width: 100%"
          filterable
          @change="handleTemplateChange"
        >
          <el-option
            v-for="template in availableTemplates"
            :key="template.id"
            :label="template.name"
            :value="template.id"
          >
            <div class="template-option">
              <img :src="template.icon" :alt="template.name" class="template-icon" />
              <div class="template-info">
                <div class="template-name">{{ template.name }}</div>
                <div class="template-desc">{{ template.description }}</div>
              </div>
            </div>
          </el-option>
        </el-select>
      </el-form-item>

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
          placeholder="请输入智能体描述"
          :rows="3"
          maxlength="200"
          show-word-limit
        />
      </el-form-item>

      <el-form-item label="模板预览">
        <div class="template-preview" v-if="selectedTemplate">
          <h4>{{ selectedTemplate.name }}</h4>
          <p>{{ selectedTemplate.description }}</p>
          <div class="template-features">
            <h5>包含功能：</h5>
            <ul>
              <li v-for="(feature, index) in selectedTemplate.features" :key="index">
                {{ feature }}
              </li>
            </ul>
          </div>
        </div>
        <div v-else class="template-placeholder">
          请选择一个模板以查看详情
        </div>
      </el-form-item>
    </el-form>

    <div slot="footer" class="dialog-footer">
      <el-button @click="handleClose">取消</el-button>
      <el-button type="primary" @click="handleSubmit" :loading="submitting">
        创建智能体
      </el-button>
    </div>
  </el-dialog>
</template>

<script>
export default {
  name: 'TemplateCreateDialog',

  props: {
    visible: {
      type: Boolean,
      default: false
    },
    template: {
      type: Object,
      default: null
    }
  },

  data() {
    return {
      submitting: false,
      formData: {
        templateId: '',
        name: '',
        description: ''
      },
      formRules: {
        templateId: [
          { required: true, message: '请选择智能体模板', trigger: 'change' }
        ],
        name: [
          { required: true, message: '请输入智能体名称', trigger: 'blur' },
          { min: 2, max: 50, message: '长度在 2 到 50 个字符', trigger: 'blur' }
        ],
        description: [
          { required: true, message: '请输入智能体描述', trigger: 'blur' },
          { min: 10, max: 200, message: '长度在 10 到 200 个字符', trigger: 'blur' }
        ]
      },
      availableTemplates: [
        {
          id: 'code-assistant',
          name: '代码助手',
          description: '专业的编程和代码相关智能助手',
          icon: 'https://via.placeholder.com/40x40/4f46e5/ffffff?text=👨‍💻',
          features: ['代码编写', '代码解释', '调试帮助', '最佳实践建议']
        },
        {
          id: 'data-analyst',
          name: '数据分析师',
          description: '专业的数据分析智能助手',
          icon: 'https://via.placeholder.com/40x40/059669/ffffff?text=📊',
          features: ['数据处理', '图表制作', '统计分析', '洞察分析']
        },
        {
          id: 'creative-writer',
          name: '创意写作',
          description: '创意写作和内容生成专家',
          icon: 'https://via.placeholder.com/40x40/dc2626/ffffff?text=✍️',
          features: ['文章写作', '文案创作', '故事编写', '诗歌创作']
        },
        {
          id: 'customer-service',
          name: '客服助手',
          description: '专业的客户服务智能助手',
          icon: 'https://via.placeholder.com/40x40/f59e0b/ffffff?text=💬',
          features: ['问题解答', '投诉处理', '情感分析', '服务流程']
        },
        {
          id: 'education-tutor',
          name: '教育导师',
          description: '专业的教育和学习辅导助手',
          icon: 'https://via.placeholder.com/40x40/8b5cf6/ffffff?text=🎓',
          features: ['知识讲解', '作业辅导', '学习规划', '进度跟踪']
        },
        {
          id: 'business-analyst',
          name: '商业分析师',
          description: '专业的商业分析智能助手',
          icon: 'https://via.placeholder.com/40x40/ef4444/ffffff?text=📈',
          features: ['市场分析', '竞争分析', '商业计划', '投资建议']
        }
      ],
      selectedTemplate: null
    }
  },

  watch: {
    visible(val) {
      if (val) {
        this.initForm()
      }
    },
    template(newTemplate) {
      if (newTemplate && this.visible) {
        this.formData.templateId = newTemplate.id
        this.handleTemplateChange(newTemplate.id)
      }
    }
  },

  methods: {
    initForm() {
      if (this.template) {
        this.formData.templateId = this.template.id
        this.handleTemplateChange(this.template.id)
      } else {
        this.formData = {
          templateId: '',
          name: '',
          description: ''
        }
        this.selectedTemplate = null
      }
    },

    handleTemplateChange(templateId) {
      this.selectedTemplate = this.availableTemplates.find(t => t.id === templateId) || null

      if (this.selectedTemplate) {
        // 基于模板预填充表单
        this.formData.name = this.selectedTemplate.name + ' (副本)'
        this.formData.description = this.selectedTemplate.description
      }
    },

    handleClose() {
      this.$emit('update:visible', false)
      this.resetForm()
    },

    resetForm() {
      this.$refs.templateForm?.resetFields()
      this.formData = {
        templateId: '',
        name: '',
        description: ''
      }
      this.selectedTemplate = null
    },

    async handleSubmit() {
      try {
        await this.$refs.templateForm.validate()
        this.submitting = true

        // 模拟创建智能体
        await new Promise(resolve => setTimeout(resolve, 1000))

        const newAgent = {
          id: Date.now().toString(),
          name: this.formData.name,
          description: this.formData.description,
          templateId: this.formData.templateId,
          templateName: this.selectedTemplate?.name,
          createdAt: new Date().toISOString()
        }

        console.log('创建智能体:', newAgent)

        this.$message.success('智能体创建成功！')
        this.$emit('success', newAgent)
        this.handleClose()
      } catch (error) {
        console.error('创建失败:', error)
        this.$message.error('创建失败')
      } finally {
        this.submitting = false
      }
    }
  }
}
</script>

<style scoped>
.template-option {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 4px 0;
}

.template-icon {
  width: 32px;
  height: 32px;
  border-radius: 4px;
  object-fit: cover;
}

.template-info {
  flex: 1;
}

.template-name {
  font-weight: 600;
  color: #303133;
  font-size: 14px;
}

.template-desc {
  color: #909399;
  font-size: 12px;
  margin-top: 2px;
}

.template-preview {
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  padding: 16px;
  background: #fafafa;
}

.template-preview h4 {
  margin: 0 0 8px 0;
  color: #303133;
  font-size: 16px;
}

.template-preview p {
  margin: 0 0 16px 0;
  color: #606266;
  line-height: 1.5;
}

.template-features {
  margin-top: 16px;
}

.template-features h5 {
  margin: 0 0 8px 0;
  color: #606266;
  font-size: 14px;
}

.template-features ul {
  margin: 0;
  padding-left: 20px;
}

.template-features li {
  margin-bottom: 4px;
  color: #909399;
  font-size: 13px;
}

.template-placeholder {
  text-align: center;
  color: #c0c4cc;
  padding: 32px;
  background: #f8f9fa;
  border: 1px dashed #dcdfe6;
  border-radius: 4px;
  height: 80px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.dialog-footer {
  text-align: right;
}

::v-deep .el-dialog__header {
  padding: 20px 20px 10px;
}

::v-deep .el-dialog__body {
  padding: 10px 20px 20px;
}
</style>