<template>
  <el-drawer
    title="从模板创建智能体"
    :visible.sync="visible"
    direction="rtl"
    size="70%"
    :before-close="handleClose"
    custom-class="template-drawer"
  >
    <div class="template-drawer-content">
      <!-- 搜索区域 -->
      <div class="template-search">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索模板..."
          prefix-icon="el-icon-search"
          clearable
          @input="handleSearch"
        />
        <el-select
          v-model="selectedCategory"
          placeholder="选择分类"
          clearable
          @change="handleSearch"
        >
          <el-option label="全部分类" :value="undefined" />
          <el-option label="编程开发" value="programming" />
          <el-option label="数据分析" value="data" />
          <el-option label="创意写作" value="writing" />
          <el-option label="客服支持" value="support" />
          <el-option label="教育培训" value="education" />
          <el-option label="商业服务" value="business" />
        </el-select>
      </div>

      <!-- 模板列表 -->
      <div class="template-list" v-loading="loading">
        <!-- 推荐模板区域 -->
        <div v-if="!searchKeyword && selectedCategory === undefined && recommendedTemplates.length > 0" class="recommended-section">
          <h3>推荐模板</h3>
          <div class="template-grid">
            <div
              v-for="template in recommendedTemplates"
              :key="template.id"
              class="template-card recommended"
              @click="selectTemplate(template)"
            >
              <div class="template-badge">推荐</div>
              <div class="template-icon">
                <img :src="template.icon" :alt="template.name" />
              </div>
              <div class="template-info">
                <h4>{{ template.name }}</h4>
                <p>{{ template.description }}</p>
                <div class="template-category">
                  <el-tag size="mini" type="success">{{ template.category }}</el-tag>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 主模板区域 -->
        <div>
          <h3>
            {{ searchKeyword || selectedCategory ? '搜索结果' : '全部模板' }}
          </h3>
          <div class="template-grid">
            <div
              v-for="template in filteredTemplates"
              :key="template.id"
              class="template-card"
              @click="selectTemplate(template)"
            >
              <div class="template-icon">
                <img :src="template.icon" :alt="template.name" />
              </div>
              <div class="template-info">
                <h4>{{ template.name }}</h4>
                <p>{{ template.description }}</p>
                <div class="template-category">
                  <el-tag size="mini">{{ template.category }}</el-tag>
                </div>
              </div>
            </div>
          </div>

          <!-- 空状态 -->
          <div v-if="filteredTemplates.length === 0" class="empty-state">
            <i class="el-icon-inbox"></i>
            <p>暂无相关模板</p>
          </div>
        </div>
      </div>
    </div>

    <!-- 创建弹窗 -->
    <template-create-dialog
      v-if="showCreateDialog"
      :visible.sync="showCreateDialog"
      :template="selectedTemplate"
      @success="handleCreateSuccess"
    />
  </el-drawer>
</template>

<script>
import TemplateCreateDialog from './TemplateCreateDialog.vue'

