<!-- 
  @description:聊天窗口询问组件，用于显示对话内容和相关操作
 -->
<template>
  <div class="chatWindowInquire">
    <!-- 用户问题显示区域 -->
    <div class="chatWindowInquire-problem" v-if="chatContext.role == 'human'">
      <span style="white-space: pre-wrap">{{ chatContext.context }}</span>
      <img src="@/assets/chat/questioner.svg" alt="" />
    </div>
    
    <!-- 系统处理日志组件 - 只在最新的人类消息后显示 -->
    <system-process-log 
      :logs="systemLogs" 
      :is-processing="isSystemProcessing"
      v-if="chatContext.role == 'human' && systemLogs.length > 0 && isLatestMessage"
    ></system-process-log>
    
    <!-- AI回答显示区域 -->
    <div
      class="chatWindowInquire-context"
      v-if="chatContext.role == 'ai' || chatContext.role == 'generate_custom'"
    >
      <img src="@/assets/chat/emot.svg" alt="" />
      <div class="message-content">
        <!-- 使用增强版消息组件 -->
        <enhanced-chat-message 
          :message="enhancedMessage"
          @form-submit="handleFormSubmit"
        />
      </div>
      
      <!-- 自定义生成按钮区域 -->
      <div class="generate_custom" v-if="chatContext.role == 'generate_custom'">
        <el-button
          type="primary"
          round
          size="small"
          @click="OnGenerateCustom('brief')"
          :loading="generate_customLoading"
          >简洁生成(1000字)</el-button
        >
        <el-button
          type="primary"
          round
          size="small"
          @click="OnGenerateCustom('detailed')"
          :loading="generate_customLoading"
          >标准生成(8000字)</el-button
        >
        <el-button
          type="primary"
          round
          size="small"
          @click="OnGenerateCustom('comprehensive')"
          :loading="generate_customLoading"
          >全文生成</el-button
        >
      </div>

      <!-- Excel 分析按钮区域 -->
      <div class="excel_analysis" v-if="chatContext.excel_analysis">
        <el-button
          type="success"
          icon="el-icon-data-analysis"
          round
          size="medium"
          @click="OnExcelAnalysis"
          :loading="excel_analysisLoading"
          >表格内容分析</el-button
        >
      </div>

      <el-divider></el-divider>
      
      <!-- 引用和相关工具区域 -->
      <div class="referenced">
        <!-- 引用文件 -->
        <span v-if="annexContent && annexContent.length > 0">引用文件：</span>
        <div class="referenced-files">
          <div v-for="(item, index) in annexContent" :key="index">
            <a @click="downloadFile(item.file_id, item.file_name)">{{
              item.file_name
            }}</a>
            <span class="recall-score" v-for="(i, j) in item.blocks" :key="j">
              <span title="点击预览" @click="referenceFile(i)">{{
                `【${i.id}】`
              }}</span>
              <!-- <i :class="`el-icon-info ${i.recall_score < 0.4 ? 'scoreRed' : i.recall_score > 0.4 && i.recall_score < 0.6 ? 'scoreYellow' : i.recall_score > 0.6 ? 'scoreGreen' : ''}`"></i> -->
            </span>
          </div>
        </div>
        
        <!-- 相关工具 -->
        <span
          v-if="
            toolsContent &&
            toolsContent.length > 0 &&
            this.$store.state.tools.switchValue
          "
          >相关工具：</span
        >
        <div
          v-if="
            toolsContent &&
            toolsContent.length > 0 &&
            this.$store.state.tools.switchValue
          "
        >
          <div class="tools">
            <el-button
              :title="item.desc"
              plain
              type="primary"
              size="mini"
              v-for="(item, index) in toolsContent"
              :key="index"
            >
              <a :href="item.url" target="_black">{{ item.name }}</a>
            </el-button>
          </div>
        </div>
        
        <!-- 推荐问题 -->
        <div
          v-if="followUpQuestionsContent && followUpQuestionsContent.length > 0"
          class="follow-up-questions"
        >
          <span>您可能想问：</span>
          <div class="follow-up-questions-list">
            <el-button
              v-for="(question, index) in followUpQuestionsContent"
              :key="index"
              plain
              type="primary"
              size="mini"
              class="follow-up-question-btn"
              @click="onFollowUpQuestionClick(question)"
            >
              {{ question }}
            </el-button>
          </div>
        </div>
        
        <!-- 复制按钮和导出按钮 -->
        <div class="action-buttons">
          <div @click="evaluateCopy" class="copy">
            <i v-if="false" class="el-icon-moon" name="like"></i>
            <el-divider v-if="false" direction="vertical"></el-divider>
            <i v-if="false" class="el-icon-moon-night" name="negative"></i>
            <el-divider v-if="false" direction="vertical"></el-divider>
            <i class="el-icon-document-copy" title="复制" name="copy"></i>
          </div>
          <div class="export-wrapper">
            <div class="export" title="导出">
              <i class="el-icon-download"></i>
            </div>
            <!-- 导出格式预览菜单 -->
            <div class="export-menu">
              <div class="export-format-item" @click="exportContent('word')">
                <div class="format-icon word-icon">W</div>
                <span>Word文档</span>
              </div>
              <div class="export-format-item" @click="exportContent('markdown')">
                <div class="format-icon markdown-icon">M</div>
                <span>Markdown</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 引用文件预览对话框 -->
    <el-dialog
      :visible.sync="referenceDialogVisible"
      width="74%"
      :before-close="handleClose"
    >
      <div v-html="dialogContent" v-hljs class="markdown-body"></div>
    </el-dialog>
  </div>
