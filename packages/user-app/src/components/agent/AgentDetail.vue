<template>
  <div class="agent-detail-layout">
    <!-- 左侧可折叠边栏 -->
    <div class="sidebar" :class="{ collapsed: sidebarCollapsed }">
      <!-- 智能体基本信息 -->
      <div class="agent-info-section" @click="handleEdit">
        <div class="collapse-controls">
          <el-button
            type="text"
            icon="el-icon-arrow-left"
            size="medium"
            @click.stop="handleBack"
          />
          <el-button
            type="text"
            icon="el-icon-setting"
            size="medium"
          />
        </div>

        <div v-if="!sidebarCollapsed" class="agent-info">
          <div class="agent-avatar">
            <img
              v-if="agentData.avatar"
              :src="agentData.avatar"
              :alt="agentData.name"
            />
            <img
              v-else
              :src="require('@/assets/avatars/1.png')"
              :alt="agentData.name"
            />
          </div>
          <h3 class="agent-name">{{ agentData.name || '未命名智能体' }}</h3>
          <el-tooltip :content="agentData.description || '暂无描述'" placement="top" :disabled="!agentData.description">
            <p class="agent-description">{{ agentData.description || '暂无描述' }}</p>
          </el-tooltip>
        </div>
      </div>

      <div class="sidebar-divider"></div>

      <!-- 导航菜单 -->
      <div class="navigation-menu">
        <div
          v-for="item in menuItems"
          :key="item.key"
          class="menu-item"
          :class="{ active: activeMenuItem === item.key }"
          @click="setActiveMenuItem(item.key)"
        >
          <i :class="item.icon" class="menu-icon"></i>
          <span v-if="!sidebarCollapsed" class="menu-label">{{ item.label }}</span>
        </div>
      </div>

      <!-- 折叠控制按钮 -->
      <div class="sidebar-toggle">
        <el-button
          type="text"
          :icon="sidebarCollapsed ? 'el-icon-s-unfold' : 'el-icon-s-fold'"
          @click="toggleSidebar"
        />
      </div>
    </div>

    <!-- 右侧内容区域 -->
    <div class="content-area">
      <!-- 配置页面 -->
      <div v-if="activeMenuItem === 'configuration'" class="content-panel">
        <agent-configuration
          :agent="agentData"
          @update="handleAgentUpdate"
        />
      </div>

      <!-- 仪表板页面 -->
      <div v-else-if="activeMenuItem === 'dashboard'" class="content-panel">
        <agent-dashboard :agent="agentData" />
      </div>

      <!-- 发布页面 -->
      <div v-else-if="activeMenuItem === 'publish'" class="content-panel">
        <agent-publish :agent="agentData" />
      </div>

      <!-- 日志页面 -->
      <div v-else-if="activeMenuItem === 'logs'" class="content-panel">
        <agent-logs :agent="agentData" />
      </div>
    </div>

    <!-- 智能体编辑弹窗 -->
    <agent-edit-dialog
      v-if="showEditDialog"
      :id="agentData.id"
      @close="handleEditDialogClose"
    />
  </div>
</template>

<script>
import AgentConfiguration from './configuration/AgentConfiguration.vue'
import AgentDashboard from './dashboard/AgentDashboard.vue'
import AgentPublish from './publish/AgentPublish.vue'
import AgentLogs from './logs/AgentLogs.vue'
import AgentEditDialog from './AgentEditDialog.vue'

const MAX_TOKEN_LIMIT = 32768

