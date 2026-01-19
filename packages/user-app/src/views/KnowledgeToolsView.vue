<template>
  <div class="knowledge-tools-view">
    <el-page-header @back="goBack" content="知识库工具"></el-page-header>

    <div class="tools-container">
      <!-- 工具列表 -->
      <el-row :gutter="20" v-loading="toolsLoading">
        <el-col
          v-for="tool in availableTools"
          :key="tool.name"
          :span="8"
        >
          <el-card class="tool-card" shadow="hover">
            <div class="tool-icon">
              <i :class="getToolIcon(tool.name)"></i>
            </div>
            <div class="tool-title">{{ getToolDisplayName(tool.name) }}</div>
            <div class="tool-description">{{ tool.description }}</div>
            <el-button
              type="primary"
              size="small"
              @click="openToolDialog(tool)"
            >使用工具</el-button>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 工具调用对话框 -->
    <el-dialog
      :title="currentTool ? getToolDisplayName(currentTool.name) : ''"
      :visible.sync="toolDialogVisible"
      width="60%"
    >
      <div v-if="currentTool">
        <!-- 根据工具类型显示不同的参数表单 -->
        <el-form ref="toolForm" :model="toolParams" label-width="120px">
          <!-- 动态生成表单字段 -->
          <el-form-item
            v-for="(prop, key) in currentTool.inputSchema.properties"
            :key="key"
            :label="prop.description || key"
            :required="currentTool.inputSchema.required && currentTool.inputSchema.required.includes(key)"
          >
            <el-input
              v-if="prop.type === 'string'"
              v-model="toolParams[key]"
              :placeholder="prop.description"
            ></el-input>
            <el-input-number
              v-else-if="prop.type === 'number' || prop.type === 'integer'"
              v-model="toolParams[key]"
              :min="prop.minimum"
              :max="prop.maximum"
            ></el-input-number>
            <el-select
              v-else-if="prop.enum"
              v-model="toolParams[key]"
              :placeholder="prop.description"
            >
              <el-option
                v-for="option in prop.enum"
                :key="option"
                :label="option"
                :value="option"
              ></el-option>
            </el-select>
          </el-form-item>
        </el-form>

        <!-- 工具结果 -->
        <tool-result-display
          v-if="toolResult"
          :tool-name="currentTool.name"
          :result="toolResult"
        ></tool-result-display>
      </div>

      <span slot="footer" class="dialog-footer">
        <el-button @click="toolDialogVisible = false">取消</el-button>
        <el-button
          type="primary"
          :loading="calling"
          @click="callCurrentTool"
        >执行</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { mapState } from 'vuex';
import ToolResultDisplay from '@/components/knowledge/ToolResultDisplay.vue';

export default {
  name: 'KnowledgeToolsView',

  components: {
    ToolResultDisplay
  },

  data() {
    return {
      toolDialogVisible: false,
      currentTool: null,
      toolParams: {},
      toolResult: null
    };
  },

  computed: {
    ...mapState('knowledgeTools', ['availableTools', 'toolsLoading', 'calling'])
  },

  methods: {
    goBack() {
      this.$router.back();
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
    },

    openToolDialog(tool) {
      this.currentTool = tool;
      this.toolParams = {};
      this.toolResult = null;
      this.toolDialogVisible = true;
    },

    async callCurrentTool() {
      try {
        this.toolResult = await this.$store.dispatch('knowledgeTools/callTool', {
          toolName: this.currentTool.name,
          params: this.toolParams
        });

        this.$message.success('工具执行成功');
      } catch (error) {
        this.$message.error('工具执行失败: ' + error.message);
      }
    }
  },

  mounted() {
    this.$store.dispatch('knowledgeTools/loadAvailableTools');
  }
};
</script>

<style scoped>
.knowledge-tools-view {
  padding: 20px;
}

.tools-container {
  margin-top: 20px;
}

.tool-card {
  text-align: center;
  padding: 20px;
  min-height: 250px;
  margin-bottom: 20px;
}

.tool-icon {
  font-size: 48px;
  color: #409eff;
  margin-bottom: 16px;
}

.tool-title {
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 12px;
}

.tool-description {
  font-size: 14px;
  color: #606266;
  margin-bottom: 20px;
  min-height: 60px;
}
</style>
