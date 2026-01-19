<template>
  <div v-if="result" class="tool-result-display">
    <!-- 成功结果 -->
    <div v-if="result.success" class="result-success">
      <div class="result-header">
        <i class="el-icon-success"></i>
        <span>{{ getResultTitle() }}</span>
      </div>

      <div class="result-content">
        <!-- 知识库列表 -->
        <div v-if="toolName === 'list_knowledge_spaces'" class="spaces-list">
          <el-table
            :data="result.data.spaces"
            stripe
            style="width: 100%"
          >
            <el-table-column prop="display_name" label="知识库名称"></el-table-column>
            <el-table-column prop="desc" label="描述"></el-table-column>
            <el-table-column prop="doc_count" label="文档数"></el-table-column>
          </el-table>
        </div>

        <!-- 文档搜索结果 -->
        <div v-else-if="toolName === 'search_documents_by_metadata'" class="documents-list">
          <el-card
            v-for="doc in result.data.documents"
            :key="doc.doc_id"
            class="doc-card"
            shadow="hover"
          >
            <div class="doc-header">
              <i class="el-icon-document"></i>
              <span class="doc-name">{{ doc.doc_name }}</span>
              <el-tag size="mini" type="success">{{ (doc.score * 100).toFixed(0) }}%</el-tag>
            </div>
            <div v-if="doc.summary" class="doc-summary">{{ doc.summary }}</div>
            <div v-if="doc.keywords && doc.keywords.length" class="doc-keywords">
              <el-tag
                v-for="(keyword, index) in doc.keywords"
                :key="index"
                size="mini"
                type="info"
              >{{ keyword }}</el-tag>
            </div>
          </el-card>
        </div>

        <!-- 块搜索结果 -->
        <div v-else-if="toolName === 'search_blocks'" class="blocks-list">
          <el-card
            v-for="block in result.data.blocks"
            :key="block.block_id"
            class="block-card"
            shadow="hover"
          >
            <div class="block-source">
              <i class="el-icon-document"></i>
              {{ block.doc_name }}
            </div>
            <div class="block-content">{{ block.content }}</div>
          </el-card>
        </div>

        <!-- 文档详情 -->
        <div v-else-if="toolName === 'get_document_detail'" class="doc-detail">
          <el-descriptions :column="1" border>
            <el-descriptions-item label="文档名称">{{ result.data.doc_name }}</el-descriptions-item>
            <el-descriptions-item label="摘要">{{ result.data.summary }}</el-descriptions-item>
            <el-descriptions-item label="关键词">
              <el-tag
                v-for="(keyword, index) in result.data.keywords"
                :key="index"
                size="mini"
              >{{ keyword }}</el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="创建时间">{{ result.data.gmt_created }}</el-descriptions-item>
          </el-descriptions>
        </div>

        <!-- 知识检索结果 -->
        <div v-else-if="toolName === 'retrieve_knowledge'" class="knowledge-retrieval">
          <div class="retrieval-info">
            <el-alert
              :title="`检索策略: ${result.data.strategy_used}`"
              type="info"
              :closable="false"
            ></el-alert>
          </div>

          <!-- 候选文档 -->
          <div v-if="result.data.candidate_documents && result.data.candidate_documents.length" class="candidate-docs">
            <div class="section-title">📚 第一阶段: 筛选出 {{ result.data.candidate_documents.length }} 个候选文档</div>
            <el-table :data="result.data.candidate_documents" stripe size="small">
              <el-table-column prop="doc_name" label="文档名称"></el-table-column>
              <el-table-column prop="score" label="相关度" width="80">
                <template slot-scope="scope">
                  {{ (scope.row.score * 100).toFixed(0) }}%
                </template>
              </el-table-column>
            </el-table>
          </div>

          <!-- 检索块 -->
          <div v-if="result.data.retrieved_blocks && result.data.retrieved_blocks.length" class="retrieved-blocks">
            <div class="section-title">📝 第二阶段: 检索到 {{ result.data.retrieved_blocks.length }} 个相关内容块</div>
            <el-card
              v-for="block in result.data.retrieved_blocks"
              :key="block.block_id"
              class="block-card"
              shadow="hover"
            >
              <div class="block-source">
                <i class="el-icon-document"></i>
                {{ block.doc_name }}
              </div>
              <div class="block-content">{{ block.content }}</div>
            </el-card>
          </div>

          <!-- 性能指标 -->
          <div v-if="result.data.performance" class="performance-metrics">
            <el-divider></el-divider>
            <div class="metrics-title">⏱️ 性能指标</div>
            <el-row :gutter="16">
              <el-col :span="8" v-if="result.data.performance.doc_filter_time_ms">
                <el-statistic title="文档筛选" :value="result.data.performance.doc_filter_time_ms" suffix="ms"></el-statistic>
              </el-col>
              <el-col :span="8" v-if="result.data.performance.block_search_time_ms">
                <el-statistic title="块检索" :value="result.data.performance.block_search_time_ms" suffix="ms"></el-statistic>
              </el-col>
              <el-col :span="8">
                <el-statistic title="总耗时" :value="result.data.performance.total_time_ms" suffix="ms"></el-statistic>
              </el-col>
            </el-row>
          </div>
        </div>

        <!-- 默认显示 -->
        <div v-else class="result-default">
          <pre>{{ JSON.stringify(result.data, null, 2) }}</pre>
        </div>
      </div>
    </div>

    <!-- 错误结果 -->
    <div v-else class="result-error">
      <el-alert
        title="工具调用失败"
        type="error"
        :description="result.error || '未知错误'"
        show-icon
      ></el-alert>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ToolResultDisplay',

  props: {
    toolName: {
      type: String,
      required: true
    },
    result: {
      type: Object,
      default: null
    }
  },

  methods: {
    getResultTitle() {
      const titleMap = {
        'list_knowledge_spaces': '知识库列表',
        'search_documents_by_metadata': '文档搜索结果',
        'search_blocks': '内容检索结果',
        'get_document_detail': '文档详情',
        'retrieve_knowledge': '知识检索结果'
      };
      return titleMap[this.toolName] || '执行结果';
    }
  }
};
</script>

<style scoped>
.tool-result-display {
  margin: 16px 0;
}

.result-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
  font-size: 16px;
  font-weight: 600;
  color: #67c23a;
}

.result-content {
  padding: 16px;
  background: #fff;
  border-radius: 8px;
  border: 1px solid #ebeef5;
}

.doc-card, .block-card {
  margin-bottom: 12px;
}

.doc-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.doc-name {
  flex: 1;
  font-weight: 600;
}

.doc-summary {
  font-size: 14px;
  color: #606266;
  margin-bottom: 8px;
  line-height: 1.6;
}

.doc-keywords {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.block-source {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: #909399;
  margin-bottom: 8px;
}

.block-content {
  font-size: 14px;
  line-height: 1.8;
  color: #303133;
}

.section-title {
  font-weight: 600;
  margin: 16px 0 12px 0;
}

.retrieval-info {
  margin-bottom: 16px;
}

.metrics-title {
  font-weight: 600;
  margin-bottom: 12px;
}

.result-default pre {
  background: #f5f7fa;
  padding: 12px;
  border-radius: 4px;
  overflow-x: auto;
}
</style>
