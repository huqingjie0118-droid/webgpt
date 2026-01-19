<template>
  <el-dialog
    title="设置表单变量"
    :visible.sync="dialogVisible"
    width="600px"
    custom-class="variable-input-dialog"
    @close="handleClose"
  >
    <div class="dialog-content">
      <div v-if="formFields && formFields.length > 0" class="form-variables">
        <p class="dialog-description">
          请填写以下变量，这些信息将用于个性化智能体的回答：
        </p>

        <el-form ref="variableForm" :model="formData" :rules="formRules" label-width="100px">
          <el-form-item
            v-for="field in formFields"
            :key="field.name"
            :label="field.name"
            :prop="field.name"
            :required="field.required"
          >
            <!-- 文本输入 -->
            <el-input
              v-if="field.type === 'text'"
              v-model="formData[field.name]"
              :placeholder="field.placeholder || `请输入${field.name}`"
              clearable
            />

            <!-- 数字输入 -->
            <el-input-number
              v-else-if="field.type === 'number'"
              v-model="formData[field.name]"
              :placeholder="field.placeholder || `请输入${field.name}`"
              controls-position="right"
              style="width: 100%"
            />

            <!-- 单选下拉 -->
            <el-select
              v-else-if="field.type === 'select'"
              v-model="formData[field.name]"
              :placeholder="field.placeholder || `请选择${field.name}`"
              style="width: 100%"
              clearable
            >
              <el-option
                v-for="option in field.options"
                :key="option.value"
                :label="option.label"
                :value="option.value"
              />
            </el-select>

            <!-- 多选框组 -->
            <el-checkbox-group
              v-else-if="field.type === 'checkbox'"
              v-model="formData[field.name]"
            >
              <el-checkbox
                v-for="option in field.options"
                :key="option.value"
                :label="option.value"
              >
                {{ option.label }}
              </el-checkbox>
            </el-checkbox-group>

            <!-- 日期选择 -->
            <el-date-picker
              v-else-if="field.type === 'date'"
              v-model="formData[field.name]"
              type="date"
              :placeholder="field.placeholder || `请选择${field.name}`"
              style="width: 100%"
            />

            <!-- 时间选择 -->
            <el-time-picker
              v-else-if="field.type === 'time'"
              v-model="formData[field.name]"
              :placeholder="field.placeholder || `请选择${field.name}`"
              style="width: 100%"
            />

            <!-- 多行文本 -->
            <el-input
              v-else-if="field.type === 'textarea'"
              v-model="formData[field.name]"
              type="textarea"
              :rows="3"
              :placeholder="field.placeholder || `请输入${field.name}`"
            />

            <!-- 开关 -->
            <el-switch
              v-else-if="field.type === 'switch'"
              v-model="formData[field.name]"
              :active-text="field.activeText || '是'"
              :inactive-text="field.inactiveText || '否'"
            />

            <!-- 滑块 -->
            <el-slider
              v-else-if="field.type === 'slider'"
              v-model="formData[field.name]"
              :min="field.min || 0"
              :max="field.max || 100"
              :step="field.step || 1"
              show-input
            />

            <!-- 评分 -->
            <el-rate
              v-else-if="field.type === 'rate'"
              v-model="formData[field.name]"
              :max="field.max || 5"
              show-score
            />

            <!-- 默认文本输入 -->
            <el-input
              v-else
              v-model="formData[field.name]"
              :placeholder="field.placeholder || `请输入${field.name}`"
              clearable
            />

            <!-- 字段描述 -->
            <div v-if="field.description" class="field-description">
              {{ field.description }}
            </div>
          </el-form-item>
        </el-form>

        <!-- 预设模板 -->
        <div v-if="hasPresetTemplates" class="preset-templates">
          <h4>快速填写模板</h4>
          <div class="template-list">
            <el-button
              v-for="template in presetTemplates"
              :key="template.name"
              size="small"
              type="info"
              plain
              @click="applyTemplate(template)"
            >
              {{ template.name }}
            </el-button>
          </div>
        </div>
      </div>

      <!-- 空状态 -->
      <div v-else class="empty-state">
        <div class="empty-icon">
          <i class="el-icon-document"></i>
        </div>
        <div class="empty-text">
          <h3>暂无表单变量</h3>
          <p>当前智能体未配置表单变量，您可以在功能配置中添加表单字段。</p>
        </div>
      </div>
    </div>

    <div slot="footer" class="dialog-footer">
      <el-button @click="handleClose">取消</el-button>
      <el-button
        v-if="formFields && formFields.length > 0"
        @click="clearAll"
      >
        清空
      </el-button>
      <el-button
        v-if="formFields && formFields.length > 0"
        type="primary"
        @click="handleConfirm"
      >
        确定
      </el-button>
    </div>
  </el-dialog>