</template>

<script>
import { markCode, renderMathInHtml } from "@shared/utils/marked";
import "github-markdown-css";
import "@/assets/css/marked.css";
import "katex/dist/katex.min.css";
import axios from "axios";
import EnhancedChatMessage from "./EnhancedChatMessage.vue";

export default {
  name: "ChatWindowInquire",
  props: {
    chatContext: {
      type: Object,
      default: null,
    },
    result: {
      type: Boolean,
      default: true,
    },
    fileId: {
      type: String,
      default: ''
    },
    convId: {
      type: String,
      default: ''
    },
    customMode: {
      type: String,
      default: ''
    },
    systemLogs: {
      type: Array,
      default: () => []
    },
    isSystemProcessing: {
      type: Boolean,
      default: false
    },
    isLatestMessage: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      htmlStr: null,
      referenceDialogVisible: false,
      dialogPreContent: "",
      timeout: null,
      purifiedHTML: null,
      value: "",
      generate_customLoading: false,
      excel_analysisLoading: false,  // Excel 分析按钮加载状态
      speechRecognition: null,
    };
  },
  components: {
    SystemProcessLog: () => import('@/components/SystemProcessLog.vue'),
    EnhancedChatMessage,
  },
  computed: {
    /**
     * @description: 增强版消息对象
     */
    enhancedMessage() {
      // 重置生成按钮加载状态
      if (this.chatContext.role !== "generate_custom") {
        this.generate_customLoading = false;
      }

      // 重置 Excel 分析按钮加载状态
      if (!this.chatContext.excel_analysis) {
        this.excel_analysisLoading = false;
      }

      // 如果chatContext包含messageType字段，则使用新格式
      if (this.chatContext.messageType) {
        return {
          id: this.chatContext.id || Date.now(),
          type: this.chatContext.messageType,
          content: this.chatContext.content
        };
      }
      
      // 如果chatContext包含type字段，则使用新格式
      if (this.chatContext.type) {
        return {
          id: this.chatContext.id || Date.now(),
          type: this.chatContext.type,
          content: this.chatContext.content || this.chatContext.context || ''
        };
      }
      
      // 默认文本消息
      return {
        id: Date.now(),
        type: 'text',
        content: this.chatContext.context || ''
      };
    },
    
    annexContent() {
      if (this.chatContext.relations && this.chatContext.relations.length > 0) {
        return this.chatContext.relations;
      }
    },
    toolsContent() {
      if (this.chatContext.tools && this.chatContext.tools.length > 0) {
        return this.chatContext.tools;
      }
    },
    followUpQuestionsContent() {
      if (this.chatContext.follow_up_questions && this.chatContext.follow_up_questions.length > 0) {
        return this.chatContext.follow_up_questions;
      }
    },
    /**
     * @description: 引用内容markdown转html
     */
    dialogContent() {
      if (!this.dialogPreContent) {
        return (this.dialogPreContent = "内容为空");
      }
      let html = markCode(this.dialogPreContent);
      html = renderMathInHtml(html);
      return html;
    },
  },
  created() {},
  methods: {
    handleFormSubmit(data) {
      // 处理表单提交
      this.$emit('form-submit', data);
    },
    
    evaluateCopy(e) {
      if (
        e.target.attributes.name &&
        e.target.attributes.name.nodeValue == "like"
      ) {
        // 点赞接口预留的位置
        this.$emit('message-feedback', { messageId: this.chatContext.id, feedback: 'like' });
      } else if (
        e.target.attributes.name &&
        e.target.attributes.name.nodeValue == "negative"
      ) {
        // 否定接口预留的位置
        this.$emit('message-feedback', { messageId: this.chatContext.id, feedback: 'dislike' });
      } else if (
        e.target.attributes.name &&
        e.target.attributes.name.nodeValue == "copy"
      ) {
        this.$copyText(this.chatContext.context).then(
          () => {
            this.$message({ message: "复制成功", type: "success" });
          },
          () => {
            this.$message({ message: "复制失败", type: "success" });
          }
        );
      }
    },
    referenceFile(val) {
      // 检查 val 和 val.content 是否存在
      if (!val || !val.content) {
        this.$message.warning('引用内容为空，无法预览');
        return;
      }

      // 更好地处理换行符，确保 \n 被正确转换
      this.dialogPreContent = val.content.replace(/\\n/g, '\n');
      this.referenceDialogVisible = true;
    },
    handleClose() {
      this.referenceDialogVisible = false;
    },
    OnGenerateCustom(summary_level) {
      this.$emit("on-generate_custom", this.fileId, this.convId, this.customMode, summary_level);
      this.generate_customLoading = true;
    },
    OnExcelAnalysis() {
      this.$emit("on-excel-analysis");
      this.excel_analysisLoading = true;
    },
    onFollowUpQuestionClick(question) {
      this.$emit("on-follow-up-question-click", question);
    },
    async downloadFile(id, name) {
      try {
        // 导入下载 API
        const { download } = await import('@shared/api/FileService');

        // 调用下载 API（会自动携带 JWT token）
        const response = await download(id);

        // 创建 Blob URL 并触发下载
        const blob = new Blob([response.data]);
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", name);
        document.body.appendChild(link);
        link.click();

        // 清理
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);

        this.$message.success('文件下载成功');
      } catch (error) {
        console.error('文件下载失败:', error);
        this.$message.error('文件下载失败，请检查文件是否存在或稍后重试');
      }
    },
    
    /**
     * 导出内容到指定格式
     */
    exportContent(format) {
      const content = this.chatContext.context || this.chatContext.content || '';
      
      if (format === 'markdown') {
        this.downloadMarkdown(content);
      } else if (format === 'word') {
        this.requestWordExport(content);
      }
    },
    
    /**
     * 前端直接处理Markdown导出
     */
    downloadMarkdown(content) {
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
      const filename = `chat-export-${timestamp}.md`;
      
      // 格式化内容为规范的Markdown格式
      const formattedContent = this.formatContentToMarkdown(content);
      
      // 创建Blob对象
      const blob = new Blob([formattedContent], { type: 'text/markdown;charset=utf-8' });
      
      // 创建下载链接
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = filename;
      
      // 触发下载
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      // 释放URL对象
      URL.revokeObjectURL(link.href);
      
      this.$message.success('Markdown文件导出成功');
    },
    
    /**
     * 格式化内容为规范的Markdown格式
     */
    formatContentToMarkdown(rawContent) {
      let content = rawContent || '';
      
      // 移除HTML标签，但保留内容
      content = content
        .replace(/<span[^>]*thinking-span[^>]*>[^<]*<\/span>/g, '') // 移除思考时间标签
        .replace(/<details[^>]*>[\s\S]*?<\/details>/g, '') // 移除折叠的思考内容
        .replace(/<span[^>]*>/g, '') // 移除其他span标签
        .replace(/<\/span>/g, '')
        .replace(/\\n/g, '\n') // 转换转义的换行符
        .replace(/\n\s*\n\s*\n/g, '\n\n'); // 规范化多余的换行
      
      // 按行处理内容
      const lines = content.split('\n');
      const formattedLines = [];
      let inList = false;
      let listCounter = 1;
      
      for (let i = 0; i < lines.length; i++) {
        let line = lines[i].trim();
        
        if (!line) {
          // 空行处理
          if (formattedLines.length > 0 && formattedLines[formattedLines.length - 1] !== '') {
            formattedLines.push('');
          }
          inList = false;
          listCounter = 1;
          continue;
        }
        
        // 检测并格式化标题
        if (this.isHeading(line)) {
          if (inList) {
            formattedLines.push('');
            inList = false;
            listCounter = 1;
          }
          formattedLines.push(this.formatHeading(line));
          continue;
        }
        
        // 检测并格式化列表项
        if (this.isListItem(line)) {
          if (!inList) {
            if (formattedLines.length > 0 && formattedLines[formattedLines.length - 1] !== '') {
              formattedLines.push('');
            }
            inList = true;
            listCounter = 1;
          }
          
          // 判断是有序列表还是无序列表
          if (line.match(/^\d+[\.\\s]/)) {
            formattedLines.push(this.formatOrderedListItem(line, listCounter++));
          } else {
            formattedLines.push(this.formatUnorderedListItem(line));
          }
          continue;
        }
        
        // 普通段落处理
        if (inList && !this.isListItem(line)) {
          formattedLines.push('');
          inList = false;
          listCounter = 1;
        }
        
        // 格式化普通段落
        formattedLines.push(this.formatParagraph(line));
      }
      
      // 添加文档头部信息
      // const header = `# 对话导出\n\n**导出时间**：${new Date().toLocaleString('zh-CN')}\n\n---\n\n`;
      
      // return header + formattedLines.join('\n');

      // 不添加文档头部信息
      return formattedLines.join('\n');
    },
    
    /**
     * 判断是否为标题
     */
    isHeading(line) {
      return line.match(/^#+\s/) || 
             line.match(/^[一二三四五六七八九十]+、/) ||
             line.match(/^\d+\.\s*\*\*.*\*\*/) ||
             line.includes('**') && line.length < 50;
    },
    
    /**
     * 格式化标题
     */
    formatHeading(line) {
      // 如果已经是Markdown标题格式，直接返回
      if (line.match(/^#+\s/)) {
        return line;
      }
      
      // 中文数字标题转换
      if (line.match(/^[一二三四五六七八九十]+、/)) {
        return `## ${line}`;
      }
      
      // 数字+粗体标题转换
      if (line.match(/^\d+\.\s*\*\*.*\*\*/)) {
        return `### ${line}`;
      }
      
      // 粗体内容作为标题
      if (line.includes('**') && line.length < 50) {
        return `### ${line}`;
      }
      
      return line;
    },
    
    /**
     * 判断是否为列表项
     */
    isListItem(line) {
      return line.match(/^\d+[\.\s]/) || 
             line.match(/^[•\-\*]\s/) ||
             line.match(/^[（\(]\d+[）\)]/);
    },
    
    /**
     * 格式化有序列表项
     */
    formatOrderedListItem(line, counter) {
      // 移除原有序号，使用新的序号
      const content = line.replace(/^\d+[\.\s]*/, '').trim();
      return `${counter}. ${content}`;
    },
    
    /**
     * 格式化无序列表项
     */
    formatUnorderedListItem(line) {
      // 统一使用 - 作为无序列表标记
      const content = line.replace(/^[•\-\*\s]*/, '').trim();
      return `- ${content}`;
    },
    
    /**
     * 格式化段落
     */
    formatParagraph(line) {
      // 移除行首多余空格，但保持适当缩进
      line = line.replace(/^\s+/, '');
      
      // 确保句末标点后有适当间距
      line = line.replace(/([。！？])([^。！？\s])/g, '$1 $2');
      
      return line;
    },
    
    /**
     * 清理HTML内容，移除ReportLab不支持的标签和属性
     */
    cleanContentForPDF(rawContent) {
      if (!rawContent) return '';
      
      let content = rawContent;
      
      // 1. 移除思考相关的HTML标签和内容
      content = content
        .replace(/<span[^>]*thinking-span[^>]*>.*?<\/span>/g, '') // 移除思考时间标签
        .replace(/<details[^>]*>[\s\S]*?<\/details>/g, '') // 移除整个details折叠内容
        .replace(/<summary[^>]*>[\s\S]*?<\/summary>/g, '') // 移除summary标签
        .replace(/<span[^>]*think-content-span[^>]*>[\s\S]*?<\/span>/g, ''); // 移除思考内容标签
      
      // 2. 移除所有id属性（ReportLab不支持）
      content = content.replace(/\s+id\s*=\s*["'][^"']*["']/g, '');
      
      // 3. 清理style属性，只保留ReportLab支持的样式
      content = content.replace(/style\s*=\s*["']([^"']*)["']/g, (match, styleContent) => {
        // 只保留ReportLab支持的样式属性
        const supportedStyles = [];
        const styles = styleContent.split(';');
        
        styles.forEach(style => {
          const [prop, value] = style.split(':').map(s => s.trim());
          if (prop && value) {
            // 转换为ReportLab支持的属性名
            switch (prop.toLowerCase()) {
              case 'color':
                supportedStyles.push(`color:${value}`);
                break;
              case 'font-size':
                // 转换为fontSize格式
                supportedStyles.push(`fontSize:${value}`);
                break;
              case 'font-family':
                // 转换为fontName格式
                supportedStyles.push(`fontName:${value}`);
                break;
              case 'background-color':
                // 转换为backColor格式
                supportedStyles.push(`backColor:${value}`);
                break;
              // 其他不支持的样式直接忽略
            }
          }
        });
        
        return supportedStyles.length > 0 ? `style="${supportedStyles.join(';')}"` : '';
      });
      
      // 4. 移除不支持的HTML标签，但保留内容
      const unsupportedTags = ['details', 'summary', 'div', 'section', 'article', 'header', 'footer', 'nav', 'aside'];
      unsupportedTags.forEach(tag => {
        const regex = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'gi');
        content = content.replace(regex, '$1'); // 保留内容，移除标签
        
        // 移除自闭合标签
        const selfClosingRegex = new RegExp(`<${tag}[^>]*\\/>`, 'gi');
        content = content.replace(selfClosingRegex, '');
      });
      
      // 5. 转换换行符
      content = content
        .replace(/\\n/g, '\n') // 转换转义的换行符
        .replace(/\n\s*\n\s*\n/g, '\n\n') // 规范化多余的换行
        .trim();
      
      // 6. 移除空的HTML标签
      content = content.replace(/<([^>]+)>\s*<\/\1>/g, '');
      
      return content;
    },
    
    /**
     * 调用后端API导出Word文档
     */
    async requestWordExport(content) {
      try {
        const filename = `chat-export.docx`;
        
        // 准备请求参数
        const params = {
          markdown_content: content,
          filename: filename,
          title: '对话导出',
          add_date: true
        };
        
        this.$message.info('正在生成Word文档，请稍候...');

        // 确定后端URL
        let origin = '';
        if (window.location.hostname === 'localhost') {
				  origin = 'http://192.168.48.128:5000';
        }

        // ✅ 获取 JWT token 用于身份认证
        const token = localStorage.getItem('token');

        // 调用后端API获取下载链接
        const response = await axios.post(`${origin}/api/v1/markdown-to-word/convert`, params, {
          headers: {
            'Authorization': `Bearer ${token}`, // ✅ 使用真实的 JWT token
            'Content-Type': 'application/json'
          }
        });
        
        // 检查响应是否成功
        if (response.data.success && response.data.data && response.data.data.download_url) {
          const downloadUrl = response.data.data.download_url;
          const actualFilename = response.data.data.filename || filename;
          
          // 创建下载链接
          const link = document.createElement('a');
          link.href = downloadUrl;
          link.download = actualFilename;
          link.target = '_blank';
          
          // 触发下载
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          
          this.$message.success('Word文档导出成功');
        } else {
          throw new Error(response.data.err_msg || '生成Word文档失败');
        }
        
      } catch (error) {
        console.error('Word导出错误:', error);
        this.$message.error('Word导出失败: ' + (error.response?.data?.err_msg || error.message || '请稍后重试'));
      }
    },
  },
  beforeDestroy() {
    clearTimeout(this.timer);
  },
};
</script>
<style lang="scss" scoped>
.math-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
}

