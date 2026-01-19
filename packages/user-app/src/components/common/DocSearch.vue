<template>
  <div class="doc-search">
    <!-- 搜索表单 -->
    <el-dialog
      title="联网检索"
      :visible.sync="dialogVisible"
      :width="isFullscreen ? '100%' : '80%'"
      :before-close="handleClose"
      :fullscreen="isFullscreen"
      :modal-append-to-body="false"
      :style="{ 
        height: isFullscreen ? '100%' : '80vh',
        marginTop: isFullscreen ? '0' : '5vh'
      }"
    >
    <div slot="title" class="dialog-header">
      <span class="el-dialog__title">联网检索</span>
      <div class="dialog-header-actions">
        <el-button 
          type="text" 
          :icon="isFullscreen ? 'el-icon-copy-document' : 'el-icon-full-screen'" 
          @click="toggleFullscreen"
          class="fullscreen-button"
        >
          {{ isFullscreen ? '退出全屏' : '全屏' }}
        </el-button>
      </div>
    </div>
      <div class="search-form">
        <div class="search-input-container">
          <el-input
            v-model="searchQuery"
            placeholder="请输入关键词搜索文档..."
            @keyup.enter.native="performSearch"
            size="small"
          />
          <el-button 
            class="search-button"
            icon="el-icon-search" 
            @click="performSearch"
            native-type="submit"
            size="small"
          >
            搜索
          </el-button>
        </div>
      </div>
      
      <!-- 搜索结果 -->
      <div v-if="showResults" :class="['search-results', { fullscreen: isFullscreen }]">
        <div class="results-header">
          <p class="result-stats" v-if="searchResults.length > 0">
            找到约 <span class="highlight">{{ total }}</span> 条结果
            <span class="search-term">(关键词: "{{ searchQuery }}")</span>
          </p>
          <p class="no-results" v-else-if="hasSearched">
            <i class="el-icon-warning-outline"></i> 未找到与 "<span class="search-term">{{ searchQuery }}</span>" 相关的结果
          </p>
        </div>
        
        <div class="results-list">
          <div 
            v-for="(result, index) in searchResults" 
            :key="index" 
            class="result-item"
            :class="{'first-result': index === 0}"
          >
            <div class="result-header">
              <div class="result-title-container">
                <span class="result-title" :title="result.title">{{ result.title }}</span>
                <span class="result-type" :class="getResultTypeClass(result)">{{ getResultType(result) }}</span>
              </div>
              <el-button size="mini" type="primary" @click="addToKnowledgeBase(result)">
                <i class="el-icon-plus"></i>
                添加到知识库
              </el-button>
            </div>
            <!-- <a :href="result.url" class="result-url" target="_blank">
              <i class="el-icon-link"></i> {{ formatUrl(result.url) }}
            </a> -->
            <p class="result-content">{{ result.content }}</p>
            <div class="result-footer">
              <span class="result-date">{{ result.date || getRandomDate() }}</span>
              <div class="result-actions">
                <el-button 
                  v-if="result.sizeInfo" 
                  size="mini" 
                  type="text"
                >
                  <i class="el-icon-document"></i> {{ result.sizeInfo }}
                </el-button>
                <el-button
                  size="mini"
                  type="text"
                  @click="downloadFile(result)"
                >
                  <i class="el-icon-download"></i> 下载
                </el-button>
              </div>
            </div>
          </div>
        </div>
        
        <div v-if="searchResults.length > 0" class="pagination">
          <el-pagination
            @current-change="changePage"
            :current-page="currentPage"
            :page-size="pageSize"
            :total="total"
            layout="prev, pager, next"
            background
          >
          </el-pagination>
        </div>
      </div>
      
      <!-- 加载中提示 -->
      <div v-if="loading" class="loading-overlay">
        <div class="loading-spinner">
          <i class="el-icon-loading"></i>
          <span>搜索中...</span>
        </div>
      </div>
    </el-dialog>
    
    <!-- 添加到知识库对话框 -->
    <el-dialog
      title="选择知识库"
      :visible.sync="knowledgeBaseDialogVisible"
      width="70%"
      :before-close="handleKnowledgeBaseDialogClose"
    >
      <div class="knowledge-base-selection">
        <div v-if="knowledgeBaseList.length === 0" class="no-knowledge-base">
          <i class="el-icon-warning-outline"></i>
          <p>暂无可用知识库，请先创建知识库</p>
        </div>
        <div v-else class="knowledge-base-grid">
          <!-- 调试信息 -->
          <div style="display: none;">当前选中的知识库: {{ selectedKnowledgeBase }}</div>
          <div
            v-for="(item, index) in knowledgeBaseList"
            :key="index"
            :class="{'knowledge-base-card': true, 'selected': selectedKnowledgeBase === item.name}"
            @click="selectKnowledgeBase(item)"
          >
            <div class="knowledge-base-card-header">
              <i class="el-icon-document"></i>
              <span class="knowledge-base-name" :title="item.display_name">{{ item.display_name }}</span>
            </div>
            <div class="knowledge-base-card-body">
              <div class="knowledge-base-info">
                <span>文档数: <b>{{ item.total_doc_count || 0 }}</b></span>
              </div>
              <div class="knowledge-base-desc" :title="item.desc || '无描述'">
                {{ item.desc || '无描述' }}
              </div>
            </div>
          </div>
        </div>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="knowledgeBaseDialogVisible = false">取 消</el-button>
        <el-button 
          type="primary" 
          @click="confirmAddToKnowledgeBase" 
          :disabled="!selectedKnowledgeBase"
        >确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { getSearchResult } from "@shared/api/System/Search";