</template>

<script>
export default {
  name: 'VariableInputDialog',

  props: {
    visible: {
      type: Boolean,
      default: false
    },
    formFields: {
      type: Array,
      default: () => []
    },
    value: {
      type: Object,
      default: () => ({})
    }
  },

  data() {
    return {
      dialogVisible: this.visible,
      formData: { ...this.value },
      formRules: {},
      presetTemplates: [
        {
          name: '个人用户',
          data: {
            '用户类型': '个人',
            '使用场景': '日常咨询',
            '期望风格': '友好亲切'
          }
        },
        {
          name: '企业用户',
          data: {
            '用户类型': '企业',
            '使用场景': '商务咨询',
            '期望风格': '专业严谨'
          }
        },
        {
          name: '开发者',
          data: {
            '用户类型': '开发者',
            '使用场景': '技术支持',
            '期望风格': '技术详细'
          }
        }
      ]
    }
  },

  computed: {
    hasPresetTemplates() {
      return this.presetTemplates.some(template =>
        Object.keys(template.data).some(key =>
          this.formFields.some(field => field.name === key)
        )
      )
    }
  },

  watch: {
    visible(newVal) {
      this.dialogVisible = newVal
    },

    dialogVisible(newVal) {
      this.$emit('update:visible', newVal)
    },

    value: {
      handler(newVal) {
        this.formData = { ...newVal }
      },
      deep: true
    },

    formFields: {
      handler(newFields) {
        this.updateFormRules()
        this.initFormData()
      },
      immediate: true,
      deep: true
    }
  },

  methods: {
    initFormData() {
      // 初始化表单数据
      if (this.formFields) {
        this.formFields.forEach(field => {
          if (!(field.name in this.formData)) {
            // 根据字段类型设置默认值
            switch (field.type) {
              case 'number':
                this.formData[field.name] = field.defaultValue || 0
                break
              case 'checkbox':
                this.formData[field.name] = field.defaultValue || []
                break
              case 'switch':
                this.formData[field.name] = field.defaultValue || false
                break
              case 'slider':
                this.formData[field.name] = field.defaultValue || field.min || 0
                break
              case 'rate':
                this.formData[field.name] = field.defaultValue || 0
                break
              default:
                this.formData[field.name] = field.defaultValue || ''
            }
          }
        })
      }
    },

    updateFormRules() {
      // 根据字段配置生成验证规则
      const rules = {}
      if (this.formFields) {
        this.formFields.forEach(field => {
          if (field.required) {
            rules[field.name] = [
              {
                required: true,
                message: `请填写${field.name}`,
                trigger: field.type === 'select' ? 'change' : 'blur'
              }
            ]
          }

          // 添加自定义验证规则
          if (field.validation) {
            if (!rules[field.name]) {
              rules[field.name] = []
            }

            if (field.validation.pattern) {
              rules[field.name].push({
                pattern: new RegExp(field.validation.pattern),
                message: field.validation.message || '格式不正确',
                trigger: 'blur'
              })
            }

            if (field.validation.min !== undefined || field.validation.max !== undefined) {
              rules[field.name].push({
                min: field.validation.min,
                max: field.validation.max,
                message: field.validation.message || '长度不符合要求',
                trigger: 'blur'
              })
            }
          }
        })
      }
      this.formRules = rules
    },

    applyTemplate(template) {
      // 应用预设模板
      Object.keys(template.data).forEach(key => {
        if (this.formFields.some(field => field.name === key)) {
          this.formData[key] = template.data[key]
        }
      })
      this.$message.success(`已应用模板：${template.name}`)
    },

    clearAll() {
      // 清空所有字段
      this.$confirm('确定要清空所有字段吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.formFields.forEach(field => {
          switch (field.type) {
            case 'number':
              this.formData[field.name] = 0
              break
            case 'checkbox':
              this.formData[field.name] = []
              break
            case 'switch':
              this.formData[field.name] = false
              break
            case 'slider':
              this.formData[field.name] = field.min || 0
              break
            case 'rate':
              this.formData[field.name] = 0
              break
            default:
              this.formData[field.name] = ''
          }
        })
        this.$message.success('已清空所有字段')
      })
    },

    handleConfirm() {
      // 验证表单
      if (this.$refs.variableForm) {
        this.$refs.variableForm.validate(valid => {
          if (valid) {
            this.$emit('input', { ...this.formData })
            this.handleClose()
            this.$message.success('变量设置已保存')
          } else {
            this.$message.error('请检查必填字段')
          }
        })
      } else {
        this.$emit('input', { ...this.formData })
        this.handleClose()
      }
    },

    handleClose() {
      this.dialogVisible = false
    }
  }
}
</script>

