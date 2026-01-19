<!--
  @description: 现代化联网检索按钮组件
 -->
<template>
  <div class="modern-search-button" @click="toggleSearch" :class="{ active: isActive, disabled: disabled }">
    <!-- 中间文字 -->
    <div class="text-section">
      联网检索
    </div>
    
    <!-- 右侧搜索图标 -->
    <div class="icon-section right-icon">
      <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
        <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
      </svg>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ModernSearchButton',
  props: {
    disabled: {
      type: Boolean,
      default: false
    },
    value: {
      type: Boolean,
      default: false
    }
  },
  computed: {
    isActive() {
      console.log('ModernSearchButton isActive:', this.value);
      return this.value;
    }
  },
  methods: {
    toggleSearch() {
      if (!this.disabled) {
        this.$emit('input', !this.value);
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.modern-search-button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 12px 20px;
  min-height: 44px;
  border-radius: 22px;
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
  border: 2px solid #dee2e6;
  color: #6c757d;
  font-size: 14px;
  font-weight: 500;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
  cursor: pointer;
  transition: all 0.2s ease;
  user-select: none;
  outline: none;
  
  &:hover {
    background: linear-gradient(135deg, #e9ecef 0%, #dee2e6 100%);
    border-color: #adb5bd;
    color: #495057;
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(108, 117, 125, 0.15);
  }
  
  &:active {
    transform: translateY(0);
    box-shadow: 0 2px 6px rgba(108, 117, 125, 0.15);
  }
  
  &.active {
    background: linear-gradient(135deg, #6bb6ff 0%, #4a90e2 100%);
    border-color: #4a90e2;
    color: white;
    
    &:hover {
      background: linear-gradient(135deg, #5aa5ee 0%, #3984d1 100%);
      border-color: #3984d1;
      color: white;
    }
  }
  
  &.disabled {
    background: linear-gradient(135deg, #f0f0f0 0%, #e0e0e0 100%);
    border-color: #d6d6d6;
    color: #c0c0c0;
    cursor: not-allowed;
    
    &:hover {
      transform: none;
      box-shadow: none;
      background: linear-gradient(135deg, #f0f0f0 0%, #e0e0e0 100%);
      border-color: #d6d6d6;
      color: #c0c0c0;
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
  .modern-search-button {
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