<template>
  <div class="segmentation-config">
    <div class="segmentation-layout">
      <!-- 左侧：配置区域 -->
      <div class="config-panel">
        <div class="config-section">
          <h5 class="section-title">分段设置</h5>
          <div class="segmentation-methods">
            <div
              class="method-card"
              :class="{ active: localConfig.document_mode === 'normal' }"
              @click="localConfig.document_mode = 'normal'"
            >
              <div class="method-icon">
                <i class="el-icon-s-grid"></i>
              </div>
              <div class="method-info">
                <h4>通用分段</h4>
                <p>按照指定分隔符和长度进行文本分段</p>
              </div>
            </div>
            <div
              class="method-card"
              :class="{ active: localConfig.document_mode === 'hierarchical' }"
              @click="localConfig.document_mode = 'hierarchical'"
            >
              <div class="method-icon">
                <i class="el-icon-document-copy"></i>
              </div>
              <div class="method-info">
                <h4>父子分段</h4>
                <p>父块作为上下文，子块用于检索</p>
              </div>
            </div>
          </div>
        </div>

        <!-- 通用分段参数 -->
        <div v-if="localConfig.document_mode === 'normal'" class="config-section">
          <div class="param-row">
            <div class="param-item">
              <label>分段分隔符</label>
              <el-input
                v-model="localConfig.segmentation.segment_identifier"
                placeholder="\n\n"
              />
              <span class="param-desc">用于分段识别的分隔符</span>
            </div>
            <div class="param-item">
              <label>最大分段长度</label>
              <el-input-number
                v-model.number="localConfig.segmentation.max_segment_length"
                :min="50"
                :max="4000"
                :step="10"
                placeholder="1024"
              />
            </div>
            <div class="param-item">
              <label>分段重叠长度</label>
              <el-input-number
                v-model.number="localConfig.segmentation.segment_overlap"
                :min="0"
                :max="500"
                :step="10"
                placeholder="50"
              />
            </div>
          </div>
        </div>

        <!-- 父子分段参数 -->
        <div v-if="localConfig.document_mode === 'hierarchical'" class="config-section">
          <div class="subsection">
            <h6 class="subsection-title">父块作为上下文</h6>
            <div class="parent-context-options">
              <div
                class="option-card"
                :class="{ active: localConfig.parent_context_mode === 'paragraph' }"
                @click="localConfig.parent_context_mode = 'paragraph'"
              >
                <i class="el-icon-document"></i>
                <span>段落模式</span>
              </div>
              <div
                class="option-card"
                :class="{ active: localConfig.parent_context_mode === 'fullText' }"
                @click="localConfig.parent_context_mode = 'fullText'"
              >
                <i class="el-icon-document"></i>
                <span>全文模式</span>
              </div>
            </div>
            <div v-if="localConfig.parent_context_mode === 'paragraph'" class="param-row">
              <div class="param-item">
                <label>父块分隔符</label>
                <el-input
                  v-model="localConfig.segmentation.segment_identifier"
                  placeholder="\n\n"
                  size="small"
                />
              </div>
              <div class="param-item">
                <label>父块最大长度</label>
                <el-input-number
                  v-model.number="localConfig.segmentation.max_segment_length"
                  :min="200"
                  :max="8000"
                  :step="10"
                  placeholder="1024"
                  size="small"
                />
              </div>
            </div>
          </div>

          <div class="subsection">
            <h6 class="subsection-title">子块用于检索</h6>
            <div class="param-row">
              <div class="param-item">
                <label>子块分隔符</label>
                <el-input
                  v-model="localConfig.sub_segmentation.segment_identifier"
                  placeholder="\n"
                  size="small"
                />
              </div>
              <div class="param-item">
                <label>子块最大长度</label>
                <el-input-number
                  v-model.number="localConfig.sub_segmentation.max_segment_length"
                  :min="50"
                  :max="4000"
                  :step="10"
                  placeholder="512"
                  size="small"
                />
              </div>
            </div>
          </div>
        </div>

        <!-- 文本预处理规则 -->
        <div class="config-section">
          <h5 class="section-title">文本预处理规则</h5>
          <div class="preprocessing-rules">
            <el-checkbox v-model="localConfig.preprocessing_rules.replace_consecutive_whitespace">
              替换连续的空白字符
            </el-checkbox>
            <el-checkbox v-model="localConfig.preprocessing_rules.remove_urls_and_emails">
              移除URL和电子邮箱地址
            </el-checkbox>
          </div>
        </div>

        <!-- 预览按钮 -->
        <div v-if="showPreview" class="preview-section">
          <el-button
            type="primary"
            :loading="previewLoading"
            @click="handlePreviewSegments"
            icon="el-icon-view"
          >
            预览分段效果
          </el-button>
        </div>
      </div>

      <!-- 右侧：预览区域 -->
      <div v-if="showPreview" class="preview-panel">
        <div class="preview-header">
          <h5>分段预览</h5>
          <div v-if="previewResults.fileResults.length" class="file-selector">
            <el-select v-model="previewFileIndex" placeholder="选择文件">
              <el-option
                v-for="(file, index) in previewResults.fileResults"
                :key="index"
                :label="file.fileName"
                :value="index"
              />
            </el-select>
            <el-badge :value="activePreviewFile?.segmentCount + ' 个分段'" />
          </div>
        </div>

        <!-- 预览内容 -->
        <div class="preview-content">
          <!-- 空状态 -->
          <div v-if="!previewLoading && !previewResults.fileResults.length" class="empty-preview">
            <i class="el-icon-view"></i>
            <p>点击"预览分段效果"查看分段结果</p>
          </div>

          <!-- 加载状态 -->
          <div v-if="previewLoading" class="loading-preview">
            <div v-for="i in 5" :key="i" class="skeleton-item">
              <el-skeleton animated>
                <template #template>
                  <div class="skeleton-header">
                    <el-skeleton-item variant="circle" style="width: 20px; height: 20px" />
                    <el-skeleton-item variant="text" style="width: 80px" />
                  </div>
                  <div class="skeleton-content">
                    <el-skeleton-item variant="text" style="width: 100%" />
                    <el-skeleton-item variant="text" style="width: 90%" />
                  </div>
                </template>
              </el-skeleton>
            </div>
          </div>

          <!-- 预览结果 -->
          <div v-if="!previewLoading && previewResults.fileResults.length" class="preview-results">
            <div
              v-for="(segment, index) in activePreviewFile?.segments"
              :key="index"
              class="segment-item"
              :class="{ 'has-children': segment.children && segment.children.length > 0 }"
            >
              <!-- 父分段 -->
              <div class="parent-segment">
                <div class="segment-header">
                  <i class="el-icon-menu"></i>
                  <span>
                    {{ segment.children && segment.children.length > 0 ? '父分段' : '分段' }} #{{ index + 1 }}
                  </span>
                  <el-tag v-if="segment.children && segment.children.length > 0" size="mini" type="info">
                    {{ segment.children.length }} 个子分段
                  </el-tag>
                  <span class="segment-length">{{ segment.content.length }} 字符</span>
                </div>
                <div class="segment-content">{{ segment.content }}</div>
              </div>

              <!-- 子分段 -->
              <div v-if="segment.children && segment.children.length > 0" class="children-segments">
                <div class="children-header">
                  <i class="el-icon-branch"></i>
                  <span>子分段列表</span>
                </div>
                <div
                  v-for="(child, childIndex) in segment.children"
                  :key="childIndex"
                  class="child-segment-item"
                >
                  <div class="child-segment-header">
                    <i class="el-icon-document"></i>
                    <span>子分段 #{{ childIndex + 1 }}</span>
                    <span class="segment-length">{{ child.content.length }} 字符</span>
                  </div>
                  <div class="child-segment-content">{{ child.content }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { preview_segments, preview_segments_file } from "@shared/request/requestBase";

export default {
  name: "SegmentationConfigPanel",
  props: {
    // 配置对象（支持 v-model）
    config: {
      type: Object,
      required: true,
    },
    // 文档ID列表（用于预览 - 旧接口）
    docIds: {
      type: Array,
      default: () => [],
    },
    // 文件列表（用于预览 - 新接口）
    files: {
      type: Array,
      default: () => [],
    },
    // 空间名称（用于预览）
    spaceName: {
      type: String,
      default: "",
    },
    // 是否显示预览区域
    showPreview: {
      type: Boolean,
      default: true,
    },
  },
  data() {
    return {
      localConfig: this.getDefaultConfig(),
      previewLoading: false,
      previewFileIndex: 0,
      previewResults: {
        totalSegments: 0,
        fileResults: [],
        processingTime: 0,
        processedFiles: 0,
      },
    };
  },
  computed: {
    activePreviewFile() {
      return this.previewResults.fileResults[this.previewFileIndex];
    },
  },
  created() {
    // 初始化时合并传入的配置
    if (this.config) {
      this.localConfig = { ...this.getDefaultConfig(), ...this.config };
    }
  },
  watch: {
    localConfig: {
      handler(newVal) {
        this.$emit("update:config", newVal);
      },
      deep: true,
    },
    // 监听配置变化，清空预览缓存
    'localConfig.document_mode'() {
      this.clearPreviewCache();
    },
    'localConfig.segmentation': {
      handler() {
        this.clearPreviewCache();
      },
      deep: true,
    },
  },
  methods: {
    // 获取默认配置
    getDefaultConfig() {
      return {
        document_mode: 'normal',
        parent_context_mode: 'paragraph',
        segmentation: {
          segment_identifier: '\n\n',
          max_segment_length: 1024,
          segment_overlap: 50,
        },
        sub_segmentation: {
          segment_identifier: '\n',
          max_segment_length: 512,
        },
        preprocessing_rules: {
          replace_consecutive_whitespace: true,
          remove_urls_and_emails: true,
        },
      };
    },
    // 清空预览缓存
    clearPreviewCache() {
      this.previewResults = {
        totalSegments: 0,
        fileResults: [],
        processingTime: 0,
        processedFiles: 0,
      };
      this.previewFileIndex = 0;
    },
    // 预览分段效果
    async handlePreviewSegments() {
      // 优先使用文件预览（新接口）
      if (this.files && this.files.length > 0) {
        return this.handleFilePreview();
      }

      // 回退到 doc_ids 预览（旧接口）
      if (this.docIds && this.docIds.length > 0) {
        return this.handleDocIdsPreview();
      }

      this.$message.warning('请先上传文件或选择文档');
    },

    // 使用文件预览（新接口 - fileloader 服务）
    async handleFilePreview() {
      this.previewLoading = true;
      const results = [];

      try {
        // 为每个文件调用预览接口
        for (let i = 0; i < this.files.length; i++) {
          const file = this.files[i];

          try {
            const response = await preview_segments_file(file, this.localConfig);

            // 新接口返回格式：{ file_name, total_segments, segments, processing_time }
            const result = response.data;

            // 转换为统一格式
            results.push({
              fileId: `file_${i}`,
              fileName: result.file_name || file.name,
              segmentCount: result.total_segments || 0,
              segments: this.transformNewSegments(result.segments || []),
            });
          } catch (error) {
            console.error(`文件 ${file.name} 预览失败:`, error);
            this.$message.error(`文件 ${file.name} 预览失败`);
          }
        }

        if (results.length > 0) {
          // 设置预览结果
          this.previewResults = {
            totalSegments: results.reduce((sum, r) => sum + r.segmentCount, 0),
            processedFiles: results.length,
            processingTime: 0,
            fileResults: results,
          };
          this.previewFileIndex = 0;

          this.$message.success(`预览成功！共处理 ${results.length} 个文件，生成 ${this.previewResults.totalSegments} 个分段`);
          this.$emit('preview-success', this.previewResults);
        } else {
          this.$message.error('所有文件预览失败');
        }
      } catch (error) {
        console.error('预览分段失败:', error);
        this.$message.error('预览分段失败，请稍后重试');
        this.$emit('preview-error', error);
      } finally {
        this.previewLoading = false;
      }
    },

    // 转换新接口的分段格式
    transformNewSegments(segments) {
      return segments.map(seg => {
        // 如果有 children，说明是父子分段模式
        if (seg.children && seg.children.length > 0) {
          return {
            content: seg.content,
            children: seg.children.map(child => ({
              content: child.content
            }))
          };
        }
        // 否则是普通分段模式
        return {
          content: seg.content
        };
      });
    },

    // 使用 doc_ids 预览（旧接口 - orientgpt 后端）
    async handleDocIdsPreview() {
      this.previewLoading = true;
      try {
        const response = await preview_segments({
          doc_ids: this.docIds,
          space_name: this.spaceName,
          config: this.localConfig,
        });

        const result = response.data;

        if (result && result.success) {
          // 转换后端返回的下划线命名为驼峰命名
          this.previewResults = {
            totalSegments: result.data.total_segments || 0,
            processedFiles: result.data.processed_files || 0,
            processingTime: result.data.processing_time || 0,
            fileResults: (result.data.file_results || []).map(file => ({
              fileId: file.file_id,
              fileName: file.file_name,
              segmentCount: file.segment_count,
              segments: file.segments || [],
            })),
          };
          this.previewFileIndex = 0;

          // 显示成功消息
          const fileCount = this.previewResults.fileResults.length;
          const segmentCount = this.previewResults.totalSegments;
          this.$message.success(`预览成功！共处理 ${fileCount} 个文件，生成 ${segmentCount} 个分段`);

          this.$emit('preview-success', this.previewResults);
        } else {
          const errorMsg = result?.err_msg || result?.message || '未知错误';
          console.error('预览失败:', errorMsg);
          this.$message.error('预览失败：' + errorMsg);
          this.$emit('preview-error', errorMsg);
        }
      } catch (error) {
        console.error('预览分段失败:', error);
        this.$message.error('预览分段失败，请稍后重试');
        this.$emit('preview-error', error);
      } finally {
        this.previewLoading = false;
      }
    },
    // 重置配置
    resetConfig() {
      this.localConfig = this.getDefaultConfig();
      this.clearPreviewCache();
    },
  },
};
</script>

<style lang="scss" scoped>
.segmentation-config {
  .segmentation-layout {
    display: flex;
    gap: 20px;
    height: 80%;

    @media screen and (max-width: 900px) {
      flex-direction: column;
      height: auto;
    }

    .config-panel {
      flex: 1;
      overflow-y: auto;
      padding-right: 10px;

      .config-section {
        margin-bottom: 24px;

        .section-title {
          font-size: 14px;
          font-weight: 600;
          color: #333;
          margin-bottom: 12px;
        }

        .subsection {
          margin-bottom: 20px;

          .subsection-title {
            font-size: 12px;
            font-weight: 500;
            color: #666;
            margin-bottom: 10px;
            display: flex;
            align-items: center;

            i {
              margin-right: 6px;
            }
          }
        }
      }

      .segmentation-methods {
        .method-card {
          border: 1px solid #dcdfe6;
          border-radius: 6px;
          padding: 12px;
          margin-bottom: 10px;
          cursor: pointer;
          transition: all 0.3s;
          display: flex;
          align-items: center;

          &:hover {
            border-color: #38bdd0;
            box-shadow: 0 2px 8px rgba(56, 189, 208, 0.1);
          }

          &.active {
            border-color: #38bdd0;
            background-color: #f0f9fa;
          }

          .method-icon {
            margin-right: 12px;
            i {
              font-size: 18px;
              color: #38bdd0;
            }
          }

          .method-info {
            h4 {
              font-size: 14px;
              font-weight: 500;
              color: #333;
              margin-bottom: 4px;
            }

            p {
              font-size: 12px;
              color: #666;
              margin: 0;
            }
          }
        }
      }

      .param-row {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 16px;

        @media screen and (max-width: 1200px) {
          grid-template-columns: repeat(2, 1fr);
        }

        @media screen and (max-width: 800px) {
          grid-template-columns: 1fr;
        }

        .param-item {
          label {
            display: block;
            font-size: 12px;
            color: #666;
            margin-bottom: 6px;
            font-weight: 500;
          }

          .param-desc {
            display: block;
            font-size: 11px;
            color: #999;
            margin-top: 4px;
          }
        }
      }

      .parent-context-options {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 10px;
        margin-bottom: 16px;

        .option-card {
          border: 1px solid #dcdfe6;
          border-radius: 4px;
          padding: 10px;
          cursor: pointer;
          transition: all 0.3s;
          display: flex;
          align-items: center;

          &:hover {
            border-color: #38bdd0;
          }

          &.active {
            border-color: #38bdd0;
            background-color: #f0f9fa;
          }

          i {
            margin-right: 8px;
            font-size: 14px;
            color: #38bdd0;
          }

          span {
            font-size: 12px;
            color: #333;
          }
        }
      }

      .preprocessing-rules {
        .el-checkbox {
          display: block;
          margin-bottom: 8px;

          &:last-child {
            margin-bottom: 0;
          }
        }
      }

      .preview-section {
        margin-top: 24px;
        padding-top: 16px;
        border-top: 1px solid #ebeef5;
      }
    }

    .preview-panel {
      flex: 1;
      border: 1px solid #dcdfe6;
      border-radius: 6px;
      overflow: hidden;
      display: flex;
      flex-direction: column;

      @media screen and (max-width: 900px) {
        margin-top: 20px;
        min-height: 400px;
      }

      .preview-header {
        padding: 12px 16px;
        background-color: #f5f7fa;
        border-bottom: 1px solid #dcdfe6;
        display: flex;
        justify-content: space-between;
        align-items: center;

        h5 {
          margin: 0;
          font-size: 14px;
          font-weight: 600;
          color: #333;
        }

        .file-selector {
          display: flex;
          align-items: center;
          gap: 8px;

          .el-select {
            width: 200px;
          }
        }
      }

      .preview-content {
        flex: 1;
        overflow-y: auto;
        padding: 16px;

        .empty-preview {
          height: 100%;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          color: #999;

          i {
            font-size: 48px;
            margin-bottom: 16px;
          }

          p {
            margin: 0;
            font-size: 14px;
          }
        }

        .loading-preview {
          .skeleton-item {
            margin-bottom: 20px;

            .skeleton-header {
              display: flex;
              align-items: center;
              margin-bottom: 12px;
              gap: 8px;
            }

            .skeleton-content {
              display: flex;
              flex-direction: column;
              gap: 8px;
            }
          }
        }

        .preview-results {
          .segment-item {
            margin-bottom: 24px;
            padding-bottom: 24px;
            border-bottom: 1px solid #ebeef5;

            &:last-child {
              border-bottom: none;
              margin-bottom: 0;
              padding-bottom: 0;
            }

            // 有子分段的父分段样式
            &.has-children {
              background-color: #fafbfc;
              border: 1px solid #e1e4e8;
              border-radius: 8px;
              padding: 16px;
              margin-bottom: 28px;
            }

            .parent-segment {
              .segment-header {
                display: flex;
                align-items: center;
                margin-bottom: 10px;
                gap: 8px;

                i {
                  font-size: 16px;
                  color: #38bdd0;
                }

                span {
                  font-size: 13px;
                  font-weight: 500;
                  color: #333;
                }

                .el-tag {
                  margin-left: 8px;
                }

                .segment-length {
                  margin-left: auto;
                  color: #999;
                  font-weight: 400;
                }
              }

              .segment-content {
                background-color: #f0f9fa;
                border: 2px solid #38bdd0;
                border-radius: 6px;
                padding: 14px;
                font-size: 12px;
                line-height: 1.7;
                color: #333;
                white-space: pre-wrap;
                max-height: 200px;
                overflow-y: auto;
              }
            }

            // 子分段容器
            .children-segments {
              margin-top: 16px;
              padding-left: 12px;
              border-left: 3px solid #d0ebf0;

              .children-header {
                display: flex;
                align-items: center;
                gap: 6px;
                margin-bottom: 12px;
                padding-left: 8px;

                i {
                  font-size: 14px;
                  color: #67c23a;
                }

                span {
                  font-size: 12px;
                  font-weight: 500;
                  color: #666;
                }
              }

              .child-segment-item {
                margin-bottom: 12px;
                margin-left: 16px;

                &:last-child {
                  margin-bottom: 0;
                }

                .child-segment-header {
                  display: flex;
                  align-items: center;
                  margin-bottom: 6px;
                  gap: 6px;

                  i {
                    font-size: 12px;
                    color: #67c23a;
                  }

                  span {
                    font-size: 11px;
                    color: #666;
                  }

                  .segment-length {
                    margin-left: auto;
                    color: #999;
                    font-size: 11px;
                  }
                }

                .child-segment-content {
                  background-color: #ffffff;
                  border: 1px solid #e8f4e8;
                  border-left: 3px solid #67c23a;
                  border-radius: 4px;
                  padding: 10px;
                  font-size: 11px;
                  line-height: 1.6;
                  color: #555;
                  white-space: pre-wrap;
                }
              }
            }

            // 无子分段的普通分段样式
            &:not(.has-children) {
              .segment-header {
                display: flex;
                align-items: center;
                margin-bottom: 8px;
                gap: 8px;

                i {
                  font-size: 14px;
                  color: #666;
                }

                span {
                  font-size: 12px;
                  color: #666;
                }

                .segment-length {
                  margin-left: auto;
                  color: #999;
                }
              }

              .segment-content {
                background-color: #f9f9f9;
                border: 1px solid #ebeef5;
                border-radius: 4px;
                padding: 12px;
                font-size: 12px;
                line-height: 1.6;
                color: #333;
                white-space: pre-wrap;
              }
            }
          }
        }
      }
    }
  }
}
</style>
