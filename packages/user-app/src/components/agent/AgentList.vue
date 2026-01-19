<template>
  <div class="agent-management-wrapper">
    <div class="agent-list-container">
          <!-- 搜索和筛选区域 -->
          <div class="search-filter-section">
            <div class="search-controls">
              <el-input
                v-model="searchForm.keyword"
                placeholder="搜索智能体名称或描述..."
                prefix-icon="el-icon-search"
                clearable
                class="search-input"
                @input="handleSearch"
              />

              <el-select
                v-model="searchForm.isPublic"
                placeholder="筛选状态"
                clearable
                class="status-filter"
                @change="handleSearch"
              >
                <el-option label="全部状态" :value="undefined" />
                <el-option label="公开" :value="true" />
                <el-option label="私有" :value="false" />
              </el-select>

              <el-button
                icon="el-icon-refresh"
                class="refresh-btn"
                @click="handleRefresh"
              >
                刷新
              </el-button>
            </div>

            <div class="action-buttons">
              <el-button
                type="primary"
                icon="el-icon-plus"
                @click="handleCreateAgent"
              >
                创建智能体
              </el-button>

              <el-button
                icon="el-icon-box"
                @click="handleCreateFromTemplate"
              >
                从模板创建
              </el-button>

              <el-button
                type="success"
                icon="el-icon-connection"
                @click="openDifyInNewTab"
              >
                智能体编排平台
              </el-button>
            </div>
          </div>

          <!-- 智能体卡片网格 -->
          <div class="agent-grid">
            <!-- 创建智能体卡片 -->
            <div class="create-card" @click="handleCreateAgent">
              <div class="create-card-content">
                <div class="create-icon">
                  <i class="el-icon-plus"></i>
                </div>
                <div class="create-title">创建智能体</div>
                <div class="create-desc">创建一个新的AI助手，配置专属功能和对话模式</div>

                <div class="create-actions">
                  <el-button
                    size="small"
                    type="primary"
                    plain
                    icon="el-icon-box"
                    @click.stop="handleCreateFromTemplate"
                  >
                    从模板
                  </el-button>
                  <el-button
                    size="small"
                    plain
                    icon="el-icon-upload2"
                    @click.stop="handleImportAgent"
                  >
                    导入JSON
                  </el-button>
                </div>
              </div>
            </div>

            <!-- 智能体卡片列表 -->
            <agent-card
              v-for="agent in agents"
              :key="agent.id"
              :agent="agent"
              @delete="handleDelete"
              @edit="handleEdit"
              @export="handleExport"
              @view="handleViewDetail"
            />
          </div>

          <!-- 加载状态 -->
          <div v-if="loading && agents.length === 0" class="loading-container">
            <div class="loading-content">
              <i class="el-icon-loading loading-icon"></i>
              <span class="loading-text">加载中...</span>
            </div>
          </div>

          <!-- 加载更多 -->
          <div v-if="loading && agents.length > 0" class="loading-more">
            <i class="el-icon-loading"></i>
            <span>加载更多...</span>
          </div>

          <div v-if="!hasMore && agents.length > 0" class="no-more-data">
            没有更多数据了
          </div>

          <!-- 空状态 -->
          <div v-if="!loading && agents.length === 0" class="empty-state">
            <div class="empty-content">
              <i class="el-icon-cpu"></i>
              <h3>暂无智能体</h3>
              <p>开始创建您的第一个AI智能体吧</p>
              <el-button type="primary" @click="handleCreateAgent">
                立即创建
              </el-button>
            </div>
          </div>

          <!-- 创建/编辑智能体弹窗 -->
          <agent-edit-dialog
            :visible="showEditDialog"
            :agent-id="editAgentId"
            @update:visible="handleEditDialogClose"
            @success="handleEditDialogClose(true)"
          />

          <!-- 从模板创建抽屉 -->
          <template-drawer
            v-if="showTemplateDrawer"
            @close="handleTemplateDrawerClose"
          />
    </div>
  </div>
</template>

<script>
import AgentCard from './AgentCard.vue'
import AgentEditDialog from './AgentEditDialog.vue'
import TemplateDrawer from './TemplateDrawer.vue'

