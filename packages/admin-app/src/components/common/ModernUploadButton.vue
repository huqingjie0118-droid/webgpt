<!--
  @description: 现代化文件上传按钮组件
 -->
<template>
  <div class="modern-upload-button" @click="triggerUpload" :class="{ disabled: disabled }">
    <!-- 中间文字 -->
    <div class="text-section">
      文件上传
    </div>
    
    <!-- 右侧上传图标 -->
    <div class="icon-section right-icon">
      <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
        <path d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z"/>
      </svg>
    </div>
    
    <!-- 隐藏的文件输入 -->
    <input 
      ref="fileInput"
      type="file" 
      :accept="accept"
      @change="handleFileChange"
      style="display: none;"
    />
  </div>
</template>

<script>
export default {
  name: 'ModernUploadButton',
  props: {
    disabled: {
      type: Boolean,
      default: false
    },
    accept: {
      type: String,
      default: '.doc, .docx, .pdf, .txt, .xls, .xlsx, .csv, .ppt, .pptx'
    }
  },
  methods: {
    triggerUpload() {
      if (!this.disabled) {
        this.$refs.fileInput.click();
      }
    },
    handleFileChange(event) {
      const file = event.target.files[0];
      if (file) {
        // 构造与原SingleFile组件兼容的file对象
        const fileObj = {
          raw: file,
          name: file.name,
          size: file.size,
          type: file.type,
          status: 'ready'
        };
        this.$emit('file-selected', fileObj);
        // 清空input以允许重复选择同一文件
        event.target.value = '';
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.modern-upload-button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 12px 20px;
  min-height: 44px;
  border-radius: 22px;
  background: linear-gradient(135deg, #6bb6ff 0%, #4a90e2 100%);
  border: none;
  color: white;
  font-size: 14px;
  font-weight: 500;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
  cursor: pointer;
  transition: all 0.2s ease;
  user-select: none;
  box-shadow: none;
  outline: none;
  
  &:hover {
    background: linear-gradient(135deg, #5aa5ee 0%, #3984d1 100%);
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(74, 144, 226, 0.3);
  }
  
  &:active {
    transform: translateY(0);
    box-shadow: 0 2px 6px rgba(74, 144, 226, 0.3);
  }
  
  &.disabled {
    background: linear-gradient(135deg, #f0f0f0 0%, #e0e0e0 100%);
    color: #c0c0c0;
    cursor: not-allowed;
    
    &:hover {
      transform: none;
      box-shadow: none;
      background: linear-gradient(135deg, #f0f0f0 0%, #e0e0e0 100%);
    }
  }
  
  .icon-section {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    
    svg {
      display: block;
      transition: all 0.2s ease;
    }
  }
  
  .text-section {
    font-weight: 500;
    letter-spacing: 0.5px;
    white-space: nowrap;
    flex-shrink: 0;
  }
  
  .right-icon {
    width: 16px;
    height: 16px;
  }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .modern-upload-button {
    padding: 10px 16px;
    gap: 8px;
    font-size: 13px;
    min-height: 40px;
    border-radius: 20px;
    
    .icon-section {
      width: 14px;
      height: 14px;
      
      svg {
        width: 14px;
        height: 14px;
      }
    }
  }
}
</style>