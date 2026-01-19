<!--
  @description: 多模态知识库 - 空间详情/文档管理页
  支持多模态文档上传、文档列表、状态显示
-->
<template>
  <div class="mkb-detail-container">
    <!-- 面包屑导航 -->
    <div class="mkb-breadcrumb">
      <el-breadcrumb separator="/">
        <el-breadcrumb-item :to="{ path: '/multimodalKB' }">
          <i class="el-icon-folder-opened"></i> 多模态知识库
        </el-breadcrumb-item>
        <el-breadcrumb-item>{{ spaceDisplayName || spaceName }}</el-breadcrumb-item>
      </el-breadcrumb>
    </div>

    <!-- 空间信息头部 -->
    <div class="space-header">
      <div class="space-info">
        <div class="space-icon" :style="spaceGradient">
          <i :class="spaceTypeIcon"></i>
        </div>
        <div class="space-meta">
          <h1>{{ spaceDisplayName || spaceName }}</h1>
          <p>{{ spaceDescription || '暂无描述' }}</p>
          <div class="space-tags">
            <el-tag size="small" :type="spaceTypeTag">{{ spaceTypeLabel }}</el-tag>
            <el-tag size="small" type="info">{{ secrecyLabel }}</el-tag>
          </div>
        </div>
      </div>
      <div class="space-actions">
        <el-button plain @click="openRetrievalTest">
          <i class="el-icon-search"></i> 检索测试
        </el-button>
        <el-button plain @click="viewKnowledgeGraph">
          <i class="el-icon-share"></i> 知识图谱
        </el-button>
        <el-button type="primary" @click="showUploadDialog">
          <i class="el-icon-upload2"></i> 上传文档
        </el-button>
      </div>
    </div>

    <!-- 内容统计卡片 -->
    <div class="content-overview">
      <div class="overview-card">
        <div class="card-icon text">
          <i class="el-icon-document"></i>
        </div>
        <div class="card-data">
          <span class="data-value">{{ stats.text_count }}</span>
          <span class="data-label">文本块</span>
        </div>
      </div>
      <div class="overview-card">
        <div class="card-icon image">
          <i class="el-icon-picture-outline"></i>
        </div>
        <div class="card-data">
          <span class="data-value">{{ stats.image_count }}</span>
          <span class="data-label">图片</span>
        </div>
      </div>
      <div class="overview-card">
        <div class="card-icon table">
          <i class="el-icon-s-grid"></i>
        </div>
        <div class="card-data">
          <span class="data-value">{{ stats.table_count }}</span>
          <span class="data-label">表格</span>
        </div>
      </div>
      <div class="overview-card">
        <div class="card-icon formula">
          <i class="el-icon-bangzhu"></i>
        </div>
        <div class="card-data">
          <span class="data-value">{{ stats.formula_count }}</span>
          <span class="data-label">公式</span>
        </div>
      </div>
      <div class="overview-card">
        <div class="card-icon entity">
          <i class="el-icon-connection"></i>
        </div>
        <div class="card-data">
          <span class="data-value">{{ stats.entity_count }}</span>
          <span class="data-label">实体</span>
        </div>
      </div>
      <div class="overview-card">
        <div class="card-icon vector">
          <i class="el-icon-data-line"></i>
        </div>
        <div class="card-data">
          <span class="data-value">{{ stats.vector_count }}</span>
          <span class="data-label">向量</span>
        </div>
      </div>
    </div>

    <!-- 工具栏 -->
    <div class="toolbar">
      <div class="toolbar-left">
        <el-input
          v-model="searchQuery"
          placeholder="搜索文档..."
          prefix-icon="el-icon-search"
          class="search-input"
          clearable
        />
        <el-select v-model="statusFilter" placeholder="状态筛选" clearable class="status-filter">
          <el-option label="全部状态" value="" />
          <el-option label="已完成" value="FINISHED" />
          <el-option label="处理中" value="PROCESSING" />
          <el-option label="待处理" value="PENDING" />
          <el-option label="失败" value="FAILED" />
        </el-select>
        <el-select v-model="typeFilter" placeholder="类型筛选" clearable class="type-filter">
          <el-option label="全部类型" value="" />
          <el-option label="PDF文档" value="pdf" />
          <el-option label="Word文档" value="docx" />
          <el-option label="图片" value="image" />
          <el-option label="Markdown" value="md" />
        </el-select>
      </div>
      <div class="toolbar-right">
        <el-button
          v-if="selectedDocs.length > 0"
          type="danger"
          plain
          @click="batchDelete"
        >
          <i class="el-icon-delete"></i> 删除 ({{ selectedDocs.length }})
        </el-button>
        <el-button
          v-if="selectedDocs.length > 0"
          plain
          @click="batchRetry"
        >
          <i class="el-icon-refresh"></i> 重试
        </el-button>
        <el-button icon="el-icon-refresh-left" @click="refreshList" circle />
      </div>
    </div>

    <!-- 文档列表 -->
    <div class="documents-section" v-loading="loading">
      <el-table
        ref="docTable"
        :data="filteredDocuments"
        @selection-change="handleSelectionChange"
        :header-cell-style="{ background: '#fafbfc', color: '#475569', fontWeight: '600' }"
        :row-class-name="getRowClassName"
        border
      >
        <el-table-column type="selection" width="50" align="center" />

        <el-table-column label="文档名称" min-width="280">
          <template slot-scope="{ row }">
            <div class="doc-name-cell">
              <div class="doc-type-icon" :class="getDocTypeClass(row.doc_type)">
                <i :class="getDocTypeIcon(row.doc_type)"></i>
              </div>
              <div class="doc-info">
                <span class="doc-name" :title="row.doc_name">{{ row.doc_name }}</span>
                <span class="doc-size">{{ formatFileSize(row.file_size) }}</span>
              </div>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="多模态内容" width="200" align="center">
          <template slot-scope="{ row }">
            <div class="multimodal-badges">
              <el-tooltip v-if="row.text_chunks > 0" content="文本块" placement="top">
                <span class="mm-badge text">
                  <i class="el-icon-document"></i> {{ row.text_chunks }}
                </span>
              </el-tooltip>
              <el-tooltip v-if="row.images > 0" content="图片" placement="top">
                <span class="mm-badge image">
                  <i class="el-icon-picture-outline"></i> {{ row.images }}
                </span>
              </el-tooltip>
              <el-tooltip v-if="row.tables > 0" content="表格" placement="top">
                <span class="mm-badge table">
                  <i class="el-icon-s-grid"></i> {{ row.tables }}
                </span>
              </el-tooltip>
              <el-tooltip v-if="row.formulas > 0" content="公式" placement="top">
                <span class="mm-badge formula">
                  <i class="el-icon-bangzhu"></i> {{ row.formulas }}
                </span>
              </el-tooltip>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="状态" width="130" align="center">
          <template slot-scope="{ row }">
            <div class="status-cell" :class="row.status.toLowerCase()">
              <span class="status-dot"></span>
              <span class="status-text">{{ getStatusLabel(row.status) }}</span>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="上传者" width="120" align="center" prop="uploader" />

        <el-table-column label="上传时间" width="160" align="center">
          <template slot-scope="{ row }">
            {{ formatDateTime(row.created_at) }}
          </template>
        </el-table-column>

        <el-table-column label="操作" width="220" align="center" fixed="right">
          <template slot-scope="{ row }">
            <div class="action-buttons">
              <el-tooltip content="预览" placement="top">
                <el-button type="text" icon="el-icon-view" @click="previewDoc(row)" />
              </el-tooltip>
              <el-tooltip content="下载" placement="top">
                <el-button type="text" icon="el-icon-download" @click="downloadDoc(row)" />
              </el-tooltip>
              <el-tooltip content="重试" placement="top">
                <el-button
                  type="text"
                  icon="el-icon-refresh"
                  @click="retryDoc(row)"
                  :disabled="row.status === 'RUNNING'"
                />
              </el-tooltip>
              <el-tooltip content="详情" placement="top">
                <el-button type="text" icon="el-icon-more" @click="showDocDetail(row)" />
              </el-tooltip>
              <el-tooltip content="权限设置" placement="top">
                <el-button type="text" icon="el-icon-set-up" @click="openDocVisibility(row)" />
              </el-tooltip>
              <el-tooltip content="删除" placement="top">
                <el-button
                  type="text"
                  icon="el-icon-delete"
                  class="delete-btn"
                  @click="deleteDoc(row)"
                />
              </el-tooltip>
            </div>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-wrapper">
        <el-pagination
          background
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
          :page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :current-page="currentPage"
          @current-change="handlePageChange"
          @size-change="handleSizeChange"
        />
      </div>
    </div>

    <!-- 上传对话框 -->
    <el-dialog
      :visible.sync="uploadDialogVisible"
      title=""
      width="640px"
      custom-class="mkb-upload-dialog"
      :close-on-click-modal="false"
    >
      <div class="upload-header">
        <div class="upload-icon">
          <i class="el-icon-upload"></i>
        </div>
        <h2>上传文档</h2>
        <p>支持 PDF、Word、Markdown、图片等多种格式</p>
      </div>

      <div class="upload-content">
        <el-upload
          ref="uploader"
          class="upload-area"
          drag
          action="#"
          :auto-upload="false"
          :on-change="handleFileChange"
          :on-remove="handleFileRemove"
          :file-list="uploadFiles"
          :accept="acceptTypes"
          multiple
        >
          <div class="upload-placeholder">
            <i class="el-icon-upload"></i>
            <div class="upload-text">
              <span>将文件拖到此处，或</span>
              <em>点击选择</em>
            </div>
            <p class="upload-hint">支持 PDF、DOCX、MD、PNG、JPG 等格式，单文件最大 50MB</p>
          </div>
        </el-upload>

        <!-- 上传设置 -->
        <div class="upload-settings">
          <el-form label-position="top">
            <el-form-item label="文档密级">
              <el-select v-model="uploadForm.secrecy" placeholder="选择密级" style="width: 100%">
                <el-option label="公开" value="PUBLIC" />
                <el-option label="内部" value="INTERNAL" />
                <el-option label="秘密" value="SECRET" />
                <el-option label="机密" value="CONFIDENTIAL" />
              </el-select>
            </el-form-item>
            <el-form-item label="处理选项">
              <el-checkbox-group v-model="uploadForm.options">
                <el-checkbox label="extract_images">提取图片</el-checkbox>
                <el-checkbox label="extract_tables">提取表格</el-checkbox>
                <el-checkbox label="extract_formulas">提取公式</el-checkbox>
                <el-checkbox label="build_graph">构建知识图谱</el-checkbox>
              </el-checkbox-group>
            </el-form-item>
          </el-form>
        </div>

        <!-- 文件列表预览 -->
        <div v-if="uploadFiles.length > 0" class="file-preview">
          <div class="preview-header">
            <span>待上传文件 ({{ uploadFiles.length }})</span>
            <el-button type="text" @click="clearFiles">清空</el-button>
          </div>
          <div class="file-list">
            <div v-for="(file, index) in uploadFiles" :key="index" class="file-item">
              <div class="file-icon" :class="getFileTypeClass(file.name)">
                <i :class="getFileTypeIcon(file.name)"></i>
              </div>
              <div class="file-info">
                <span class="file-name">{{ file.name }}</span>
                <span class="file-size">{{ formatFileSize(file.size) }}</span>
              </div>
              <i class="el-icon-close file-remove" @click="removeFile(index)"></i>
            </div>
          </div>
        </div>
      </div>

      <div slot="footer" class="upload-footer">
        <el-button @click="uploadDialogVisible = false">取消</el-button>
        <el-button
          type="primary"
          :loading="uploading"
          :disabled="uploadFiles.length === 0"
          @click="handleUpload"
        >
          开始上传 ({{ uploadFiles.length }})
        </el-button>
      </div>
    </el-dialog>

    <!-- 文档详情抽屉 -->
    <el-drawer
      :visible.sync="detailDrawerVisible"
      :title="currentDoc ? currentDoc.doc_name : ''"
      size="480px"
      custom-class="doc-detail-drawer"
    >
      <div v-if="currentDoc" class="doc-detail">
        <div class="detail-section">
          <h4>基本信息</h4>
          <div class="detail-grid">
            <div class="detail-item">
              <span class="item-label">文件大小</span>
              <span class="item-value">{{ formatFileSize(currentDoc.file_size) }}</span>
            </div>
            <div class="detail-item">
              <span class="item-label">文件类型</span>
              <span class="item-value">{{ currentDoc.doc_type }}</span>
            </div>
            <div class="detail-item">
              <span class="item-label">上传者</span>
              <span class="item-value">{{ currentDoc.uploader }}</span>
            </div>
            <div class="detail-item">
              <span class="item-label">上传时间</span>
              <span class="item-value">{{ formatDateTime(currentDoc.created_at) }}</span>
            </div>
            <div class="detail-item">
              <span class="item-label">处理状态</span>
              <span class="item-value">
                <el-tag :type="getStatusType(currentDoc.status)" size="small">
                  {{ getStatusLabel(currentDoc.status) }}
                </el-tag>
              </span>
            </div>
            <div class="detail-item">
              <span class="item-label">密级</span>
              <span class="item-value">{{ currentDoc.secrecy || '公开' }}</span>
            </div>
          </div>
        </div>

        <div class="detail-section">
          <h4>多模态内容统计</h4>
          <div class="content-stats-detail">
            <div class="stat-row">
              <div class="stat-icon text"><i class="el-icon-document"></i></div>
              <span class="stat-label">文本块</span>
              <span class="stat-value">{{ currentDoc.text_chunks || 0 }}</span>
            </div>
            <div class="stat-row">
              <div class="stat-icon image"><i class="el-icon-picture-outline"></i></div>
              <span class="stat-label">图片</span>
              <span class="stat-value">{{ currentDoc.images || 0 }}</span>
            </div>
            <div class="stat-row">
              <div class="stat-icon table"><i class="el-icon-s-grid"></i></div>
              <span class="stat-label">表格</span>
              <span class="stat-value">{{ currentDoc.tables || 0 }}</span>
            </div>
            <div class="stat-row">
              <div class="stat-icon formula"><i class="el-icon-bangzhu"></i></div>
              <span class="stat-label">公式</span>
              <span class="stat-value">{{ currentDoc.formulas || 0 }}</span>
            </div>
          </div>
        </div>

        <div class="detail-section" v-if="currentDoc.keywords && currentDoc.keywords.length">
          <h4>关键词</h4>
          <div class="keywords">
            <el-tag
              v-for="(kw, i) in currentDoc.keywords"
              :key="i"
              type="info"
              size="small"
            >
              {{ kw }}
            </el-tag>
          </div>
        </div>

        <div class="detail-section" v-if="currentDoc.summary">
          <h4>摘要</h4>
          <p class="summary-text">{{ currentDoc.summary }}</p>
        </div>
      </div>
    </el-drawer>

    <!-- 文档预览对话框 -->
    <el-dialog
      :visible.sync="previewDialogVisible"
      :title="previewDocName"
      width="900px"
      custom-class="doc-preview-dialog"
      :close-on-click-modal="false"
    >
      <div
        v-loading="previewLoading"
        element-loading-text="加载中..."
        class="preview-container"
      >
        <div
          v-if="!previewLoading && previewContent"
          class="markdown-body"
          v-html="renderedPreviewContent"
        />
        <div v-if="!previewLoading && !previewContent" class="preview-empty">
          <i class="el-icon-document"></i>
          <p>暂无预览内容</p>
        </div>
      </div>
    </el-dialog>

    <document-visibility-dialog
      v-if="permissionDoc"
      ref="documentVisibilityDialog"
      :space-name="spaceName"
      :document-id="permissionDoc ? permissionDoc.id : ''"
      :document-name="permissionDoc ? permissionDoc.doc_name : ''"
      @success="handleDocPermissionSaved"
      @close="handleDocPermissionClose"
    />
  </div>
