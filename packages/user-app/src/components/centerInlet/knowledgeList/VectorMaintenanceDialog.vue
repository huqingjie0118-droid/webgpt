<!--
  @description: 向量数据维护弹窗组件，用于维护和管理向量数据
-->
<template>
  <!-- 向量维护主对话框 -->
  <el-dialog
    :title="`${docInfo.doc_name} - 向量维护`"
    :visible.sync="dialogVisible"
    width="90%"
    top="5vh"
    :before-close="handleClose"
    class="vector-maintenance-dialog"
  >
    <div class="vector-maintenance-content">
      <!-- 搜索栏 -->
      <div class="search-bar">
        <el-input
          v-model="searchText"
          placeholder="搜索内容"
          style="width: 300px; margin-right: 10px"
          @input="handleSearch"
        >
          <template #prefix>
            <i class="el-icon-search"></i>
          </template>
        </el-input>
        <el-button @click="refreshData" icon="el-icon-refresh">
          刷新
        </el-button>
        <el-button @click="showRechunkDialog" type="warning" icon="el-icon-s-tools">
          重新分块
        </el-button>
        <span style="margin-left: 20px; color: #666">
          共 {{ total }} 条记录
        </span>
      </div>

      <!-- 向量数据表格 -->
      <el-table
        :data="vectorList"
        v-loading="loading"
        border
        stripe
        height="400"
        style="width: 100%; margin-top: 20px"
        :header-cell-style="{
          'text-align': 'center',
          background: '#FAFAFA',
        }"
      >
        <!-- ID列 -->
        <el-table-column
          prop="pk_id"
          label="ID"
          width="180"
          align="center"
          show-overflow-tooltip
        />
        
        <!-- 内容列 -->
        <el-table-column
          prop="content"
          label="内容"
          min-width="250"
          show-overflow-tooltip
        />
        
        <!-- 块内容列 -->
        <el-table-column
          prop="block_content"
          label="块内容"
          min-width="250"
          show-overflow-tooltip
        />
        
        <!-- 来源文件列 -->
        <el-table-column
          prop="metadata.source"
          label="来源文件"
          min-width="150"
          show-overflow-tooltip
        />
        
        <!-- 操作列 -->
        <el-table-column
          label="操作"
          width="100"
          align="center"
          fixed="right"
        >
          <template slot-scope="scope">
            <el-button
              size="mini"
              type="primary"
              @click="handleEdit(scope.row)"
            >
              编辑
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页组件 -->
      <div class="pagination">
        <el-pagination
          @current-change="handleCurrentChange"
          @size-change="handleSizeChange"
          :current-page="currentPage"
          :page-sizes="[10, 20, 50, 100]"
          :page-size="pageSize"
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
        />
      </div>
    </div>

    <!-- 编辑向量内容子对话框 -->
    <el-dialog
      title="编辑向量内容"
      :visible.sync="editDialogVisible"
      width="70%"
      :before-close="handleCloseEdit"
      append-to-body
    >
      <el-form :model="editForm" label-width="100px">
        <el-form-item label="ID">
          <el-input v-model="editForm.pk_id" disabled />
        </el-form-item>
        <el-form-item label="内容">
          <el-input
            v-model="editForm.content"
            type="textarea"
            :rows="6"
            placeholder="请输入内容"
          />
        </el-form-item>
        <el-form-item label="块内容">
          <el-input
            v-model="editForm.block_content"
            type="textarea"
            :rows="6"
            placeholder="请输入块内容"
          />
        </el-form-item>
      </el-form>
      
      <div slot="footer" class="dialog-footer">
        <el-button @click="handleCloseEdit">取 消</el-button>
        <el-button type="primary" @click="handleSave" :loading="saving">
          确 定
        </el-button>
      </div>
    </el-dialog>

    <!-- 重新分块配置弹窗 -->
    <el-dialog
      title="重新分块配置"
      :visible.sync="rechunkDialogVisible"
      width="90%"
      top="5vh"
      :before-close="handleCloseRechunk"
      append-to-body
    >
      <!-- 使用独立的分段配置组件 -->
      <segmentation-config-panel
        ref="segmentationPanel"
        :config.sync="rechunkConfig"
        :doc-ids="[docInfo.id]"
        :space-name="vectorName"
        :show-preview="true"
      />

      <div slot="footer" class="dialog-footer">
        <el-button @click="handleCloseRechunk">取 消</el-button>
        <el-button @click="resetRechunkForm" icon="el-icon-refresh">重 置</el-button>
        <el-button type="primary" @click="handleRechunk" :loading="rechunking">
          开始重新分块
        </el-button>
      </div>
    </el-dialog>

    <!-- 主对话框底部操作按钮 -->
    <div slot="footer" class="dialog-footer">
      <el-button @click="handleClose">关 闭</el-button>
    </div>
  </el-dialog>
