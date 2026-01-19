<!--
  @description: 悬浮反馈按钮组件，在页面右下角显示一个可点击的反馈按钮
  @file: FloatingFeedback.vue
  @module: components
 -->
<template>
  <div class="floating-feedback" :style="buttonPosition">
    <transition name="feedback-bounce">
      <div
        v-if="showButton"
        class="feedback-button"
        @click="handleClick"
        @mousedown="handleMouseDown"
        :class="{ 'feedback-button--animate': animate, 'feedback-button--dragging': isDragging }"
      >
        <i class="el-icon-chat-dot-square"></i>
        <span class="feedback-text">反馈</span>
      </div>
    </transition>

    <feedback-dialog
      :visible.sync="dialogVisible"
    />
  </div>
</template>

<script>
/**
 * @description 悬浮反馈组件
 * @file FloatingFeedback.vue
 */
import FeedbackDialog from './FeedbackDialog.vue'

export default {
  /**
   * @description 组件名称
   * @type {String}
   */
  name: 'FloatingFeedback',
  /**
   * @description 注册子组件
   */
  components: {
    /**
     * @description 反馈对话框组件
     */
    FeedbackDialog
  },
  /**
   * @description 组件数据
   */
  data() {
    return {
      /**
       * @description 控制悬浮按钮是否显示
       * @type {Boolean}
       */
      showButton: false,
      /**
       * @description 控制反馈对话框是否可见
       * @type {Boolean}
       */
      dialogVisible: false,
      /**
       * @description 控制按钮是否执行动画效果
       * @type {Boolean}
       */
      animate: false,
      /**
       * @description 控制按钮是否正在拖动
       * @type {Boolean}
       */
      isDragging: false,
      /**
       * @description 按钮位置
       * @type {Object}
       */
      position: {
        right: 24,
        bottom: 80
      },
      /**
       * @description 拖动起始位置
       * @type {Object}
       */
      dragStart: {
        x: 0,
        y: 0,
        right: 0,
        bottom: 0
      },
      /**
       * @description 是否发生了移动
       * @type {Boolean}
       */
      hasMoved: false
    }
  },
  computed: {
    /**
     * @description 计算按钮位置样式
     */
    buttonPosition() {
      return {
        right: `${this.position.right}px`,
        bottom: `${this.position.bottom}px`
      }
    }
  },
  mounted() {
    /**
     * @description 组件挂载后检查用户登录状态并添加周期性动画
     */
    this.loadPosition()
    this.checkUserLogin()
    this.addPeriodicAnimation()

    this.$router.afterEach(() => {
      this.checkUserLogin()
    })
  },
  methods: {
    /**
     * @description 加载保存的位置
     */
    loadPosition() {
      const savedPosition = localStorage.getItem('floatingFeedbackPosition')
      if (savedPosition) {
        try {
          this.position = JSON.parse(savedPosition)
        } catch (e) {
          console.error('Failed to load position:', e)
        }
      }
    },

    /**
     * @description 保存位置
     */
    savePosition() {
      localStorage.setItem('floatingFeedbackPosition', JSON.stringify(this.position))
    },

    /**
     * @description 处理鼠标按下事件
     */
    handleMouseDown(e) {
      // 阻止默认行为
      e.preventDefault()

      this.isDragging = true
      this.hasMoved = false

      // 记录起始位置
      this.dragStart.x = e.clientX
      this.dragStart.y = e.clientY
      this.dragStart.right = this.position.right
      this.dragStart.bottom = this.position.bottom

      // 添加全局事件监听
      document.addEventListener('mousemove', this.handleMouseMove)
      document.addEventListener('mouseup', this.handleMouseUp)

      // 添加样式防止文本选中
      document.body.style.userSelect = 'none'
    },

    /**
     * @description 处理鼠标移动事件
     */
    handleMouseMove(e) {
      if (!this.isDragging) return

      // 计算移动距离
      const deltaX = this.dragStart.x - e.clientX
      const deltaY = this.dragStart.y - e.clientY

      // 如果移动距离超过阈值，标记为已移动
      if (Math.abs(deltaX) > 5 || Math.abs(deltaY) > 5) {
        this.hasMoved = true
      }

      // 更新位置
      let newRight = this.dragStart.right + deltaX
      let newBottom = this.dragStart.bottom + deltaY

      // 限制在视口范围内
      const minDistance = 10
      const maxRight = window.innerWidth - 70
      const maxBottom = window.innerHeight - 70

      newRight = Math.max(minDistance, Math.min(maxRight, newRight))
      newBottom = Math.max(minDistance, Math.min(maxBottom, newBottom))

      this.position.right = newRight
      this.position.bottom = newBottom
    },

    /**
     * @description 处理鼠标释放事件
     */
    handleMouseUp() {
      if (this.isDragging) {
        this.isDragging = false

        // 移除全局事件监听
        document.removeEventListener('mousemove', this.handleMouseMove)
        document.removeEventListener('mouseup', this.handleMouseUp)

        // 恢复文本选中
        document.body.style.userSelect = ''

        // 保存位置
        if (this.hasMoved) {
          this.savePosition()
        }
      }
    },

    /**
     * @description 处理点击事件
     */
    handleClick() {
      // 只有在没有拖动的情况下才打开对话框
      if (!this.hasMoved) {
        this.openFeedback()
      }
    },

    /**
     * @description 检查用户登录状态，根据状态控制按钮显示
     */
    checkUserLogin() {
      const token = localStorage.getItem('token')
      const userInfo = localStorage.getItem('userInfo')
      
      this.showButton = !!(token && userInfo)
      
      if (this.showButton) {
        setTimeout(() => {
          this.animate = true
          setTimeout(() => {
            this.animate = false
          }, 600)
        }, 2000)
      }
    },
    
    /**
     * @description 打开反馈对话框
     */
    openFeedback() {
      this.dialogVisible = true
    },
    
    /**
     * @description 添加周期性动画效果
     */
    addPeriodicAnimation() {
      setInterval(() => {
        if (this.showButton && !this.dialogVisible) {
          this.animate = true
          setTimeout(() => {
            this.animate = false
          }, 600)
        }
      }, 30000)
    }
  },
  beforeDestroy() {
    /**
     * @description 组件销毁前清除动画定时器和事件监听
     */
    if (this.animationInterval) {
      clearInterval(this.animationInterval)
    }

    // 清除可能残留的事件监听
    document.removeEventListener('mousemove', this.handleMouseMove)
    document.removeEventListener('mouseup', this.handleMouseUp)
    document.body.style.userSelect = ''
  }
}
</script>