</template>

<script>
import {
  getSpaceDetail,
  getDocumentList,
  uploadDocument,
  deleteDocument,
  batchDeleteDocuments,
  reprocessDocument,
  getDocumentDetail,
  syncAllDocumentsStatus,
  downloadDocument,
  getGraphStats
} from '@/api/multimodalKB';
import { markCode } from '@shared/utils/marked';
import { fileDownload } from '@shared/utils/util';
import DocumentVisibilityDialog from './permission/DocumentVisibilityDialog.vue';

export default {
  name: 'MultimodalKBDetail',
  components: {
    DocumentVisibilityDialog
  },

  data() {
    return {
      loading: false,
      spaceName: '',  // 用于API调用（space.name）
      spaceDisplayName: '',  // 用于页面显示（space.display_name）
      spaceDescription: '',
      spaceType: 'PRIVATE',
      secrecyLevel: 0,

      // 统计数据
      stats: {
        text_count: 0,
        image_count: 0,
        table_count: 0,
        formula_count: 0,
        entity_count: 0,
        vector_count: 0
      },

      // 文档列表
      documents: [],
      selectedDocs: [],
      searchQuery: '',
      statusFilter: '',
      typeFilter: '',
      currentPage: 1,
      pageSize: 20,
      total: 0,

      // 上传
      uploadDialogVisible: false,
      uploading: false,
      uploadFiles: [],
      uploadForm: {
        secrecy: 'PUBLIC',
        options: ['extract_images', 'extract_tables', 'build_graph']
      },
      acceptTypes: '.pdf,.docx,.doc,.md,.txt,.png,.jpg,.jpeg,.gif',

      // 详情
      detailDrawerVisible: false,
      currentDoc: null,

      // 预览
      previewDialogVisible: false,
      previewLoading: false,
      previewDocName: '',
      previewContent: '',

      // 权限
      permissionDoc: null,

      // 状态轮询
      statusPollingTimer: null,
      pollingInterval: 5000  // 5秒轮询一次
    };
  },

  computed: {
    spaceGradient() {
      const gradients = {
        PERSONAL: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        PRIVATE: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        DEPARTMENT: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
        TEAM: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
        PUBLIC: 'linear-gradient(135deg, #06b6d4 0%, #3b82f6 100%)'
      };
      return { background: gradients[this.spaceType] || gradients.PERSONAL };
    },

    spaceTypeIcon() {
      const icons = {
        PERSONAL: 'el-icon-user',
        PRIVATE: 'el-icon-user',
        DEPARTMENT: 'el-icon-s-custom',
        TEAM: 'el-icon-s-custom',
        PUBLIC: 'el-icon-s-promotion'
      };
      return icons[this.spaceType] || 'el-icon-folder';
    },

    spaceTypeLabel() {
      const labels = {
        PERSONAL: '个人空间',
        PRIVATE: '个人空间',
        DEPARTMENT: '部门空间',
        TEAM: '团队空间',
        PUBLIC: '公开空间'
      };
      return labels[this.spaceType] || '未知';
    },

    spaceTypeTag() {
      const types = {
        PERSONAL: '',
        PRIVATE: '',
        DEPARTMENT: 'warning',
        TEAM: 'warning',
        PUBLIC: 'success'
      };
      return types[this.spaceType] || '';
    },

    secrecyLabel() {
      const labels = ['公开', '内部', '秘密', '机密'];
      return labels[this.secrecyLevel] || '公开';
    },

    filteredDocuments() {
      let result = this.documents;

      if (this.searchQuery) {
        const q = this.searchQuery.toLowerCase();
        result = result.filter(d => d.doc_name.toLowerCase().includes(q));
      }

      if (this.statusFilter) {
        result = result.filter(d => d.status === this.statusFilter);
      }

      if (this.typeFilter) {
        result = result.filter(d => this.matchDocType(d.doc_type, this.typeFilter));
      }

      return result;
    },

    // 是否有处理中的文档（需要轮询状态）
    hasProcessingDocs() {
      return this.documents.some(doc =>
        doc.status === 'PROCESSING' || doc.status === 'RUNNING' || doc.status === 'PENDING'
      );
    },

    // 渲染预览内容（Markdown 转 HTML）
    renderedPreviewContent() {
      if (!this.previewContent) return '';
      return markCode(this.previewContent, true);
    }
  },

  created() {
    // 从路由参数获取空间 ID/名称
    this.spaceName = this.$route.params.spaceId || this.$route.query.name || '未命名空间';
    this.fetchSpaceInfo();
    this.fetchDocuments();
  },

  beforeDestroy() {
    // 清理轮询定时器
    this.stopStatusPolling();
  },

  methods: {
    async fetchSpaceInfo() {
      try {
        const res = await getSpaceDetail(this.spaceName);
        // 适配后端 Result 响应格式: { code: "S000", data: {...} }
        const resData = res.data;
        if (resData && (resData.code === 'S000' || resData.success !== false)) {
          const space = resData.data || resData;
          // ⚠️ spaceName 必须使用 space.name（API标识），不能用 display_name（中文显示名）
          this.spaceName = space.name || this.spaceName;  // ✅ 用于API调用
          this.spaceDisplayName = space.display_name || space.name;  // ✅ 用于页面显示
          this.spaceDescription = space.description || '';
          this.spaceType = space.space_type || 'PERSONAL';
          this.secrecyLevel = space.secrecy_level || 0;
          this.stats = {
            text_count: space.text_count || space.chunk_count || space.doc_count || 0,
            image_count: space.image_count || 0,
            table_count: space.table_count || 0,
            formula_count: space.formula_count || 0,
            entity_count: space.entity_count || 0,
            vector_count: space.vector_count || 0
          };
        } else if (resData?.message) {
          this.$message.warning(resData.message);
        }
      } catch (error) {
        console.error('获取空间信息失败:', error);
        this.$message.error('获取空间信息失败');
      }
    },

    async fetchDocuments() {
      this.loading = true;
      try {
        const res = await getDocumentList(this.spaceName, {
          search: this.searchQuery,
          status: this.statusFilter,
          doc_type: this.typeFilter,
          page: this.currentPage,
          page_size: this.pageSize
        });

        // 适配后端 Result 响应格式: { code: "S000", data: { items: [], total: N } }
        const resData = res.data;
        if (resData && (resData.code === 'S000' || resData.success !== false)) {
          const data = resData.data || resData;
          const rawList = data.items || data.documents || data || [];
          const docList = Array.isArray(rawList) ? rawList : [];

          this.documents = docList.map(doc => ({
            id: doc.id || doc.doc_id,
            doc_name: doc.name || doc.doc_name,
            doc_type: doc.doc_type || this.getDocTypeFromName(doc.name || doc.doc_name),
            file_size: doc.file_size || doc.size || 0,
            file_id: doc.file_id || doc.fileId || doc.metadata?.file_id || doc.metadata?.fileId || doc.extra_data?.file_id || '',
            status: doc.status || 'PENDING',
            secrecy_level: doc.secrecy_level || 0,
            uploader: doc.uploader || doc.owner_id || '-',
            created_at: doc.created_at || doc.create_time,
            visibility_restricted: doc.visibility_restricted || false,
            // 从 metadata/extra_data 中读取解析统计信息
            text_chunks: doc.text_chunks || doc.metadata?.text_chunks || doc.metadata?.chunk_count || doc.chunk_count || 0,
            images: doc.images || doc.metadata?.images || doc.image_count || 0,
            tables: doc.tables || doc.metadata?.tables || doc.table_count || 0,
            formulas: doc.formulas || doc.metadata?.formulas || doc.formula_count || 0,
            keywords: doc.keywords || doc.metadata?.keywords || [],
            summary: doc.summary || doc.metadata?.summary || '',
            metadata: doc.metadata || {}  // 保存完整的 metadata
          }));
          this.total = data.total || this.documents.length;
        } else {
          this.documents = [];
          if (resData?.message) {
            this.$message.warning(resData.message);
          }
        }
      } catch (error) {
        console.error('获取文档列表失败:', error);
        this.$message.error('获取文档列表失败');
        this.documents = [];
      } finally {
        this.loading = false;

        // 根据是否有处理中的文档来决定是否启动轮询
        if (this.hasProcessingDocs) {
          this.startStatusPolling();
        } else {
          this.stopStatusPolling();
        }
      }
    },

    // 开始状态轮询
    startStatusPolling() {
      if (this.statusPollingTimer) return; // 已经在轮询中

      console.log('[MultimodalKBDetail] 启动状态轮询...');
      this.statusPollingTimer = setInterval(() => {
        this.pollDocumentStatus();
      }, this.pollingInterval);
    },

    // 停止状态轮询
    stopStatusPolling() {
      if (this.statusPollingTimer) {
        console.log('[MultimodalKBDetail] 停止状态轮询');
        clearInterval(this.statusPollingTimer);
        this.statusPollingTimer = null;
      }
    },

    // 轮询文档状态
    async pollDocumentStatus() {
      try {
        const res = await syncAllDocumentsStatus(this.spaceName);
        const resData = res.data;

        if (resData && (resData.code === 'S000' || resData.success !== false)) {
          const updatedDocs = resData.data || [];

          if (updatedDocs.length > 0) {
            console.log(`[MultimodalKBDetail] 状态同步完成，${updatedDocs.length} 个文档已更新`);

            // 更新本地文档列表中对应文档的状态
            for (const updated of updatedDocs) {
              const localDoc = this.documents.find(d => d.id === updated.id);
              if (localDoc) {
                localDoc.status = updated.status;
                // 如果有返回 metadata，也更新统计信息
                if (updated.metadata) {
                  localDoc.text_chunks = updated.metadata.text_chunks || updated.metadata.chunk_count || localDoc.text_chunks;
                  localDoc.metadata = updated.metadata;
                }
              }
            }

            // 检查是否还有处理中的文档
            if (!this.hasProcessingDocs) {
              console.log('[MultimodalKBDetail] 所有文档处理完成，停止轮询');
              this.stopStatusPolling();
              // 刷新统计数据
              this.fetchSpaceInfo();
            }
          }
        }
      } catch (error) {
        console.error('[MultimodalKBDetail] 状态轮询失败:', error);
        // 轮询失败不停止，继续尝试
      }
    },

    getDocTypeFromName(name) {
      if (!name) return 'unknown';
      const ext = name.split('.').pop().toLowerCase();
      return ext || 'unknown';
    },

    refreshList() {
      this.fetchDocuments();
    },

    handleSelectionChange(selection) {
      this.selectedDocs = selection;
    },

    handlePageChange(page) {
      this.currentPage = page;
      this.fetchDocuments();
    },

    handleSizeChange(size) {
      this.pageSize = size;
      this.currentPage = 1;
      this.fetchDocuments();
    },

    // 上传相关
    showUploadDialog() {
      this.uploadFiles = [];
      this.uploadDialogVisible = true;
    },

    handleFileChange(file, fileList) {
      this.uploadFiles = fileList;
    },

    handleFileRemove(file, fileList) {
      this.uploadFiles = fileList;
    },

    removeFile(index) {
      this.uploadFiles.splice(index, 1);
    },

    clearFiles() {
      this.uploadFiles = [];
      this.$refs.uploader.clearFiles();
    },

    async handleUpload() {
      if (this.uploadFiles.length === 0) return;

      this.uploading = true;
      let successCount = 0;
      let failCount = 0;

      try {
        for (const file of this.uploadFiles) {
          try {
            const formData = new FormData();
            formData.append('file', file.raw);
            formData.append('doc_name', file.name);
            formData.append('secrecy_level', this.uploadForm.secrecy === 'PUBLIC' ? '0' : '1');

            // 处理选项
            if (this.uploadForm.options.includes('extract_images')) {
              formData.append('extract_images', 'true');
            }
            if (this.uploadForm.options.includes('extract_tables')) {
              formData.append('extract_tables', 'true');
            }
            if (this.uploadForm.options.includes('build_graph')) {
              formData.append('build_graph', 'true');
            }

            await uploadDocument(this.spaceName, formData);
            successCount++;
          } catch (err) {
            console.error(`上传文件 ${file.name} 失败:`, err);
            failCount++;
          }
        }

        if (successCount > 0) {
          this.$message.success(`成功上传 ${successCount} 个文件${failCount > 0 ? `，${failCount} 个失败` : ''}`);
          this.uploadDialogVisible = false;
          this.fetchDocuments();
          this.fetchSpaceInfo();
        } else {
          throw new Error('所有文件上传失败');
        }
      } catch (error) {
        this.$message.error('上传失败：' + (error.message || '未知错误'));
      } finally {
        this.uploading = false;
      }
    },

    // 文档操作
    async previewDoc(doc) {
      // 检查文档是否解析完成
      const isFinished = doc.status === 'FINISHED' || doc.status === 'COMPLETED';
      if (!isFinished) {
        this.$message.warning('文档解析未完成，无法预览');
        return;
      }

      try {
        this.previewLoading = true;
        this.previewDialogVisible = true;
        this.previewDocName = doc.doc_name;
        this.previewContent = '';

        // 获取文档内容
        const res = await downloadDocument(this.spaceName, doc.id);
        const blob = res.data;

        // 将 Blob 转换为文本
        const text = await blob.text();
        this.previewContent = text;
      } catch (error) {
        console.error('预览文档失败:', error);
        this.$message.error('预览失败：' + (error.message || '未知错误'));
        this.previewDialogVisible = false;
      } finally {
        this.previewLoading = false;
      }
    },

    async downloadDoc(doc) {
      // 检查文档是否解析完成（兼容 FINISHED 和 COMPLETED 两种状态值）
      const isFinished = doc.status === 'FINISHED' || doc.status === 'COMPLETED';
      if (!isFinished) {
        this.$message.warning('文档解析未完成，无法下载');
        return;
      }

      try {
        const fileId = doc.file_id;
        if (!fileId) {
          this.$message.warning('未找到文件 ID，无法下载');
          return;
        }
        fileDownload(fileId, doc.doc_name);
        this.$message.success('下载成功');
      } catch (error) {
        console.error('下载文档失败:', error);
        this.$message.error('下载失败：' + (error.message || '未知错误'));
      }
    },

    async retryDoc(doc) {
      try {
        // 检查文档状态
        const canRetry = ['FAILED', 'PENDING'].includes(doc.status);

        if (!canRetry && doc.status !== 'FINISHED' && doc.status !== 'COMPLETED') {
          this.$message.info('文档正在处理中，请稍后再试');
          return;
        }

        // 确认对话框
        await this.$confirm(
          `确定要重新处理文档「${doc.doc_name}」吗？系统将从文件服务下载原始文件并重新解析。`,
          '重新处理确认',
          {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
          }
        );

        // 调用重新处理接口
        await reprocessDocument(this.spaceName, doc.id);
        this.$message.success('已提交重新处理任务，文档正在解析中');

        // 刷新文档列表和空间信息
        this.fetchDocuments();
        this.fetchSpaceInfo();
      } catch (error) {
        if (error !== 'cancel') {
          console.error('重新处理失败:', error);
          this.$message.error('重新处理失败：' + (error.message || '未知错误'));
        }
      }
    },

    showDocDetail(doc) {
      this.currentDoc = doc;
      this.detailDrawerVisible = true;
    },

    openDocVisibility(doc) {
      if (!doc || !doc.id) {
        this.$message.warning('文档信息异常，无法设置权限');
        return;
      }
      this.permissionDoc = doc;
      this.$nextTick(() => {
        this.$refs.documentVisibilityDialog?.open();
      });
    },

    handleDocPermissionSaved() {
      this.fetchDocuments();
    },

    handleDocPermissionClose() {
      this.permissionDoc = null;
    },

    async deleteDoc(doc) {
      try {
        await this.$confirm(`确定要删除文档「${doc.doc_name}」吗？此操作不可恢复。`, '删除确认', {
          type: 'warning'
        });
        await deleteDocument(this.spaceName, doc.id);
        this.$message.success('删除成功');
        this.fetchDocuments();
        this.fetchSpaceInfo();
      } catch (error) {
        if (error !== 'cancel') {
          this.$message.error('删除失败：' + (error.message || '未知错误'));
        }
      }
    },

    async batchDelete() {
      try {
        await this.$confirm(`确定要删除选中的 ${this.selectedDocs.length} 个文档吗？`, '批量删除', {
          type: 'warning'
        });
        const docIds = this.selectedDocs.map(d => d.id);
        await batchDeleteDocuments(this.spaceName, docIds);
        this.$message.success('批量删除成功');
        this.selectedDocs = [];
        this.fetchDocuments();
        this.fetchSpaceInfo();
      } catch (error) {
        if (error !== 'cancel') {
          this.$message.error('批量删除失败：' + (error.message || '未知错误'));
        }
      }
    },

    batchRetry() {
      this.$message.success(`已提交 ${this.selectedDocs.length} 个文档的重试任务`);
      this.selectedDocs = [];
    },

    openRetrievalTest() {
      const spaceId = this.$route.params.spaceId;
      this.$router.push({ path: `/multimodalKB/${spaceId}/retrieval` });
    },

    async viewKnowledgeGraph() {
      try {
        const res = await getGraphStats(this.spaceName);
        const resData = res.data;

        if (resData && (resData.code === 'S000' || resData.success !== false)) {
          const stats = resData.data || resData;
          this.showGraphStatsDialog(stats, this.spaceDisplayName || this.spaceName);
        } else {
          this.$message.warning(resData?.message || '获取图谱统计失败');
        }
      } catch (error) {
        console.error('获取知识图谱统计失败:', error);
        this.$message.error('获取知识图谱统计失败');
      }
    },

    /**
     * 显示知识图谱统计弹窗
     * @param {Object} stats - 图谱统计数据
     * @param {string} spaceName - 空间显示名称
     */
    showGraphStatsDialog(stats, spaceName) {
      const entityTypes = stats.entity_types || {};
      const typesList = Object.entries(entityTypes)
        .map(([type, count]) => `${type}: ${count}`)
        .join(', ') || '暂无数据';

      this.$alert(`
        <div style="text-align: left; line-height: 2;">
          <p><strong>知识库：</strong>${spaceName}</p>
          <p><strong>实体总数：</strong>${stats.total_entities || 0}</p>
          <p><strong>关系总数：</strong>${stats.total_relations || 0}</p>
          <p><strong>实体类型分布：</strong><br/>${typesList}</p>
        </div>
      `, '知识图谱统计', {
        dangerouslyUseHTMLString: true,
        confirmButtonText: '确定'
      });
    },

    // 工具方法
    getDocTypeClass(type) {
      const classes = {
        pdf: 'pdf',
        docx: 'word',
        doc: 'word',
        md: 'markdown',
        txt: 'text',
        png: 'image',
        jpg: 'image',
        jpeg: 'image'
      };
      return classes[type?.toLowerCase()] || 'default';
    },

    getDocTypeIcon(type) {
      const icons = {
        pdf: 'el-icon-document',
        docx: 'el-icon-document',
        doc: 'el-icon-document',
        md: 'el-icon-tickets',
        txt: 'el-icon-tickets',
        png: 'el-icon-picture-outline',
        jpg: 'el-icon-picture-outline',
        jpeg: 'el-icon-picture-outline'
      };
      return icons[type?.toLowerCase()] || 'el-icon-document';
    },

    getFileTypeClass(filename) {
      const ext = filename.split('.').pop()?.toLowerCase();
      return this.getDocTypeClass(ext);
    },

    getFileTypeIcon(filename) {
      const ext = filename.split('.').pop()?.toLowerCase();
      return this.getDocTypeIcon(ext);
    },

    matchDocType(docType, filter) {
      const typeMap = {
        pdf: ['pdf'],
        docx: ['docx', 'doc'],
        image: ['png', 'jpg', 'jpeg', 'gif'],
        md: ['md', 'markdown']
      };
      return typeMap[filter]?.includes(docType?.toLowerCase());
    },

    getStatusLabel(status) {
      const labels = {
        FINISHED: '已完成',
        COMPLETED: '已完成',
        RUNNING: '处理中',
        PROCESSING: '处理中',
        TODO: '待处理',
        PENDING: '待处理',
        FAILED: '失败'
      };
      return labels[status] || status;
    },

    getStatusType(status) {
      const types = {
        FINISHED: 'success',
        COMPLETED: 'success',
        RUNNING: '',
        PROCESSING: '',
        TODO: 'info',
        PENDING: 'info',
        FAILED: 'danger'
      };
      return types[status] || 'info';
    },

    getRowClassName({ row }) {
      if (row.status === 'FAILED') return 'row-failed';
      if (row.status === 'RUNNING' || row.status === 'PROCESSING') return 'row-processing';
      return '';
    },

    formatFileSize(bytes) {
      if (!bytes) return '-';
      const units = ['B', 'KB', 'MB', 'GB'];
      let i = 0;
      while (bytes >= 1024 && i < units.length - 1) {
        bytes /= 1024;
        i++;
      }
      return bytes.toFixed(1) + ' ' + units[i];
    },

    formatDateTime(date) {
      if (!date) return '-';
      return new Date(date).toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      });
    }
  }
};
</script>

