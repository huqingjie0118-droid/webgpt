<template>
  <div class="pdf-to-word-converter">
    <!-- 标题区域 -->
    <div class="page-header">
      <h2 class="page-title">
        <i class="el-icon-document"></i>
        PDF 转 Word 工具
      </h2>
      <p class="page-subtitle">支持文本型和扫描型 PDF，自动识别表格和图片</p>
    </div>

    <!-- 主要内容区域 -->
    <div class="converter-content">
      <!-- 上传区域 -->
      <el-upload
        ref="upload"
        class="upload-area"
        drag
        :action="uploadAction"
        :on-change="handleFileChange"
        :show-file-list="false"
        :auto-upload="false"
        accept=".pdf"
      >
        <i class="el-icon-upload"></i>
        <div class="el-upload__text">
          将 PDF 文件拖到此处，或<em>点击上传</em>
        </div>
        <div class="el-upload__tip" slot="tip">
          <div>支持的文件格式：PDF</div>
          <div>文件大小限制：最大 100MB</div>
          <div>
            <el-tag size="mini" type="success">支持文本型PDF</el-tag>
            <el-tag size="mini" type="warning">支持扫描型PDF（OCR）</el-tag>
            <el-tag size="mini" type="info">自动识别表格</el-tag>
          </div>
        </div>
      </el-upload>

      <!-- 文件信息 -->
      <div v-if="fileInfo" class="file-info">
        <el-alert
          :title="fileInfo.name"
          type="info"
          :closable="false"
          show-icon
        >
          <div class="file-detail">
            <span>大小: {{ formatFileSize(fileInfo.size) }}</span>
            <el-button
              type="text"
              size="small"
              icon="el-icon-close"
              @click="clearFile"
            >
              移除
            </el-button>
          </div>
        </el-alert>
      </div>

      <!-- OCR 模式选择 -->
      <div v-if="fileInfo" class="ocr-mode-selector">
        <div class="mode-label">
          <i class="el-icon-setting"></i>
          OCR 识别模式
        </div>

        <div class="mode-options">
          <div
            class="mode-option"
            :class="{ 'is-active': ocrMode === 'normal' }"
            @click="ocrMode = 'normal'"
          >
            <div class="mode-icon">⚡</div>
            <div class="mode-content">
              <div class="mode-title">普通模式</div>
              <div class="mode-desc">标准引擎·快速识别</div>
            </div>
            <i v-if="ocrMode === 'normal'" class="el-icon-check mode-check"></i>
          </div>

          <div
            class="mode-option"
            :class="{ 'is-active': ocrMode === 'accurate' }"
            @click="ocrMode = 'accurate'"
          >
            <div class="mode-icon">🎯</div>
            <div class="mode-content">
              <div class="mode-title">精准模式</div>
              <div class="mode-desc">VL 模型·高准确率</div>
            </div>
            <i v-if="ocrMode === 'accurate'" class="el-icon-check mode-check"></i>
          </div>
        </div>

        <div class="mode-tip">
          <i class="el-icon-info"></i>
          <span v-if="ocrMode === 'normal'">快速识别一般文档，平均每页 1-2 秒</span>
          <span v-else>精准识别复杂文档，平均每页 5-8 秒</span>
        </div>
      </div>

      <!-- 转换按钮 -->
      <div class="action-buttons">
        <el-button
          type="primary"
          size="medium"
          icon="el-icon-refresh"
          :loading="converting"
          :disabled="!fileInfo || converting"
          @click="startConvert"
        >
          {{ converting ? '转换中...' : '开始转换' }}
        </el-button>
        <el-button
          size="medium"
          icon="el-icon-delete"
          :disabled="!fileInfo"
          @click="clearFile"
        >
          清除
        </el-button>
      </div>

      <!-- 进度信息 -->
      <div v-if="converting || convertResult" class="progress-section">
        <el-progress
          v-if="converting"
          :percentage="progress"
          :status="progressStatus"
          :stroke-width="20"
        >
          <span class="progress-text">{{ progressText }}</span>
        </el-progress>

        <!-- 转换结果 -->
        <el-alert
          v-if="convertResult"
          :title="convertResult.success ? '转换成功！' : '转换失败'"
          :type="convertResult.success ? 'success' : 'error'"
          :closable="false"
          show-icon
        >
          <div v-if="convertResult.success" class="result-info">
            <div class="result-item">
              <span class="label">文件名:</span>
              <span class="value">{{ convertResult.filename }}</span>
            </div>
            <div class="result-item">
              <span class="label">文件大小:</span>
              <span class="value">{{ formatFileSize(convertResult.fileSize) }}</span>
            </div>
            <div class="result-item">
              <span class="label">PDF类型:</span>
              <el-tag size="mini" :type="convertResult.pdfType === 'text' ? 'success' : 'warning'">
                {{ convertResult.pdfType === 'text' ? '文本型' : '扫描型' }}
              </el-tag>
            </div>
            <div class="result-item">
              <span class="label">转换方法:</span>
              <el-tag size="mini" :type="convertResult.method === 'pdf2docx' ? 'success' : 'info'">
                {{ convertResult.method === 'pdf2docx' ? 'PDF2DOCX' : 'OCR识别' }}
              </el-tag>
            </div>
            <div class="result-item">
              <span class="label">转换时间:</span>
              <span class="value">{{ convertResult.conversionTime }}</span>
            </div>
            <div class="download-button">
              <el-button
                type="success"
                size="medium"
                icon="el-icon-download"
                @click="downloadFile"
              >
                下载 Word 文档
              </el-button>
            </div>
          </div>
          <div v-else class="error-info">
            {{ convertResult.error }}
          </div>
        </el-alert>
      </div>

      <!-- 转换历史 -->
      <div class="conversion-history">
        <div class="history-header">
          <div class="history-title">
            <i class="el-icon-time"></i>
            转换历史
          </div>
          <el-button
            type="text"
            size="small"
            icon="el-icon-refresh"
            @click="loadHistory"
            :disabled="loadingHistory"
          >
            刷新
          </el-button>
        </div>

        <div v-if="loadingHistory" class="history-loading">
          <i class="el-icon-loading"></i>
          加载中...
        </div>

        <div v-else-if="historyList.length === 0" class="history-empty">
          <i class="el-icon-folder-opened"></i>
          <p>暂无转换记录</p>
        </div>

        <div v-else class="history-list">
          <div
            v-for="item in historyList"
            :key="item.id"
            class="history-item"
            :class="'status-' + item.status"
          >
            <!-- 状态图标 -->
            <div class="history-status-icon">
              <i
                :class="{
                  'el-icon-success': item.status === 'success' || item.status === 'completed',
                  'el-icon-error': item.status === 'failed',
                  'el-icon-loading': item.status === 'processing',
                  'el-icon-warning': item.status === 'partial'
                }"
              ></i>
            </div>

            <!-- 文件信息 -->
            <div class="history-info">
              <div class="history-filename" :title="item.filename">
                {{ item.filename }}
              </div>
              <div class="history-meta">
                <span class="meta-tag">
                  {{ item.ocr_mode === 'accurate' ? '🎯 精准' : '⚡ 普通' }}
                </span>
                <span class="meta-tag">
                  {{ formatHistoryFileSize(item.file_size) }}
                </span>
                <!-- 显示页面进度 -->
                <span v-if="item.total_pages > 0" class="meta-tag meta-progress">
                  {{ item.completed_pages || 0 }}/{{ item.total_pages }} 页
                  <span v-if="item.failed_pages > 0" class="failed-count">
                    ({{ item.failed_pages }} 失败)
                  </span>
                </span>
                <span class="meta-time">{{ formatHistoryTime(item.created_at) }}</span>
              </div>
            </div>

            <!-- 操作按钮 -->
            <div class="history-actions">
              <!-- 下载按钮 -->
              <el-button
                v-if="(item.status === 'success' || item.status === 'completed') && item.file_id"
                type="text"
                size="mini"
                :icon="downloadingHistoryId === item.id ? 'el-icon-loading' : 'el-icon-download'"
                :disabled="downloadingHistoryId === item.id"
                @click="downloadHistory(item)"
                title="下载"
              ></el-button>
              <el-tooltip
                v-else-if="(item.status === 'success' || item.status === 'completed') && !item.file_id"
                content="文件未上传到服务器，无法下载"
                placement="top"
              >
                <el-button
                  type="text"
                  size="mini"
                  icon="el-icon-warning"
                  disabled
                ></el-button>
              </el-tooltip>
              <!-- 部分完成时显示下载按钮（下载已完成部分） -->
              <el-button
                v-if="item.status === 'partial' && item.file_id"
                type="text"
                size="mini"
                :icon="downloadingHistoryId === item.id ? 'el-icon-loading' : 'el-icon-download'"
                :disabled="downloadingHistoryId === item.id"
                @click="downloadHistory(item)"
                title="下载已完成部分"
              ></el-button>
              <!-- 重试按钮（失败或部分完成时显示） -->
              <el-button
                v-if="item.status === 'failed' || item.status === 'partial'"
                type="text"
                size="mini"
                :icon="retryingHistoryId === item.id ? 'el-icon-loading' : 'el-icon-refresh'"
                :disabled="retryingHistoryId === item.id"
                @click="retryConversion(item)"
                title="重试"
              ></el-button>
              <!-- 删除按钮 -->
              <el-button
                type="text"
                size="mini"
                icon="el-icon-delete"
                @click="deleteHistory(item)"
                title="删除"
              ></el-button>
            </div>
          </div>

          <!-- 加载更多 -->
          <div v-if="hasMoreHistory" class="history-load-more">
            <el-button
              type="text"
              size="small"
              @click="loadMoreHistory"
              :loading="loadingMore"
            >
              加载更多
            </el-button>
          </div>
        </div>
      </div>

      <!-- 使用说明 -->
      <el-collapse class="usage-guide">
        <el-collapse-item title="使用说明" name="guide">
          <div class="guide-content">
            <h4>功能特点：</h4>
            <ul>
              <li><strong>智能识别：</strong>自动检测PDF类型（文本型/扫描型），选择最优转换方案</li>
              <li><strong>表格转换：</strong>自动识别并转换Markdown格式表格为Word原生表格</li>
              <li><strong>OCR支持：</strong>扫描型PDF使用OCR技术提取文字，支持中英文</li>
              <li><strong>图片处理：</strong>自动提取并嵌入文档中的图片</li>
              <li><strong>格式保留：</strong>保留原文档的标题、段落、列表等格式</li>
            </ul>
            <h4>转换流程：</h4>
            <ol>
              <li>上传PDF文件（拖拽或点击上传）</li>
              <li>点击"开始转换"按钮</li>
              <li>等待转换完成（扫描型PDF需要更长时间）</li>
              <li>下载生成的Word文档</li>
            </ol>
            <h4>注意事项：</h4>
            <ul>
              <li>文本型PDF转换速度快（几秒），扫描型PDF需要OCR处理（20-40秒）</li>
              <li>扫描型PDF的识别准确率取决于原文档的清晰度</li>
              <li>复杂的表格可能需要手动调整格式</li>
              <li>大文件转换时请耐心等待，不要关闭页面</li>
            </ul>
          </div>
        </el-collapse-item>
      </el-collapse>
    </div>
  </div>