.math-equation {
  display: inline-block;
  width: fit-content;
  margin: 0 auto;
}
::v-deep .el-loading-mask {
  background-color: #f1f5f9;
}

.markdown-body {
  background-color: #fff;
}

.markdown-body ::v-deep .highlight pre,
.markdown-body ::v-deep pre {
  background-color: black;
}

.chatWindowInquire {
  clear: both;
  margin-left: 20%;
  width: 60%;
  min-height: 1px;
}

.chatWindowInquire-problem img {
  position: absolute;
  top: 12px;
  right: 16px;
}

.chatWindowInquire-problem span {
  max-width: 100%;
  float: right;
  padding: 4px 52px 4px 20px;
}

.chatWindowInquire-problem {
  margin: 20px 0px 20px 52px;
  line-height: 32px;
  position: relative;
  float: right;
  max-width: 100%;
  // border: 4px #92cfd0 double;
  border-radius: 4px;
  // background: linear-gradient(90deg, #f1fffa 3.04%,#b5dfe8 50%, #f3f6f6 100%);
  background: linear-gradient(112.23deg, rgba(231, 240, 255, 0.7) 5.07%, rgba(234, 254, 255, 0.7) 95.48%);

}

.chatWindowInquire-context {
  background-color: #f1f5f9;
  max-width: 100%;
  border-radius: 4px;
  position: relative;
  font-size: 15px;
  float: left;
  min-width: 120px;
}
.chatWindowInquire-context .generate_custom {
  width: 100%;
  display: flex;
  flex-direction: row;
  flex-wrap: nowrap;
  justify-content: center;
  .el-button {
    margin-bottom: 10px;
  }
}