<style lang="scss" scoped>
// 设计系统变量
$primary-gradient: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
$bg-primary: #f5f7fa;
$bg-card: #ffffff;
$text-primary: #1f2937;
$text-secondary: #475569;
$text-muted: #64748b;
$border-color: #e2e8f0;
$shadow-sm: 0 1px 3px rgba(0, 0, 0, 0.08);
$shadow-md: 0 4px 12px rgba(0, 0, 0, 0.1);
$radius-sm: 8px;
$radius-md: 12px;

.mkb-detail-container {
  min-height: 100%;
  background: $bg-primary;
  padding: 24px 32px;
}

// 面包屑
.mkb-breadcrumb {
  margin-bottom: 20px;

  ::v-deep .el-breadcrumb__item {
    .el-breadcrumb__inner {
      color: $text-muted;

      i {
        margin-right: 4px;
      }

      &.is-link:hover {
        color: #3b82f6;
      }
    }

    &:last-child .el-breadcrumb__inner {
      color: $text-primary;
      font-weight: 500;
    }
  }
}

// 空间头部
.space-header {
  background: $bg-card;
  border-radius: $radius-md;
  padding: 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  box-shadow: $shadow-sm;
}

.space-info {
  display: flex;
  align-items: center;
  gap: 20px;
}