export default {
  name: 'AgentDetail',

  components: {
    AgentConfiguration,
    AgentDashboard,
    AgentPublish,
    AgentLogs,
    AgentEditDialog
  },

  data() {
    return {
      loading: false,
      sidebarCollapsed: false,
      activeMenuItem: 'configuration',
      showEditDialog: false,
      agentData: {},
      menuItems: [
        {
          key: 'dashboard',
          label: '仪表板',
          icon: 'el-icon-pie-chart'
        },
        {
          key: 'configuration',
          label: '配置',
          icon: 'el-icon-setting'
        },
        {
          key: 'publish',
          label: '发布',
          icon: 'el-icon-upload'
        },
        {
          key: 'logs',
          label: '日志',
          icon: 'el-icon-document'
        }
      ]
    }
  },

  computed: {
    agentId() {
      return this.$route.params.id
    }
  },

  mounted() {
    this.loadAgentDetail()
    this.checkScreenSize()
    window.addEventListener('resize', this.checkScreenSize)
  },

  beforeDestroy() {
    window.removeEventListener('resize', this.checkScreenSize)
  },

  methods: {
    async loadAgentDetail() {
      this.loading = true
      try {
        const { getAgentDetail } = await import('@shared/api/Agent')
        const response = await getAgentDetail(this.agentId)

        if (response.data.success) {
          this.agentData = this.normalizeAgentData(response.data.data)
        } else {
          this.$message.error(response.data.err_msg || '获取智能体详情失败')
        }
      } catch (error) {
        console.error('加载智能体详情失败:', error)
        this.$message.error('加载失败')
      } finally {
        this.loading = false
      }
    },

    handleBack() {
      this.$router.push('/agentList')
    },

    handleEdit() {
      this.showEditDialog = true
    },

    handleEditDialogClose(refresh = false) {
      this.showEditDialog = false
      if (refresh) {
        this.loadAgentDetail()
      }
    },

    handleAgentUpdate(updatedAgent) {
      this.agentData = this.normalizeAgentData({
        ...this.agentData,
        ...updatedAgent
      })
      this.$message.success('保存成功')
    },

    toggleSidebar() {
      this.sidebarCollapsed = !this.sidebarCollapsed
    },

    setActiveMenuItem(key) {
      this.activeMenuItem = key
    },

    checkScreenSize() {
      if (window.innerWidth <= 1380) {
        this.sidebarCollapsed = true
      } else {
        this.sidebarCollapsed = false
      }
    },

    normalizeAgentData(rawData = {}) {
      const data = rawData || {}

      const modelConfig = {
        ...(data.model_config || data.modelConfig || {})
      }
      if (modelConfig.model_uid && !modelConfig.id) {
        modelConfig.id = modelConfig.model_uid
      }
      if (!modelConfig.model_uid && modelConfig.id) {
        modelConfig.model_uid = modelConfig.id
      }
      if (!modelConfig.model_uid) {
        modelConfig.model_uid = ''
      }
      modelConfig.id = modelConfig.model_uid
      modelConfig.options = modelConfig.options || {}

      const autoQuestions = data.auto_questions || {}

      const rawMaxTokens = data.max_tokens != null
        ? Number(data.max_tokens)
        : Number(data.maxTokens)
      const normalizedMaxTokens = Number.isFinite(rawMaxTokens) && rawMaxTokens > 0
        ? rawMaxTokens
        : 2000
      const safeMaxTokens = Math.min(normalizedMaxTokens, MAX_TOKEN_LIMIT)

      return {
        ...data,
        chatAvatar: data.chat_avatar || data.chatAvatar || '',
        rolePrompt: data.role_prompt || data.rolePrompt || '',
        showContext: data.show_context !== false,
        showReference: data.show_reference !== false,
        enableFeedback: data.enable_feedback === true,
        enableWebSearch: data.enable_web_search === true,
        openingStatement: data.opening_statement || data.openingStatement || '',
        openingQuestions: data.opening_questions || data.openingQuestions || [],
        quickCommands: data.quick_commands || data.quickCommands || [],
        autoQuestions,
        modelConfig,
        maxTokens: safeMaxTokens,
        billingConfig: data.billing_config || {},
        formFields: data.form_fields || [],
        formFieldsInputs: data.form_fields_inputs || {},
        datasetIds: data.dataset_ids || [],
        thirdPartyIntegration: data.third_party_integration || {},
        publishConfig: data.publish_config || {},
        userCount: data.user_count || 0,
        knowledgeSpace: data.knowledge_space || '',
        isPublished: data.is_published === true,
        publishToken: data.publish_token || null,
        apiKey: data.api_key || null
      }
    }
  }
}
</script>

<style scoped>
.agent-detail-layout {
  display: flex;
  height: 100vh;
  background: #f8fafc;
}

/* 左侧边栏 */
.sidebar {
  width: 280px;
  background: #f1f5f9;
  border-right: 1px solid #e2e8f0;
  display: flex;
  flex-direction: column;
  transition: width 0.3s ease;
  flex-shrink: 0;
}

.sidebar.collapsed {
  width: 72px;
}

/* 智能体信息区域 */
.agent-info-section {
  padding: 16px;
  cursor: pointer;
  transition: background-color 0.3s ease;
}

.agent-info-section:hover {
  background: #e2e8f0;
}

.collapse-controls {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.agent-info {
  text-align: center;
}

.agent-avatar {
  width: 60px;
  height: 60px;
  border-radius: 12px;
  overflow: hidden;
  margin: 0 auto 12px;
  border: 2px solid #e2e8f0;
}

.agent-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.agent-name {
  margin: 0 0 8px 0;
  font-size: 16px;
  font-weight: 600;
  color: #1e293b;
  line-height: 1.4;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.agent-description {
  margin: 0;
  font-size: 12px;
  color: #64748b;
  line-height: 1.4;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  word-break: break-word;
}

.sidebar-divider {
  height: 1px;
  background: #e2e8f0;
  margin: 0 16px;
}

/* 导航菜单 */
.navigation-menu {
  flex: 1;
  padding: 16px 8px;
}

.menu-item {
  display: flex;
  align-items: center;
  padding: 12px 16px;
  margin-bottom: 4px;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  color: #64748b;
}

.menu-item:hover {
  background: #e2e8f0;
  color: #334155;
}

.menu-item.active {
  background: #3b82f6;
  color: white;
}

.menu-icon {
  font-size: 18px;
  margin-right: 12px;
  width: 18px;
  text-align: center;
}

.sidebar.collapsed .menu-icon {
  margin-right: 0;
}

.menu-label {
  font-size: 14px;
  font-weight: 500;
}

/* 折叠控制 */
.sidebar-toggle {
  padding: 16px;
  border-top: 1px solid #e2e8f0;
  display: flex;
  justify-content: center;
}

/* 右侧内容区域 */
.content-area {
  flex: 1;
  overflow-y: auto;
  background: white;
}

.content-panel {
  height: 100%;
  overflow-y: auto;
}

/* 响应式设计 */
@media (max-width: 1380px) {
  .sidebar {
    width: 72px;
  }

  .sidebar.collapsed {
    width: 72px;
  }
}

@media (max-width: 768px) {
  .agent-detail-layout {
    flex-direction: column;
  }

  .sidebar {
    width: 100%;
    height: auto;
    flex-direction: row;
    border-right: none;
    border-bottom: 1px solid #e2e8f0;
  }

  .sidebar.collapsed {
    width: 100%;
  }

  .agent-info-section {
    flex: 1;
  }

  .navigation-menu {
    display: flex;
    padding: 8px;
  }

  .menu-item {
    margin-right: 4px;
    margin-bottom: 0;
  }

  .sidebar-toggle {
    display: none;
  }
}
</style>