.chatWindowInquire-context .excel_analysis {
  width: 100%;
  display: flex;
  flex-direction: row;
  flex-wrap: nowrap;
  justify-content: center;
  margin: 16px 0;
  .el-button {
    margin-bottom: 10px;
    font-size: 15px;
    padding: 12px 30px;
    font-weight: 500;
    box-shadow: 0 2px 8px rgba(103, 194, 58, 0.2);
    transition: all 0.3s ease;
  }
  .el-button:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(103, 194, 58, 0.3);
  }
}

.chatWindowInquire-context > img {
  position: absolute;
  top: 12px;
  left: 16px;
}

pre {
  background-color: red;
}

.chatWindowInquire-context .el-divider {
  margin: 0;
}

.chatWindowInquire-context > .message-content {
  padding: 4px 20px 24px 52px;
  line-height: 1.9;
  border-radius: 4px 4px 0 0;
}

.chatWindowInquire-context > .referenced {
  margin: 12px 0 0 12px;
  padding-bottom: 10px;
  min-height: 40px;
  display: flex;
  flex-direction: column;
  flex-wrap: wrap;
  position: relative;
}

.chatWindowInquire-context > .referenced > span {
  font-weight: 600;
  font-size: 16px;
}

.referenced-files {
  display: flex;
  font-weight: 400;
  font-size: 16px;
  // color: #838383;
  flex-direction: column;
  margin-left: 30px;
}