export default {
  name: 'AgentList',
  components: {
    AgentCard,
    AgentEditDialog,
    TemplateDrawer
  },
  data() {
    return {
      // 搜索表单
      searchForm: {
        keyword: '',
        page: 1,
        pageSize: 12,
        isPublic: undefined
      },

      // 数据状态
      agents: [],
      loading: false,
      hasMore: true,

      // 弹窗状态
      showEditDialog: false,
      showTemplateDrawer: false,
      editAgentId: null,

      // Dify 相关
      difyUrl: window.project?.difyUrl || 'http://192.168.3.141:80'
    }
  },

  mounted() {
    this.loadAgents()
    this.setupScrollLoading()
  },

  methods: {
    // 加载智能体列表
    async loadAgents(isLoadMore = false) {
      if (this.loading) return

      this.loading = true

      try {
        // 调用真实API
        const { getAgentList } = await import('@shared/api/Agent')

        const params = {
          page: isLoadMore ? this.searchForm.page : 1,
          pageSize: this.searchForm.pageSize,
          name: this.searchForm.keyword || null,
          visibility: this.searchForm.isPublic !== undefined ?
            (this.searchForm.isPublic ? 'public' : 'private') : null
        }

        const response = await getAgentList(params)

        if (response.data.success) {
          const agentData = response.data.data
          const agents = agentData.data || []

          // 处理图片路径
          const processedAgents = agents.map(agent => ({
            ...agent,
            avatar: agent.avatar || require('@/assets/avatars/1.png'),
            isPublic: agent.visibility === 'public'
          }))

          if (isLoadMore) {
            this.agents.push(...processedAgents)
          } else {
            this.agents = processedAgents
            this.searchForm.page = 1
          }

          // 根据当前页和总数判断是否还有更多数据
          this.hasMore = (agentData.page * agentData.limit) < agentData.total
        } else {
          throw new Error(response.data.err_msg || '获取数据失败')
        }
      } catch (error) {
        console.error('加载智能体列表失败:', error)
        this.$message.error(error.message || '加载失败')

        // 如果API调用失败，使用模拟数据作为备选
        if (!isLoadMore) {
          this.loadMockData()
        }
      } finally {
        this.loading = false
      }
    },

    // 加载模拟数据（备选方案）
    loadMockData() {
      const mockAgents = [
        {
          id: '1',
          name: '代码助手',
          description: '专注于编程和代码相关的智能助手，支持多种编程语言的代码编写和调试，提供专业的技术支持和解决方案。',
          avatar: require('@/assets/avatars/1.png'),
          isPublic: true,
          updatedAt: new Date().toISOString(),
          userCount: 156,
          createdAt: new Date().toISOString()
        },
        {
          id: '2',
          name: '数据分析师',
          description: '专业的数据分析智能助手，帮助处理和分析各类数据，提供数据洞察和可视化建议。',
          avatar: require('@/assets/avatars/2.png'),
          isPublic: false,
          updatedAt: new Date(Date.now() - 86400000).toISOString(),
          userCount: 89,
          createdAt: new Date(Date.now() - 2592000000).toISOString()
        },
        {
          id: '3',
          name: '创意写作',
          description: '创意写作专家，协助生成各类创意内容，包括故事、文案、诗歌等文学作品。',
          avatar: require('@/assets/avatars/3.png'),
          isPublic: true,
          updatedAt: new Date(Date.now() - 172800000).toISOString(),
          userCount: 234,
          createdAt: new Date(Date.now() - 5184000000).toISOString()
        }
      ]

      this.agents = mockAgents
      this.hasMore = false
    },

    // 搜索处理
    handleSearch() {
      this.searchForm.page = 1
      this.loadAgents()
    },

    // 刷新处理
    handleRefresh() {
      this.searchForm.keyword = ''
      this.searchForm.isPublic = undefined
      this.searchForm.page = 1
      this.loadAgents()
    },

    // 设置滚动加载
    setupScrollLoading() {
      const container = document.querySelector('.agent-grid')
      if (!container) return

      let scrollTimeout
      container.addEventListener('scroll', () => {
        if (scrollTimeout) {
          clearTimeout(scrollTimeout)
        }

        scrollTimeout = setTimeout(() => {
          const { scrollTop, scrollHeight, clientHeight } = container
          if (scrollTop + clientHeight >= scrollHeight - 100) {
            if (!this.loading && this.hasMore) {
              this.searchForm.page++
              this.loadAgents(true)
            }
          }
        }, 100)
      })
    },

    // 创建智能体
    handleCreateAgent() {
      console.log('创建智能体按钮被点击')
      this.$message.info('创建智能体功能测试')
      this.editAgentId = null
      this.showEditDialog = true
    },

    // 从模板创建
    handleCreateFromTemplate() {
      console.log('从模板创建按钮被点击')
      this.$message.info('从模板创建功能测试')
      this.showTemplateDrawer = true
    },

    // 导入智能体
    handleImportAgent() {
      console.log('导入智能体按钮被点击')
      this.$prompt('请粘贴智能体配置的JSON内容', '导入智能体配置', {
        inputType: 'textarea',
        inputPlaceholder: '粘贴智能体配置JSON...',
        inputValidator: (value) => {
          if (!value) {
            return '请输入配置内容'
          }
          try {
            JSON.parse(value)
            return true
          } catch {
            return 'JSON格式错误'
          }
        }
      }).then(async ({ value }) => {
        try {
          const agentData = JSON.parse(value)
          const { importAgent } = await import('@shared/api/Agent')

          // 获取当前用户ID，如果没有则使用默认值
          const currentUserId = this.$store.state.user.userInfo?.id || 'system'

          const response = await importAgent(agentData, currentUserId)

          if (response.data.success) {
            this.$message.success('智能体导入成功')
            this.loadAgents()
          } else {
            throw new Error(response.data.err_msg || '导入失败')
          }
        } catch (error) {
          console.error('导入智能体失败:', error)
          this.$message.error(error.message || '导入失败')
        }
      }).catch(() => {
        // 用户取消
      })
    },

    // 查看详情
    handleViewDetail(agent) {
      this.$router.push(`/agent/${agent.id}`)
    },

    // 编辑智能体
    handleEdit(agent) {
      this.editAgentId = agent.id
      this.showEditDialog = true
    },

    // 删除智能体
    handleDelete(agent) {
      this.$confirm(
        `确定要删除智能体"${agent.name}"吗？此操作不可撤销。`,
        '删除确认',
        {
          confirmButtonText: '确定删除',
          cancelButtonText: '取消',
          type: 'warning'
        }
      ).then(async () => {
        try {
          const { deleteAgent } = await import('@shared/api/Agent')
          const response = await deleteAgent(agent.id)

          if (response.data.success) {
            const index = this.agents.findIndex(a => a.id === agent.id)
            if (index > -1) {
              this.agents.splice(index, 1)
            }
            this.$message.success('删除成功')
          } else {
            throw new Error(response.data.err_msg || '删除失败')
          }
        } catch (error) {
          console.error('删除智能体失败:', error)
          this.$message.error(error.message || '删除失败')
        }
      }).catch(() => {
        // 用户取消
      })
    },

    // 导出智能体
    async handleExport(agent) {
      try {
        const { exportAgent } = await import('@shared/api/Agent')
        const response = await exportAgent(agent.id)

        if (response.data.success) {
          const config = JSON.stringify(response.data.data, null, 2)

          // 复制到剪贴板
          if (navigator.clipboard) {
            await navigator.clipboard.writeText(config)
            this.$message.success('配置已复制到剪贴板')
          } else {
            // 降级处理
            const textarea = document.createElement('textarea')
            textarea.value = config
            document.body.appendChild(textarea)
            textarea.select()
            document.execCommand('copy')
            document.body.removeChild(textarea)
            this.$message.success('配置已复制到剪贴板')
          }
        } else {
          throw new Error(response.data.err_msg || '导出失败')
        }
      } catch (error) {
        console.error('导出智能体失败:', error)
        this.$message.error(error.message || '导出失败')
      }
    },

    // 编辑弹窗关闭
    handleEditDialogClose(refresh = false) {
      // 如果 refresh 是事件对象或者布尔值 false，则处理为需要刷新
      if (typeof refresh === 'boolean') {
        this.showEditDialog = false
        this.editAgentId = null
        if (refresh) {
          this.loadAgents()
        }
      } else {
        // 处理 @update:visible 事件
        this.showEditDialog = false
        this.editAgentId = null
      }
    },

    // 模板抽屉关闭
    handleTemplateDrawerClose(refresh = false) {
      this.showTemplateDrawer = false

      if (refresh) {
        this.loadAgents()
      }
    },

    // 在新窗口打开 Dify
    openDifyInNewTab() {
      window.open(this.difyUrl, '_blank')
      this.$message.success('已在新窗口打开 Dify 平台')
    },

    // 复制 Dify URL
    copyDifyUrl() {
      if (navigator.clipboard) {
        navigator.clipboard.writeText(this.difyUrl)
          .then(() => {
            this.$message.success('地址已复制到剪贴板')
          })
          .catch(() => {
            this.fallbackCopyDifyUrl()
          })
      } else {
        this.fallbackCopyDifyUrl()
      }
    },

    // 降级复制方法
    fallbackCopyDifyUrl() {
      const textarea = document.createElement('textarea')
      textarea.value = this.difyUrl
      textarea.style.position = 'fixed'
      textarea.style.opacity = '0'
      document.body.appendChild(textarea)
      textarea.select()
      try {
        document.execCommand('copy')
        this.$message.success('地址已复制到剪贴板')
      } catch (err) {
        this.$message.error('复制失败，请手动复制')
      } finally {
        document.body.removeChild(textarea)
      }
    },

  }
}
</script>

