<!--
  @description: Agent工具批准组件，用于显示待批准的工具调用信息
  @file: AgentToolApproval.vue
  @module: components/agent
-->
<template>
  <div v-if="toolInfo" class="agent-tool-approval">
    <el-card class="approval-card" shadow="hover">
      <div slot="header" class="approval-header">
        <i class="el-icon-s-tools"></i>
        <span>Agent请求调用工具</span>
        <el-tag size="mini" type="warning">需要批准</el-tag>
      </div>

      <div class="tool-details">
        <div class="tool-info">
          <label>工具名称:</label>
          <el-tag type="primary">{{ getToolDisplayName(toolInfo.tool) }}</el-tag>
        </div>

        <div class="tool-description">
          <label>工具说明:</label>
          <p>{{ getToolDescription(toolInfo.tool) }}</p>
        </div>

        <div class="tool-args" v-if="Object.keys(toolInfo.args || {}).length > 0">
          <label>调用参数:</label>
          <pre>{{ JSON.stringify(toolInfo.args, null, 2) }}</pre>
        </div>
        <div class="tool-args" v-else>
          <label>调用参数:</label>
          <el-tag size="mini" type="info">无参数</el-tag>
        </div>
      </div>

      <div class="approval-actions">
        <el-button
          type="success"
          icon="el-icon-check"
          size="small"
          @click="handleApprove">
          批准调用
        </el-button>
        <el-button
          type="danger"
          icon="el-icon-close"
          size="small"
          @click="handleReject">
          拒绝调用
        </el-button>
      </div>
    </el-card>
  </div>
</template>

<script>
export default {
  name: 'AgentToolApproval',

  props: {
    /**
     * @description 工具调用信息
     * @type {Object}
     * @property {string} tool - 工具名称
     * @property {Object} args - 工具参数
     * @property {string} call_id - 调用ID
     */
    toolInfo: {
      type: Object,
      default: null
    }
  },

  methods: {
    /**
     * @description 获取工具的显示名称
     * @param {string} toolName - 工具原始名称
     * @returns {string} 显示名称
     */
    getToolDisplayName(toolName) {
      const nameMap = {
        'list_knowledge_spaces': '知识库列表',
        'search_documents_by_metadata': '文档搜索',
        'search_blocks': '内容检索',
        'get_document_detail': '文档详情',
        'retrieve_knowledge': '智能检索'
      };
      return nameMap[toolName] || toolName;
    },

    /**
     * @description 获取工具的说明
     * @param {string} toolName - 工具原始名称
     * @returns {string} 工具说明
     */
    getToolDescription(toolName) {
      const descMap = {
        'list_knowledge_spaces': '列出系统中所有可访问的知识库',
        'search_documents_by_metadata': '根据关键词搜索文档的元数据信息',
        'search_blocks': '在知识库中搜索相关的内容块',
        'get_document_detail': '获取指定文档的详细信息',
        'retrieve_knowledge': '使用两阶段优化策略智能检索知识库内容（推荐）'
      };
      return descMap[toolName] || '执行工具操作';
    },

    /**
     * @description 处理批准操作
     */
    handleApprove() {
      this.$emit('approve', null);
    },

    /**
     * @description 处理拒绝操作
     */
    handleReject() {
      this.$emit('reject');
    }
  }
};
</script>

<style scoped>
.agent-tool-approval {
  margin: 16px 0;
  animation: slideIn 0.3s ease-out;
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.approval-card {
  border: 2px solid #E6A23C;
  background: #FDF6EC;
}

.approval-card >>> .el-card__header {
  background: #FDF5E6;
  border-bottom: 2px solid #E6A23C;
  padding: 12px 20px;
}

.approval-header {
  display: flex;
  align-items: center;
  gap: 12px;
  font-weight: 600;
  font-size: 15px;
  color: #E6A23C;
}

.approval-header i {
  font-size: 18px;
}

.tool-details {
  padding: 16px 0;
}

.tool-info,
.tool-description,
.tool-args {
  margin-bottom: 16px;
}

.tool-info label,
.tool-description label,
.tool-args label {
  font-weight: bold;
  color: #606266;
  display: block;
  margin-bottom: 8px;
  font-size: 14px;
}

.tool-description p {
  color: #909399;
  font-size: 13px;
  line-height: 1.6;
  margin: 0;
  padding: 8px 12px;
  background: #F5F7FA;
  border-radius: 4px;
}

.tool-args pre {
  background: #F5F7FA;
  padding: 12px;
  border-radius: 4px;
  overflow-x: auto;
  font-size: 12px;
  line-height: 1.5;
  color: #303133;
  border: 1px solid #EBEEF5;
  margin: 0;
}

.approval-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  padding-top: 16px;
  border-top: 1px solid #EBEEF5;
}

.approval-actions .el-button {
  min-width: 100px;
}
</style>