.referenced-files a {
  margin-right: 16px;
  cursor: pointer;
}
.tools {
  margin: 2px 20px 0 30px;
}
.tools .el-button {
  height: 26px;
}
.tools a {
  font-size: 16px;
}
.tools .el-button:hover a {
  color: #ffffff;
}

.follow-up-questions {
  margin: 12px 0 8px 12px;
  padding: 16px 20px;
  background: rgba(249, 250, 251, 0.9);
  border-radius: 8px;
  border-left: 3px solid #409eff;
  position: relative;
}

.follow-up-questions > span {
  font-weight: 600;
  font-size: 15px;
  color: #409eff;
  display: block;
  margin-bottom: 12px;
  margin-left: 27px;
}

.follow-up-questions-list {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: flex-start;
  margin-left: 28px;
}

.follow-up-question-btn {
  max-width: 280px;
  white-space: normal;
  word-wrap: break-word;
  text-align: left;
  line-height: 1.4;
  padding: 10px 14px;
  height: auto;
  min-height: 36px;
  border-radius: 18px;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 14px;
  border: 1px solid #d9ecff;
  background: #ffffff;
  color: #606266;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.04);
  margin: 0;
  box-sizing: border-box;
}

.follow-up-question-btn:hover {
  background-color: #409eff;
  border-color: #409eff;
  color: #ffffff;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(64, 158, 255, 0.25);
}