<style scoped>
.variable-input-dialog {
  max-height: 80vh;
}

.dialog-content {
  max-height: 60vh;
  overflow-y: auto;
}

.dialog-description {
  margin: 0 0 20px 0;
  padding: 12px;
  background: #f0f9ff;
  border-left: 4px solid #3b82f6;
  color: #1e40af;
  font-size: 14px;
  line-height: 1.5;
}

.form-variables {
  padding: 0 4px;
}

.field-description {
  margin-top: 4px;
  font-size: 12px;
  color: #6b7280;
  line-height: 1.4;
}

.preset-templates {
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px solid #e5e7eb;
}

.preset-templates h4 {
  margin: 0 0 12px 0;
  font-size: 14px;
  font-weight: 500;
  color: #374151;
}

.template-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  text-align: center;
}

.empty-icon {
  font-size: 48px;
  color: #d1d5db;
  margin-bottom: 16px;
}

.empty-text h3 {
  margin: 0 0 8px 0;
  font-size: 16px;
  font-weight: 500;
  color: #374151;
}

.empty-text p {
  margin: 0;
  font-size: 14px;
  color: #6b7280;
  line-height: 1.5;
}

.dialog-footer {
  text-align: right;
}

/* 表单样式优化 */
::v-deep .el-form-item {
  margin-bottom: 20px;
}

::v-deep .el-form-item__label {
  font-weight: 500;
  color: #374151;
}

::v-deep .el-checkbox-group {
  display: flex;
  flex-wrap: wrap;
  gap: 12px 16px;
}

::v-deep .el-slider {
  margin: 12px 0;
}

/* 滚动条样式 */
.dialog-content::-webkit-scrollbar {
  width: 6px;
}

.dialog-content::-webkit-scrollbar-track {
  background: #f1f5f9;
}

.dialog-content::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 3px;
}

.dialog-content::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .variable-input-dialog {
    width: 95% !important;
    margin: 5vh auto !important;
  }

  .template-list {
    flex-direction: column;
  }

  .template-list .el-button {
    width: 100%;
  }

  ::v-deep .el-form-item__label {
    width: 80px !important;
  }
}
</style>