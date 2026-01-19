<template>
  <!-- 增强聊天消息组件，支持多种消息类型 -->
  <div class="enhanced-chat-message">
    <!-- 文本消息 -->
    <div v-if="message.type === 'text'" class="message-text markdown-body" v-html="renderedText"></div>
    
    <!-- 深度思考标签 -->
    <deep-thought-details 
      v-else-if="message.type === 'deep_thought'"
      :summary="message.content.summary"
      :content="message.content.details">
    </deep-thought-details>
    
    <!-- 图片消息 -->
    <div v-else-if="message.type === 'image'" class="message-image">
      <el-image 
        :src="message.content.url" 
        :alt="message.content.alt || '图片'" 
        style="max-width: 300px; max-height: 300px"
        fit="contain"
        :preview-src-list="[message.content.url]">
      </el-image>
    </div>
    
    <!-- 视频消息 -->
    <div v-else-if="message.type === 'video'" class="message-video">
      <video :src="message.content.url" controls style="max-width: 400px; max-height: 300px"></video>
    </div>
    
    <!-- 音频消息 -->
    <div v-else-if="message.type === 'audio'" class="message-audio">
      <audio :src="message.content.url" controls></audio>
    </div>
    
    <!-- 文件消息 -->
    <div v-else-if="message.type === 'file'" class="message-file">
      <el-card class="file-card">
        <div class="file-info">
          <i class="el-icon-document file-icon"></i>
          <div class="file-details">
            <div class="file-name">{{ message.content.name }}</div>
            <div class="file-size">{{ formatFileSize(message.content.size) }}</div>
          </div>
          <el-button type="primary" size="small" @click="downloadFile(message.content)">
            下载
          </el-button>
        </div>
      </el-card>
    </div>
    
    <!-- 代码消息 -->
    <div v-else-if="message.type === 'code'" class="message-code">
      <pre><code :class="`language-${message.content.language || 'javascript'}`">{{ message.content.code }}</code></pre>
    </div>
    
    <!-- ECharts图表消息 -->
    <div v-else-if="message.type === 'echart'" class="message-echart">
      <div :id="`echart-${message.id}`" class="echart-container" :style="{ width: '100%', height: '400px' }"></div>
    </div>
    
    <!-- Mermaid图表消息 -->
    <div v-else-if="message.type === 'mermaid'" class="message-mermaid">
      <div :id="`mermaid-${message.id}`" class="mermaid-container"></div>
    </div>
    
    <!-- 表单消息 -->
    <div v-else-if="message.type === 'form'" class="message-form">
      <el-form 
        :model="formModel" 
        :rules="message.content.rules" 
        ref="form"
        label-width="100px">
        <el-form-item 
          v-for="field in message.content.fields" 
          :key="field.name"
          :label="field.label"
          :prop="field.name">
          <!-- 文本输入框 -->
          <el-input 
            v-if="field.type === 'text'" 
            v-model="formModel[field.name]"
            :placeholder="field.placeholder">
          </el-input>
          
          <!-- 文本域 -->
          <el-input 
            v-else-if="field.type === 'textarea'" 
            type="textarea"
            v-model="formModel[field.name]"
            :placeholder="field.placeholder">
          </el-input>
          
          <!-- 选择框 -->
          <el-select 
            v-else-if="field.type === 'select'" 
            v-model="formModel[field.name]"
            :placeholder="field.placeholder">
            <el-option
              v-for="option in field.options"
              :key="option.value"
              :label="option.label"
              :value="option.value">
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="submitForm">提交</el-button>
          <el-button @click="resetForm">重置</el-button>
        </el-form-item>
      </el-form>
    </div>
    
    <!-- Agent工具调用消息 -->
    <div v-else-if="message.type === 'agent_tool'" class="message-agent-tool">
      <el-card class="tool-card">
        <div slot="header" class="tool-header">
          <i class="el-icon-setting tool-icon"></i>
          <span class="tool-name">{{ message.content.name }}</span>
          <el-tag size="mini" :type="getToolStatusType(message.content.status)">
            {{ message.content.status }}
          </el-tag>
        </div>
        <div class="tool-content">
          <div class="tool-description" v-if="message.content.description">
            {{ message.content.description }}
          </div>
          <div class="tool-input" v-if="message.content.input">
            <div class="tool-section-title">输入参数</div>
            <pre class="tool-data">{{ JSON.stringify(message.content.input, null, 2) }}</pre>
          </div>
          <div class="tool-output" v-if="message.content.output">
            <div class="tool-section-title">执行结果</div>
            <pre class="tool-data">{{ JSON.stringify(message.content.output, null, 2) }}</pre>
          </div>
          <div class="tool-error" v-if="message.content.error">
            <div class="tool-section-title">错误信息</div>
            <pre class="tool-data error">{{ message.content.error }}</pre>
          </div>
        </div>
      </el-card>
    </div>
    
    <!-- 知识库引用消息 -->
    <div v-else-if="message.type === 'knowledge_reference'" class="message-knowledge-reference">
      <el-card class="reference-card">
        <div slot="header" class="reference-header">
          <i class="el-icon-document reference-icon"></i>
          <span class="reference-title">{{ message.content.title }}</span>
        </div>
        <div class="reference-content">
          <div class="reference-excerpt" v-html="message.content.excerpt"></div>
          <div class="reference-metadata">
            <el-tag v-if="message.content.source" size="mini">{{ message.content.source }}</el-tag>
            <el-tag v-if="message.content.score" size="mini" type="success">相似度: {{ message.content.score }}</el-tag>
          </div>
          <div class="reference-actions">
            <el-button 
              v-if="message.content.url" 
              type="primary" 
              size="small" 
              @click="openReference(message.content.url)">
              查看原文
            </el-button>
          </div>
        </div>
      </el-card>
    </div>
    
    <!-- 默认文本消息 -->
    <div v-else class="message-text markdown-body" v-html="renderedText"></div>
  </div>
