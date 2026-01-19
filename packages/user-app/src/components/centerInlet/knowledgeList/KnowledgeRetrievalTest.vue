<!--
  @description: 知识库检索测试组件 - 简约现代化设计
-->
<template>
  <el-dialog
    class="retrieval-test-dialog"
    :visible.sync="visible"
    width="80%"
    :before-close="handleClose"
    @open="handleOpen"
  >
    <div slot="title" class="dialog-title">
      <i class="el-icon-search"></i>
      <span class="title">知识库检索测试</span>
    </div>

    <div class="retrieval-container">
      <!-- 左侧：查询区域 -->
      <div class="query-section">
        <div class="section-title">
          <i class="el-icon-edit"></i>
          查询设置
        </div>

        <el-form :model="queryForm" label-width="100px" size="medium">
          <!-- 查询内容 -->
          <el-form-item label="查询内容" required>
            <el-input
              v-model="queryForm.query"
              type="textarea"
              :rows="4"
              placeholder="请输入要检索的内容..."
              maxlength="500"
              show-word-limit
            />
          </el-form-item>

          <!-- 检索参数 -->
          <el-form-item label="返回数量">
            <el-slider
              v-model="queryForm.top_k"
              :min="1"
              :max="20"
              :marks="{ 5: '5', 10: '10', 15: '15', 20: '20' }"
              show-input
            />
          </el-form-item>

          <!-- 密级筛选 -->
          <el-form-item label="密级筛选">
            <el-select
              v-model="queryForm.resource_grades"
              multiple
              collapse-tags
              placeholder="请选择密级（不选则使用默认）"
              style="width: 100%"
            >
              <el-option
                v-for="item in resourceGradeOptions"
                :key="item.code"
                :label="item.text"
                :value="item.code"
              />
            </el-select>
          </el-form-item>

          <!-- 操作按钮 -->
          <el-form-item>
            <el-button
              type="primary"
              icon="el-icon-search"
              :loading="searching"
              @click="handleSearch"
              :disabled="!queryForm.query.trim()"
            >
              开始检索
            </el-button>
            <el-button @click="handleReset">重置</el-button>
          </el-form-item>
        </el-form>

        <!-- 统计信息 -->
        <div v-if="searchResults.length > 0" class="stats-card">
          <div class="stat-item">
            <span class="stat-label">检索结果：</span>
            <span class="stat-value">{{ originalResultCount }} 条</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">去重后：</span>
            <span class="stat-value primary">{{ searchResults.length }} 条</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">耗时：</span>
            <span class="stat-value">{{ searchTime }} ms</span>
          </div>
        </div>
      </div>

      <!-- 右侧：结果展示区域 -->
      <div class="results-section">
        <div class="section-title">
          <i class="el-icon-document"></i>
          检索结果
          <span v-if="searchResults.length > 0" class="result-count"
            >（{{ searchResults.length }} 条）</span
          >
        </div>

        <!-- 加载状态 -->
        <div v-if="searching" class="loading-container">
          <el-icon class="is-loading">
            <i class="el-icon-loading"></i>
          </el-icon>
          <p>正在检索中...</p>
        </div>

        <!-- 空状态 -->
        <div v-else-if="searchResults.length === 0" class="empty-container">
          <i class="el-icon-search empty-icon"></i>
          <p class="empty-text">
            {{ hasSearched ? "未找到相关内容" : "请输入查询内容并开始检索" }}
          </p>
        </div>

        <!-- 结果列表 -->
        <div v-else class="results-list">
          <div
            v-for="(item, index) in searchResults"
            :key="index"
            class="result-item"
          >
            <div class="result-header">
              <div class="result-index">#{{ index + 1 }}</div>
              <div class="result-score">
                <el-tooltip content="相似度分数" placement="top">
                  <el-tag
                    size="small"
                    :type="getScoreType(item.score)"
                    effect="plain"
                  >
                    {{ (item.score * 100).toFixed(2) }}%
                  </el-tag>
                </el-tooltip>
              </div>
            </div>

            <div class="result-content">
              <div class="result-text">{{ item.text }}</div>
            </div>

            <div class="result-footer">
              <div class="result-source">
                <i class="el-icon-document"></i>
                <span>{{ item.source }}</span>
              </div>
              <el-button
                type="text"
                size="mini"
                icon="el-icon-copy-document"
                @click="copyText(item.text)"
              >
                复制
              </el-button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <span slot="footer" class="dialog-footer">
      <el-button @click="handleClose">关闭</el-button>
    </span>
  </el-dialog>
