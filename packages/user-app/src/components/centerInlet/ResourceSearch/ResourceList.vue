<template>
  <div class="resource-list">
    <div class="list-header">
      <div class="result-stats" v-if="!loading && resources.length > 0">
        找到约 <span class="highlight">{{ total }}</span> 条知识片段
        <span v-if="searchType === 'similarity'" class="search-type-info">
          （相似度检索）
        </span>
        <span v-else class="search-type-info">
          （标题检索）
        </span>
      </div>
      <div class="no-results" v-else-if="!loading && resources.length === 0">
        <i class="el-icon-warning-outline"></i> 未找到相关知识内容
      </div>
    </div>
    
    <!-- 加载中提示 -->
    <div v-if="loading" class="loading-container">
      <div class="loading-spinner">
        <i class="el-icon-loading"></i>
        <span>知识检索中...</span>
      </div>
    </div>
    
    <!-- 知识检索结果列表 -->
    <div v-else class="knowledge-results-container">
      <div
        v-for="(result, index) in resources"
        :key="index"
        class="knowledge-result-card"
        @click="viewFullContent(result)"
      >
        <div class="result-header">
          <div class="result-title-container">
            <h3 class="result-title" :title="getDocumentTitle(result.source)">
              {{ getDocumentTitle(result.source) }}
            </h3>
            <div class="result-meta-tags">
              <el-tag
                v-if="searchType === 'similarity'"
                size="mini"
                :type="getScoreTagType(result.score)"
                class="score-tag"
              >
                相似度: {{ (result.score * 100).toFixed(1) }}%
              </el-tag>
              <el-tag size="mini" type="info" class="source-tag">
                {{ getKnowledgeBaseName(result.source) }}
              </el-tag>
            </div>
          </div>
        </div>

        <div class="result-content">
          <div class="content-text" v-html="highlightKeywords(result.text)">
          </div>
        </div>

        <div class="result-footer">
          <div class="result-actions">
            <el-button
              size="mini"
              type="primary"
              icon="el-icon-download"
              @click.stop="downloadFile(result)"
            >
              下载文件
            </el-button>
            <el-button
              size="mini"
              type="success"
              icon="el-icon-document-copy"
              @click.stop="copyContent(result.text)"
            >
              复制内容
            </el-button>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 分页 -->
    <div class="pagination-container" v-if="resources.length > 0 && showPagination">
      <el-pagination
        @current-change="handlePageChange"
        :current-page="currentPage"
        :page-size="pageSize"
        :total="total"
        layout="prev, pager, next, total"
        background
      >
      </el-pagination>
    </div>

    <!-- 内容详情对话框 -->
    <el-dialog
      title="知识内容详情"
      :visible.sync="contentDialogVisible"
      width="70%"
      top="5vh"
      :before-close="handleContentDialogClose"
    >
      <div class="content-detail">
        <div class="detail-header">
          <h3>{{ getDocumentTitle(currentContent?.source || '') }}</h3>
          <div class="detail-tags">
            <el-tag
              v-if="searchType === 'similarity' && currentContent?.score"
              size="small"
              :type="getScoreTagType(currentContent.score)"
            >
              相似度: {{ (currentContent.score * 100).toFixed(1) }}%
            </el-tag>
          </div>
        </div>
        <div class="detail-content">
          <div class="content-text-full" v-html="highlightKeywords(currentContent?.text || '')">
          </div>
        </div>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="contentDialogVisible = false">关闭</el-button>
        <el-button type="primary" @click="copyContent(currentContent?.text || '')">复制内容</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { fileDownload } from '@shared/utils/util';