.space-icon {
  width: 64px;
  height: 64px;
  border-radius: $radius-md;
  display: flex;
  align-items: center;
  justify-content: center;

  i {
    font-size: 28px;
    color: white;
  }
}

.space-meta {
  h1 {
    font-size: 20px;
    font-weight: 600;
    color: $text-primary;
    margin: 0 0 6px 0;
  }

  p {
    font-size: 13px;
    color: $text-muted;
    margin: 0 0 10px 0;
  }

  .space-tags {
    display: flex;
    gap: 8px;
  }
}

.space-actions {
  display: flex;
  gap: 12px;

  .el-button {
    i {
      margin-right: 4px;
    }
  }

  .el-button--primary {
    background: $primary-gradient;
    border: none;
  }
}

// 内容统计
.content-overview {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 16px;
  margin-bottom: 20px;
}

.overview-card {
  background: $bg-card;
  border-radius: $radius-sm;
  padding: 16px;
  display: flex;
  align-items: center;
  gap: 12px;
  box-shadow: $shadow-sm;

  .card-icon {
    width: 40px;
    height: 40px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;

    i {
      font-size: 18px;
      color: white;
    }

    &.text { background: linear-gradient(135deg, #3b82f6, #1d4ed8); }
    &.image { background: linear-gradient(135deg, #8b5cf6, #6d28d9); }
    &.table { background: linear-gradient(135deg, #06b6d4, #0891b2); }
    &.formula { background: linear-gradient(135deg, #f59e0b, #d97706); }
    &.entity { background: linear-gradient(135deg, #10b981, #059669); }
    &.vector { background: linear-gradient(135deg, #ec4899, #db2777); }
  }

  .card-data {
    display: flex;
    flex-direction: column;
  }

  .data-value {
    font-size: 20px;
    font-weight: 700;
    color: $text-primary;
    line-height: 1.2;
  }

  .data-label {
    font-size: 12px;
    color: $text-muted;
  }
}

// 工具栏
.toolbar {
  background: $bg-card;
  border-radius: $radius-sm;
  padding: 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  box-shadow: $shadow-sm;
}

.toolbar-left {
  display: flex;
  gap: 12px;
}

.search-input {
  width: 240px;

  ::v-deep .el-input__inner {
    border-radius: 6px;
  }
}

.status-filter,
.type-filter {
  width: 140px;
}

.toolbar-right {
  display: flex;
  gap: 8px;
}

// 文档列表
.documents-section {
  background: $bg-card;
  border-radius: $radius-md;
  padding: 0;
  box-shadow: $shadow-sm;
  overflow: hidden;

  ::v-deep .el-table {
    .row-failed {
      background: #fef2f2;
    }

    .row-processing {
      background: #eff6ff;
    }
  }
}

.doc-name-cell {
  display: flex;
  align-items: center;
  gap: 12px;
}

.doc-type-icon {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  i {
    font-size: 16px;
    color: white;
  }

  &.pdf { background: linear-gradient(135deg, #ef4444, #dc2626); }
  &.word { background: linear-gradient(135deg, #3b82f6, #2563eb); }
  &.markdown { background: linear-gradient(135deg, #6b7280, #4b5563); }
  &.text { background: linear-gradient(135deg, #8b5cf6, #7c3aed); }
  &.image { background: linear-gradient(135deg, #10b981, #059669); }
  &.default { background: linear-gradient(135deg, #94a3b8, #64748b); }
}

.doc-info {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.doc-name {
  font-weight: 500;
  color: $text-primary;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.doc-size {
  font-size: 12px;
  color: $text-muted;
}

// 多模态徽章
.multimodal-badges {
  display: flex;
  gap: 6px;
  justify-content: center;
  flex-wrap: wrap;
}

.mm-badge {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: 500;

  i {
    font-size: 11px;
  }

  &.text {
    background: rgba(59, 130, 246, 0.1);
    color: #3b82f6;
  }

  &.image {
    background: rgba(139, 92, 246, 0.1);
    color: #8b5cf6;
  }

  &.table {
    background: rgba(6, 182, 212, 0.1);
    color: #0891b2;
  }

  &.formula {
    background: rgba(245, 158, 11, 0.1);
    color: #d97706;
  }
}

// 状态单元格
.status-cell {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 500;

  .status-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
  }

  &.finished,
  &.completed {
    background: #ecfdf5;
    color: #059669;

    .status-dot {
      background: #10b981;
    }
  }

  &.running,
  &.processing {
    background: #eff6ff;
    color: #2563eb;

    .status-dot {
      background: #3b82f6;
      animation: pulse 1.5s infinite;
    }
  }

  &.todo,
  &.pending {
    background: #f8fafc;
    color: #64748b;

    .status-dot {
      background: #94a3b8;
    }
  }

  &.failed {
    background: #fef2f2;
    color: #dc2626;

    .status-dot {
      background: #ef4444;
    }
  }
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.4;
  }
}

// 操作按钮
.action-buttons {
  display: flex;
  gap: 4px;
  justify-content: center;

  .el-button {
    padding: 6px;

    &.delete-btn {
      color: #ef4444;

      &:hover {
        color: #dc2626;
        background: rgba(239, 68, 68, 0.1);
      }
    }
  }
}

// 分页
.pagination-wrapper {
  padding: 16px;
  display: flex;
  justify-content: flex-end;
}

// 上传对话框
.mkb-upload-dialog {
  ::v-deep .el-dialog__header {
    display: none;
  }

  ::v-deep .el-dialog__body {
    padding: 0;
  }
}

.upload-header {
  text-align: center;
  padding: 32px 32px 24px;
  background: linear-gradient(180deg, #f8fafc 0%, #ffffff 100%);

  .upload-icon {
    width: 64px;
    height: 64px;
    margin: 0 auto 16px;
    background: $primary-gradient;
    border-radius: $radius-md;
    display: flex;
    align-items: center;
    justify-content: center;

    i {
      font-size: 28px;
      color: white;
    }
  }

  h2 {
    font-size: 20px;
    font-weight: 600;
    color: $text-primary;
    margin: 0 0 8px 0;
  }

  p {
    font-size: 14px;
    color: $text-muted;
    margin: 0;
  }
}

.upload-content {
  padding: 0 32px 24px;
}

.upload-area {
  ::v-deep .el-upload-dragger {
    width: 100%;
    height: 160px;
    border: 2px dashed $border-color;
    border-radius: $radius-sm;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.2s ease;

    &:hover {
      border-color: #3b82f6;
      background: rgba(59, 130, 246, 0.02);
    }
  }

  ::v-deep .el-upload-list {
    display: none;
  }
}

.upload-placeholder {
  text-align: center;

  i {
    font-size: 40px;
    color: #94a3b8;
    margin-bottom: 12px;
  }

  .upload-text {
    font-size: 14px;
    color: $text-secondary;

    em {
      color: #3b82f6;
      font-style: normal;
      cursor: pointer;
    }
  }

  .upload-hint {
    font-size: 12px;
    color: $text-muted;
    margin-top: 8px;
  }
}

.upload-settings {
  margin-top: 20px;
  padding: 16px;
  background: #f8fafc;
  border-radius: $radius-sm;

  ::v-deep .el-form-item {
    margin-bottom: 16px;

    &:last-child {
      margin-bottom: 0;
    }
  }

  ::v-deep .el-form-item__label {
    font-weight: 500;
    color: $text-secondary;
  }
}

.file-preview {
  margin-top: 20px;

  .preview-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
    font-size: 13px;
    font-weight: 500;
    color: $text-secondary;
  }

  .file-list {
    max-height: 200px;
    overflow-y: auto;
    border: 1px solid $border-color;
    border-radius: $radius-sm;
  }

  .file-item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 10px 12px;
    border-bottom: 1px solid $border-color;

    &:last-child {
      border-bottom: none;
    }

    .file-icon {
      width: 32px;
      height: 32px;
      border-radius: 6px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;

      i {
        font-size: 14px;
        color: white;
      }

      &.pdf { background: linear-gradient(135deg, #ef4444, #dc2626); }
      &.word { background: linear-gradient(135deg, #3b82f6, #2563eb); }
      &.markdown { background: linear-gradient(135deg, #6b7280, #4b5563); }
      &.image { background: linear-gradient(135deg, #10b981, #059669); }
    }

    .file-info {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
    }

    .file-name {
      font-size: 13px;
      color: $text-primary;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .file-size {
      font-size: 11px;
      color: $text-muted;
    }

    .file-remove {
      color: $text-muted;
      cursor: pointer;
      padding: 4px;

      &:hover {
        color: #ef4444;
      }
    }
  }
}

.upload-footer {
  padding: 16px 32px 24px;
  display: flex;
  justify-content: flex-end;
  gap: 12px;

  .el-button--primary {
    background: $primary-gradient;
    border: none;
  }
}

// 文档详情抽屉
.doc-detail-drawer {
  ::v-deep .el-drawer__header {
    padding: 20px 24px;
    margin-bottom: 0;
    border-bottom: 1px solid $border-color;

    span {
      font-size: 16px;
      font-weight: 600;
      color: $text-primary;
    }
  }

  ::v-deep .el-drawer__body {
    padding: 0;
  }
}

.doc-detail {
  padding: 20px 24px;
}

.detail-section {
  margin-bottom: 24px;

  h4 {
    font-size: 14px;
    font-weight: 600;
    color: $text-primary;
    margin: 0 0 12px 0;
    padding-bottom: 8px;
    border-bottom: 1px solid $border-color;
  }
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.detail-item {
  display: flex;
  flex-direction: column;
  gap: 4px;

  .item-label {
    font-size: 12px;
    color: $text-muted;
  }

  .item-value {
    font-size: 13px;
    color: $text-primary;
    font-weight: 500;
  }
}

.content-stats-detail {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.stat-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 12px;
  background: #f8fafc;
  border-radius: 6px;

  .stat-icon {
    width: 28px;
    height: 28px;
    border-radius: 6px;
    display: flex;
    align-items: center;
    justify-content: center;

    i {
      font-size: 13px;
      color: white;
    }

    &.text { background: linear-gradient(135deg, #3b82f6, #1d4ed8); }
    &.image { background: linear-gradient(135deg, #8b5cf6, #6d28d9); }
    &.table { background: linear-gradient(135deg, #06b6d4, #0891b2); }
    &.formula { background: linear-gradient(135deg, #f59e0b, #d97706); }
  }

  .stat-label {
    flex: 1;
    font-size: 13px;
    color: $text-secondary;
  }

  .stat-value {
    font-size: 14px;
    font-weight: 600;
    color: $text-primary;
  }
}

.keywords {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.summary-text {
  font-size: 13px;
  color: $text-secondary;
  line-height: 1.6;
  margin: 0;
}

// 响应式
@media (max-width: 1400px) {
  .content-overview {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 1024px) {
  .content-overview {
    grid-template-columns: repeat(2, 1fr);
  }

  .space-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }

  .space-actions {
    width: 100%;
    justify-content: flex-end;
  }
}

@media (max-width: 768px) {
  .mkb-detail-container {
    padding: 16px;
  }

  .content-overview {
    grid-template-columns: 1fr 1fr;
  }

  .toolbar {
    flex-direction: column;
    gap: 12px;
  }

  .toolbar-left,
  .toolbar-right {
    width: 100%;
    flex-wrap: wrap;
  }

  .search-input {
    flex: 1;
  }
}

// 文档预览对话框
.doc-preview-dialog {
  ::v-deep .el-dialog__header {
    padding: 20px 24px;
    border-bottom: 1px solid $border-color;
    background: linear-gradient(180deg, #f8fafc 0%, #ffffff 100%);

    .el-dialog__title {
      font-size: 16px;
      font-weight: 600;
      color: $text-primary;
    }
  }

  ::v-deep .el-dialog__body {
    padding: 0;
    max-height: 70vh;
    overflow: hidden;
  }
}

.preview-container {
  min-height: 400px;
  max-height: 70vh;
  overflow-y: auto;
  padding: 24px;
}

.preview-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 400px;
  color: $text-muted;

  i {
    font-size: 48px;
    margin-bottom: 16px;
  }

  p {
    font-size: 14px;
    margin: 0;
  }
}

// Markdown 渲染样式
.markdown-body {
  font-size: 14px;
  line-height: 1.6;
  color: $text-primary;

  h1, h2, h3, h4, h5, h6 {
    margin-top: 24px;
    margin-bottom: 16px;
    font-weight: 600;
    line-height: 1.25;
    color: $text-primary;
  }

  h1 {
    font-size: 2em;
    border-bottom: 1px solid $border-color;
    padding-bottom: 0.3em;
  }

  h2 {
    font-size: 1.5em;
    border-bottom: 1px solid $border-color;
    padding-bottom: 0.3em;
  }

  h3 {
    font-size: 1.25em;
  }

  p {
    margin-top: 0;
    margin-bottom: 16px;
  }

  ul, ol {
    padding-left: 2em;
    margin-top: 0;
    margin-bottom: 16px;
  }

  li {
    margin-bottom: 0.25em;
  }

  code {
    padding: 0.2em 0.4em;
    margin: 0;
    font-size: 85%;
    background-color: rgba(175, 184, 193, 0.2);
    border-radius: 3px;
    font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
  }

  pre {
    padding: 16px;
    overflow: auto;
    font-size: 85%;
    line-height: 1.45;
    background-color: #f6f8fa;
    border-radius: 6px;
    margin-bottom: 16px;

    code {
      padding: 0;
      background-color: transparent;
      border-radius: 0;
    }
  }

  blockquote {
    padding: 0 1em;
    color: #6a737d;
    border-left: 0.25em solid #dfe2e5;
    margin: 0 0 16px 0;

    > :first-child {
      margin-top: 0;
    }

    > :last-child {
      margin-bottom: 0;
    }
  }

  table {
    border-collapse: collapse;
    width: 100%;
    margin-bottom: 16px;

    th, td {
      padding: 6px 13px;
      border: 1px solid $border-color;
    }

    th {
      font-weight: 600;
      background-color: #f6f8fa;
    }

    tr:nth-child(2n) {
      background-color: #f8fafc;
    }
  }

  a {
    color: #3b82f6;
    text-decoration: none;

    &:hover {
      text-decoration: underline;
    }
  }

  img {
    max-width: 100%;
    height: auto;
    border-radius: 6px;
    margin: 16px 0;
  }

  hr {
    height: 0.25em;
    padding: 0;
    margin: 24px 0;
    background-color: $border-color;
    border: 0;
  }
}
</style>