</template>

<script>
import axios from '@shared/request/request.js';

export default {
  name: 'PdfToWordConverter',
  data() {
    return {
      fileInfo: null,
      fileMd5: null, // 文件 MD5 哈希
      converting: false,
      checkingDuplicate: false, // 正在检查重复文件
      progress: 0,
      progressStatus: null,  // 改为 null 而不是空字符串
      progressText: '准备中...',
      convertResult: null,
      uploadAction: '', // 不使用 el-upload 的自动上传
      downloadUrl: null,
      ocrMode: 'normal', // OCR 模式：'normal' 或 'accurate'
      currentHistoryId: null, // 当前转换的历史记录ID
      downloadingHistoryId: null, // 正在下载的历史记录ID
      retryingHistoryId: null, // 正在重试的历史记录ID

      // 历史记录相关
      historyList: [],
      loadingHistory: false,
      loadingMore: false,
      hasMoreHistory: false,
      historyPage: 1,
      historyPageSize: 10
    };
  },
  methods: {
    async handleFileChange(file, fileList) {
      // 验证文件类型
      const isPdf = file.raw.type === 'application/pdf' || file.name.endsWith('.pdf');
      if (!isPdf) {
        this.$refs.upload.clearFiles();
        return;
      }

      // 验证文件大小（100MB）
      const isLt100M = file.size / 1024 / 1024 < 100;
      if (!isLt100M) {
        this.$refs.upload.clearFiles();
        return;
      }

      // 保存文件信息
      this.fileInfo = {
        name: file.name,
        size: file.size,
        raw: file.raw
      };

      // 清空之前的结果
      this.convertResult = null;
      this.downloadUrl = null;
      this.fileMd5 = null;

      this.$message.success('文件已选择：' + file.name);

      // 计算文件 MD5
      try {
        this.checkingDuplicate = true;
        this.progressText = '正在计算文件指纹...';
        this.fileMd5 = await this.calculateFileMd5(file.raw);

        // 检查重复文件
        const duplicateResult = await this.checkDuplicate(this.fileMd5);
        if (duplicateResult) {
          this.handleDuplicateFound(duplicateResult);
        }
      } catch (error) {
        console.error('MD5 计算失败:', error);
        // MD5 计算失败不阻止转换
      } finally {
        this.checkingDuplicate = false;
        this.progressText = '';
      }
    },

    /**
     * 计算文件 MD5（使用 Web Crypto API）
     */
    async calculateFileMd5(file) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = async (e) => {
          try {
            const arrayBuffer = e.target.result;
            // 使用 SubtleCrypto 计算 SHA-256，然后截取前32位作为伪 MD5
            // 注意：Web Crypto 不支持 MD5，我们用简单的方法计算
            const hashBuffer = await crypto.subtle.digest('SHA-256', arrayBuffer);
            const hashArray = Array.from(new Uint8Array(hashBuffer));
            // 取前16字节（32个hex字符）作为文件指纹
            const hashHex = hashArray.slice(0, 16).map(b => b.toString(16).padStart(2, '0')).join('');
            resolve(hashHex);
          } catch (error) {
            reject(error);
          }
        };
        reader.onerror = () => reject(reader.error);
        reader.readAsArrayBuffer(file);
      });
    },

    /**
     * 检查重复文件
     */
    async checkDuplicate(fileMd5) {
      try {
        const response = await axios.post('/api/v1/pdf-conversion-history/check-duplicate', {
          file_md5: fileMd5
        });
        if (response.data && response.data.exists) {
          return response.data.history;
        }
        return null;
      } catch (error) {
        console.error('检查重复文件失败:', error);
        return null;
      }
    },

    /**
     * 处理发现重复文件
     */
    handleDuplicateFound(history) {
      const statusText = history.status === 'completed' ? '已完成' :
                         history.status === 'partial' ? '部分完成' :
                         history.status === 'failed' ? '失败' : '处理中';

      let message = `发现相同文件的转换记录（${statusText}）`;

      if (history.status === 'completed' && history.file_id) {
        this.$confirm(
          `${message}，是否直接下载已转换的文件？`,
          '发现重复文件',
          {
            confirmButtonText: '直接下载',
            cancelButtonText: '重新转换',
            type: 'info'
          }
        ).then(() => {
          // 直接下载
          this.downloadHistory(history);
        }).catch(() => {
          // 用户选择重新转换
          this.$message.info('您可以点击"开始转换"重新转换此文件');
        });
      } else if (history.status === 'partial' || history.status === 'failed') {
        const completedInfo = history.total_pages > 0 ?
          `（已完成 ${history.completed_pages || 0}/${history.total_pages} 页）` : '';
        this.$confirm(
          `${message}${completedInfo}，是否继续上次的转换任务？`,
          '发现未完成任务',
          {
            confirmButtonText: '继续转换',
            cancelButtonText: '重新开始',
            type: 'warning'
          }
        ).then(() => {
          // 继续转换（断点续传）
          this.resumeConversion(history);
        }).catch(() => {
          // 用户选择重新开始
          this.$message.info('您可以点击"开始转换"重新转换此文件');
        });
      } else {
        this.$message.info(message);
      }
    },

    startConvert() {
      if (!this.fileInfo) {
        this.$message.warning('请先选择PDF文件');
        return;
      }

      this.converting = true;
      this.progress = 0;
      this.progressStatus = null;
      this.progressText = '正在上传文件...';
      this.convertResult = null;

      // 创建 FormData
      const formData = new FormData();
      formData.append('file', this.fileInfo.raw);
      formData.append('ocr_mode', this.ocrMode);
      // 添加文件 MD5（如果已计算）
      if (this.fileMd5) {
        formData.append('file_md5', this.fileMd5);
      }

      // 发送异步转换请求
      axios
        .post('/api/convert/pdf-to-word/async', formData, {
          onUploadProgress: (progressEvent) => {
            // 上传进度（0-10%）
            this.progress = Math.round((progressEvent.loaded * 10) / progressEvent.total);
            this.progressText = `上传中... ${this.progress}%`;
          }
        })
        .then((response) => {
          const { task_id } = response.data;
          this.progressText = '任务已提交，等待处理...';
          this.progress = 10;

          // 提交任务成功后立即保存历史记录（状态为 processing）
          this.saveHistoryOnSubmit(task_id);

          // 开始轮询任务状态
          this.pollTaskStatus(task_id);
        })
        .catch((error) => {
          console.error('提交转换任务失败:', error);
          let errorMsg = '提交任务失败，请稍后重试';
          if (error.response) {
            if (error.response.status === 400) {
              errorMsg = '文件格式错误或不支持的PDF类型';
            } else if (error.response.status === 413) {
              errorMsg = '文件过大，请上传小于100MB的文件';
            } else if (error.response.status === 500) {
              errorMsg = '服务器错误，请联系管理员';
            }
          } else if (error.request) {
            errorMsg = '网络错误，请检查网络连接';
          }

          this.convertResult = {
            success: false,
            error: errorMsg
          };

          this.progressStatus = 'exception';
          this.converting = false;
        });
    },

    /**
     * 继续转换（断点续传）
     */
    resumeConversion(history) {
      if (!this.fileInfo) {
        this.$message.warning('请先选择PDF文件');
        return;
      }

      this.converting = true;
      this.progress = 0;
      this.progressStatus = null;
      this.progressText = '正在上传文件（断点续传）...';
      this.convertResult = null;

      // 创建 FormData
      const formData = new FormData();
      formData.append('file', this.fileInfo.raw);
      formData.append('ocr_mode', history.ocr_mode || this.ocrMode);
      formData.append('resume_mode', 'true');
      formData.append('history_id', history.id);
      if (this.fileMd5) {
        formData.append('file_md5', this.fileMd5);
      }

      // 发送异步转换请求（断点续传模式）
      axios
        .post('/api/convert/pdf-to-word/async', formData, {
          onUploadProgress: (progressEvent) => {
            this.progress = Math.round((progressEvent.loaded * 10) / progressEvent.total);
            this.progressText = `上传中... ${this.progress}%`;
          }
        })
        .then((response) => {
          const { task_id } = response.data;
          this.progressText = '断点续传任务已提交...';
          this.progress = 10;
          this.currentHistoryId = history.id;

          // 开始轮询任务状态
          this.pollTaskStatus(task_id);
        })
        .catch((error) => {
          console.error('提交断点续传任务失败:', error);
          this.convertResult = {
            success: false,
            error: '提交任务失败，请稍后重试'
          };
          this.progressStatus = 'exception';
          this.converting = false;
        });
    },

    /**
     * 重试失败的历史任务
     */
    retryConversion(history) {
      this.retryingHistoryId = history.id;

      // 首先调用后端 API 标记任务为重试状态
      axios
        .post(`/api/v1/pdf-conversion-history/${history.id}/retry`, {
          retry_mode: 'failed_pages',
          ocr_mode: history.ocr_mode
        })
        .then((response) => {
          this.$message.success('请重新上传文件以继续转换');
          // 刷新历史列表
          this.loadHistory();
        })
        .catch((error) => {
          console.error('标记重试失败:', error);
          this.$message.error('操作失败，请稍后重试');
        })
        .finally(() => {
          this.retryingHistoryId = null;
        });
    },

    pollTaskStatus(taskId) {
      const pollInterval = 1000; // 每秒轮询一次
      const maxFailCount = 30; // 连续30次请求失败才超时（30秒无响应）
      let failCount = 0; // 连续失败计数

      const poll = () => {
        axios
          .get(`/api/convert/task/${taskId}`)
          .then((response) => {
            const { status, progress, message, result } = response.data;

            // 收到有效响应，重置失败计数
            failCount = 0;

            // 更新进度（10% 上传 + 90% 转换）
            this.progress = 10 + Math.round(progress * 0.9);
            this.progressText = message || '转换中...';

            if (status === 'completed') {
              // 转换成功
              this.handleConversionSuccess(result);
            } else if (status === 'failed') {
              // 转换失败
              this.convertResult = {
                success: false,
                error: response.data.error || '转换失败'
              };
              this.progressStatus = 'exception';
              this.converting = false;
            } else {
              // 继续轮询（只要任务还在处理中就继续）
              setTimeout(poll, pollInterval);
            }
          })
          .catch((error) => {
            console.error('查询任务状态失败:', error);
            failCount++;

            // 只有连续多次请求失败才认为超时
            if (failCount >= maxFailCount) {
              this.convertResult = {
                success: false,
                error: '连接超时，请检查网络后重试'
              };
              this.progressStatus = 'exception';
              this.converting = false;
            } else {
              // 继续尝试轮询
              setTimeout(poll, pollInterval);
            }
          });
      };

      poll();
    },

    handleConversionSuccess(result) {
      // 转换成功，下载文件
      const fileId = result.file_id;

      // 检查 file_id
      if (!fileId) {
        console.warn('转换结果中没有 file_id:', result);
        this.$message.warning('文件未上传到服务器，无法下载');
        this.convertResult = {
          success: false,
          error: '文件未上传到服务器'
        };
        this.progressStatus = 'exception';
        this.converting = false;
        return;
      }

      // 使用文件服务下载文件
      axios
        .get(`/api/fileService/download`, {
          params: { file_id: fileId },
          responseType: 'blob'
        })
        .then((response) => {
          // 创建下载 URL
          const blob = new Blob([response.data], {
            type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
          });
          this.downloadUrl = window.URL.createObjectURL(blob);

          // 生成文件名
          const originalName = this.fileInfo.name.replace('.pdf', '');
          const filename = `${originalName}.docx`;

          // 显示成功结果
          this.convertResult = {
            success: true,
            filename: filename,
            fileSize: blob.size,
            pdfType: result.pdf_type,
            method: result.conversion_method,
            conversionTime: `${parseFloat(result.conversion_time).toFixed(2)}秒`,
            conversionNote: result.conversion_note
          };

          this.progress = 100;
          this.progressStatus = 'success';
          this.progressText = '转换完成！';

          this.$message.success('转换成功！');
          this.converting = false;

          // 保存历史记录
          this.saveHistory(result);
        })
        .catch((error) => {
          console.error('下载文件失败:', error);
          this.convertResult = {
            success: false,
            error: '下载文件失败，请稍后重试'
          };
          this.progressStatus = 'exception';
          this.converting = false;
        });
    },

    downloadFile() {
      if (!this.downloadUrl || !this.convertResult) return;

      // 创建临时 a 标签触发下载
      const link = document.createElement('a');
      link.href = this.downloadUrl;
      link.download = this.convertResult.filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      this.$message.success('开始下载...');
    },

    clearFile() {
      this.fileInfo = null;
      this.fileMd5 = null;
      this.convertResult = null;
      this.progress = 0;
      this.progressStatus = null;  // 改为 null
      this.progressText = '';
      if (this.downloadUrl) {
        window.URL.revokeObjectURL(this.downloadUrl);
        this.downloadUrl = null;
      }
      // 清空 upload 组件
      this.$refs.upload.clearFiles();
    },

    formatFileSize(bytes) {
      if (bytes === 0) return '0 B';
      const k = 1024;
      const sizes = ['B', 'KB', 'MB', 'GB'];
      const i = Math.floor(Math.log(bytes) / Math.log(k));
      return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
    },

    // ========== 历史记录相关方法 ==========

    /**
     * 加载转换历史记录
     */
    loadHistory() {
      this.historyPage = 1;
      this.loadingHistory = true;

      axios
        .get('/api/v1/pdf-conversion-history', {
          params: {
            page: this.historyPage,
            page_size: this.historyPageSize
          }
        })
        .then((response) => {
          const { data } = response;
          this.historyList = data.items || [];
          this.hasMoreHistory = data.has_more || false;
          this.loadingHistory = false;
        })
        .catch((error) => {
          console.error('加载历史记录失败:', error);
          this.loadingHistory = false;
        });
    },

    /**
     * 加载更多历史记录
     */
    loadMoreHistory() {
      this.historyPage++;
      this.loadingMore = true;

      axios
        .get('/api/v1/pdf-conversion-history', {
          params: {
            page: this.historyPage,
            page_size: this.historyPageSize
          }
        })
        .then((response) => {
          const { data } = response;
          this.historyList = [...this.historyList, ...(data.items || [])];
          this.hasMoreHistory = data.has_more || false;
          this.loadingMore = false;
        })
        .catch((error) => {
          console.error('加载更多失败:', error);
          this.loadingMore = false;
          this.historyPage--; // 回退页码
        });
    },

    /**
     * 下载历史文件
     */
    downloadHistory(item) {
      // 检查 file_id
      if (!item.file_id) {
        this.$message.warning('文件未上传到服务器，无法下载');
        return;
      }

      // 设置下载中状态
      this.downloadingHistoryId = item.id;

      // 使用文件服务下载文件
      axios
        .get(`/api/fileService/download`, {
          params: { file_id: item.file_id },
          responseType: 'blob'
        })
        .then((response) => {
          // 创建下载 URL
          const blob = new Blob([response.data], {
            type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
          });
          const downloadUrl = window.URL.createObjectURL(blob);

          // 创建临时 a 标签触发下载
          const link = document.createElement('a');
          link.href = downloadUrl;
          link.download = item.filename.replace('.pdf', '.docx');
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);

          // 清理 blob URL
          window.URL.revokeObjectURL(downloadUrl);

          this.$message.success('开始下载...');
        })
        .catch((error) => {
          console.error('下载文件失败:', error);
          let errorMsg = '下载失败，请稍后重试';
          if (error.response) {
            if (error.response.status === 404) {
              errorMsg = '文件不存在或已被删除';
            } else if (error.response.status === 403) {
              errorMsg = '无权下载此文件';
            }
          }
          this.$message.error(errorMsg);
        })
        .finally(() => {
          this.downloadingHistoryId = null;
        });
    },

    /**
     * 删除历史记录
     */
    deleteHistory(item) {
      this.$confirm('确定要删除这条转换记录吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          axios
            .delete(`/api/v1/pdf-conversion-history/${item.id}`)
            .then(() => {
              this.$message.success('删除成功');
              // 从列表中移除
              const index = this.historyList.findIndex(h => h.id === item.id);
              if (index !== -1) {
                this.historyList.splice(index, 1);
              }
            })
            .catch((error) => {
              console.error('删除失败:', error);
            });
        })
        .catch(() => {
          // 用户取消
        });
    },

    /**
     * 提交任务时保存历史记录（状态为 processing）
     */
    saveHistoryOnSubmit(taskId) {
      const historyData = {
        filename: this.fileInfo.name,
        file_size: this.fileInfo.size,
        file_md5: this.fileMd5,
        ocr_mode: this.ocrMode,
        status: 'processing',
        task_id: taskId
      };

      axios
        .post('/api/v1/pdf-conversion-history', historyData)
        .then((response) => {
          // 保存历史记录ID，用于后续更新
          if (response.data && response.data.id) {
            this.currentHistoryId = response.data.id;
          }
          // 保存成功后刷新历史列表
          this.loadHistory();
        })
        .catch((error) => {
          console.error('保存历史记录失败:', error);
        });
    },

    /**
     * 转换成功后更新历史记录
     */
    saveHistory(conversionData) {
      // 如果有历史记录ID，更新记录
      if (this.currentHistoryId && conversionData) {
        const updateData = {
          status: 'completed',
          pdf_type: conversionData.pdf_type,
          conversion_method: conversionData.conversion_method,
          output_path: conversionData.output_path,
          file_id: conversionData.file_id
        };

        axios
          .put(`/api/v1/pdf-conversion-history/${this.currentHistoryId}`, updateData)
          .then(() => {
            // 更新成功后刷新历史列表
            this.loadHistory();
            // 清除当前历史记录ID
            this.currentHistoryId = null;
          })
          .catch((error) => {
            console.error('更新历史记录失败:', error);
            // 即使更新失败也刷新列表
            this.loadHistory();
          });
      } else {
        // 没有历史记录ID，只刷新列表
        this.loadHistory();
      }
    },

    /**
     * 格式化历史时间
     */
    formatHistoryTime(dateString) {
      if (!dateString) return '';

      const date = new Date(dateString);
      const now = new Date();
      const diff = now - date;

      // 1分钟内
      if (diff < 60 * 1000) {
        return '刚刚';
      }

      // 1小时内
      if (diff < 60 * 60 * 1000) {
        const minutes = Math.floor(diff / (60 * 1000));
        return `${minutes}分钟前`;
      }

      // 今天
      if (date.toDateString() === now.toDateString()) {
        return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
      }

      // 昨天
      const yesterday = new Date(now);
      yesterday.setDate(yesterday.getDate() - 1);
      if (date.toDateString() === yesterday.toDateString()) {
        return '昨天 ' + date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
      }

      // 更早
      return date.toLocaleDateString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
    },

    /**
     * 格式化历史文件大小
     */
    formatHistoryFileSize(bytes) {
      return this.formatFileSize(bytes);
    }
  },
  mounted() {
    // 加载转换历史
    this.loadHistory();
  },
  beforeDestroy() {
    // 清理 blob URL
    if (this.downloadUrl) {
      window.URL.revokeObjectURL(this.downloadUrl);
    }
  }
};
</script>