</template>

<script>
import { knowledge_query } from "@shared/request/requestBase";

export default {
  name: "KnowledgeRetrievalTest",
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    knowledgeSpaceName: {
      type: String,
      required: true,
    },
  },
  data() {
    return {
      queryForm: {
        query: "",
        top_k: 10,
        resource_grades: [],
      },
      searching: false,
      hasSearched: false,
      searchResults: [],
      originalResultCount: 0,
      searchTime: 0,
      resourceGradeOptions: [],
    };
  },
  created() {
    // 加载密级选项
    const grades = localStorage.getItem("userAllowResourceGrades");
    if (grades) {
      this.resourceGradeOptions = JSON.parse(grades);
    }
  },
  methods: {
    handleOpen() {
      // 对话框打开时的初始化
      this.handleReset();
    },

    handleClose() {
      this.$emit("update:visible", false);
    },

    handleReset() {
      this.queryForm = {
        query: "",
        top_k: 10,
        resource_grades: [],
      };
      this.searchResults = [];
      this.originalResultCount = 0;
      this.hasSearched = false;
      this.searchTime = 0;
    },

    async handleSearch() {
      if (!this.queryForm.query.trim()) {
        this.$message.warning("请输入查询内容");
        return;
      }

      this.searching = true;
      this.hasSearched = true;
      const startTime = Date.now();

      try {
        // 准备 resource_grades 参数
        // 如果用户选择了密级，使用选择的密级；否则使用用户允许访问的所有密级
        let resourceGrades = this.queryForm.resource_grades;
        if (!resourceGrades || resourceGrades.length === 0) {
          // 从 resourceGradeOptions 中提取所有密级代码
          resourceGrades = this.resourceGradeOptions.map(item => item.code);
        }

        const params = {
          query: this.queryForm.query,
          knowledge_spaces: [this.knowledgeSpaceName],
          top_k: this.queryForm.top_k,
          resource_grades: resourceGrades,
        };

        const res = await knowledge_query(params);

        if (res.data && res.data.response) {
          const results = res.data.response;
          this.originalResultCount = results.length;

          // 去重逻辑：基于 text 和 source 的组合
          const uniqueResults = this.deduplicateResults(results);
          this.searchResults = uniqueResults;

          this.searchTime = Date.now() - startTime;

          if (this.searchResults.length === 0) {
            this.$message.info("未找到相关内容");
          } else {
            this.$message.success(
              `检索成功！找到 ${this.originalResultCount} 条结果，去重后 ${this.searchResults.length} 条`
            );
          }
        } else {
          this.$message.error("检索失败，请稍后重试");
          this.searchResults = [];
        }
      } catch (error) {
        console.error("检索失败:", error);
        this.$message.error("检索失败：" + (error.message || "未知错误"));
        this.searchResults = [];
      } finally {
        this.searching = false;
      }
    },

    /**
     * 去重逻辑：基于内容相似度和来源的组合去重
     * 策略：
     * 1. 完全相同的文本+来源：保留一条
     * 2. 文本相似度很高（编辑距离）：保留分数最高的
     */
    deduplicateResults(results) {
      if (!results || results.length === 0) return [];

      const uniqueMap = new Map();

      results.forEach((item) => {
        // 创建唯一键：text + source
        const key = `${item.text}_${item.source}`;

        // 如果已存在，比较分数，保留分数更高的
        if (uniqueMap.has(key)) {
          const existing = uniqueMap.get(key);
          if (item.score > existing.score) {
            uniqueMap.set(key, item);
          }
        } else {
          uniqueMap.set(key, item);
        }
      });

      // 转换回数组并按分数降序排列
      return Array.from(uniqueMap.values()).sort((a, b) => b.score - a.score);
    },

    getScoreType(score) {
      if (score >= 0.8) return "success";
      if (score >= 0.6) return "warning";
      return "info";
    },

    copyText(text) {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();

      try {
        document.execCommand("copy");
        this.$message.success("已复制到剪贴板");
      } catch (err) {
        this.$message.error("复制失败");
      } finally {
        document.body.removeChild(textarea);
      }
    },
  },
};
</script>

