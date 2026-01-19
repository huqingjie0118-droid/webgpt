<template>
  <div
    class="agent-card"
    @click="handleViewDetail"
  >
    <!-- 右下角公开状态 -->
    <div class="agent-status" @click.stop>
      <el-tag
        :type="agent.isPublic ? 'success' : 'info'"
        size="small"
      >
        <i
          :class="[
            'el-icon',
            agent.isPublic ? 'el-icon-globe' : 'el-icon-lock'
          ]"
        ></i>
        {{ agent.isPublic ? '公开' : '私有' }}
      </el-tag>
    </div>

    <!-- 右下角操作按钮组 -->
    <div class="agent-actions" @click.stop>
      <el-tooltip content="导出" placement="top">
        <el-button
          class="action-btn"
          size="mini"
          type="primary"
          plain
          icon="el-icon-download"
          @click="handleExport"
        />
      </el-tooltip>

      <el-tooltip content="编辑" placement="top">
        <el-button
          class="action-btn"
          size="mini"
          type="primary"
          plain
          icon="el-icon-edit"
          @click="handleEdit"
        />
      </el-tooltip>

      <el-tooltip content="删除" placement="top">
        <el-button
          class="action-btn"
          size="mini"
          type="danger"
          plain
          icon="el-icon-delete"
          @click="handleDelete"
        />
      </el-tooltip>
    </div>

    <!-- 左上角图标和标题 -->
    <div class="agent-header">
      <div class="agent-avatar">
        <img
          v-if="agent.avatar"
          :src="agent.avatar"
          :alt="agent.name"
          class="avatar-img"
        />
        <div v-else class="default-avatar">
          <i class="el-icon-user"></i>
        </div>
      </div>

      <div class="agent-title">
        <h3 class="agent-name">{{ agent.name }}</h3>
        <div class="agent-meta">
          <span>更新于 {{ formatTime(agent.updatedAt || agent.updated_at) }}</span>
        </div>
      </div>
    </div>

    <!-- 描述文字 -->
    <div class="agent-description">
      <el-tooltip :content="agent.description || '暂无描述'" placement="top" :disabled="!agent.description">
        <p>{{ agent.description || '暂无描述' }}</p>
      </el-tooltip>
    </div>
  </div>
</template>

<script>
export default {
  name: 'AgentCard',

  props: {
    agent: {
      type: Object,
      required: true
    }
  },

  methods: {
    handleViewDetail() {
      console.log('查看详情被点击:', this.agent.name)
      this.$emit('view', this.agent)
    },

    handleEdit() {
      console.log('编辑按钮被点击:', this.agent.name)
      this.$emit('edit', this.agent)
    },

    handleDelete() {
      console.log('删除按钮被点击:', this.agent.name)
      this.$emit('delete', this.agent)
    },

    handleExport() {
      console.log('导出按钮被点击:', this.agent.name)
      this.$emit('export', this.agent)
    },

    formatTime(time) {
      if (!time) return ''
      return new Date(time).toLocaleDateString('zh-CN', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    }
  }
}
</script>

<style scoped>
.agent-card {
  position: relative;
  background: white;
  border: 1px solid #e4e7eb;
  border-radius: 12px;
  padding: 24px;
  cursor: pointer;
  transition: all 0.3s ease;
  min-height: 180px;
  display: flex;
  flex-direction: column;
}

.agent-card:hover {
  border-color: #409eff;
  box-shadow: 0 8px 24px rgba(64, 158, 255, 0.15);
  transform: translateY(-2px);
}

/* 公开状态 */
.agent-status {
  position: absolute;
  right: 12px;
  bottom: 12px;
  z-index: 10;
  opacity: 1;
  transition: opacity 0.3s ease;
}

.agent-card:hover .agent-status {
  opacity: 0;
}

/* 操作按钮组 */
.agent-actions {
  position: absolute;
  right: 12px;
  bottom: 12px;
  z-index: 10;
  display: flex;
  gap: 4px;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.agent-card:hover .agent-actions {
  opacity: 1;
}

.action-btn {
  padding: 6px;
  min-width: 28px;
}

/* 头部区域 */
.agent-header {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 12px;
}

.agent-avatar {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  overflow: hidden;
  flex-shrink: 0;
  border: 1px solid #e4e7eb;
  background: #f8fafc;
}

.avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.default-avatar {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #64748b;
  font-size: 18px;
}

.agent-title {
  flex: 1;
  min-width: 0;
}

.agent-name {
  margin: 0 0 4px 0;
  font-size: 16px;
  font-weight: 600;
  color: #1e293b;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.agent-meta {
  font-size: 12px;
  color: #64748b;
}

/* 描述区域 */
.agent-description {
  flex: 1;
  margin: 0;
  min-height: 48px;
}

.agent-description p {
  margin: 0;
  font-size: 14px;
  color: #475569;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .agent-card {
    padding: 20px;
    min-height: 160px;
  }

  .agent-avatar {
    width: 36px;
    height: 36px;
  }

  .agent-name {
    font-size: 14px;
  }

  .agent-meta {
    font-size: 11px;
  }

  .agent-description {
    min-height: 40px;
  }

  .agent-description p {
    font-size: 13px;
    -webkit-line-clamp: 2;
  }
}
</style>