export default {
  name: 'ResourceList',
  props: {
    resources: {
      type: Array,
      default: () => []
    },
    loading: {
      type: Boolean,
      default: false
    },
    total: {
      type: Number,
      default: 0
    },
    currentPage: {
      type: Number,
      default: 1
    },
    pageSize: {
      type: Number,
      default: 25
    },
    searchType: {
      type: String,
      default: 'similarity'
    },
    searchKeyword: {
      type: String,
      default: ''
    },
    showPagination: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      contentDialogVisible: false,
      currentContent: null
    };
  },
  methods: {
    handlePageChange(page) {
      this.$emit('page-change', page);
    },

    viewKnowledgeDetail(result) {
      this.$emit('view-detail', result);
    },

    viewFullContent(result) {
      this.currentContent = result;
      this.contentDialogVisible = true;
    },

    handleContentDialogClose() {
      this.contentDialogVisible = false;
      this.currentContent = null;
    },

    copyContent(text) {
      if (navigator.clipboard) {
        navigator.clipboard.writeText(text).then(() => {
          this.$message.success('内容已复制到剪贴板');
        }).catch(() => {
          this.fallbackCopy(text);
        });
      } else {
        this.fallbackCopy(text);
      }
    },

    fallbackCopy(text) {
      const textArea = document.createElement('textarea');
      textArea.value = text;
      document.body.appendChild(textArea);
      textArea.select();
      try {
        document.execCommand('copy');
        this.$message.success('内容已复制到剪贴板');
      } catch (err) {
        this.$message.error('复制失败，请手动复制');
      }
      document.body.removeChild(textArea);
    },

    downloadFile(result) {
      if (!result.source) {
        this.$message.error('无法获取文件信息');
        return;
      }

      // 从source中提取文件ID或路径信息
      // 这里需要根据实际的数据结构来调整
      const fileId = result.file_id || result.id;
      const fileName = this.getDocumentTitle(result.source);

      if (!fileId) {
        this.$message.error('无法获取文件ID');
        return;
      }

      // 使用与knowledgeList相同的下载方法
      // ✅ 使用共享的 fileDownload 函数替代硬编码路径
      fileDownload(fileId, fileName);
    },

    getDocumentTitle(source) {
      if (!source) return '未知文档';
      // 从路径中提取文件名
      const parts = source.split('/');
      return parts[parts.length - 1] || source;
    },

    getKnowledgeBaseName(source) {
      if (!source) return '未知知识库';
      // 从路径中提取知识库名称（通常是路径的第一部分）
      const parts = source.split('/');
      return parts[0] || '未知知识库';
    },

    getScoreTagType(score) {
      if (score >= 0.8) return 'success';
      if (score >= 0.6) return 'warning';
      return 'danger';
    },

    highlightKeywords(text) {
      if (!text || !this.searchKeyword) return text;

      const keyword = this.searchKeyword.trim();
      if (!keyword) return text;

      // 创建正则表达式进行关键词高亮
      const regex = new RegExp(`(${keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
      return text.replace(regex, '<mark class="keyword-highlight">$1</mark>');
    }
  }
};
</script>

<style lang="scss" scoped>
.resource-list {
  .list-header {
    margin-bottom: 20px;

    .result-stats {
      color: #70757a;
      font-size: 14px;

      .highlight {
        color: #202124;
        font-weight: 500;
      }

      .search-type-info {
        color: #1a73e8;
        font-weight: 500;
      }
    }

    .no-results {
      display: flex;
      align-items: center;
      gap: 8px;
      color: #ea4335;
      font-size: 14px;
    }
  }

  .loading-container {
    display: flex;
    justify-content: center;
    align-items: center;
    height: 200px;

    .loading-spinner {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 16px;

      i {
        font-size: 32px;
        color: #4285f4;
      }

      span {
        font-size: 16px;
        color: #5f6368;
      }
    }
  }

  .knowledge-results-container {
    display: flex;
    flex-direction: column;
    gap: 16px;
    max-height: 90vh;
    overflow-y: auto;
    padding-right: 8px;

    /* 自定义滚动条样式 */
    &::-webkit-scrollbar {
      width: 8px;
    }

    &::-webkit-scrollbar-track {
      background: #f1f1f1;
      border-radius: 4px;
    }

    &::-webkit-scrollbar-thumb {
      background: #c1c1c1;
      border-radius: 4px;
      transition: background 0.3s ease;

      &:hover {
        background: #a8a8a8;
      }
    }

    /* Firefox 滚动条样式 */
    scrollbar-width: thin;
    scrollbar-color: #c1c1c1 #f1f1f1;
  }

  .knowledge-result-card {
    border: 1px solid #e4e7ed;
    border-radius: 8px;
    padding: 16px;
    background-color: #fff;
    cursor: pointer;
    transition: all 0.2s;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);

    &:hover {
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
      transform: translateY(-2px);
    }

    .result-header {
      margin-bottom: 12px;

      .result-title-container {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 12px;

        .result-title {
          margin: 0;
          font-size: 16px;
          font-weight: 500;
          color: #1a73e8;
          flex: 1;
          line-height: 1.4;
        }

        .result-meta-tags {
          display: flex;
          gap: 8px;
          flex-shrink: 0;

          .score-tag {
            font-weight: 500;
          }

          .source-tag {
            max-width: 120px;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
          }
        }
      }
    }

    .result-content {
      margin-bottom: 12px;

      .content-text {
        font-size: 14px;
        color: #4d5156;
        line-height: 1.6;
        word-break: break-word;
        overflow: hidden;
        display: -webkit-box;
        -webkit-line-clamp: 4;
        line-clamp: 4;
        -webkit-box-orient: vertical;

        ::v-deep .keyword-highlight {
          background-color: #fff3cd;
          color: #856404;
          padding: 0 2px;
          border-radius: 2px;
          font-weight: 500;
        }
      }
    }

    .result-footer {
      .result-actions {
        display: flex;
        gap: 8px;
        justify-content: flex-end;
      }
    }
  }

  .pagination-container {
    display: flex;
    justify-content: center;
    margin-top: 30px;
  }

  // 内容详情对话框样式
  .content-detail {
    .detail-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 16px;
      padding-bottom: 12px;
      border-bottom: 1px solid #e4e7ed;

      h3 {
        margin: 0;
        color: #303133;
        font-size: 18px;
        flex: 1;
      }

      .detail-tags {
        flex-shrink: 0;
      }
    }

    .detail-content {
      .content-text-full {
        font-size: 14px;
        color: #606266;
        line-height: 1.8;
        word-break: break-word;
        white-space: pre-wrap;

        ::v-deep .keyword-highlight {
          background-color: #fff3cd;
          color: #856404;
          padding: 1px 3px;
          border-radius: 3px;
          font-weight: 500;
        }
      }
    }
  }
}

@media (max-width: 768px) {
  .resource-list {
    .knowledge-results-container {
      max-height: 80vh;
      padding-right: 4px;

      &::-webkit-scrollbar {
        width: 6px;
      }
    }

    .knowledge-result-card {
      .result-header {
        .result-title-container {
          flex-direction: column;
          gap: 8px;

          .result-meta-tags {
            align-self: flex-start;
          }
        }
      }

      .result-footer {
        .result-actions {
          flex-wrap: wrap;
        }
      }
    }

    .content-detail {
      .detail-header {
        flex-direction: column;
        gap: 12px;

        .detail-tags {
          align-self: flex-start;
        }
      }
    }
  }
}
</style>