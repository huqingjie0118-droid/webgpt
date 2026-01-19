<!--
  @description: 系统处理日志可折叠容器组件，用于显示系统处理过程的日志信息
  @file: SystemProcessLog.vue
  @module: components
-->
<template>
  <div class="system-process-log" v-if="logs.length > 0">
    <div class="log-header" @click="toggleCollapse">
      <div class="log-title">
        <i :class="collapsed ? 'el-icon-caret-right' : 'el-icon-caret-bottom'"></i>
        <span>系统处理过程</span>
        <el-tag size="mini" type="info" v-if="collapsed">{{ logs.length }}条日志</el-tag>
      </div>
      <div class="log-status">
        <el-tag v-if="isProcessing" size="mini" type="primary">
          <i class="el-icon-loading"></i> 处理中
        </el-tag>
        <el-tag v-else size="mini" type="success">
          <i class="el-icon-check"></i> 已完成
        </el-tag>
      </div>
    </div>
    
    <transition name="collapse">
      <div class="log-content" v-show="!collapsed">
        <!-- 只显示最后一条日志，因为每条都包含前面的信息 -->
        <div 
          class="log-item" 
          :class="getLogItemClass(lastLog)"
          v-if="lastLog"
        >
          <div v-html="renderMarkdown(lastLog)" class="markdown-body log-markdown"></div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script>
/**
 * @description 系统处理日志组件
 * @file SystemProcessLog.vue
 */
import { marked } from 'marked'

export default {
  /**
   * @description 组件名称
   * @type {String}
   */
  name: 'SystemProcessLog',
  /**
   * @description 组件接收的属性
   */
  props: {
    /**
     * @description 日志数据列表
     * @type {Array}
     * @default []
     */
    logs: {
      type: Array,
      default: () => []
    },
    /**
     * @description 是否正在处理中的状态
     * @type {Boolean}
     * @default false
     */
    isProcessing: {
      type: Boolean,
      default: false
    }
  },
  /**
   * @description 组件数据
   */
  data() {
    return {
      /**
       * @description 是否折叠状态
       * @type {Boolean}
       */
      collapsed: false
    }
  },
  computed: {
    /**
     * @description 计算属性，获取最后一条日志
     * @returns {String|null} 最后一条日志内容
     */
    lastLog() {
      return this.logs.length > 0 ? this.logs[this.logs.length - 1] : null
    }
  },
  methods: {
    /**
     * @description 切换折叠状态
     */
    toggleCollapse() {
      this.collapsed = !this.collapsed
    },
    /**
     * @description 渲染Markdown格式的日志内容
     * @param {String} content 日志内容
     * @returns {String} 渲染后的HTML内容
     */
    renderMarkdown(content) {
      if (!content) return ''
      // 配置 marked 选项
      marked.setOptions({
        breaks: true,
        gfm: true
      })
      return marked(content)
    },
    /**
     * @description 根据日志内容获取对应的CSS类名
     * @param {String} log 日志内容
     * @returns {String} CSS类名
     */
    getLogItemClass(log) {
      if (!log) return ''
      
      if (log.includes('**[进行中]**') || log.includes('🔄')) {
        return 'log-processing'
      } else if (log.includes('**[已完成]**') || log.includes('✅')) {
        return 'log-completed'
      } else if (log.includes('**[失败]**') || log.includes('❌')) {
        return 'log-failed'
      }
      return ''
    }
  }
}
</script>

<style lang="scss" scoped>
.system-process-log {
  margin: 20px 0 10px 0;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  background: #fafbfc;
  overflow: hidden;
  width: 100%;
  
  .log-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 12px 16px;
    background: #f5f7fa;
    border-bottom: 1px solid #e4e7ed;
    cursor: pointer;
    user-select: none;
    transition: background-color 0.2s;
    
    &:hover {
      background: #ecf0f3;
    }
    
    .log-title {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 14px;
      font-weight: 500;
      color: #606266;
      
      i {
        font-size: 12px;
        transition: transform 0.2s;
      }
      
      span {
        margin-right: 8px;
      }
    }
    
    .log-status {
      display: flex;
      align-items: center;
    }
  }
  
  .log-content {
    max-height: 400px;
    overflow-y: auto;
    
    .log-item {
      padding: 12px 16px;
      border-bottom: 1px solid #f0f2f5;
      
      &:last-child {
        border-bottom: none;
      }
      
      &.log-processing {
        background: #f0f9ff;
        border-left: 3px solid #409eff;
      }
      
      &.log-completed {
        background: #f0f9f4;
        border-left: 3px solid #67c23a;
      }
      
      &.log-failed {
        background: #fef0f0;
        border-left: 3px solid #f56c6c;
      }
      
      .log-markdown {
        font-size: 14px;
        line-height: 1.6;
        color: #606266;
        
        ::v-deep p {
          margin: 4px 0;
          word-break: break-word;
        }
        
        ::v-deep strong {
          font-weight: 600;
        }
        
        ::v-deep code {
          background: #f5f7fa;
          padding: 2px 4px;
          border-radius: 3px;
          font-size: 12px;
          color: #e6a23c;
        }
        
        ::v-deep ul, ::v-deep ol {
          margin: 8px 0;
          padding-left: 20px;
        }
        
        ::v-deep li {
          margin: 4px 0;
        }
      }
    }
  }
}

// 折叠动画
.collapse-enter-active, .collapse-leave-active {
  transition: all 0.3s ease;
  overflow: hidden;
}

.collapse-enter, .collapse-leave-to {
  max-height: 0;
  opacity: 0;
}

.collapse-enter-to, .collapse-leave {
  max-height: 400px;
  opacity: 1;
}
</style>