</template>

<script>
import { queryVectors, updateVector, rechunkVectors } from "@shared/api/System/Vector/index";
import SegmentationConfigPanel from "@/components/common/SegmentationConfigPanel.vue";

export default {
  name: "VectorMaintenanceDialog",
  components: {
    SegmentationConfigPanel,
  },
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    docInfo: {
      type: Object,
      default: () => ({}),
    },
    vectorName: {
      type: String,
      default: "",
    },
  },
  data() {
    return {
      vectorList: [],
      loading: false,
      saving: false,
      currentPage: 1,
      pageSize: 20,
      total: 0,
      searchText: "",
      searchTimer: null,
      editDialogVisible: false,
      editForm: {
        pk_id: "",
        content: "",
        block_content: "",
      },
      rechunkDialogVisible: false,
      rechunking: false,
      // 重新分块配置（使用新的配置格式）
      rechunkConfig: {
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
      },
    };
  },
  computed: {
    dialogVisible: {
      get() {
        return this.visible;
      },
      set(val) {
        this.$emit("update:visible", val);
      },
    },
  },
  watch: {
    visible(newVal) {
      if (newVal && this.docInfo.file_id) {
        this.resetData();
        this.loadVectorData();
      }
    },
  },
  methods: {
    resetData() {
      this.currentPage = 1;
      this.searchText = "";
      this.vectorList = [];
      this.total = 0;
    },

    async loadVectorData() {
      if (!this.docInfo.file_id) return;
      
      this.loading = true;
      try {
        const queryData = {
          file_id: this.docInfo.file_id,
          vector_name: this.vectorName,
          page: this.currentPage,
          limit: this.pageSize,
        };
        
        if (this.searchText.trim()) {
          queryData.keyword = this.searchText.trim();
        }

        const response = await queryVectors(queryData);
        if (response.data.success) {
          this.vectorList = response.data.data.items || [];
          this.total = response.data.data.total || 0;
        } else {
          this.$message.error(response.data.message || "数据加载失败");
        }
      } catch (error) {
        this.$message.error("数据加载失败：" + error.message);
        console.error("Load vector data error:", error);
      } finally {
        this.loading = false;
      }
    },
    
    handleSearch() {
      if (this.searchTimer) {
        clearTimeout(this.searchTimer);
      }
      this.searchTimer = setTimeout(() => {
        this.currentPage = 1;
        this.loadVectorData();
      }, 500);
    },
    
    refreshData() {
      this.resetData();
      this.loadVectorData();
    },
    
    handleCurrentChange(page) {
      this.currentPage = page;
      this.loadVectorData();
    },
    
    handleSizeChange(size) {
      this.pageSize = size;
      this.currentPage = 1;
      this.loadVectorData();
    },
    
    handleEdit(row) {
      this.editForm = {
        pk_id: row.pk_id,
        content: row.content || "",
        block_content: row.block_content || "",
      };
      this.editDialogVisible = true;
    },
    
    handleCloseEdit() {
      this.editDialogVisible = false;
      this.editForm = {
        pk_id: "",
        content: "",
        block_content: "",
      };
    },
    
    async handleSave() {
      if (!this.editForm.content.trim() && !this.editForm.block_content.trim()) {
        this.$message.warning("内容和块内容不能同时为空");
        return;
      }
      
      this.saving = true;
      try {
        const updateData = {
          id: this.editForm.pk_id, // API需要id字段，但我们传递pk_id的值
          pk_id: this.editForm.pk_id, // API同时需要pk_id字段
          vector_name: this.vectorName, // API需要vector_name字段
          content: this.editForm.content,
          block_content: this.editForm.block_content,
        };
        
        const response = await updateVector(updateData);
        if (response.data.success) {
          this.$message.success("更新成功");
          this.handleCloseEdit();
          this.loadVectorData();
        } else {
          this.$message.error(response.data.message || "更新失败");
        }
      } catch (error) {
        this.$message.error("更新失败：" + error.message);
        console.error("Update vector error:", error);
      } finally {
        this.saving = false;
      }
    },
    
    handleClose() {
      this.dialogVisible = false;
      this.handleCloseEdit(); // 关闭子对话框
      this.handleCloseRechunk(); // 关闭重新分块对话框
    },

    // 重新分块相关方法
    showRechunkDialog() {
      this.rechunkDialogVisible = true;
    },

    handleCloseRechunk() {
      this.rechunkDialogVisible = false;
      this.resetRechunkForm();
    },

    resetRechunkForm() {
      if (this.$refs.segmentationPanel) {
        this.$refs.segmentationPanel.resetConfig();
      }
    },

    async handleRechunk() {
      this.$confirm('重新分块将重新处理向量数据，此操作不可撤销，是否继续？', '确认操作', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }).then(async () => {
        this.rechunking = true;
        try {
          // 将新配置格式转换为后端API格式
          const rechunkData = {
            vector_name: this.vectorName,
            file_id: this.docInfo.file_id,
            doc_id: this.docInfo.id,  // 同时传递doc_id参数
            enable_preprocessing: true,
            remove_extra_spaces: this.rechunkConfig.preprocessing_rules.replace_consecutive_whitespace,
            remove_urls_emails: this.rechunkConfig.preprocessing_rules.remove_urls_and_emails,
          };

          // 根据文档模式确定策略
          if (this.rechunkConfig.document_mode === 'hierarchical') {
            // 父子分段模式
            rechunkData.strategy = 'parent_child';

            // 父块配置
            if (this.rechunkConfig.parent_context_mode === 'paragraph') {
              rechunkData.parent_separator = this.rechunkConfig.segmentation.segment_identifier;
              rechunkData.parent_chunk_size = this.rechunkConfig.segmentation.max_segment_length;
            }

            // 子块配置
            rechunkData.child_separator = this.rechunkConfig.sub_segmentation.segment_identifier;
            rechunkData.child_chunk_size = this.rechunkConfig.sub_segmentation.max_segment_length;
          } else {
            // 通用分段模式
            rechunkData.strategy = 'paragraph';
            rechunkData.parent_separator = this.rechunkConfig.segmentation.segment_identifier;
            rechunkData.parent_chunk_size = this.rechunkConfig.segmentation.max_segment_length;
          }

          const response = await rechunkVectors(rechunkData);
          if (response.data.success) {
            this.$message.success(`重新分块完成！处理了 ${response.data.data.processed_count} 条记录，创建 ${response.data.data.created_count} 条，更新 ${response.data.data.updated_count} 条，删除 ${response.data.data.deleted_count} 条`);
            this.handleCloseRechunk();
            this.loadVectorData(); // 重新加载数据
          } else {
            this.$message.error(response.data.message || "重新分块失败");
          }
        } catch (error) {
          this.$message.error("重新分块失败：" + error.message);
          console.error("Rechunk error:", error);
        } finally {
          this.rechunking = false;
        }
      }).catch(() => {
        // 用户取消操作
      });
    },
  },
  beforeDestroy() {
    if (this.searchTimer) {
      clearTimeout(this.searchTimer);
    }
  },
};
</script>

<style lang="scss" scoped>
.vector-maintenance-dialog {
  ::v-deep .el-dialog__body {
    padding: 10px 20px;
    max-height: 70vh;
    overflow: hidden;
  }
}

.vector-maintenance-content {
  .search-bar {
    display: flex;
    align-items: center;
    margin-bottom: 15px;
    padding: 10px;
    background-color: #f5f7fa;
    border-radius: 4px;
  }
  
  .pagination {
    margin-top: 15px;
    text-align: right;
  }
}

::v-deep .el-table {
  .cell {
    word-break: break-word;
  }
}

::v-deep .el-dialog__body {
  padding-top: 10px;
}
</style>