</template>

<script>
import { markCode, renderMathInHtml } from "@shared/utils/marked";
import "github-markdown-css";
import "katex/dist/katex.min.css";
import DeepThoughtDetails from "./DeepThoughtDetails.vue";

export default {
  name: "EnhancedChatMessage",
  props: {
    message: {
      type: Object,
      required: true
    }
  },
  data() {
    return {
      formModel: {},
      isSpeaking: false,
      speechSynthesis: null,
      mermaidBlocks: []
    };
  },
  computed: {
    renderedText() {
      if (this.message.type === 'text' || !this.message.type) {
        let html = markCode(this.message.content, true);
        html = renderMathInHtml(html);
        // 处理Mermaid代码块
        html = this.processMermaidBlocks(html);
        return html;
      }
      return '';
    }
  },
  mounted() {
    // 渲染ECharts图表
    if (this.message.type === 'echart' && this.message.content.options) {
      this.renderEChart();
    }
    
    // 渲染Mermaid图表
    if (this.message.type === 'mermaid' && this.message.content.code) {
      this.renderMermaid();
    }
    
    // 初始化表单模型
    if (this.message.type === 'form' && this.message.content.fields) {
      this.initializeFormModel();
    }
    
    // 处理文本中的Mermaid代码块
    if (this.message.type === 'text' || !this.message.type) {
      this.$nextTick(() => {
        this.renderMermaidInText();
      });
    }
  },
  methods: {
    // 获取工具状态类型
    getToolStatusType(status) {
      switch (status) {
        case 'success':
          return 'success';
        case 'error':
          return 'danger';
        case 'running':
          return 'warning';
        default:
          return 'info';
      }
    },
    
    // 打开引用链接
    openReference(url) {
      window.open(url, '_blank');
    },
    
    formatFileSize(size) {
      if (size < 1024) {
        return size + ' B';
      } else if (size < 1024 * 1024) {
        return (size / 1024).toFixed(2) + ' KB';
      } else {
        return (size / (1024 * 1024)).toFixed(2) + ' MB';
      }
    },
    
    downloadFile(file) {
      const link = document.createElement('a');
      link.href = file.url;
      link.download = file.name;
      link.click();
    },
    
    renderEChart() {
      this.$nextTick(() => {
        const chartDom = document.getElementById(`echart-${this.message.id}`);
        if (chartDom && this.$echarts) {
          const myChart = this.$echarts.init(chartDom);
          myChart.setOption(this.message.content.options);
          
          // 响应式调整
          window.addEventListener('resize', () => {
            myChart.resize();
          });
        }
      });
    },
    
    renderMermaid() {
      // 动态导入mermaid
      import('mermaid').then((mermaid) => {
        mermaid.default.initialize({
          startOnLoad: true,
          theme: 'default',
          flowchart: {
            useMaxWidth: true
          }
        });
        
        this.$nextTick(() => {
          const container = document.getElementById(`mermaid-${this.message.id}`);
          if (container) {
            // 解码HTML实体，修复箭头等符号
            const decodedCode = this.decodeHtmlEntities(this.message.content.code);
            container.innerHTML = decodedCode;
            mermaid.default.run({
              nodes: [container]
            });
          }
        });
      });
    },
    
    initializeFormModel() {
      const model = {};
      this.message.content.fields.forEach(field => {
        model[field.name] = field.defaultValue || '';
      });
      this.formModel = model;
    },
    
    submitForm() {
      this.$refs.form.validate((valid) => {
        if (valid) {
          // 触发表单提交事件
          this.$emit('form-submit', {
            messageId: this.message.id,
            formData: this.formModel
          });
        } else {
          this.$message.error('请正确填写表单');
        }
      });
    },
    
    resetForm() {
      this.$refs.form.resetFields();
    },
    
    // 解码HTML实体
    decodeHtmlEntities(text) {
      const textarea = document.createElement('textarea');
      textarea.innerHTML = text;
      return textarea.value;
    },
    
    // 处理Mermaid代码块，将其转换为可渲染的容器
    processMermaidBlocks(html) {
      // 匹配 ```mermaid 代码块
      const mermaidRegex = /<pre><code class="language-mermaid">([\s\S]*?)<\/code><\/pre>/g;
      let match;
      let processedHtml = html;
      const mermaidBlocks = [];
      
      while ((match = mermaidRegex.exec(html)) !== null) {
        // 解码HTML实体，修复箭头等符号
        const mermaidCode = this.decodeHtmlEntities(match[1].trim());
        const blockId = `mermaid-text-${this.message.id}-${mermaidBlocks.length}`;
        
        // 存储Mermaid代码以便后续渲染
        mermaidBlocks.push({
          id: blockId,
          code: mermaidCode
        });
        
        // 替换为Mermaid容器
        const mermaidContainer = `<div class="mermaid-container" id="${blockId}"></div>`;
        processedHtml = processedHtml.replace(match[0], mermaidContainer);
      }
      
      // 存储Mermaid代码块信息
      this.mermaidBlocks = mermaidBlocks;
      
      return processedHtml;
    },
    
    // 渲染文本中的Mermaid图表
    renderMermaidInText() {
      if (!this.mermaidBlocks || this.mermaidBlocks.length === 0) {
        return;
      }
      
      // 动态导入mermaid
      import('mermaid').then((mermaid) => {
        mermaid.default.initialize({
          startOnLoad: true,
          theme: 'default',
          flowchart: {
            useMaxWidth: true,
            htmlLabels: true
          },
          sequence: {
            useMaxWidth: true
          },
          gantt: {
            useMaxWidth: true
          },
          journey: {
            useMaxWidth: true
          },
          gitgraph: {
            useMaxWidth: true
          }
        });
        
        // 渲染每个Mermaid代码块
        this.mermaidBlocks.forEach(block => {
          const container = document.getElementById(block.id);
          if (container) {
            try {
              // 清空容器
              container.innerHTML = '';
              
              // 渲染Mermaid图表
              mermaid.default.render(`${block.id}-svg`, block.code).then(({ svg }) => {
                container.innerHTML = svg;
              }).catch(error => {
                console.error('Mermaid渲染错误:', error);
                container.innerHTML = `<div class="mermaid-error">
                  <p>Mermaid图表渲染失败</p>
                  <pre><code>${block.code}</code></pre>
                </div>`;
              });
            } catch (error) {
              console.error('Mermaid渲染错误:', error);
              container.innerHTML = `<div class="mermaid-error">
                <p>Mermaid图表渲染失败</p>
                <pre><code>${block.code}</code></pre>
              </div>`;
            }
          }
        });
      }).catch(error => {
        console.error('Mermaid加载失败:', error);
      });
    }
  }
};
</script>

