<template>
  <div class="main" :style="{ height: screenHeight - 40 + 'px' }">
    <base-layout
      width="100%"
      height="100%"
      :top-height="60"
      :layout-config="layoutConfig"
    >
      <template v-slot:top>
        <div class="nav">
          <div class="point" style="margin-left: 20px;">
            <i class="iconfont icon_tuichu" title="退出登录" @click="logout"></i>
            <i class="iconfont icon_fanhui" title="返回上一页" @click="goBack"></i>
            <i class="iconfont icon_shouye" title="返回主页" @click="goToTransit"></i>
          </div>
          <div class="nav-right">
            <el-dropdown>
              <span class="nav-el-dropdown-link">
                您好！{{ userInfo.fullName }}

                <i class="nav-el-icon-arrow-down el-icon--right"></i>
              </span>
              <el-dropdown-menu slot="dropdown">
                <el-dropdown-item @click.native="logout">退出</el-dropdown-item>
              </el-dropdown-menu>
            </el-dropdown>
          </div>
        </div>
      </template>
      <template v-slot:center>
        <div style="width: 100%; height: 100%">
          <base-table-refactor
            border
            :show-toolbar="false"
            table-title="反馈管理"
            ref="table"
            :data="tableData"
            showSelection
            show-index
            :columns="columns"
            :search-columns="searchColumns"
            :page="page"
            modColumnName="methodName"
            @onLoad="onLoad"
            @exportData="exportData"
            @delData="deleteRow"
            @handleSelectionChange="handleSelectionChange"
            :pageSizes="pageSizes"
            :showToolbar="true"
          >
            <template slot="tableHead">
              <el-button class="toolbtn" @click="refreshData">刷新</el-button>
              <el-button type="danger" @click="batchDelete">批量删除</el-button>
            </template>
            <template slot="extendBtns" slot-scope="scope">
              <el-tooltip class="item" effect="dark" content="查看详情" placement="top">
                <el-button
                  class="mx-1"
                  icon="el-icon-search"
                  type="text"
                  size="small"
                  @click.stop="viewDetail(scope.row)"
                >
                </el-button>
              </el-tooltip>
              <el-tooltip class="item" effect="dark" content="处理反馈" placement="top">
                <el-button
                  class="mx-1"
                  icon="el-icon-edit"
                  type="text"
                  size="small"
                  @click.stop="handleFeedback(scope.row)"
                >
                </el-button>
              </el-tooltip>
              <el-tooltip class="item" effect="dark" content="删除" placement="top">
                <el-button
                  class="mx-1"
                  type="text"
                  size="small"
                  icon="el-icon-delete"
                  @click.stop="deleteRow(scope.row.id)"
                >
                </el-button>
              </el-tooltip>
            </template>
          </base-table-refactor>
        </div>
      </template>
    </base-layout>

    <!-- 反馈详情对话框 -->
    <el-dialog
      title="反馈详情"
      :visible.sync="detailDialogVisible"
      width="800px"
      :close-on-click-modal="false"
      append-to-body
    >
      <div v-if="selectedFeedback" class="feedback-detail">
        <div class="detail-header">
          <div class="header-info">
            <h3>{{ selectedFeedback.title }}</h3>
            <div class="meta-info">
              <el-tag :type="getTypeColor(selectedFeedback.type)" size="small">
                {{ getTypeLabel(selectedFeedback.type) }}
              </el-tag>
              <el-tag :type="getStatusColor(selectedFeedback.status)" size="small">
                {{ getStatusLabel(selectedFeedback.status) }}
              </el-tag>
              <span class="user-info">提交人：{{ selectedFeedback.user_name }}</span>
              <span class="time-info">{{ formatDate(selectedFeedback.created_at) }}</span>
            </div>
          </div>
        </div>
        <div class="detail-content">
          <h4>反馈内容：</h4>
          <div class="markdown-content" v-html="renderMarkdown(selectedFeedback.content)" @click="handleImageClick"></div>
        </div>
        <div class="reply-section" v-if="selectedFeedback.admin_reply">
          <h4>管理员回复：</h4>
          <div class="reply-content">{{ selectedFeedback.admin_reply }}</div>
          <div class="reply-time">回复时间：{{ formatDate(selectedFeedback.reply_time) }}</div>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <el-button @click="detailDialogVisible = false">关闭</el-button>
      </div>
    </el-dialog>

    <!-- 图片预览对话框 -->
    <el-dialog
      title="图片预览"
      :visible.sync="imagePreviewVisible"
      width="80%"
      :close-on-click-modal="true"
      append-to-body
      class="image-preview-dialog"
    >
      <div class="image-preview-container">
        <img :src="previewImageUrl" alt="预览图片" class="preview-image" />
      </div>
    </el-dialog>

    <!-- 处理反馈对话框 -->
    <el-dialog
      title="处理反馈"
      :visible.sync="handleDialogVisible"
      width="700px"
      :close-on-click-modal="false"
      append-to-body
    >
      <div v-if="selectedFeedback">
        <div class="handle-header">
          <h4>{{ selectedFeedback.title }}</h4>
          <div class="current-status">
            当前状态：
            <el-tag :type="getStatusColor(selectedFeedback.status)" size="small">
              {{ getStatusLabel(selectedFeedback.status) }}
            </el-tag>
          </div>
        </div>
        
        <el-form :model="handleForm" ref="handleForm" label-width="100px">
          <el-form-item label="处理状态" prop="status">
            <el-select v-model="handleForm.status" placeholder="请选择处理状态">
              <el-option label="待处理" value="pending"></el-option>
              <el-option label="处理中" value="processing"></el-option>
              <el-option label="已解决" value="resolved"></el-option>
              <el-option label="已关闭" value="closed"></el-option>
            </el-select>
          </el-form-item>
          
          <el-form-item label="回复内容" prop="reply">
            <el-input
              v-model="handleForm.reply"
              type="textarea"
              :rows="6"
              placeholder="请输入回复内容..."
              maxlength="1000"
              show-word-limit
            ></el-input>
          </el-form-item>
        </el-form>
      </div>
      <div slot="footer" class="dialog-footer">
        <el-button @click="handleDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitHandle" :loading="handleSubmitting">确定</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { 
  getAllFeedbackList, 
  deleteFeedback, 
  updateFeedbackStatus, 
  replyToFeedback,
  getFeedbackDetail
} from '@shared/api/Feedback/index'
import BaseLayout from '@/components/common/BaseLayout'
import BaseTableRefactor from '@/components/common/BaseTableRefactor'
import { marked } from 'marked'
import DOMPurify from 'dompurify'

