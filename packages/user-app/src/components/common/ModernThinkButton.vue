<!--
  @description: 现代化深度思考按钮组件
 -->
<template>
  <div class="modern-think-button" @click="handleClick" :class="{ active: isActive, disabled: disabled }">
    <!-- 中间文字 -->
    <div class="text-section">
      深度思考
    </div>
    
    <!-- 右侧大脑图标 -->
    <div class="icon-section right-icon">
      <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
        <path d="M21.33,12.91C21.42,14.46 20.71,15.95 19.44,16.86L20.21,18.35C20.44,18.8 20.47,19.33 20.27,19.8C20.08,20.27 19.69,20.64 19.21,20.8L18.42,21.05C18.25,21.11 18.06,21.14 17.88,21.14C17.37,21.14 16.89,20.91 16.56,20.5L14.44,18C13.55,17.85 12.71,17.47 12,16.9C11.5,17.05 11,17.13 10.5,17.13C9.62,17.13 8.74,16.86 8,16.37C7.22,15.85 6.57,15.14 6.12,14.31L3.83,15.95C3.5,16.23 3.07,16.35 2.64,16.28C2.22,16.2 1.84,15.95 1.6,15.6L0.81,14.11C0.58,13.66 0.55,13.13 0.75,12.66C0.95,12.19 1.34,11.82 1.82,11.66L3.27,11.2C3.1,10.5 3,9.77 3,9C3,8.23 3.1,7.5 3.27,6.8L1.82,6.34C1.34,6.18 0.95,5.81 0.75,5.34C0.55,4.87 0.58,4.34 0.81,3.89L1.6,2.4C1.84,2.05 2.22,1.8 2.64,1.72C3.07,1.65 3.5,1.77 3.83,2.05L6.12,3.69C6.57,2.86 7.22,2.15 8,1.63C8.74,1.14 9.62,0.87 10.5,0.87C11,0.87 11.5,0.95 12,1.1C12.71,0.53 13.55,0.15 14.44,0L16.56,2.5C16.89,2.09 17.37,1.86 17.88,1.86C18.06,1.86 18.25,1.89 18.42,1.95L19.21,2.2C19.69,2.36 20.08,2.73 20.27,3.2C20.47,3.67 20.44,4.2 20.21,4.65L19.44,6.14C20.71,7.05 21.42,8.54 21.33,10.09M12,15.45C13.57,15.45 15.07,14.79 16.14,13.72C17.21,12.65 17.87,11.15 17.87,9.58C17.87,8.01 17.21,6.51 16.14,5.44C15.07,4.37 13.57,3.71 12,3.71C10.43,3.71 8.93,4.37 7.86,5.44C6.79,6.51 6.13,8.01 6.13,9.58C6.13,11.15 6.79,12.65 7.86,13.72C8.93,14.79 10.43,15.45 12,15.45Z"/>
      </svg>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ModernThinkButton',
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
      console.log('ModernThinkButton isActive:', this.value);
      return this.value;
    }
  },
  methods: {
    handleClick() {
      if (!this.disabled) {
        this.$emit('input', !this.value);
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.modern-think-button {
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
  .modern-think-button {
    padding: 10px 20px;
    gap: 10px;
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