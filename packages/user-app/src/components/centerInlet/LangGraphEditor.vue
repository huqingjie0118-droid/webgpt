<template>
  <div class="langgraph-editor-wrapper">
    <!-- 头部工具栏 -->
    <div class="editor-header">
      <div class="header-left">
        <el-breadcrumb separator="/">
          <el-breadcrumb-item :to="{ path: '/' }">首页</el-breadcrumb-item>
          <el-breadcrumb-item>LangGraph工作流编辑器</el-breadcrumb-item>
        </el-breadcrumb>
      </div>
      <div class="header-right">
        <el-button
          type="primary"
          size="small"
          icon="el-icon-refresh"
          @click="refreshEditor"
        >
          刷新
        </el-button>
        <el-button
          type="info"
          size="small"
          icon="el-icon-full-screen"
          @click="toggleFullscreen"
        >
          {{ isFullscreen ? '退出全屏' : '全屏' }}
        </el-button>
      </div>
    </div>

    <!-- LangGraph编辑器iframe -->
    <div
      class="editor-container"
      :class="{ fullscreen: isFullscreen }"
      ref="editorContainer"
    >
      <div v-if="loading" class="loading-overlay">
        <div class="loading-content">
          <i class="el-icon-loading"></i>
          <p>正在加载LangGraph编辑器...</p>
        </div>
      </div>

      <iframe
        ref="editorIframe"
        :src="editorUrl"
        frameborder="0"
        @load="handleIframeLoad"
        class="editor-iframe"
      ></iframe>

      <div v-if="error" class="error-overlay">
        <div class="error-content">
          <i class="el-icon-warning"></i>
          <p>{{ error }}</p>
          <el-button type="primary" @click="retryLoad">重试</el-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'LangGraphEditor',
  data() {
    return {
      loading: true,
      error: null,
      isFullscreen: false,
      editorUrl: '', // 将在mounted中设置
    };
  },
  computed: {
    // 从环境变量或配置中获取编辑器URL
    baseEditorUrl() {
      // 开发环境: http://localhost:5173
      // 生产环境: /langgraph-editor (假设部署在同域名下)
      if (process.env.NODE_ENV === 'development') {
        return 'http://localhost:5173';
      }
      return window.location.origin + '/langgraph-editor';
    },
  },
  mounted() {
    this.initEditor();
    // 监听ESC键退出全屏
    document.addEventListener('keydown', this.handleEscKey);
  },
  beforeDestroy() {
    document.removeEventListener('keydown', this.handleEscKey);
  },
  methods: {
    initEditor() {
      // 从路由参数获取graphId(如果有)
      const graphId = this.$route.query.graphId;

      // 构建编辑器URL
      if (graphId) {
        this.editorUrl = `${this.baseEditorUrl}?graphId=${graphId}`;
      } else {
        this.editorUrl = this.baseEditorUrl;
      }

      this.loading = true;
      this.error = null;
    },

    handleIframeLoad() {
      this.loading = false;
      this.error = null;

      // 设置iframe通信
      this.setupIframeCommunication();
    },

    setupIframeCommunication() {
      // 监听来自iframe的消息
      window.addEventListener('message', this.handleIframeMessage);
    },

    handleIframeMessage(event) {
      // 验证消息来源
      if (event.origin !== this.baseEditorUrl) {
        return;
      }

      const { type, data } = event.data;

      switch (type) {
        case 'GRAPH_SAVED':
          this.$message.success('工作流保存成功');
          this.$emit('graph-saved', data);
          break;
        case 'GRAPH_DELETED':
          this.$message.success('工作流删除成功');
          this.$emit('graph-deleted', data);
          break;
        case 'ERROR':
          this.$message.error(data.message || '操作失败');
          break;
        default:
          break;
      }
    },

    refreshEditor() {
      this.loading = true;
      this.$refs.editorIframe.contentWindow.location.reload();
    },

    retryLoad() {
      this.initEditor();
      this.$refs.editorIframe.contentWindow.location.reload();
    },

    toggleFullscreen() {
      this.isFullscreen = !this.isFullscreen;
    },

    handleEscKey(event) {
      if (event.key === 'Escape' && this.isFullscreen) {
        this.isFullscreen = false;
      }
    },
  },
};
</script>

<style scoped lang="scss">
.langgraph-editor-wrapper {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  background-color: #f5f5f5;
}

.editor-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 20px;
  background-color: #fff;
  border-bottom: 1px solid #e8e8e8;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);

  .header-left {
    flex: 1;
  }

  .header-right {
    display: flex;
    gap: 8px;
  }
}

.editor-container {
  position: relative;
  flex: 1;
  overflow: hidden;
  background-color: #fff;

  &.fullscreen {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 9999;
  }
}

.editor-iframe {
  width: 100%;
  height: 100%;
  border: none;
}

.loading-overlay,
.error-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: rgba(255, 255, 255, 0.95);
  z-index: 10;
}

.loading-content,
.error-content {
  text-align: center;

  i {
    font-size: 48px;
    color: #409eff;
    margin-bottom: 16px;
  }

  p {
    font-size: 16px;
    color: #606266;
    margin-bottom: 16px;
  }
}

.error-content {
  i {
    color: #f56c6c;
  }
}
</style>