<style lang="scss" scoped>
.floating-feedback {
  position: fixed;
  z-index: 2000;

  .feedback-button {
    width: 60px;
    height: 60px;
    background: linear-gradient(135deg, #667eea 0%);
    border-radius: 50%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    cursor: move;
    box-shadow: 0 4px 16px rgba(102, 126, 234, 0.4);
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    color: white;
    user-select: none;

    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 6px 24px rgba(102, 126, 234, 0.5);
      background: linear-gradient(135deg, #5a67d8 0%);
    }

    &:active {
      cursor: grabbing;
    }

    &--dragging {
      cursor: grabbing;
      transform: scale(1.05);
      box-shadow: 0 8px 32px rgba(102, 126, 234, 0.6);
      transition: none;
    }

    &--animate {
      animation: feedbackPulse 0.6s ease-in-out;
    }

    i {
      font-size: 20px;
      margin-bottom: 2px;
      pointer-events: none;
    }

    .feedback-text {
      font-size: 10px;
      font-weight: 500;
      letter-spacing: 0.5px;
      pointer-events: none;
    }
  }
}

.feedback-bounce-enter-active {
  animation: feedbackBounceIn 0.6s cubic-bezier(0.68, -0.55, 0.265, 1.55);
}

.feedback-bounce-leave-active {
  animation: feedbackBounceOut 0.3s ease-in;
}

@keyframes feedbackBounceIn {
  0% {
    opacity: 0;
    transform: scale(0.3) translateY(100px);
  }
  50% {
    opacity: 0.8;
    transform: scale(1.05) translateY(-10px);
  }
  70% {
    transform: scale(0.95) translateY(0);
  }
  100% {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}

@keyframes feedbackBounceOut {
  0% {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
  100% {
    opacity: 0;
    transform: scale(0.8) translateY(20px);
  }
}

@keyframes feedbackPulse {
  0% {
    transform: scale(1);
    box-shadow: 0 4px 16px rgba(102, 126, 234, 0.4);
  }
  50% {
    transform: scale(1.1);
    box-shadow: 0 6px 24px rgba(102, 126, 234, 0.6);
  }
  100% {
    transform: scale(1);
    box-shadow: 0 4px 16px rgba(102, 126, 234, 0.4);
  }
}

@media (max-width: 768px) {
  .floating-feedback {
    .feedback-button {
      width: 50px;
      height: 50px;

      i {
        font-size: 18px;
      }

      .feedback-text {
        font-size: 9px;
      }
    }
  }
}
</style>