export default {
  name: 'FeedbackManage',
  components: {
    BaseLayout,
    BaseTableRefactor
  },
  data() {
    return {
      screenHeight: document.documentElement.clientHeight,
      topHeight: 0,  // 修改为数字类型
      layoutConfig: {
        value: 'wrapper',
        layout: 'col',
        items: [
          {
            value: 'top'
          },
          {
            value: 'center'
          }
        ]
      },
      tableData: [],
      selectedRows: [],
      page: {
        page: 1,
        limit: 20,
        total: 0
      },
      pageSizes: [10, 20, 50, 100],
      columns: [
        { prop: 'title', label: '标题', minWidth: 150 },
        { 
          prop: 'type', 
          label: '类型', 
          width: 100,
          formatter: (row) => this.getTypeLabel(row.type)
        },
        {
          prop: 'status',
          label: '状态',
          width: 100,
          formatter: (row) => this.getStatusLabel(row.status)
        },
        { prop: 'user_name', label: '提交人', width: 120 },
        { 
          prop: 'created_at', 
          label: '提交时间', 
          width: 150,
          formatter: (row) => this.formatDate(row.created_at)
        },
        { 
          prop: 'updated_at', 
          label: '更新时间', 
          width: 150,
          formatter: (row) => this.formatDate(row.updated_at)
        }
      ],
      searchColumns: [
        { prop: 'title', label: '标题', type: 'input' },
        { 
          prop: 'type', 
          label: '类型', 
          type: 'select',
          options: [
            { label: '功能建议', value: 'feature' },
            { label: '问题报告', value: 'bug' },
            { label: '使用体验', value: 'experience' },
            { label: '其他', value: 'other' }
          ]
        },
        {
          prop: 'status',
          label: '状态',
          type: 'select',
          options: [
            { label: '待处理', value: 'pending' },
            { label: '处理中', value: 'processing' },
            { label: '已解决', value: 'resolved' },
            { label: '已关闭', value: 'closed' }
          ]
        },
        { prop: 'user_name', label: '提交人', type: 'input' }
      ],
      detailDialogVisible: false,
      handleDialogVisible: false,
      selectedFeedback: null,
      imagePreviewVisible: false,
      previewImageUrl: '',
      handleForm: {
        status: '',
        reply: ''
      },
      handleSubmitting: false,
      userInfo: {}
    }
  },
  mounted() {
    this.loadData()
    this.userInfo = JSON.parse(localStorage.getItem('userInfo')) || {}
  },
  methods: {
    async onLoad(params) {
      try {
        const response = await getAllFeedbackList({
          page: params.page,
          page_size: params.limit,
          ...params.search
        })
        
        if (response.data && response.data.success && response.data.data) {
          const data = response.data.data
          this.tableData = data.feedback_list || []
          this.page.total = data.total || 0
        }
      } catch (error) {
        console.error('加载反馈列表失败:', error)
        this.$message.error('加载反馈列表失败')
      }
    },

    loadData() {
      this.$refs.table?.refresh()
    },

    refreshData() {
      this.loadData()
    },

    handleSelectionChange(selection) {
      this.selectedRows = selection
    },

    async deleteRow(id) {
      try {
        await this.$confirm('确定要删除这条反馈吗？此操作不可撤销。', '警告', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })
        
        await deleteFeedback(id)
        this.$message.success('删除成功')
        this.loadData()
      } catch (error) {
        if (error !== 'cancel') {
          console.error('删除反馈失败:', error)
          this.$message.error('删除反馈失败')
        }
      }
    },

    async batchDelete() {
      if (this.selectedRows.length === 0) {
        this.$message.warning('请先选择要删除的反馈')
        return
      }

      try {
        await this.$confirm(`确定要删除选中的 ${this.selectedRows.length} 条反馈吗？此操作不可撤销。`, '警告', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })

        const promises = this.selectedRows.map(row => deleteFeedback(row.id))
        await Promise.all(promises)
        
        this.$message.success('批量删除成功')
        this.loadData()
      } catch (error) {
        if (error !== 'cancel') {
          console.error('批量删除失败:', error)
          this.$message.error('批量删除失败')
        }
      }
    },

    async viewDetail(feedback) {
      this.selectedFeedback = feedback
      this.detailDialogVisible = true
    },

    handleFeedback(feedback) {
      this.selectedFeedback = feedback
      this.handleForm = {
        status: feedback.status || 'pending',
        reply: feedback.admin_reply || ''
      }
      this.handleDialogVisible = true
    },

    async submitHandle() {
      try {
        this.handleSubmitting = true

        // ✅ 安全修复：移除 adminInfo 获取和传递
        // 管理员身份由后端从 JWT token 自动验证

        // 更新状态
        if (this.handleForm.status !== this.selectedFeedback.status) {
          await updateFeedbackStatus(this.selectedFeedback.id, this.handleForm.status)
        }

        // 添加回复
        if (this.handleForm.reply && this.handleForm.reply.trim()) {
          await replyToFeedback(this.selectedFeedback.id, this.handleForm.reply)
        }

        this.$message.success('处理成功')
        this.handleDialogVisible = false
        this.loadData()
      } catch (error) {
        console.error('处理反馈失败:', error)
        this.$message.error('处理反馈失败')
      } finally {
        this.handleSubmitting = false
      }
    },

    exportData() {
      // 导出功能实现
      console.log('导出数据')
    },

    getTypeLabel(type) {
      const typeMap = {
        feature: '功能建议',
        bug: '问题报告', 
        experience: '使用体验',
        other: '其他'
      }
      return typeMap[type] || type
    },
    
    getTypeColor(type) {
      const colorMap = {
        feature: 'success',
        bug: 'danger',
        experience: 'warning',
        other: 'info'
      }
      return colorMap[type] || 'info'
    },
    
    getStatusLabel(status) {
      const statusMap = {
        pending: '待处理',
        processing: '处理中',
        resolved: '已解决',
        closed: '已关闭'
      }
      return statusMap[status] || status
    },
    
    getStatusColor(status) {
      const colorMap = {
        pending: 'warning',
        processing: 'primary',
        resolved: 'success',
        closed: 'info'
      }
      return colorMap[status] || 'info'
    },
    
    formatDate(dateString) {
      if (!dateString) return ''
      const date = new Date(dateString)
      return date.toLocaleString('zh-CN')
    },

    renderMarkdown(content) {
      if (!content) return ''
      
      marked.setOptions({
        breaks: true,
        gfm: true
      })
      
      let html = marked(content)
      
      // 处理图片标签
      html = html.replace(/<img\s+([^>]*src="[^"]+"[^>]*)>/g, (match, attrs) => {
        return `<img ${attrs} style="max-width: 100%; cursor: pointer;" class="clickable-image">`
      })
      
      return DOMPurify.sanitize(html)
    },

    handleImageClick(event) {
      if (event.target.tagName === 'IMG' && event.target.classList.contains('clickable-image')) {
        this.previewImageUrl = event.target.src
        this.imagePreviewVisible = true
      }
    },

    // 导航方法
    logout() {
      localStorage.clear()
      this.$router.push('/login')
    },

    goBack() {
      this.$router.go(-1)
    },

    goToTransit() {
      this.$router.push('/Transit')
    }
  }
}
</script>

