<template>
  <div v-if="recommendedTools.length > 0" class="tool-recommendation">
    <div class="recommendation-header">
      <i class="el-icon-magic-stick"></i>
      <span>推荐的知识库工具</span>
    </div>

    <div class="tools-list">
      <el-card
        v-for="tool in recommendedTools"
        :key="tool.name"
        class="tool-card"
        shadow="hover"
        @click.native="selectTool(tool)"
      >
        <div class="tool-info">
          <div class="tool-name">
            <i :class="getToolIcon(tool.name)"></i>
            {{ getToolDisplayName(tool.name) }}
          </div>
          <div class="tool-desc">{{ tool.description }}</div>
          <div class="tool-score">
            相关度: {{ (tool.relevance_score * 100).toFixed(0) }}%
          </div>
        </div>
        <el-button
          type="primary"
          size="mini"
          icon="el-icon-right"
          circle
        ></el-button>
      </el-card>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ToolRecommendation',

  computed: {
    recommendedTools() {
      return this.$store.state.knowledgeTools.recommendedTools;
    }
  },

  methods: {
    selectTool(tool) {
      this.$emit('tool-selected', tool);
    },

    getToolIcon(toolName) {
      const iconMap = {
        'list_knowledge_spaces': 'el-icon-folder-opened',
        'search_documents_by_metadata': 'el-icon-document',
        'search_blocks': 'el-icon-search',
        'get_document_detail': 'el-icon-info',
        'retrieve_knowledge': 'el-icon-magic-stick'
      };
      return iconMap[toolName] || 'el-icon-setting';
    },

    getToolDisplayName(toolName) {
      const nameMap = {
        'list_knowledge_spaces': '知识库列表',
        'search_documents_by_metadata': '文档搜索',
        'search_blocks': '内容检索',
        'get_document_detail': '文档详情',
        'retrieve_knowledge': '智能检索'
      };
      return nameMap[toolName] || toolName;
    }
  }
};
</script>

<style scoped>
.tool-recommendation {
  margin: 16px 0;
  padding: 16px;
  background: #f5f7fa;
  border-radius: 8px;
}

.recommendation-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
  font-weight: 600;
  color: #409eff;
}

.tools-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.tool-card {
  cursor: pointer;
  transition: all 0.3s;
}

.tool-card:hover {
  transform: translateY(-2px);
}

.tool-card >>> .el-card__body {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
}

.tool-info {
  flex: 1;
}

.tool-name {
  font-weight: 600;
  margin-bottom: 4px;
  display: flex;
  align-items: center;
  gap: 6px;
}

.tool-desc {
  font-size: 13px;
  color: #606266;
  margin-bottom: 4px;
}

.tool-score {
  font-size: 12px;
  color: #909399;
}
</style>