<style lang="scss" scoped>
.enhanced-chat-message {
  width: 100%;
}

.message-text {
  line-height: 1.6;
  word-wrap: break-word;
  
  &.markdown-body {
    background-color: transparent !important;
  }
}

// Mermaid容器样式
.mermaid-container {
  margin: 16px 0;
  padding: 16px;
  background: #f8f9fa;
  border-radius: 8px;
  border: 1px solid #e1e5e9;
  text-align: center;
  overflow-x: auto;
  
  ::v-deep svg {
    max-width: 100%;
    height: auto;
  }
}

.mermaid-error {
  background: #fff2f0;
  border: 1px solid #ffccc7;
  border-radius: 6px;
  padding: 12px;
  
  p {
    color: #cf1322;
    margin: 0 0 8px 0;
    font-weight: 500;
  }
  
  pre {
    background: #f5f5f5;
    padding: 8px;
    border-radius: 4px;
    margin: 0;
    font-size: 12px;
    overflow-x: auto;
  }
}

// ECharts容器样式
.echart-container {
  margin: 16px 0;
  border: 1px solid #e1e5e9;
  border-radius: 8px;
}

// 文件卡片样式
.file-card {
  margin: 8px 0;
  
  .file-info {
    display: flex;
    align-items: center;
    
    .file-icon {
      font-size: 24px;
      color: #409eff;
      margin-right: 12px;
    }
    
    .file-details {
      flex: 1;
      
      .file-name {
        font-weight: 500;
        margin-bottom: 4px;
      }
      
      .file-size {
        font-size: 12px;
        color: #909399;
      }
    }
  }
}

