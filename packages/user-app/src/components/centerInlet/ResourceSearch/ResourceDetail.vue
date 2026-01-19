<template>
  <div class="resource-detail">
    <div class="detail-header">
      <el-button 
        type="primary" 
        icon="el-icon-arrow-left" 
        @click="goBack"
        size="small"
      >
        返回列表
      </el-button>
      
      <div class="header-actions">
        <el-button 
          type="primary" 
          @click="handleAddToKnowledgeBase"
        >
          <i class="el-icon-plus"></i>
          添加到知识库
        </el-button>
        <el-button 
          type="success" 
          @click="handleDownload"
        >
          <i class="el-icon-download"></i>
          下载
        </el-button>
      </div>
    </div>
    
    <div class="detail-content">
      <div class="resource-info">
        <h2 class="resource-title">
          {{ resource.name }}
          <span 
            class="resource-type-tag" 
            :class="`type-${resource.type}`"
          >
            {{ getResourceTypeLabel(resource.type) }}
          </span>
        </h2>
        
        <div class="resource-meta">
          <div class="meta-row">
            <span class="meta-label">所有者:</span>
            <span class="meta-value">{{ resource.owner }}</span>
          </div>
          <div class="meta-row">
            <span class="meta-label">创建时间:</span>
            <span class="meta-value">{{ formatDate(resource.createTime) }}</span>
          </div>
          <div class="meta-row">
            <span class="meta-label">密级:</span>
            <span class="meta-value">{{ getSecrecyLabel(resource.secrecy) }}</span>
          </div>
          <div class="meta-row">
            <span class="meta-label">状态:</span>
            <span class="meta-value">
              <span :class="`status-${resource.status}`">
                {{ getStatusLabel(resource.status) }}
              </span>
            </span>
          </div>
        </div>
        
        <div class="resource-description">
          <h3>描述</h3>
          <p>{{ resource.description || '暂无描述' }}</p>
        </div>
        
        <div class="resource-content" v-if="resource.content">
          <h3>内容预览</h3>
          <div class="content-preview" v-html="resource.content"></div>
        </div>
      </div>
      
    </div>
    
  </div>
</template>

<script>
import { knowledge_space_list } from "@shared/request/requestBase.js";

export default {
  name: 'ResourceDetail',
  props: {
    resource: {
      type: Object,
      required: true
    }
  },
  data() {
    return {
      knowledgeBaseDialogVisible: false,
      knowledgeBaseList: [],
      selectedKnowledgeBase: null,
      hasPermission: true, // 模拟权限控制
      resourceTypes: {
        'knowledge': '知识库',
        'document': '文档',
        'corpus': '语料'
      },
      secrecyLevels: {
        'public': '公开',
        'internal': '内部',
        'confidential': '机密'
      },
      statuses: {
        'TODO': '待处理',
        'RUNNING': '处理中',
        'FINISHED': '已完成',
        'FAILED': '失败'
      }
    };
  },
  methods: {
    goBack() {
      this.$emit('back');
    },
    
    handleAddToKnowledgeBase() {
      this.knowledgeBaseDialogVisible = true;
      this.loadKnowledgeBaseList();
    },
    
    handleDownload() {
      this.$message.success('开始下载资源...');
    },
    
    handleEditPermissions() {
      this.$message.info('编辑权限功能待实现');
    },
    
    loadKnowledgeBaseList() {
      const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
      if (!userInfo.id) {
        this.$message.error("未找到用户信息，请重新登录");
        return;
      }
      
      knowledge_space_list({ owner: userInfo.id })
        .then(res => {
          if (res.data.success) {
            this.knowledgeBaseList = res.data.data || [];
            // 默认选中第一个
            if (this.knowledgeBaseList.length > 0) {
              this.selectedKnowledgeBase = this.knowledgeBaseList[0].name;
            }
          } else {
            this.$message.error(res.data.message || "获取知识库列表失败");
          }
        })
        .catch(error => {
          console.error("获取知识库列表失败:", error);
          this.$message.error("获取知识库列表失败，请稍后重试");
        });
    },
    
    selectKnowledgeBase(item) {
      this.selectedKnowledgeBase = item.name;
    },
    
    confirmAddToKnowledgeBase() {
      this.$message.success(`资源已添加到知识库: ${this.selectedKnowledgeBase}`);
      this.knowledgeBaseDialogVisible = false;
    },
    
    handleKnowledgeBaseDialogClose() {
      this.knowledgeBaseDialogVisible = false;
    },
    
    getResourceTypeLabel(type) {
      return this.resourceTypes[type] || '未知';
    },
    
    getSecrecyLabel(secrecy) {
      return this.secrecyLevels[secrecy] || '未知';
    },
    
    getStatusLabel(status) {
      return this.statuses[status] || '未知';
    },
    
    formatDate(dateString) {
      if (!dateString) return '';
      const date = new Date(dateString);
      return date.toLocaleDateString('zh-CN');
    }
  }
};
</script>

