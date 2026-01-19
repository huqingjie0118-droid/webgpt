<!--
  @description: 反馈对话框组件，用于收集用户反馈和查看反馈记录
  @file: FeedbackDialog.vue
  @module: components
 -->
<template>
  <el-dialog
    title="意见反馈"
    :visible.sync="dialogVisible"
    width="800px"
    :before-close="handleClose"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    class="feedback-dialog"
    append-to-body
  >
    <div v-if="currentView === 'form'">
      <el-form ref="feedbackForm" :model="feedbackForm" :rules="rules" label-width="80px">
        <el-form-item label="反馈类型" prop="type">
          <el-select v-model="feedbackForm.type" placeholder="请选择反馈类型" style="width: 100%">
            <el-option label="功能建议" value="feature"></el-option>
            <el-option label="问题报告" value="bug"></el-option>
            <el-option label="使用体验" value="experience"></el-option>
            <el-option label="其他" value="other"></el-option>
          </el-select>
        </el-form-item>
        
        <el-form-item label="标题" prop="title">
          <el-input v-model="feedbackForm.title" placeholder="请输入反馈标题" maxlength="100" show-word-limit></el-input>
        </el-form-item>
        
        <el-form-item label="详细描述" prop="content">
          <div class="editor-container">
            <div class="editor-toolbar">
              <el-button size="mini" icon="el-icon-picture" @click="triggerImageUpload">插入图片</el-button>
              <input
                ref="imageInput"
                type="file"
                accept="image/*"
                multiple
                style="display: none"
                @change="handleImageUpload"
              />
            </div>
            <el-input
              v-model="feedbackForm.content"
              type="textarea"
              :rows="8"
              placeholder="请详细描述您的问题或建议..."
              maxlength="2000"
              show-word-limit
              class="content-textarea"
            ></el-input>
          </div>
        </el-form-item>
        
        <el-form-item label="联系方式" prop="contact">
          <el-input v-model="feedbackForm.contact" placeholder="请输入您的邮箱或手机号（可选）"></el-input>
        </el-form-item>
      </el-form>
      
      <div class="image-preview" v-if="uploadedImages.length > 0">
        <h4>已上传的图片：</h4>
        <div class="image-list">
          <div v-for="(image, index) in uploadedImages" :key="index" class="image-item">
            <img :src="image.url" :alt="image.name" />
            <div class="image-overlay">
              <el-button type="danger" size="mini" icon="el-icon-delete" @click="removeImage(index)"></el-button>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <div v-else-if="currentView === 'list'">
      <div class="feedback-header">
        <h3>我的反馈记录</h3>
      </div>
      
      <el-table :data="feedbackList" v-loading="listLoading" style="width: 100%">
        <el-table-column prop="title" label="标题" min-width="120">
          <template slot-scope="scope">
            <span :class="{'feedback-title-link': true}" @click="viewFeedbackDetail(scope.row)">
              {{ scope.row.title }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="type" label="类型" width="100">
          <template slot-scope="scope">
            <el-tag :type="getTypeColor(scope.row.type)" size="small">{{ getTypeLabel(scope.row.type) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template slot-scope="scope">
            <el-tag :type="getStatusColor(scope.row.status)" size="small">{{ getStatusLabel(scope.row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="created_at" label="提交时间" width="120">
          <template slot-scope="scope">
            {{ formatDate(scope.row.created_at) }}
          </template>
        </el-table-column>
        <el-table-column label="回复状态" width="100">
          <template slot-scope="scope">
            <el-tag v-if="scope.row.admin_reply" type="success" size="mini">已回复</el-tag>
            <el-tag v-else type="info" size="mini">未回复</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100">
          <template slot-scope="scope">

            <!-- 普通用户操作（只能删除自己的反馈） -->
            <el-button size="mini" type="danger" @click="handleDeleteFeedback(scope.row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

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
              <span class="time-info">{{ formatDate(selectedFeedback.created_at) }}</span>
            </div>
          </div>
        </div>
        <div class="detail-content">
          <h4>反馈内容：</h4>
          <div class="markdown-content" v-html="renderMarkdown(selectedFeedback.content)"></div>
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
      :close-on-click-modal="false"
      append-to-body
      class="image-preview-dialog"
    >
      <div class="image-preview-container">
        <img :src="previewImageUrl" alt="预览图片" class="preview-image" />
      </div>
      <div slot="footer" class="dialog-footer">
        <el-button @click="imagePreviewVisible = false">关闭</el-button>
      </div>
    </el-dialog>


    <span slot="footer" class="dialog-footer">
      <div v-if="currentView === 'form'">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="text" @click="showMyFeedback">查看我的反馈</el-button>
        <el-button type="primary" @click="submitFeedback" :loading="submitting">提交反馈</el-button>
      </div>
      <div v-else>
        <el-button @click="backToForm">返回</el-button>
        <el-button type="primary" @click="handleClose">关闭</el-button>
      </div>
    </span>
  </el-dialog>
</template>

<script>
import { submitGeneralFeedback, getMyFeedbackList, getAllFeedbackList, updateFeedbackStatus, deleteFeedback } from '@shared/api/Feedback'
import { mapGetters } from 'vuex'
import { marked } from 'marked'
import DOMPurify from 'dompurify'

export default {
  /**
   * @description 反馈对话框组件
   * @name FeedbackDialog
   */
  name: 'FeedbackDialog',
  /**
   * @description 组件接收的属性
   */
  props: {
    /**
     * @description 对话框可见性控制
     * @type {Boolean}
     * @default false
     */
    visible: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      /**
       * @description 控制对话框是否可见
       */
      dialogVisible: false,
      /**
       * @description 当前视图状态 ('form' 表示反馈表单, 'list' 表示反馈列表)
       */
      currentView: 'form',
      /**
       * @description 提交按钮加载状态
       */
      submitting: false,
      /**
       * @description 列表加载状态
       */
      listLoading: false,
      /**
       * @description 详情对话框可见性
       */
      detailDialogVisible: false,
      /**
       * @description 图片预览对话框可见性
       */
      imagePreviewVisible: false,
      /**
       * @description 选中的反馈详情
       */
      selectedFeedback: null,
      /**
       * @description 预览图片URL
       */
      previewImageUrl: '',
      /**
       * @description 反馈表单数据
       */
      feedbackForm: {
        /**
         * @description 反馈类型
         */
        type: '',
        /**
         * @description 反馈标题
         */
        title: '',
        /**
         * @description 反馈内容
         */
        content: '',
        /**
         * @description 联系方式
         */
        contact: '',
        /**
         * @description 上传的图片列表
         */
        images: []
      },
      /**
       * @description 已上传的图片列表
       */
      uploadedImages: [],
      /**
       * @description 反馈列表数据
       */
      feedbackList: [],
      /**
       * @description 表单验证规则
       */
      rules: {
        /**
         * @description 反馈类型验证规则
         */
        type: [{ required: true, message: '请选择反馈类型', trigger: 'change' }],
        /**
         * @description 反馈标题验证规则
         */
        title: [{ required: true, message: '请输入反馈标题', trigger: 'blur' }],
        /**
         * @description 反馈内容验证规则
         */
        content: [
          { required: true, message: '请输入详细描述', trigger: 'blur' },
          { min: 10, message: '描述至少10个字符', trigger: 'blur' }
        ]
      }
    }
  },
  computed: {
    /**
     * @description 从Vuex中获取用户信息
     */
    ...mapGetters('user', ['userInfo']),
    /**
     * @description 判断当前用户是否为管理员
     * @returns {Boolean} 是否为管理员
     */
    isAdmin() {
      try {
        const userInfo = JSON.parse(localStorage.getItem('userInfo')) || {}
        const roles = userInfo.roles || []
        return roles.some(role => role.name && role.name.includes('管理员'))
      } catch (e) {
        return false
      }
    }
  },
  watch: {
    /**
     * @description 监听visible属性变化，同步更新dialogVisible
     */
    visible(val) {
      this.dialogVisible = val
      if (val) {
        this.resetForm()
        this.currentView = 'form'
      }
    },
    /**
     * @description 监听dialogVisible变化，同步更新visible属性并处理事件监听
     */
    dialogVisible(val) {
      this.$emit('update:visible', val)
      if (val) {
        // 添加图片点击事件监听
        this.$nextTick(() => {
          const dialogElement = document.querySelector('.feedback-dialog .el-dialog')
          if (dialogElement) {
            dialogElement.addEventListener('imageClick', this.handleImageClick)
          }
        })
      } else {
        // 移除图片点击事件监听
        const dialogElement = document.querySelector('.feedback-dialog .el-dialog')
        if (dialogElement) {
          dialogElement.removeEventListener('imageClick', this.handleImageClick)
        }
      }
    }
  },
  mounted() {
    /**
     * @description 组件挂载后为详情对话框添加图片点击监听
     */
    // 为详情对话框添加图片点击监听
    this.$el.addEventListener('imageClick', this.handleImageClick)
  },
  beforeDestroy() {
    /**
     * @description 组件销毁前清理事件监听
     */
    // 清理事件监听
    this.$el.removeEventListener('imageClick', this.handleImageClick)
  },
  methods: {
    /**
     * @description 处理对话框关闭事件
     */
    handleClose() {
      this.dialogVisible = false
      this.resetForm()
    },
    
    /**
     * @description 重置表单数据
     */
    resetForm() {
      this.feedbackForm = {
        type: '',
        title: '',
        content: '',
        contact: '',
        images: []
      }
      this.uploadedImages = []
      this.currentView = 'form'
      if (this.$refs.feedbackForm) {
        this.$refs.feedbackForm.resetFields()
      }
    },
    
    /**
     * @description 触发图片上传
     */
    triggerImageUpload() {
      this.$refs.imageInput.click()
    },
    
    /**
     * @description 处理图片上传
     * @param {Event} event 上传事件对象
     */
    handleImageUpload(event) {
      const files = Array.from(event.target.files)
      files.forEach(file => {
        if (file.type.startsWith('image/')) {
          const reader = new FileReader()
          reader.onload = (e) => {
            this.uploadedImages.push({
              name: file.name,
              url: e.target.result,
              file: file
            })
            this.insertImageToContent(file.name, e.target.result)
          }
          reader.readAsDataURL(file)
        }
      })
      event.target.value = ''
    },
    
    insertImageToContent(name, url) {
      const imageText = `\n[图片: ${name}]\n`
      this.feedbackForm.content += imageText
    },
    
    removeImage(index) {
      const image = this.uploadedImages[index]
      this.uploadedImages.splice(index, 1)
      this.feedbackForm.content = this.feedbackForm.content.replace(`\n[图片: ${image.name}]\n`, '')
    },
    
    async submitFeedback() {
      try {
        await this.$refs.feedbackForm.validate()
        this.submitting = true

        const formData = new FormData()

        formData.append('type', this.feedbackForm.type)
        formData.append('title', this.feedbackForm.title)
        formData.append('content', this.feedbackForm.content)
        formData.append('contact', this.feedbackForm.contact)
        // ✅ 安全修复：移除 user_id 和 user_name 传递
        // 用户身份由后端从 JWT token 自动获取，防止身份伪造

        this.uploadedImages.forEach((image, index) => {
          formData.append(`images`, image.file)
        })

        await submitGeneralFeedback(formData)
        
        this.$message.success('反馈提交成功，感谢您的意见！')
        this.handleClose()
      } catch (error) {
        console.error('提交反馈失败:', error)
        this.$message.error('提交反馈失败，请稍后重试')
      } finally {
        this.submitting = false
      }
    },
    
    async showMyFeedback() {
      try {
        this.currentView = 'list'
        this.listLoading = true
        // ✅ 安全修复：移除 user_id 传递，后端从 JWT token 获取当前用户
        const response = await getMyFeedbackList()
        
        console.log('我的反馈API响应:', response)
        
        // 处理响应数据 - 检查实际的数据结构
        let feedbackData = response.data
        console.log('feedbackData:', feedbackData)
        
        if (feedbackData && feedbackData.success && feedbackData.data) {
          // 实际的数据路径是 feedbackData.data.feedback_list
          let actualData = feedbackData.data
          console.log('actualData:', actualData)
          
          if (actualData.feedback_list && Array.isArray(actualData.feedback_list)) {
            this.feedbackList = actualData.feedback_list.map(item => ({
              ...item,
              // 为了兼容，如果后端还没有返回状态和回复字段，设置默认值
              status: item.status || 'pending',
              admin_reply: item.admin_reply || null,
              reply_time: item.reply_time || null
            }))
            console.log('设置feedbackList为feedback_list:', this.feedbackList)
          }
          // 兼容旧的数据结构
          else if (actualData.data && Array.isArray(actualData.data)) {
            this.feedbackList = actualData.data.map(item => ({
              ...item,
              status: item.status || 'pending',
              admin_reply: item.admin_reply || null,
              reply_time: item.reply_time || null
            }))
            console.log('设置feedbackList为data:', this.feedbackList)
          }
          else {
            this.feedbackList = []
            console.log('设置feedbackList为空数组，原因：找不到数组数据', actualData)
          }
        } else {
          this.feedbackList = []
          console.log('设置feedbackList为空数组，原因：响应格式不正确', feedbackData)
        }
        
        console.log('最终feedbackList:', this.feedbackList)
      } catch (error) {
        console.error('获取反馈列表失败:', error)
        this.$message.error('获取反馈列表失败')
        this.feedbackList = []
      } finally {
        this.listLoading = false
      }
    },
    
    async showAllFeedback() {
      try {
        this.listLoading = true
        const response = await getAllFeedbackList()
        
        console.log('所有反馈API响应:', response)
        
        // 处理响应数据 - 检查实际的数据结构
        let feedbackData = response.data
        console.log('feedbackData:', feedbackData)
        
        if (feedbackData && feedbackData.success && feedbackData.data) {
          // 实际的数据路径是 feedbackData.data.feedback_list
          let actualData = feedbackData.data
          console.log('actualData:', actualData)
          
          if (actualData.feedback_list && Array.isArray(actualData.feedback_list)) {
            this.feedbackList = actualData.feedback_list.map(item => ({
              ...item,
              // 为了兼容，如果后端还没有返回状态和回复字段，设置默认值
              status: item.status || 'pending',
              admin_reply: item.admin_reply || null,
              reply_time: item.reply_time || null
            }))
            console.log('设置feedbackList为feedback_list:', this.feedbackList)
          }
          // 兼容旧的数据结构
          else if (actualData.data && Array.isArray(actualData.data)) {
            this.feedbackList = actualData.data.map(item => ({
              ...item,
              status: item.status || 'pending',
              admin_reply: item.admin_reply || null,
              reply_time: item.reply_time || null
            }))
            console.log('设置feedbackList为data:', this.feedbackList)
          }
          else {
            this.feedbackList = []
            console.log('设置feedbackList为空数组，原因：找不到数组数据', actualData)
          }
        } else {
          this.feedbackList = []
          console.log('设置feedbackList为空数组，原因：响应格式不正确', feedbackData)
        }
        
        console.log('最终feedbackList:', this.feedbackList)
      } catch (error) {
        console.error('获取所有反馈失败:', error)
        this.$message.error('获取反馈列表失败')
        this.feedbackList = []
      } finally {
        this.listLoading = false
      }
    },
    
    backToForm() {
      this.currentView = 'form'
    },
    
    viewFeedbackDetail(feedback) {
      this.selectedFeedback = feedback
      this.detailDialogVisible = true
    },
    
    renderMarkdown(content) {
      if (!content) return ''
      
      // 配置marked选项
      marked.setOptions({
        breaks: true,
        gfm: true
      })
      
      // 渲染markdown
      let html = marked(content)
      
      // 处理图片标签，添加点击预览功能
      html = html.replace(/<img\s+([^>]*src="[^"]+"[^>]*)>/g, (match, attrs) => {
        return `<img ${attrs} style="max-width: 100%; cursor: pointer;" onclick="this.dispatchEvent(new CustomEvent('imageClick', {bubbles: true, detail: {src: this.src}}))">`
      })
      
      // 使用DOMPurify清理HTML，防止XSS攻击
      return DOMPurify.sanitize(html)
    },
    
    handleImageClick(event) {
      if (event.detail && event.detail.src) {
        this.previewImageUrl = event.detail.src
        this.imagePreviewVisible = true
      }
    },
    
    async handleOperation(command, row) {
      if (command === 'delete') {
        await this.handleDeleteFeedback(row)
      } else {
        try {
          await updateFeedbackStatus(row.id, command)
          this.$message.success('操作成功')
          if (this.currentView === 'list') {
            this.showMyFeedback()
          }
        } catch (error) {
          console.error('操作失败:', error)
          this.$message.error('操作失败')
        }
      }
    },
    
    async handleDeleteFeedback(row) {
      try {
        await this.$confirm('确定要删除这条反馈吗？此操作不可撤销。', '警告', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })
        
        await deleteFeedback(row.id)
        this.$message.success('删除成功')
        
        // 刷新列表
        if (this.currentView === 'list') {
          this.showMyFeedback()
        }
      } catch (error) {
        if (error !== 'cancel') {
          console.error('删除失败:', error)
          this.$message.error('删除失败')
        }
      }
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
      return date.toLocaleDateString('zh-CN')
    }
  }
}
</script>

<style lang="scss" scoped>
.feedback-dialog {
  ::v-deep .el-dialog {
    z-index: 3000 !important;
  }
  
  ::v-deep .el-dialog__wrapper {
    z-index: 3000 !important;
  }
  
  .editor-container {
    border: 1px solid #dcdfe6;
    border-radius: 4px;
    overflow: hidden;
    
    .editor-toolbar {
      background: #f5f7fa;
      padding: 8px 12px;
      border-bottom: 1px solid #dcdfe6;
    }
    
    .content-textarea {
      ::v-deep .el-textarea__inner {
        border: none;
        border-radius: 0;
        resize: vertical;
      }
    }
  }
  
  .image-preview {
    margin-top: 16px;
    
    h4 {
      margin: 0 0 12px 0;
      font-size: 14px;
      color: #606266;
    }
    
    .image-list {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      
      .image-item {
        position: relative;
        width: 80px;
        height: 80px;
        border-radius: 4px;
        overflow: hidden;
        border: 1px solid #dcdfe6;
        
        img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        
        .image-overlay {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          opacity: 0;
          transition: opacity 0.3s;
        }
        
        &:hover .image-overlay {
          opacity: 1;
        }
      }
    }
  }
  
  .feedback-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
    
    h3 {
      margin: 0;
      font-size: 16px;
      font-weight: 500;
    }
  }
  
  .feedback-title-link {
    color: #409eff;
    cursor: pointer;
    
    &:hover {
      text-decoration: underline;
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

.image-preview-dialog {
  ::v-deep .el-dialog {
    margin-top: 5vh !important;
  }
  
  .image-preview-container {
    text-align: center;
    
    .preview-image {
      max-width: 100%;
      max-height: 70vh;
      width: auto;
      height: auto;
      border-radius: 8px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
    }
  }
}
</style>