// 表单样式
.message-form {
  margin: 16px 0;
  padding: 16px;
  background: #fafafa;
  border-radius: 8px;
  border: 1px solid #e1e5e9;
}

// 工具调用卡片样式
.tool-card {
  margin: 8px 0;
  
  .tool-header {
    display: flex;
    align-items: center;
    
    .tool-icon {
      margin-right: 8px;
      color: #409eff;
    }
    
    .tool-name {
      flex: 1;
      font-weight: 500;
    }
  }
  
  .tool-content {
    .tool-section-title {
      font-weight: 500;
      margin: 12px 0 6px 0;
      color: #303133;
    }
    
    .tool-data {
      background: #f5f7fa;
      padding: 8px;
      border-radius: 4px;
      font-size: 12px;
      overflow-x: auto;
      
      &.error {
        background: #fef0f0;
        color: #f56c6c;
      }
    }
  }
}

// 知识库引用卡片样式
.reference-card {
  margin: 8px 0;
  
  .reference-header {
    display: flex;
    align-items: center;
    
    .reference-icon {
      margin-right: 8px;
      color: #67c23a;
    }
    
    .reference-title {
      font-weight: 500;
    }
  }
  
  .reference-content {
    .reference-excerpt {
      margin-bottom: 12px;
      line-height: 1.6;
    }
    
    .reference-metadata {
      margin-bottom: 12px;
      
      .el-tag {
        margin-right: 8px;
      }
    }
    
    .reference-actions {
      text-align: right;
    }
  }
}

// 深度思考组件样式
::v-deep .deep-thought-details {
  margin: 12px 0;
}
</style>