<style scoped lang="scss">
.pdf-to-word-converter {
  width: 100%;
  height: 100%;
  overflow-y: auto;
  padding: 24px;

  .page-header {
    margin-bottom: 24px;
    padding-bottom: 16px;
    border-bottom: 2px solid #e6e8eb;

    .page-title {
      margin: 0 0 8px 0;
      font-size: 24px;
      font-weight: 600;
      color: #303133;

      i {
        margin-right: 8px;
        color: #409EFF;
      }
    }

    .page-subtitle {
      margin: 0;
      font-size: 14px;
      color: #909399;
    }
  }

  .converter-content {
    max-width: 900px;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  .upload-area {
    ::v-deep .el-upload {
      width: 100%;
    }

    ::v-deep .el-upload-dragger {
      width: 100%;
      height: 200px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;

      .el-icon-upload {
        font-size: 67px;
        color: #C0C4CC;
        margin-bottom: 16px;
      }

      .el-upload__text {
        color: #606266;
        font-size: 14px;

        em {
          color: #409EFF;
          font-style: normal;
        }
      }
    }

    .el-upload__tip {
      margin-top: 12px;
      font-size: 12px;
      color: #909399;
      line-height: 1.8;

      .el-tag {
        margin-right: 8px;
        margin-top: 8px;
      }
    }
  }

  .file-info {
    .file-detail {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 8px;
      font-size: 13px;
      color: #606266;
    }
  }

  .ocr-mode-selector {
    margin: 16px 0;

    .mode-label {
      margin-bottom: 12px;
      font-size: 14px;
      font-weight: 500;
      color: #606266;

      i {
        margin-right: 4px;
        color: #409EFF;
      }
    }

    .mode-options {
      display: flex;
      gap: 12px;
      margin-bottom: 10px;
    }

    .mode-option {
      flex: 1;
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 12px 14px;
      background: #fff;
      border: 1px solid #DCDFE6;
      border-radius: 6px;
      cursor: pointer;
      transition: all 0.2s ease;

      &:hover {
        border-color: #409EFF;
        background: #f5f7fa;
      }

      &.is-active {
        border-color: #409EFF;
        background: #ecf5ff;
        box-shadow: 0 0 0 1px #409EFF;

        .mode-title {
          color: #409EFF;
        }
      }

      .mode-icon {
        font-size: 20px;
        line-height: 1;
        flex-shrink: 0;
      }

      .mode-content {
        flex: 1;
        min-width: 0;
      }

      .mode-title {
        font-size: 14px;
        font-weight: 600;
        color: #303133;
        margin-bottom: 2px;
        transition: color 0.2s ease;
      }

      .mode-desc {
        font-size: 12px;
        color: #909399;
        line-height: 1.4;
      }

      .mode-check {
        font-size: 16px;
        color: #409EFF;
        flex-shrink: 0;
      }
    }

    .mode-tip {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 8px 12px;
      background: #f5f7fa;
      border-radius: 4px;
      font-size: 12px;
      color: #606266;

      i {
        font-size: 14px;
        color: #409EFF;
      }
    }
  }

  @keyframes slideIn {
    from {
      opacity: 0;
      transform: translateY(10px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  .action-buttons {
    display: flex;
    gap: 12px;
    justify-content: center;
  }

  .progress-section {
    display: flex;
    flex-direction: column;
    gap: 16px;

    .progress-text {
      font-size: 12px;
      color: #606266;
    }

    .result-info {
      display: flex;
      flex-direction: column;
      gap: 12px;
      margin-top: 12px;

      .result-item {
        display: flex;
        align-items: center;
        gap: 12px;
        font-size: 14px;

        .label {
          color: #909399;
          font-weight: 500;
          min-width: 80px;
        }

        .value {
          color: #303133;
        }

        .el-tag {
          margin-left: 0;
        }
      }

      .download-button {
        margin-top: 12px;
        text-align: center;
      }
    }

    .error-info {
      margin-top: 8px;
      font-size: 14px;
      color: #F56C6C;
    }
  }

  // ========== 转换历史样式 ==========
  .conversion-history {
    margin-top: 24px;
    padding: 20px;
    background: #fff;
    border: 1px solid #e6e8eb;
    border-radius: 8px;

    .history-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
      padding-bottom: 12px;
      border-bottom: 1px solid #e6e8eb;

      .history-title {
        font-size: 15px;
        font-weight: 600;
        color: #303133;

        i {
          margin-right: 6px;
          color: #409EFF;
        }
      }
    }

    .history-loading,
    .history-empty {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 40px 20px;
      color: #909399;
      font-size: 14px;

      i {
        font-size: 48px;
        margin-bottom: 12px;
        opacity: 0.5;
      }

      p {
        margin: 0;
      }
    }

    .history-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .history-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 14px;
      background: #fafafa;
      border: 1px solid #e6e8eb;
      border-radius: 6px;
      transition: all 0.2s ease;

      &:hover {
        background: #f5f7fa;
        border-color: #c0c4cc;
        box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);

        .history-actions {
          opacity: 1;
        }
      }

      &.status-success {
        .history-status-icon i {
          color: #67C23A;
        }
      }

      &.status-failed {
        .history-status-icon i {
          color: #F56C6C;
        }
      }

      &.status-processing {
        .history-status-icon i {
          color: #409EFF;
        }
      }

      &.status-partial {
        .history-status-icon i {
          color: #E6A23C;
        }
      }

      &.status-completed {
        .history-status-icon i {
          color: #67C23A;
        }
      }
    }

    .history-status-icon {
      flex-shrink: 0;
      width: 24px;
      height: 24px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 18px;
    }

    .history-info {
      flex: 1;
      min-width: 0;

      .history-filename {
        font-size: 14px;
        font-weight: 500;
        color: #303133;
        margin-bottom: 4px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .history-meta {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 12px;
        color: #909399;

        .meta-tag {
          padding: 2px 6px;
          background: #fff;
          border: 1px solid #e6e8eb;
          border-radius: 3px;
          font-size: 11px;

          &.meta-progress {
            background: #f0f9ff;
            border-color: #409EFF;
            color: #409EFF;
          }

          .failed-count {
            color: #F56C6C;
            font-weight: 500;
          }
        }

        .meta-time {
          margin-left: auto;
        }
      }
    }

    .history-actions {
      flex-shrink: 0;
      display: flex;
      gap: 4px;
      opacity: 0;
      transition: opacity 0.2s ease;

      .el-button {
        padding: 4px;
        min-height: 24px;

        i {
          margin: 0;
        }

        &:hover {
          color: #409EFF;
        }
      }
    }

    .history-load-more {
      text-align: center;
      padding-top: 12px;
      margin-top: 8px;
      border-top: 1px solid #e6e8eb;

      .el-button {
        font-size: 13px;
        color: #606266;

        &:hover {
          color: #409EFF;
        }
      }
    }
  }

  .usage-guide {
    margin-top: 20px;

    .guide-content {
      padding: 12px;
      font-size: 14px;
      line-height: 1.8;
      color: #606266;

      h4 {
        margin: 16px 0 8px 0;
        color: #303133;
        font-size: 15px;
        font-weight: 600;

        &:first-child {
          margin-top: 0;
        }
      }

      ul, ol {
        margin: 8px 0;
        padding-left: 24px;

        li {
          margin: 6px 0;

          strong {
            color: #409EFF;
          }
        }
      }
    }
  }
}
</style>