import { knowledge_space_list, upload_to_space } from "@shared/request/requestBase.js";

export default {
  name: 'DocSearch',
  data() {
    return {
      dialogVisible: false,
      isFullscreen: false,
      searchQuery: '',
      searchResults: [],
      hasSearched: false,
      showResults: false,
      loading: false,
      currentPage: 1,
      pageSize: 10,
      total: 0,
      totalPages: 1,
      // 知识库相关
      knowledgeBaseDialogVisible: false,
      knowledgeBaseList: [],
      selectedKnowledgeBase: null,
      currentDocument: null,
      uploadingToKnowledgeBase: false
    };
  },
  created() {
    // 组件创建时尝试获取当前知识库信息
    const currentKBFromStorage = localStorage.getItem('currentKnowledgeBaseName');
    console.log('DocSearch 组件创建时获取的当前知识库名称:', currentKBFromStorage);
  },
  mounted() {
    // 确保对话框样式正确
    this.$nextTick(() => {
      const style = document.createElement('style');
      style.innerHTML = `
        .doc-search .el-dialog {
          max-width: 90vw;
          height: 80vh !important;
          max-height: 90vh !important;
        }
        .doc-search .el-dialog__body {
          overflow-wrap: break-word;
          height: calc(100% - 120px) !important;
        }
        /* 强制修复输入框组宽度 */
        .doc-search .el-input-group {
          width: 100% !important;
          display: flex !important;
          flex-wrap: nowrap !important;
        }
        .doc-search .el-input {
          flex: 1 !important;
          min-width: 0 !important;
        }
        .doc-search .el-input-group__append {
          flex-shrink: 0 !important;
        }
        /* 新的搜索表单样式 */
        .search-input-container {
          display: flex !important;
          width: 100% !important;
          box-sizing: border-box !important;
        }
        .search-input-container .el-input {
          flex: 1 !important;
          width: auto !important;
        }
        .search-button {
          background-color: #409EFF !important;
          border-color: #409EFF !important;
          color: white !important;
          transition: all 0.3s !important;
          padding: 0 20px !important;
          border-top-left-radius: 0 !important;
          border-bottom-left-radius: 0 !important;
          border-top-right-radius: 4px !important;
          border-bottom-right-radius: 4px !important;
          white-space: nowrap !important;
          min-width: 80px !important;
          height: 32px !important;
          line-height: 1 !important;
        }
        /* 对话框高度设置 */
        .doc-search .el-dialog {
          display: flex !important;
          flex-direction: column !important;
        }
        .doc-search .el-dialog .el-dialog__header {
          flex-shrink: 0 !important;
          position: relative !important;
          padding-right: 100px !important;
        }
        .doc-search .el-dialog .el-dialog__body {
          flex: 1 !important;
          overflow-y: auto !important;
        }
        .doc-search .el-dialog .el-dialog__footer {
          flex-shrink: 0 !important;
        }
        /* 按钮定位 */
        .dialog-header-actions {
          display: flex !important;
          align-items: center !important;
          gap: 8px !important; /* 确保按钮间最小间距为8px */
          position: absolute !important;
          right: 15px !important;
          top: 50% !important;
          transform: translateY(-50%) !important;
          z-index: 100 !important;
        }
        .fullscreen-button {
          margin: 0 !important;
        }
        /* 层级管理 */
        .search-form {
          position: relative !important;
          z-index: 10 !important;
        }
        .search-results {
          position: relative !important;
          z-index: 1 !important;
        }
        /* 知识库名称文字样式 */
        .knowledge-base-card-header {
          min-height: 40px !important; /* 设置最小高度确保内容显示 */
        }
        .knowledge-base-card-header .knowledge-base-name {
          color: white;
          display: block;
          line-height: 1.2 !important; /* 设置行高确保文字垂直居中 */
        }
      `;
      document.head.appendChild(style);
    });
    
    // 监听窗口大小变化
    window.addEventListener('resize', this.handleResize);
  },
  beforeDestroy() {
    // 清理事件监听器
    window.removeEventListener('resize', this.handleResize);
  },
  methods: {
    // 打开搜索对话框
    open() {
      this.dialogVisible = true;
      this.$nextTick(() => {
        // 确保对话框完全渲染后设置焦点
        const searchInput = this.$el.querySelector('.el-input__inner');
        if (searchInput) {
          searchInput.focus();
        }
        
        // 动态调整搜索表单宽度
        this.adjustSearchFormWidth();
      });
    },
    
    // 调整搜索表单宽度
    adjustSearchFormWidth() {
      this.$nextTick(() => {
        const dialogBody = this.$el.querySelector('.el-dialog__body');
        const searchForm = this.$el.querySelector('.search-form');
        if (dialogBody && searchForm) {
          searchForm.style.width = '100%';
          searchForm.style.boxSizing = 'border-box';
        }
      });
    },
    
    // 处理窗口大小变化
    handleResize() {
      if (this.dialogVisible) {
        this.adjustSearchFormWidth();
      }
    },
    
    // 切换全屏
    toggleFullscreen() {
      this.isFullscreen = !this.isFullscreen;
      // 全屏切换后重新调整宽度
      this.$nextTick(() => {
        this.adjustSearchFormWidth();
      });
    },
    
    // 关闭搜索对话框
    handleClose() {
      this.dialogVisible = false;
      this.isFullscreen = false;
      this.clearSearch();
    },
    
    // 执行搜索
    performSearch() {
      if (!this.searchQuery.trim()) return;
      
      this.loading = true;
      this.currentPage = 1;
      this.fetchSearchResults();
    },
    
    // 获取搜索结果
    fetchSearchResults() {
      getSearchResult({
        query: this.searchQuery,
        limit: this.pageSize,
        page: this.currentPage
      }).then(response => {
        if (response.data) {
          // 直接使用返回的数据，基于提供的JSON格式
          this.searchResults = this.processSearchResults(response.data.items || []);
          this.total = parseInt(response.data.totalResults || '0', 10);
          this.totalPages = Math.ceil(this.total / this.pageSize);
        } else {
          this.searchResults = [];
          this.total = 0;
          this.totalPages = 1;
          this.$message.error('搜索失败: 未收到数据');
        }
        
        this.hasSearched = true;
        this.showResults = true;
        this.loading = false;
      }).catch(error => {
        console.error('搜索请求错误:', error);
        this.searchResults = [];
        this.total = 0;
        this.totalPages = 1;
        this.hasSearched = true;
        this.showResults = true;
        this.loading = false;
        this.$message.error('搜索请求失败: ' + (error.message || '网络错误'));
      });
    },
    
    // 处理搜索结果
    processSearchResults(items) {
      // 根据提供的JSON格式转换结果
      return items.map(item => ({
        title: item.title || '无标题文档',
        url: item.link || '#',
        content: item.description || '无内容摘要',
        type: this.determineDocType(item),
        date: this.formatDate(item.pubDate),
        sizeInfo: item.sizename || null,
        originalData: item
      }));
    },
    
    // 格式化日期
    formatDate(dateString) {
      if (!dateString) return null;
      
      try {
        const date = new Date(dateString);
        return date.toLocaleDateString('zh-CN');
      } catch (e) {
        return dateString;
      }
    },
    
    // 确定文档类型
    determineDocType(item) {
      // 根据文件名和路径判断文档类型
      const fileName = item.file || '';
      const path = item.path || '';
      const fullPath = (path + '/' + fileName).toLowerCase();
      
      if (fullPath.endsWith('.pdf')) return 'pdf';
      if (fullPath.endsWith('.doc') || fullPath.endsWith('.docx')) return 'doc';
      if (fullPath.endsWith('.xls') || fullPath.endsWith('.xlsx')) return 'xls';
      if (fullPath.endsWith('.ppt') || fullPath.endsWith('.pptx')) return 'ppt';
      if (fullPath.endsWith('.txt')) return 'txt';
      
      return 'html'; // 默认为HTML
    },
    
    // 切换页面
    changePage(page) {
      if (page === this.currentPage) return;
      this.currentPage = page;
      this.loading = true;
      this.fetchSearchResults();
    },
    
    // 清除搜索
    clearSearch() {
      this.searchQuery = '';
      this.showResults = false;
      this.hasSearched = false;
    },
    
    // 添加到知识库
    addToKnowledgeBase(result) {
      console.log('=== 添加到知识库 ===');
      console.log('文档:', result);
      this.currentDocument = result;
      this.knowledgeBaseDialogVisible = true;
      
      // 从 localStorage 获取当前知识库名称
      const currentKBFromStorage = localStorage.getItem('currentKnowledgeBaseName');
      console.log('从 localStorage 获取的当前知识库名称:', currentKBFromStorage);
      
      // 只有在没有选中任何知识库时才重置
      if (!this.selectedKnowledgeBase) {
        this.selectedKnowledgeBase = null;
      }
      console.log('当前选中的知识库:', this.selectedKnowledgeBase);
      this.loadKnowledgeBaseList();
    },
    
    // 加载知识库列表
    loadKnowledgeBaseList() {
      // 获取用户ID
      const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
      console.log('用户信息:', userInfo);
      
      if (!userInfo.id) {
        this.$message.error("未找到用户信息，请重新登录");
        return;
      }
      
      // 获取当前在 knowledgeList 页面中选中的知识库名称
      const currentKBFromStorage = localStorage.getItem('currentKnowledgeBaseName');
      console.log('从 localStorage 获取的当前知识库名称:', currentKBFromStorage);
      
      // 加载知识库列表
      knowledge_space_list({ owner: userInfo.id })
        .then(res => {
          console.log('获取知识库列表响应:', res);
          
          if (res.data.success) {
            this.knowledgeBaseList = res.data.data || [];
            console.log('知识库列表:', this.knowledgeBaseList); // 调试信息
            
            // 如果有知识库列表
            if (this.knowledgeBaseList.length > 0) {
              console.log('知识库列表不为空，尝试设置默认选中项');
              
              // 尝试根据当前选中的知识库来设置默认选中项
              let found = false;
              if (currentKBFromStorage) {
                console.log('尝试匹配当前选中的知识库:', currentKBFromStorage);
                // 查找与当前页面选中知识库同名的项
                const matched = this.knowledgeBaseList.find(item => item.name === currentKBFromStorage);
                if (matched) {
                  console.log('找到匹配的知识库:', matched);
                  this.selectedKnowledgeBase = matched.name;
                  found = true;
                } else {
                  console.log('未找到匹配的知识库');
                }
              }
              
              // 如果没找到匹配的，默认选中第一个
              if (!found) {
                console.log('未找到匹配项，默认选中第一个知识库:', this.knowledgeBaseList[0]);
                this.selectedKnowledgeBase = this.knowledgeBaseList[0].name;
              }
              
              console.log('最终选中的知识库:', this.selectedKnowledgeBase);
            } else {
              console.log('知识库列表为空');
              this.selectedKnowledgeBase = null;
            }
          } else {
            console.log('获取知识库列表失败:', res.data.message);
            this.$message.error(res.data.message || "获取知识库列表失败");
          }
        })
        .catch(error => {
          console.error("获取知识库列表失败:", error);
          this.$message.error("获取知识库列表失败，请稍后重试");
        });
    },
    
    // 选择知识库
    selectKnowledgeBase(item) {
      console.log('用户选择知识库:', item); // 调试信息
      this.selectedKnowledgeBase = item.name;
      console.log('设置选中的知识库为:', this.selectedKnowledgeBase);
    },
    
    // 确认添加到知识库
    confirmAddToKnowledgeBase() {
      // 构造添加文档的参数
      if (!this.selectedKnowledgeBase || !this.currentDocument) {
        this.$message.warning("请先选择知识库");
        return;
      }
      
      this.uploadingToKnowledgeBase = true;
      
      try {
        const userInfo = JSON.parse(localStorage.getItem("userInfo"));
        if (!userInfo || !userInfo.id) {
          this.$message.error("获取用户信息失败，请重新登录");
          this.uploadingToKnowledgeBase = false;
          return;
        }
        
        // 构建上传参数
        const params = {
          space_name: this.selectedKnowledgeBase,
          doc_file_links: [this.currentDocument.url], // 文档链接
          task_types: "Fast", // 固定值
          secrecy: "F8DCCCE3E063D128", // 固定值
          review_role: "-2", // 固定值
          owner: String(userInfo.id),
          user_full_name: userInfo.fullName || userInfo.username || "未知用户",
          doc_type: "DOCUMENT" // 固定值
        };
        
        // 调用添加文档API
        upload_to_space(params)
          .then(res => {
            if (res.data.success) {
              this.$message.success("文档已成功添加到知识库");
              this.knowledgeBaseDialogVisible = false;
              this.currentDocument = null;
            } else {
              this.$message.error(res.data.message || "添加文档失败");
            }
          })
          .catch(error => {
            console.error("添加到知识库失败:", error);
            this.$message.error("添加到知识库失败，请稍后重试");
          })
          .finally(() => {
            this.uploadingToKnowledgeBase = false;
          });
      } catch (error) {
        console.error("添加到知识库失败:", error);
        this.$message.error("添加到知识库失败，请稍后重试");
        this.uploadingToKnowledgeBase = false;
      }
    },
    
    // 关闭知识库对话框
    handleKnowledgeBaseDialogClose() {
      this.knowledgeBaseDialogVisible = false;
      // 不重置 selectedKnowledgeBase，保留用户的选择
      this.currentDocument = null;
    },
    
    // 格式化URL
    formatUrl(url) {
      try {
        // 处理文件URL格式
        if (url.startsWith('file://')) {
          const parts = url.split('/');
          return parts[parts.length - 1];
        }
        
        const urlObj = new URL(url);
        return `${urlObj.hostname}${urlObj.pathname.length > 30 ? urlObj.pathname.substring(0, 30) + '...' : urlObj.pathname}`;
      } catch (e) {
        return url;
      }
    },
    
    // 获取结果类型样式类
    getResultTypeClass(result) {
      const type = result.type || 'html';
      return `type-${type}`;
    },
    
    // 获取结果类型名称
    getResultType(result) {
      const typeMap = {
        'pdf': 'PDF文档',
        'doc': 'Word文档',
        'xls': 'Excel表格',
        'ppt': '演示文稿',
        'txt': '文本文件',
        'html': '网页'
      };
      return typeMap[result.type || 'html'] || '文档';
    },
    
    // 获取随机日期
    getRandomDate() {
      const start = new Date(2022, 0, 1);
      const end = new Date();
      const randomDate = new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
      return randomDate.toLocaleDateString('zh-CN');
    },

    /**
     * 下载文件
     */
    async downloadFile(result) {
      if (!result.url) {
        this.$message.error('文件链接不存在');
        return;
      }

      try {
        // 确定请求的来源
        let origin = '';
        if (window.location.hostname === 'localhost') {
          origin = 'http://192.168.48.128:5000';
        } else {
          origin = window.origin;
        }

        // 使用 FormData 传递参数
        const formData = new FormData();
        formData.append("doc_ftp_link", result.url);

        // ✅ 获取 JWT token 用于身份认证
        const token = localStorage.getItem('token');

        // 调用 ftp_download 接口
        const response = await fetch(`${origin}/knowledge/document/ftp_download`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}` // ✅ 添加 JWT 认证
          },
          body: formData
        });

        if (response.ok) {
          const responseData = await response.json();

          if (responseData.success && responseData.data && responseData.data.download_url) {
            // 使用返回的 download_url 进行下载
            const downloadUrl = responseData.data.download_url;
            const fileName = responseData.data.filename || result.title || 'download';

            // 创建下载链接并触发下载
            const link = document.createElement('a');
            link.href = downloadUrl;
            link.download = fileName;
            link.target = '_blank';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            this.$message.success('文件下载成功');
          } else {
            this.$message.error(`下载失败: ${responseData.err_msg || '获取下载链接失败'}`);
          }
        } else {
          const errorData = await response.json();
          this.$message.error(`下载失败: ${errorData.message || '未知错误'}`);
        }
      } catch (error) {
        console.error('下载文件时出错:', error);
        this.$message.error(`下载失败: ${error.message}`);
      }
    }
  }
};
</script>

<style scoped lang="scss">
.doc-search {
  .search-form {
    margin-bottom: 20px;
    width: 100%;
    box-sizing: border-box;
    position: relative;
    z-index: 10;
  }
  
  .search-input-container {
    display: flex;
    width: 100%;
    box-sizing: border-box;
    gap: 0;
    position: relative;
  }
  
  .search-input-container .el-input {
    flex: 1;
    width: auto;
  }
  
  .search-input-container .el-input__inner {
    border-top-right-radius: 0;
    border-bottom-right-radius: 0;
    width: 100%;
    height: 32px;
  }
  
  .search-button {
    background-color: #409EFF;
    border-color: #409EFF;
    color: white;
    transition: all 0.3s;
    padding: 0 20px;
    border-top-left-radius: 0;
    border-bottom-left-radius: 0;
    border-top-right-radius: 4px;
    border-bottom-right-radius: 4px;
    white-space: nowrap;
    min-width: 80px;
    height: 32px;
    line-height: 1;
    position: relative;
    z-index: 5;
  }
  
  .search-button:hover {
    background-color: #66b1ff;
    border-color: #66b1ff;
  }
  
  .search-button i {
    margin-right: 5px;
  }
  
  /* 确保对话框内容区域正确处理宽度和高度 */
  ::v-deep .el-dialog__body {
    padding: 20px;
    box-sizing: border-box;
    width: 100%;
    height: calc(100% - 120px); /* 减去标题栏和footer的高度 */
    overflow-y: auto;
  }
  
  ::v-deep .el-dialog__body .search-form {
    margin-bottom: 20px;
    width: 100%;
  }
  
  /* 确保全屏模式下的正确显示 */
  ::v-deep .el-dialog.is-fullscreen {
    width: 100% !important;
    height: 100% !important;
    margin-top: 0 !important;
  }
  
  ::v-deep .el-dialog.is-fullscreen .el-dialog__body {
    padding: 20px;
    height: calc(100% - 120px);
    overflow-y: auto;
    box-sizing: border-box;
  }
  
  /* 非全屏模式下的对话框高度 */
  ::v-deep .el-dialog:not(.is-fullscreen) {
    height: 80vh !important;
    max-height: 90vh !important;
    margin-top: 5vh !important;
  }
  
  @media (max-width: 768px) {
    .search-button {
      padding: 0 10px;
      min-width: 60px;
    }
    
    .search-button span {
      display: none;
    }
    
    .search-button i {
      margin-right: 0;
    }
    
    ::v-deep .el-dialog {
      width: 95% !important;
    }
    
    .dialog-header {
      padding-right: 100px;
    }
    
    .dialog-header-actions {
      right: 10px;
    }
    
    .fullscreen-button {
      padding: 0 10px;
      min-width: 60px;
    }
    
    .fullscreen-button span {
      display: none;
    }
    
    .fullscreen-button i {
      margin-right: 0;
    }
  }
  
  /* 全屏模式下的特殊处理 */
  ::v-deep .el-dialog.is-fullscreen .el-dialog__header {
    padding-right: 120px !important;
  }
  
  .dialog-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    position: relative;
    padding-right: 120px; /* 为按钮区域留出足够空间 */
  }
  
  .dialog-header-actions {
    display: flex;
    align-items: center;
    gap: 8px; /* 确保按钮间最小间距为8px */
    position: absolute;
    right: 15px;
    top: 50%;
    transform: translateY(-50%);
    z-index: 100;
  }
  
  .fullscreen-button {
    margin: 0;
  }
  
  /* 确保对话框标题不会与按钮重叠 */
  ::v-deep .el-dialog__header {
    padding-right: 80px !important;
  }
  
  .search-results {
    margin-top: 20px;
    max-height: 65vh;
    overflow-y: auto;
    position: relative;
    z-index: 1;
  }
  
  .search-results.fullscreen {
    max-height: calc(100vh - 200px);
  }
  
  .results-header {
    margin-bottom: 15px;
    width: 100%;
    box-sizing: border-box;
    min-height: 24px; /* 确保有足够的高度显示文字 */
  }
  
  .result-stats {
    color: #70757a;
    font-size: 14px;
    margin: 0;
    line-height: 1.5; /* 确保文字垂直居中 */
  }
  
  .highlight {
    color: #202124;
    font-weight: 500;
  }
  
  .search-term {
    font-style: italic;
  }
  
  .no-results {
    display: flex;
    align-items: center;
    gap: 8px;
    color: #ea4335;
    font-size: 14px;
    line-height: 1.5; /* 确保文字垂直居中 */
  }
  
  .results-list {
    width: 100%;
  }
  
  .result-item {
    background-color: white;
    border-radius: 8px;
    margin-bottom: 14px;
    padding: 15px;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
    transition: all 0.2s;
    width: 100%;
  }
  
  .result-item:hover {
    box-shadow: 0 1px 6px rgba(32, 33, 36, 0.15);
  }
  
  .first-result {
    border-left: 4px solid #4285f4;
  }
  
  .result-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 4px;
  }
  
  .result-title-container {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-grow: 1;
    min-width: 0;
    max-width: 75%;
  }
  
  .result-title {
    font-size: 18px;
    color: #333;
    line-height: 1.3;
    margin: 0;
    display: inline-block;
    max-width: 100%;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    font-weight: 500;
  }
  
  .result-type {
    font-size: 12px;
    color: white;
    padding: 2px 6px;
    border-radius: 3px;
    font-weight: 500;
    display: inline-block;
    flex-shrink: 0;
    height: 20px; /* 设置固定高度确保文字显示完整 */
    line-height: 16px; /* 调整行高使文字垂直居中 */
    box-sizing: border-box;
  }
  
  .type-pdf {
    background-color: #ea4335;
  }
  
  .type-doc {
    background-color: #4285f4;
  }
  
  .type-xls {
    background-color: #34a853;
  }
  
  .type-ppt {
    background-color: #fbbc05;
  }
  
  .type-txt {
    background-color: #34a853;
  }
  
  .type-html {
    background-color: #80868b;
  }
  
  .result-url {
    font-size: 12px;
    color: #006621;
    display: block;
    margin-top: 4px;
    text-decoration: none;
    max-width: 100%;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  
  .result-url i {
    color: #5f6368;
    font-size: 14px;
  }
  
  .result-content {
    font-size: 14px;
    color: #4d5156;
    margin: 6px 0 8px;
    line-height: 1.5;
    word-break: break-word;
    overflow: hidden;
    display: -webkit-box;
    -webkit-line-clamp: 6;
    line-clamp: 6;
    -webkit-box-orient: vertical;
  }
  
  .result-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 12px;
    color: #70757a;
  }
  
  .result-actions {
    display: flex;
    gap: 8px;
  }
  
  .pagination {
    display: flex;
    justify-content: center;
    align-items: center;
    margin-top: 25px;
  }
  
  /* 加载中样式 */
  .loading-overlay {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: rgba(255, 255, 255, 0.7);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 1000;
  }
  
  .loading-spinner {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16px;
    background-color: white;
    border-radius: 8px;
    padding: 24px 32px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  }
  
  .loading-spinner i {
    font-size: 32px;
    color: #4285f4;
  }
  
  .loading-spinner span {
    font-size: 16px;
    color: #5f6368;
  }
  
  /* 知识库选择对话框样式 */
  .knowledge-base-selection {
    max-height: 60vh;
    overflow-y: auto;
    padding: 10px 0;
  }
  
  .no-knowledge-base {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 40px 0;
    color: #909399;
    
    i {
      font-size: 48px;
      margin-bottom: 16px;
    }
    
    p {
      font-size: 16px;
    }
  }
  
  .knowledge-base-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
    gap: 16px;
  }
  
  .knowledge-base-card {
    border-radius: 8px;
    border: 1px solid #ebeef5;
    background-color: #fff;
    overflow: hidden;
    transition: all 0.3s;
    height: 150px;
    cursor: pointer;
    position: relative;
    display: flex;
    flex-direction: column;
    
    &:hover {
      box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
      transform: translateY(-2px);
    }
    
    &.selected {
      border: 2px solid #5da3ec;
      box-shadow: 0 2px 12px 0 rgba(93, 163, 236, 0.2);
      
      &::after {
        content: "\e6da";
        font-family: element-icons !important;
        position: absolute;
        right: 8px;
        top: 8px;
        color: #5da3ec;
        font-size: 18px;
      }
    }
  }
  
  .knowledge-base-card-header {
    background-color: #5da3ec;
    color: white;
    padding: 8px 12px;
    display: flex;
    align-items: center;
    min-height: 40px; /* 设置最小高度确保内容显示 */
  }
  
  .knowledge-base-card-header i {
    margin-right: 8px;
    font-size: 18px;
    line-height: 1; /* 确保图标行高正常 */
  }
  
  .knowledge-base-card-header .knowledge-base-name {
    font-weight: 600;
    font-size: 16px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    flex: 1; /* 占据剩余空间 */
    line-height: 1.2; /* 设置行高确保文字垂直居中 */
  }
  
  .knowledge-base-card-body {
    padding: 12px;
    flex-grow: 1;
    display: flex;
    flex-direction: column;
  }
  
  .knowledge-base-info {
    margin-bottom: 8px;
    font-size: 14px;
    color: #606266;
  }
  
  .knowledge-base-desc {
    font-size: 13px;
    color: #909399;
    overflow: hidden;
    display: -webkit-box;
    -webkit-line-clamp: 3;
    line-clamp: 3;
    -webkit-box-orient: vertical;
    line-height: 1.4;
  }
  
  .result-title-container {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-grow: 1;
    min-width: 0;
    max-width: 75%;
  }
  
  @media (max-width: 768px) {
    .result-title-container {
      max-width: 65%;
    }
    
    .result-title {
      font-size: 16px;
    }
    
    .result-content {
      -webkit-line-clamp: 3;
      line-clamp: 3;
    }
    
    .search-form .el-input-group__append {
      padding: 0 10px;
    }
    
    .search-form .el-input-group__append span {
      display: none;
    }
    
    .search-form .el-input-group__append i {
      margin-right: 0;
    }
  }
  
  @media (max-width: 480px) {
    .result-header {
      flex-direction: column;
      gap: 10px;
    }
    
    .result-title-container {
      max-width: 100%;
    }
    
    .result-content {
      -webkit-line-clamp: 2;
      line-clamp: 2;
    }
  }
}
</style>