<style scoped>
/* 容器样式 */
.agent-management-wrapper {
  height: 100%;
  background: #f8fafc;
}

.agent-list-container {
  padding: 24px;
  height: 100%;
  overflow-y: auto;
  background: #f8fafc;
}

/* 搜索筛选区域 */
.search-filter-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  padding: 20px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.search-controls {
  display: flex;
  gap: 12px;
  flex: 1;
}

.search-input {
  width: 320px;
}

.status-filter {
  width: 140px;
}

.refresh-btn {
  padding: 8px 16px;
}

.action-buttons {
  display: flex;
  gap: 12px;
}

/* 智能体网格 */
.agent-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 24px;
  max-height: calc(100vh - 280px);
  overflow-y: auto;
  padding-bottom: 24px;
}

/* 创建卡片 */
.create-card {
  border: 2px dashed #d1d5db;
  border-radius: 12px;
  padding: 24px;
  cursor: pointer;
  transition: all 0.3s ease;
  background: white;
  min-height: 240px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.create-card:hover {
  border-color: #3b82f6;
  background: #f0f9ff;
  box-shadow: 0 10px 25px rgba(59, 130, 246, 0.15);
}

.create-card-content {
  text-align: center;
}

.create-icon {
  width: 60px;
  height: 60px;
  border: 2px dashed #3b82f6;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 16px;
  font-size: 24px;
  color: #3b82f6;
}

.create-title {
  font-size: 16px;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 8px;
}

.create-desc {
  font-size: 14px;
  color: #6b7280;
  margin-bottom: 20px;
  line-height: 1.5;
}

.create-actions {
  display: flex;
  gap: 8px;
  justify-content: center;
}

/* 加载状态 */
.loading-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 200px;
}