<style lang="scss" scoped>
.main {
  padding: 10px;
}

.nav {
  position: relative;
  width: 100%;
  height: 60px;
  display: flex;
  flex-flow: row nowrap;
  justify-content: space-between;
  align-items: center;
  z-index: 1000;
  
  & .point {
    width: 120px;
    cursor: pointer;
    & > i {
      display: inline-block;
      height: 100%;
      font-size: 25px;
    }
  }
  
  & .nav-right {
    margin-right: 10px;
    display: flex;
    flex-flow: row nowrap;
    justify-content: center;
    align-items: center;
    
    & .nav-el-dropdown-link {
      cursor: pointer;
      color: #2e3a59;
      line-height: 24px;
    }
    
    & .nav-el-icon-arrow-down {
      background: url(@/assets/transit/arrowDown.svg) no-repeat left top/100% 100%;
      width: 16px;
      height: 16px;
    }
    
    & .el-icon-arrow-down {
      display: inline-block;
      font-size: 20px;
      vertical-align: top;
    }
  }
}

.feedback-detail {
  .detail-header {
    .header-info {
      h3 {
        margin: 0 0 10px 0;
        font-size: 18px;
        font-weight: 600;
        color: #303133;
      }
      
      .meta-info {
        display: flex;
        align-items: center;
        gap: 12px;
        flex-wrap: wrap;
        
        .user-info, .time-info {
          font-size: 14px;
          color: #606266;
        }
      }
    }
  }
  
  .detail-content {
    margin: 20px 0;
    
    h4 {
      margin: 0 0 10px 0;
      font-size: 16px;
      color: #303133;
    }
    
    .markdown-content {
      padding: 15px;
      background: #f5f7fa;
      border-radius: 4px;
      line-height: 1.6;
      color: #606266;
      
      img {
        max-width: 100%;
        height: auto;
        border-radius: 4px;
        margin: 8px 0;
      }
    }
  }
  
  .reply-section {
    margin-top: 20px;
    padding-top: 20px;
    border-top: 1px solid #ebeef5;
    
    h4 {
      margin: 0 0 10px 0;
      font-size: 16px;
      color: #303133;
    }
    
    .reply-content {
      padding: 15px;
      background: #e7f4ff;
      border-radius: 4px;
      line-height: 1.6;
      color: #303133;
      margin-bottom: 8px;
    }
    
    .reply-time {
      font-size: 13px;
      color: #909399;
    }
  }
}

.handle-header {
  margin-bottom: 20px;
  
  h4 {
    margin: 0 0 10px 0;
    font-size: 16px;
    color: #303133;
  }
  
  .current-status {
    font-size: 14px;
    color: #606266;
  }
}
</style>

<style lang="scss">
.image-preview-dialog {
  .el-dialog {
    border-radius: 8px;
  }
  
  .el-dialog__body {
    padding: 0;
  }
  
  .image-preview-container {
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 20px;
    background: #000;
    
    .preview-image {
      max-width: 100%;
      max-height: 80vh;
      object-fit: contain;
    }
  }
}
</style>