<style lang="scss" scoped>
.resource-detail {
  .detail-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    padding-bottom: 15px;
    border-bottom: 1px solid #ebeef5;
    
    .header-actions {
      display: flex;
      gap: 10px;
    }
  }
  
  .detail-content {
    .resource-info {
      margin-bottom: 30px;
      
      .resource-title {
        display: flex;
        align-items: center;
        gap: 10px;
        margin-bottom: 20px;
        font-size: 24px;
        font-weight: 500;
        color: #303133;
        
        .resource-type-tag {
          font-size: 14px;
          color: white;
          padding: 4px 8px;
          border-radius: 4px;
          font-weight: 500;
          
          &.type-knowledge {
            background-color: #4285f4;
          }
          
          &.type-document {
            background-color: #34a853;
          }
          
          &.type-corpus {
            background-color: #fbbc05;
          }
        }
      }
      
      .resource-meta {
        background-color: #f9f9f9;
        border-radius: 4px;
        padding: 15px;
        margin-bottom: 20px;
        
        .meta-row {
          display: flex;
          margin-bottom: 10px;
          
          &:last-child {
            margin-bottom: 0;
          }
          
          .meta-label {
            width: 100px;
            font-weight: 500;
            color: #606266;
          }
          
          .meta-value {
            flex: 1;
            color: #303133;
            
            .status-TODO {
              color: #ffc107;
              font-weight: 500;
            }
            
            .status-RUNNING {
              color: #2196f3;
              font-weight: 500;
            }
            
            .status-FINISHED {
              color: #4caf50;
              font-weight: 500;
            }
            
            .status-FAILED {
              color: #f44336;
              font-weight: 500;
            }
          }
        }
      }
      
      .resource-description,
      .resource-content {
        margin-bottom: 25px;
        
        h3 {
          margin: 0 0 15px 0;
          font-size: 18px;
          font-weight: 500;
          color: #303133;
        }
        
        p {
          color: #606266;
          line-height: 1.6;
        }
        
        .content-preview {
          padding: 15px;
          border: 1px solid #ebeef5;
          border-radius: 4px;
          background-color: #fff;
          max-height: 400px;
          overflow-y: auto;
        }
      }
    }
    
    .access-control {
      h3 {
        margin: 0 0 15px 0;
        font-size: 18px;
        font-weight: 500;
        color: #303133;
      }
      
      .permission-info {
        margin-bottom: 20px;
      }
    }
  }
  
  // 知识库选择对话框样式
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
    
    &:hover {
      box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
      transform: translateY(-2px);
    }
    
    &.selected {
      border: 2px solid #5da3ec;
      box-shadow: 0 2px 12px 0 rgba(93, 163, 236, 0.2);
    }
  }
  
  .knowledge-base-card-header {
    background-color: #5da3ec;
    color: white;
    padding: 8px 12px;
    display: flex;
    align-items: center;
    
    i {
      margin-right: 8px;
      font-size: 18px;
    }
    
    .knowledge-base-name {
      font-weight: 600;
      font-size: 16px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      flex: 1;
    }
  }
  
  .knowledge-base-card-body {
    padding: 12px;
    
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
  }
}

@media (max-width: 768px) {
  .resource-detail {
    .detail-header {
      flex-direction: column;
      gap: 15px;
      align-items: stretch;
    }
    
    .detail-content {
      .resource-info {
        .resource-title {
          font-size: 20px;
        }
        
        .resource-meta {
          .meta-row {
            flex-direction: column;
            gap: 5px;
          }
        }
      }
    }
    
    .knowledge-base-grid {
      grid-template-columns: 1fr;
    }
  }
}
</style>