.referenced-files .recall-score {
  font-size: 14px;
  margin-right: -6px;
  position: relative;
  color: #2563eb;
  cursor: pointer;
}

.referenced-files .el-icon-info {
  position: absolute;
  right: -4px;
  top: -8px;
  font-size: 16px;
}

.referenced-files .scoreRed {
  color: #ff1f1f9e;
}

.referenced-files .scoreYellow {
  color: #fca149cc;
}

.referenced-files .scoreGreen {
  color: #9ee2b8;
}

.chatWindowInquire-context > .referenced > div {
  float: right;
  margin-right: 20px;
}

.copy {
  position: absolute;
  right: 50px; /* 调整位置为导出按钮让出空间 */
}

.copy .el-icon-document-copy {
  cursor: pointer;
}

/* 按钮容器样式 */
.action-buttons {
  position: absolute;
  right: 10px;
  display: flex;
  align-items: center;
  gap: 10px;
}

/* 导出按钮容器 */
.export-wrapper {
  position: relative;
  display: inline-block;
}

.export {
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  transition: background-color 0.2s ease;
}

.export:hover {
  background-color: #f0f0f0;
}

.export .el-icon-download {
  font-size: 16px;
  color: #606266;
}

/* 导出格式菜单 */
.export-menu {
  position: absolute;
  top: -80px;
  right: 0;
  width: 120px;
  background: white;
  border: 1px solid #e4e7ed;
  border-radius: 6px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  opacity: 0;
  visibility: hidden;
  transform: translateY(10px);
  transition: all 0.3s ease;
  z-index: 1000;
}