export default {
  name: 'TemplateDrawer',

  components: {
    TemplateCreateDialog
  },

  props: {
    visible: {
      type: Boolean,
      default: false
    }
  },

  data() {
    return {
      searchKeyword: '',
      selectedCategory: undefined,
      loading: false,
      showCreateDialog: false,
      selectedTemplate: null,
      allTemplates: [
        // 编程开发类
        {
          id: 'code-assistant',
          name: '代码助手',
          description: '专业的编程和代码相关智能助手，支持多种编程语言',
          icon: 'https://via.placeholder.com/60x60/4f46e5/ffffff?text=👨‍💻',
          category: '编程开发',
          isRecommended: true
        },
        {
          id: 'frontend-helper',
          name: '前端助手',
          description: '专门针对前端开发的智能助手，包含 React、Vue、Angular 等',
          icon: 'https://via.placeholder.com/60x60/3b82f6/ffffff?text=💻',
          category: '编程开发',
          isRecommended: false
        },
        {
          id: 'python-dev',
          name: 'Python 开发助手',
          description: '专注于 Python 开发的智能助手，包含 Django、Flask 框架',
          icon: 'https://via.placeholder.com/60x60/3776ab/ffffff?text=🐍',
          category: '编程开发',
          isRecommended: false
        },
        {
          id: 'ai-developer',
          name: 'AI 开发助手',
          description: '专门针对人工智能和机器学习的开发助手',
          icon: 'https://via.placeholder.com/60x60/8b5cf6/ffffff?text=🤖',
          category: '编程开发',
          isRecommended: true
        },
        // 数据分析类
        {
          id: 'data-analyst',
          name: '数据分析师',
          description: '专业的数据分析智能助手，处理各类数据并提供洞察',
          icon: 'https://via.placeholder.com/60x60/059669/ffffff?text=📊',
          category: '数据分析',
          isRecommended: true
        },
        {
          id: 'excel-expert',
          name: 'Excel 专家',
          description: '精通 Excel 的智能助手，处理表格数据和公式',
          icon: 'https://via.placeholder.com/60x60/10b981/ffffff?text=📋',
          category: '数据分析',
          isRecommended: false
        },
        // 创意写作类
        {
          id: 'creative-writer',
          name: '创意写作',
          description: '创意写作专家，协助生成各类创意内容',
          icon: 'https://via.placeholder.com/60x60/dc2626/ffffff?text=✍️',
          category: '创意写作',
          isRecommended: true
        },
        {
          id: 'copywriter',
          name: '文案专家',
          description: '专业的文案创作助手，帮助生成营销文案和广告语',
          icon: 'https://via.placeholder.com/60x60/ec4899/ffffff?text=🎯',
          category: '创意写作',
          isRecommended: false
        },
        // 客服支持类
        {
          id: 'customer-service',
          name: '客服助手',
          description: '专业的客户服务智能助手，提供贴心服务',
          icon: 'https://via.placeholder.com/60x60/f59e0b/ffffff?text=💬',
          category: '客服支持',
          isRecommended: false
        },
        {
          id: 'support-agent',
          name: '技术支持',
          description: '专门提供技术支持服务的智能助手',
          icon: 'https://via.placeholder.com/60x60/6366f1/ffffff?text=🔧',
          category: '客服支持',
          isRecommended: false
        },
        // 教育培训类
        {
          id: 'education-tutor',
          name: '教育导师',
          description: '专业的教育和学习辅导助手',
          icon: 'https://via.placeholder.com/60x60/8b5cf6/ffffff?text=🎓',
          category: '教育培训',
          isRecommended: true
        },
        {
          id: 'language-teacher',
          name: '语言老师',
          description: '多语言学习辅导专家，帮助学习外语',
          icon: 'https://via.placeholder.com/60x60/a855f7/ffffff?text=🌍',
          category: '教育培训',
          isRecommended: false
        },
        // 商业服务类
        {
          id: 'business-analyst',
          name: '商业分析师',
          description: '专业的商业分析智能助手',
          icon: 'https://via.placeholder.com/60x60/ef4444/ffffff?text=📈',
          category: '商业服务',
          isRecommended: true
        },
        {
          id: 'marketing-expert',
          name: '营销专家',
          description: '专业的市场营销和营销策略专家',
          icon: 'https://via.placeholder.com/60x60/f97316/ffffff?text=📊',
          category: '商业服务',
          isRecommended: false
        }
      ]
    }
  },

  computed: {
    recommendedTemplates() {
      return this.allTemplates.filter(template => template.isRecommended)
    },

    filteredTemplates() {
      let filtered = this.allTemplates

      // 按关键词搜索
      if (this.searchKeyword) {
        filtered = filtered.filter(template =>
          template.name.toLowerCase().includes(this.searchKeyword.toLowerCase()) ||
          template.description.toLowerCase().includes(this.searchKeyword.toLowerCase())
        )
      }

      // 按分类筛选
      if (this.selectedCategory) {
        const categoryMap = {
          programming: '编程开发',
          data: '数据分析',
          writing: '创意写作',
          support: '客服支持',
          education: '教育培训',
          business: '商业服务'
        }
        filtered = filtered.filter(template =>
          template.category === categoryMap[this.selectedCategory]
        )
      }

      return filtered
    },

    visibleSync: {
      get() {
        return this.visible
      },
      set(val) {
        this.$emit('update:visible', val)
      }
    }
  },

  methods: {
    // 加载模板列表
    async loadTemplates() {
      try {
        this.loading = true
        const { getAgentTemplates } = await import('@shared/api/Agent')

        const params = {
          keyword: this.searchKeyword || undefined,
          categories: this.selectedCategory ? [this.selectedCategory] : undefined
        }

        const response = await getAgentTemplates(params)

        if (response.data.success) {
          this.allTemplates = response.data.data || []
        } else {
          throw new Error(response.data.err_msg || '获取模板失败')
        }
      } catch (error) {
        console.error('加载模板失败:', error)
        // 使用模拟数据作为备选
        this.loadMockTemplates()
      } finally {
        this.loading = false
      }
    },

    // 加载模板分类
    async loadCategories() {
      try {
        const { getTemplateCategories } = await import('@shared/api/Agent')
        const response = await getTemplateCategories()

        if (response.data.success) {
          this.categories = response.data.data || []
        }
      } catch (error) {
        console.error('加载分类失败:', error)
        // 使用默认分类
        this.categories = [
          { id: 'programming', name: '编程开发' },
          { id: 'data', name: '数据分析' },
          { id: 'writing', name: '创意写作' },
          { id: 'support', name: '客服支持' },
          { id: 'education', name: '教育培训' },
          { id: 'business', name: '商业服务' }
        ]
      }
    },

    // 加载模拟数据（备选方案）
    loadMockTemplates() {
      this.allTemplates = [
        {
          id: 'code-assistant',
          name: '代码助手',
          description: '专业的编程和代码相关智能助手，支持多种编程语言',
          icon: 'https://via.placeholder.com/60x60/4f46e5/ffffff?text=👨‍💻',
          category: '编程开发',
          isRecommended: true
        },
        {
          id: 'data-analyst',
          name: '数据分析师',
          description: '专业的数据分析智能助手，处理各类数据并提供洞察',
          icon: 'https://via.placeholder.com/60x60/059669/ffffff?text=📊',
          category: '数据分析',
          isRecommended: true
        },
        {
          id: 'creative-writer',
          name: '创意写作',
          description: '创意写作专家，协助生成各类创意内容',
          icon: 'https://via.placeholder.com/60x60/dc2626/ffffff?text=✍️',
          category: '创意写作',
          isRecommended: true
        }
      ]
    },

    handleSearch() {
      // 重新加载模板
      this.loadTemplates()
    },

    async selectTemplate(template) {
      this.selectedTemplate = template
      // 使用模板实例化智能体
      await this.instantiateFromTemplate(template)
    },

    // 从模板实例化智能体
    async instantiateFromTemplate(template) {
      try {
        const { instantiateFromTemplate } = await import('@shared/api/Agent')

        // 获取当前用户ID
        const currentUserId = this.$store.state.user.userInfo?.id || 'system'

        const response = await instantiateFromTemplate(
          template.id,
          currentUserId,
          {} // 可以添加覆盖配置
        )

        if (response.data.success) {
          this.$message.success('智能体创建成功')
          this.$emit('success', response.data.data)
          this.handleClose()
        } else {
          throw new Error(response.data.err_msg || '创建失败')
        }
      } catch (error) {
        console.error('从模板创建智能体失败:', error)
        this.$message.error(error.message || '创建失败')
      }
    },

    handleCreateSuccess(newAgent) {
      this.$emit('success', newAgent)
      this.handleClose()
    },

    handleClose() {
      this.visibleSync = false
      this.resetState()
    },

    resetState() {
      this.searchKeyword = ''
      this.selectedCategory = undefined
      this.selectedTemplate = null
      this.showCreateDialog = false
    }
  },

  watch: {
    visible(val) {
      if (val) {
        this.loadTemplates()
      }
    }
  }
}
</script>