.loading-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.loading-icon {
  font-size: 32px;
  color: #409eff;
}

.loading-text {
  color: #909399;
  font-size: 14px;
}

.loading-more, .no-more-data {
  text-align: center;
  padding: 24px;
  color: #909399;
  font-size: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

/* 空状态 */
.empty-state {
  text-align: center;
  padding: 80px 20px;
  background: white;
  border-radius: 12px;
  margin-top: 24px;
}

.empty-content i {
  font-size: 64px;
  color: #dcdfe6;
  margin-bottom: 16px;
}

.empty-content h3 {
  margin: 0 0 8px 0;
  font-size: 18px;
  color: #606266;
}

.empty-content p {
  margin: 0 0 24px 0;
  color: #909399;
  font-size: 14px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .agent-list-container {
    padding: 16px;
  }

  .search-filter-section {
    flex-direction: column;
    gap: 16px;
  }

  .search-controls {
    width: 100%;
    flex-direction: column;
  }

  .search-input {
    width: 100%;
  }

  .status-filter {
    width: 100%;
  }

  .agent-grid {
    grid-template-columns: 1fr;
    gap: 16px;
  }

  .create-actions {
    flex-direction: column;
  }

  .action-buttons {
    flex-direction: column;
    width: 100%;
  }

  .action-buttons .el-button {
    width: 100%;
  }
}

@media (max-width: 480px) {
  .action-buttons {
    flex-direction: column;
    width: 100%;
  }

  .action-buttons .el-button {
    width: 100%;
  }
}
</style>