.export-wrapper:hover .export-menu {
  opacity: 1;
  visibility: visible;
  transform: translateY(0);
}

.export-format-item {
  display: flex;
  align-items: center;
  padding: 10px 12px;
  cursor: pointer;
  border-bottom: 1px solid #f0f0f0;
  transition: background-color 0.2s ease;
}

.export-format-item:last-child {
  border-bottom: none;
}

.export-format-item:hover {
  background-color: #f5f7fa;
}

.format-icon {
  width: 20px;
  height: 20px;
  border-radius: 3px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 8px;
  font-size: 10px;
  font-weight: bold;
  color: white;
}

.word-icon {
  background-color: #2b579a;
}

.markdown-icon {
  background-color: #3498db;
}

.export-format-item span {
  font-size: 13px;
  color: #606266;
}

a {
  text-decoration: none;
  color: rgb(37, 99, 235);
  font-family: Josefin Sans, ui-sans-serif, system-ui, -apple-system,
    BlinkMacSystemFont, Segoe UI, Roboto, Helvetica Neue, Arial, Noto Sans,
    sans-serif, Apple Color Emoji, Segoe UI Emoji, Segoe UI Symbol,
    Noto Color Emoji;
}

pre {
  background: black;
  color: white;
}

::v-deep .chatWindowInquire .el-dialog {
  overflow: scroll;
  height: 88%;
  margin-top: 5% !important;
}
::v-deep .katex-mathml {
  display: none !important;
}
</style>