<style scoped>
.template-drawer-content {
  padding: 20px;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.template-search {
  display: flex;
  gap: 16px;
  margin-bottom: 24px;
}

.template-search .el-input {
  flex: 1;
}

.template-list {
  flex: 1;
  overflow-y: auto;
}

h3 {
  margin: 0 0 16px 0;
  font-size: 18px;
  color: #303133;
  font-weight: 600;
}

.recommended-section {
  margin-bottom: 32px;
}

.template-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
}

.template-card {
  border: 1px solid #e4e7ed;
  border-radius: 12px;
  padding: 20px;
  cursor: pointer;
  transition: all 0.3s ease;
  background: white;
  position: relative;
  display: flex;
  align-items: flex-start;
  gap: 16px;
}

.template-card:hover {
  border-color: #409eff;
  box-shadow: 0 4px 12px rgba(64, 158, 255, 0.15);
  transform: translateY(-2px);
}

.template-card.recommended {
  border-color: #f59e0b;
  background: linear-gradient(135deg, #fffbeb 0%, #ffffff 100%);
}

.template-badge {
  position: absolute;
  top: -8px;
  left: 20px;
  background: #f59e0b;
  color: white;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: 500;
}

.template-icon {
  width: 48px;
  height: 48px;
  border-radius: 8px;
  background: #f8fafc;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  overflow: hidden;
}

.template-icon img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.template-info {
  flex: 1;
  min-width: 0;
}

.template-info h4 {
  margin: 0 0 8px 0;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.template-info p {
  margin: 0 0 12px 0;
  color: #6b7280;
  font-size: 14px;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.template-category {
  margin-top: 8px;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: #9ca3af;
}

.empty-state i {
  font-size: 48px;
  margin-bottom: 16px;
  display: block;
}

.empty-state p {
  margin: 0;
  font-size: 16px;
}

::v-deep .el-drawer__header {
  margin-bottom: 0;
  padding: 20px;
  border-bottom: 1px solid #e4e7ed;
}

::v-deep .el-drawer__body {
  padding: 0;
}
</style>