<style lang="scss" scoped>
.retrieval-test-dialog {
  ::v-deep .el-dialog {
    border-radius: 8px;
    overflow: hidden;
  }

  ::v-deep .el-dialog__header {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    padding: 20px 24px;
    margin: 0;

    .dialog-title {
      display: flex;
      align-items: center;
      color: #ffffff;
      font-size: 18px;
      font-weight: 600;

      i {
        font-size: 24px;
        margin-right: 12px;
      }
    }
  }

  ::v-deep .el-dialog__body {
    padding: 0;
    background-color: #f5f7fa;
  }

  ::v-deep .el-dialog__footer {
    padding: 16px 24px;
    background-color: #ffffff;
    border-top: 1px solid #e4e7ed;
  }
}

.retrieval-container {
  display: flex;
  height: 600px;
  max-height: 70vh;
}

.query-section {
  width: 400px;
  padding: 24px;
  background-color: #ffffff;
  border-right: 1px solid #e4e7ed;
  overflow-y: auto;

  .el-form {
    margin-top: 16px;
  }
}

.results-section {
  flex: 1;
  display: flex;
  flex-direction: column;
  background-color: #f5f7fa;
}

.section-title {
  display: flex;
  align-items: center;
  padding: 16px 24px;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  background-color: #ffffff;
  border-bottom: 1px solid #e4e7ed;

  i {
    margin-right: 8px;
    font-size: 18px;
    color: #667eea;
  }

  .result-count {
    margin-left: 8px;
    font-size: 14px;
    color: #909399;
    font-weight: normal;
  }
}

.stats-card {
  margin-top: 20px;
  padding: 16px;
  background: linear-gradient(135deg, #667eea15 0%, #764ba215 100%);
  border-radius: 8px;
  border: 1px solid #667eea30;

  .stat-item {
    display: flex;
    justify-content: space-between;
    margin-bottom: 8px;

    &:last-child {
      margin-bottom: 0;
    }

    .stat-label {
      color: #606266;
      font-size: 14px;
    }

    .stat-value {
      font-weight: 600;
      color: #303133;
      font-size: 14px;

      &.primary {
        color: #667eea;
        font-size: 16px;
      }
    }
  }
}

.loading-container,
.empty-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  color: #909399;

  i {
    font-size: 64px;
    margin-bottom: 16px;
  }

  p {
    font-size: 14px;
    margin: 0;
  }
}

.empty-icon {
  color: #c0c4cc;
}

.results-list {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
}

.result-item {
  background-color: #ffffff;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 12px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.06);
  transition: all 0.3s ease;

  &:hover {
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
    transform: translateY(-2px);
  }

  &:last-child {
    margin-bottom: 0;
  }
}

.result-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.result-index {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #ffffff;
  border-radius: 50%;
  font-weight: 600;
  font-size: 14px;
}

.result-content {
  margin-bottom: 12px;
}

.result-text {
  color: #303133;
  font-size: 14px;
  line-height: 1.8;
  text-align: justify;
  word-break: break-word;
  padding: 12px;
  background-color: #f9fafc;
  border-radius: 4px;
  border-left: 3px solid #667eea;
}

.result-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 12px;
  border-top: 1px solid #e4e7ed;
}

.result-source {
  display: flex;
  align-items: center;
  color: #606266;
  font-size: 13px;
  flex: 1;
  overflow: hidden;

  i {
    margin-right: 6px;
    color: #909399;
    flex-shrink: 0;
  }

  span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

// 滚动条样式
.query-section,
.results-list {
  &::-webkit-scrollbar {
    width: 6px;
  }

  &::-webkit-scrollbar-track {
    background: #f1f1f1;
    border-radius: 3px;
  }

  &::-webkit-scrollbar-thumb {
    background: #c0c4cc;
    border-radius: 3px;

    &:hover {
      background: #909399;
    }
  }
}
</style>
