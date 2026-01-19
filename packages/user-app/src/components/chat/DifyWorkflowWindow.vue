<template>
  <div class="dify-workflow-container">
    <!-- 应用基本信息卡片 -->
    <div class="app-info-card">
      <div class="app-header">
        <div class="app-icon">
          <i class="el-icon-s-operation"></i>
        </div>
        <div class="app-details">
          <h2 class="app-name">{{ agentInfo.name || '未命名工作流' }}</h2>
          <div class="app-meta">
            <el-tag size="small" type="info">{{ getModeText(agentInfo.mode) }}</el-tag>
          </div>
        </div>
      </div>
      <div v-if="appDescription" class="app-description">
        <i class="el-icon-info"></i>
        <span>{{ appDescription }}</span>
      </div>
    </div>

    <!-- 工作流输入区域 -->
    <div class="workflow-input-section">
      <div class="section-header">
        <h3>输入参数</h3>
        <el-button type="text" @click="toggleInputSection">
          <i :class="showInputSection ? 'el-icon-arrow-up' : 'el-icon-arrow-down'"></i>
          {{ showInputSection ? '收起' : '展开' }}
        </el-button>
      </div>
      <div v-show="showInputSection">
        <el-tabs v-model="activeTab" class="workflow-tabs">
          <el-tab-pane label="Run Once" name="once">
            <div class="input-form">
              <!-- 动态输入字段 -->
              <div v-for="(fieldConfig, index) in inputFields" :key="index" class="input-field">
                <!-- 文本输入控件 -->
                <div v-if="fieldConfig.type === 'text-input'">
                  <label>{{ fieldConfig.label }}
                    <span v-if="fieldConfig.required" class="required">*</span>
                  </label>
                  <el-input
                    v-model="formData[fieldConfig.variable]"
                    :placeholder="fieldConfig.default || '请输入' + fieldConfig.label"
                    :maxlength="fieldConfig.max_length"
                    show-word-limit
                    clearable
                  />
                </div>
                
                <!-- 段落文本输入控件 -->
                <div v-else-if="fieldConfig.type === 'paragraph'">
                  <label>{{ fieldConfig.label }}
                    <span v-if="fieldConfig.required" class="required">*</span>
                  </label>
                  <el-input
                    v-model="formData[fieldConfig.variable]"
                    type="textarea"
                    :placeholder="fieldConfig.default || '请输入' + fieldConfig.label"
                    :rows="3"
                    :maxlength="fieldConfig.max_length"
                    show-word-limit
                    clearable
                  />
                </div>
                
                <!-- 下拉选择控件 -->
                <div v-else-if="fieldConfig.type === 'select'">
                  <label>{{ fieldConfig.label }}
                    <span v-if="fieldConfig.required" class="required">*</span>
                  </label>
                  <el-select
                    v-model="formData[fieldConfig.variable]"
                    :placeholder="'请选择' + fieldConfig.label"
                    clearable
                    style="width: 100%"
                  >
                    <el-option
                      v-for="option in fieldConfig.options"
                      :key="option"
                      :label="option"
                      :value="option"
                    />
                  </el-select>
                </div>
                
                <!-- 数字输入控件 -->
                <div v-else-if="fieldConfig.type === 'number'">
                  <label>{{ fieldConfig.label }}
                    <span v-if="fieldConfig.required" class="required">*</span>
                  </label>
                  <el-input-number
                    v-model="formData[fieldConfig.variable]"
                    :min="fieldConfig.min || 0"
                    :max="fieldConfig.max || 100"
                    :step="fieldConfig.step || 1"
                    style="width: 100%"
                  />
                </div>
                
                <!-- 文件列表控件 -->
                <div v-else-if="fieldConfig.type === 'file-list'">
                  <label>{{ fieldConfig.label }}
                    <span v-if="fieldConfig.required" class="required">*</span>
                  </label>
                  <el-upload
                    :action="''"
                    :auto-upload="false"
                    :on-change="(file, fileList) => handleFileListChange(fieldConfig.variable, file, fileList)"
                    :on-remove="(file, fileList) => handleFileListRemove(fieldConfig.variable, file, fileList)"
                    :show-file-list="true"
                    :limit="fieldConfig.max_length || 5"
                    :accept="getFileListAcceptTypes(fieldConfig)"
                    multiple
                    drag>
                    <i class="el-icon-upload"></i>
                    <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
                    <div class="el-upload__tip" slot="tip">
                      最多上传 {{ fieldConfig.max_length || 5 }} 个文件
                    </div>
                  </el-upload>
                  <!-- 存储文件列表的隐藏字段 -->
                  <div style="display: none;">
                    <input v-model="formData[fieldConfig.variable]" type="text" />
                  </div>
                </div>

                <!-- 单文件上传控件 -->
                <div v-else-if="fieldConfig.type === 'file'">
                  <label>{{ fieldConfig.label }}
                    <span v-if="fieldConfig.required" class="required">*</span>
                  </label>
                  <el-upload
                    :action="''"
                    :auto-upload="false"
                    :on-change="(file, fileList) => handleSingleFileChange(fieldConfig.variable, file, fileList)"
                    :on-remove="(file, fileList) => handleSingleFileRemove(fieldConfig.variable, file, fileList)"
                    :show-file-list="true"
                    :limit="1"
                    :accept="getSingleFileAcceptTypes(fieldConfig)"
                    drag>
                    <i class="el-icon-upload"></i>
                    <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
                    <div class="el-upload__tip" slot="tip">
                      支持 {{ getFileTypeDescription(fieldConfig.allowed_file_types) }} 格式
                      <span v-if="fieldConfig.allowed_file_extensions && fieldConfig.allowed_file_extensions.length > 0">
                        ({{ fieldConfig.allowed_file_extensions.join(', ') }})
                      </span>
                    </div>
                  </el-upload>
                  <!-- 存储单文件的隐藏字段 -->
                  <div style="display: none;">
                    <input v-model="formData[fieldConfig.variable]" type="text" />
                  </div>
                </div>
              </div>

              <!-- 附加文件上传区域（独立于表单字段的额外文件上传功能） -->
              <!-- 说明：此区域用于上传聊天附件，如图片等，与上面的表单输入字段独立 -->
              <div v-if="fileUploadConfig && fileUploadConfig.enabled" class="file-upload-section">
                <div class="section-title">
                  <i class="el-icon-paperclip"></i>
                  <span>附加文件（可选）</span>
                </div>
                <el-tabs v-model="uploadTab" class="upload-tabs">
                  <el-tab-pane
                    v-if="fileUploadConfig.image && fileUploadConfig.image.enabled && fileUploadConfig.image.transfer_methods.includes('local_file')"
                    label="本地上传"
                    name="local"
                  >
                    <el-upload
                      ref="fileUpload"
                      action=""
                      :auto-upload="false"
                      :on-change="handleFileSelect"
                      :show-file-list="true"
                      :limit="fileUploadConfig.image.number_limits || 3"
                      accept=".png,.jpg,.jpeg,.webp,.gif"
                      drag
                      multiple
                    >
                      <i class="el-icon-upload"></i>
                      <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
                      <div slot="tip" class="el-upload__tip">
                        支持 png/jpg/jpeg/webp/gif 格式，最多上传 {{ fileUploadConfig.image.number_limits || 3 }} 个文件
                      </div>
                    </el-upload>
                  </el-tab-pane>
                  <el-tab-pane
                    v-if="fileUploadConfig.image && fileUploadConfig.image.enabled && fileUploadConfig.image.transfer_methods.includes('remote_url')"
                    label="粘贴链接"
                    name="link"
                  >
                    <el-input
                      v-model="fileLink"
                      placeholder="请输入文件链接（支持图片链接）"
                      clearable
                    />
                  </el-tab-pane>
                </el-tabs>
              </div>

              <!-- 操作按钮 -->
              <div class="action-buttons">
                <el-button @click="clearForm">Clear</el-button>
                <el-button type="primary" :loading="executing" @click="executeWorkflow">
                  Execute
                </el-button>
              </div>
            </div>
          </el-tab-pane>
          <el-tab-pane label="Run Batch" name="batch">
            <div class="batch-form">
              <el-alert
                title="批量执行功能"
                description="上传包含多个输入数据的文件进行批量处理"
                type="info"
                :closable="false"
                style="margin-bottom: 20px"
              />
              <el-upload
                action=""
                :auto-upload="false"
                :on-change="handleBatchFileSelect"
                accept=".csv,.xlsx,.json"
              >
                <el-button slot="trigger" size="small" type="primary">选择批量文件</el-button>
                <div slot="tip" class="el-upload__tip">只能上传 csv/xlsx/json 文件</div>
              </el-upload>
            </div>
          </el-tab-pane>
        </el-tabs>
      </div>
    </div>

    <!-- 工作流执行进度 -->
    <div v-if="showProgress" class="workflow-progress-section">
      <div class="progress-header" @click="showProgressContent = !showProgressContent">
        <h3>
          <i :class="showProgressContent ? 'el-icon-arrow-down' : 'el-icon-arrow-right'"></i>
          Workflow Process
        </h3>
        <div class="header-actions" @click.stop>
          <el-button v-if="executing" type="danger" size="mini" @click="stopWorkflow">
            停止执行
          </el-button>
        </div>
      </div>

      <el-collapse-transition>
        <div v-show="showProgressContent" class="progress-content">
          <div class="workflow-nodes">
            <div
              v-for="node in workflowNodes"
              :key="node.id"
              :class="['node-item', `status-${node.status}`]"
            >
              <div class="node-icon">
                <i v-if="node.status === 'running'" class="el-icon-loading"></i>
                <i v-else-if="node.status === 'completed'" class="el-icon-check"></i>
                <i v-else-if="node.status === 'failed'" class="el-icon-close"></i>
                <i v-else class="el-icon-time"></i>
              </div>
              <div class="node-content">
                <div class="node-title">{{ node.title }}</div>
                <div class="node-status">{{ getNodeStatusText(node.status) }}</div>
              </div>
            </div>
          </div>
        </div>
      </el-collapse-transition>
    </div>

    <!-- 结果显示区域 -->
    <div v-if="workflowResult" class="workflow-result-section">
      <div class="result-section-header" @click="showResultContent = !showResultContent">
        <h3>
          <i :class="showResultContent ? 'el-icon-arrow-down' : 'el-icon-arrow-right'"></i>
          Workflow Result
        </h3>
      </div>

      <el-collapse-transition>
        <div v-show="showResultContent" class="result-section-content">
          <el-tabs v-model="resultTab" class="result-tabs">
        <el-tab-pane label="RESULT" name="result">
          <div class="result-content">
            <div class="result-header">
              <el-button size="small" @click="toggleAllOutputs">
                {{ allExpanded ? '收起全部' : '展开全部' }}
              </el-button>
            </div>
            <div v-if="workflowResult.outputs" class="output-content">
              <div 
                v-for="(output, key) in workflowResult.outputs" 
                :key="key" 
                class="output-item"
              >
                <div class="output-header" @click="toggleOutput(key)">
                  <h4>{{ key }}</h4>
                  <i :class="['el-icon-arrow-down', { 'expanded': expandedOutputs[key] }]"></i>
                </div>
                <div 
                  v-if="typeof output === 'string'" 
                  v-show="expandedOutputs[key]" 
                  class="text-output markdown-content"
                  v-html="renderMarkdown(output)"
                ></div>
                <div 
                  v-else 
                  v-show="expandedOutputs[key]" 
                  class="json-output"
                >
                  <pre>{{ JSON.stringify(output, null, 2) }}</pre>
                </div>
              </div>
            </div>
            <div v-else class="no-output">
              暂无输出结果
            </div>
          </div>
        </el-tab-pane>
        <el-tab-pane label="DETAIL" name="detail">
          <div class="detail-content">
            <el-descriptions :column="2" border>
              <el-descriptions-item label="执行ID">{{ workflowResult.workflow_run_id }}</el-descriptions-item>
              <el-descriptions-item label="状态">{{ workflowResult.status }}</el-descriptions-item>
              <el-descriptions-item label="开始时间">{{ formatTime(workflowResult.created_at) }}</el-descriptions-item>
              <el-descriptions-item label="结束时间">{{ formatTime(workflowResult.finished_at) }}</el-descriptions-item>
              <el-descriptions-item label="总耗时">{{ workflowResult.elapsed_time }}s</el-descriptions-item>
              <el-descriptions-item label="总Token数">{{ workflowResult.total_tokens }}</el-descriptions-item>
            </el-descriptions>
            
            <div v-if="workflowLogs.length > 0" class="logs-section">
              <h4>执行日志</h4>
              <div class="logs-content">
                <div v-for="log in workflowLogs" :key="log.id" class="log-item">
                  <span class="log-time">{{ formatTime(log.created_at) }}</span>
                  <span :class="['log-level', `level-${log.level}`]">{{ log.level }}</span>
                  <span class="log-message">{{ log.message }}</span>
                </div>
              </div>
            </div>
          </div>
        </el-tab-pane>
      </el-tabs>
        </div>
      </el-collapse-transition>
    </div>
  </div>
</template>

<script>
import { createDifyApiInstance, handleStreamResponse } from '@shared/api/DifyClient'
import { marked } from 'marked'

export default {
  name: 'DifyWorkflowWindow',
  data() {
    return {
      activeTab: 'once',
      uploadTab: 'local',
      resultTab: 'result',

      // 智能体信息从路由参数获取
      agentInfo: {
        id: '',
        name: '',
        api_base: '',
        api_key: '',
        mode: 'workflow'
      },

      // 应用描述
      appDescription: '',

      // 表单数据
      formData: {},
      inputFields: [], // 改为数组类型
      fileUploadConfig: null,
      fileLink: '',
      selectedFiles: {},
      
      // 工作流执行状态
      executing: false,
      showProgress: false,
      workflowRunId: null,
      workflowNodes: [],
      workflowResult: null,
      workflowLogs: [],
      
      // Dify客户端
      difyClient: null,
      
      // 轮询相关
      statusTimer: null,
      
      // 展开/收起状态
      expandedOutputs: {},
      allExpanded: false,

      // 输入区域显示状态
      showInputSection: true,

      // 进度和结果区域显示状态
      showProgressContent: true,
      showResultContent: true
    }
  },
  async mounted() {
    this.initAgentInfo()
    await this.initDifyClient()
    await this.loadAppParameters()
  },
  
  beforeDestroy() {
    this.clearStatusTimer()
  },
  methods: {
    initAgentInfo() {
      // 从路由查询参数获取智能体信息
      const query = this.$route.query
      this.agentInfo = {
        id: query.appId,
        name: query.appName,
        api_base: query.apiBase,
        api_key: query.apiKey,
        mode: query.mode || 'workflow'
      }
      
      // 设置页面标题
      if (query.appName) {
        document.title = `${query.appName} - Dify工作流`
      }
    },
    
    /**
     * 生成缓存键名
     */
    getCacheKey() {
      // 使用应用ID和用户ID生成唯一的缓存键名
      const userInfo = JSON.parse(localStorage.getItem("userInfo") || '{}');
      const userId = userInfo.id || 'default-user';
      return `dify-workflow-${this.agentInfo.id}-${userId}`;
    },

    async initDifyClient() {
      // 获取当前登录用户的ID作为user参数
      const userInfo = JSON.parse(localStorage.getItem("userInfo") || '{}');
      const userId = userInfo.id || 'default-user';
      
      this.difyClient = createDifyApiInstance({
        apiKey: this.agentInfo.api_key,
        apiBase: this.agentInfo.api_base || 'https://api.dify.ai/v1',
        user: userId.toString()
      })
    },

    async loadAppParameters() {
      try {
        // 获取应用基本信息
        try {
          const appInfo = await this.difyClient.getAppInfo()
          console.log('应用基本信息:', appInfo)
          if (appInfo.description) {
            this.appDescription = appInfo.description
          }
          // 更新应用名称（如果路由参数中没有）
          if (!this.agentInfo.name && appInfo.name) {
            this.agentInfo.name = appInfo.name
          }
        } catch (error) {
          console.warn('获取应用基本信息失败:', error)
        }

        // 获取应用参数配置
        const response = await this.difyClient.getAppParameters()
        console.log('应用参数响应:', response)

        // 处理用户输入表单配置
        if (response.user_input_form && Array.isArray(response.user_input_form)) {
          this.inputFields = response.user_input_form

          // 尝试从缓存中恢复数据
          const cachedData = this.loadCachedData();

          // 初始化表单数据
          response.user_input_form.forEach(fieldConfig => {
            if (fieldConfig.type === 'text-input' || fieldConfig.type === 'paragraph') {
              // 如果有缓存数据则使用缓存，否则使用默认值
              this.$set(this.formData, fieldConfig.variable,
                cachedData && cachedData.formData && cachedData.formData[fieldConfig.variable] !== undefined
                  ? cachedData.formData[fieldConfig.variable]
                  : (fieldConfig.default || ''))
            } else if (fieldConfig.type === 'select') {
              this.$set(this.formData, fieldConfig.variable,
                cachedData && cachedData.formData && cachedData.formData[fieldConfig.variable] !== undefined
                  ? cachedData.formData[fieldConfig.variable]
                  : (fieldConfig.default || ''))
            } else if (fieldConfig.type === 'number') {
              this.$set(this.formData, fieldConfig.variable,
                cachedData && cachedData.formData && cachedData.formData[fieldConfig.variable] !== undefined
                  ? cachedData.formData[fieldConfig.variable]
                  : (fieldConfig.default || 0))
            } else if (fieldConfig.type === 'file-list') {
              // 文件列表字段初始化
              this.$set(this.formData, fieldConfig.variable, [])
              this.$set(this.selectedFiles, fieldConfig.variable, [])
            } else if (fieldConfig.type === 'file') {
              // 单文件字段初始化
              this.$set(this.formData, fieldConfig.variable, null)
              this.$set(this.selectedFiles, fieldConfig.variable, [])
            }
          })

          // 恢复文件链接
          if (cachedData && cachedData.fileLink !== undefined) {
            this.fileLink = cachedData.fileLink;
          }
        }

        // 处理文件上传配置
        if (response.file_upload) {
          this.fileUploadConfig = response.file_upload
        }

      } catch (error) {
        console.error('加载应用参数失败:', error)
        this.$message.error('加载应用参数失败: ' + error.message)
      }
    },
    
    /**
     * 从 localStorage 加载缓存数据
     */
    loadCachedData() {
      try {
        const cacheKey = this.getCacheKey();
        const cachedDataStr = localStorage.getItem(cacheKey);
        if (cachedDataStr) {
          return JSON.parse(cachedDataStr);
        }
      } catch (error) {
        console.error('加载缓存数据失败:', error);
      }
      return null;
    },

    // 获取文件列表允许的文件类型
    getFileListAcceptTypes(fieldConfig) {
      const allowedTypes = fieldConfig.allowed_file_types || [];
      const acceptTypes = [];
      
      if (allowedTypes.includes('image')) {
        acceptTypes.push('.png,.jpg,.jpeg,.webp,.gif');
      }
      
      if (allowedTypes.includes('document')) {
        acceptTypes.push('.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.md');
      }
      
      if (allowedTypes.includes('audio')) {
        acceptTypes.push('.mp3,.wav,.ogg,.flac');
      }
      
      if (allowedTypes.includes('video')) {
        acceptTypes.push('.mp4,.avi,.mov,.wmv,.flv');
      }
      
      return acceptTypes.join(',');
    },

    // 处理文件列表变化
    handleFileListChange(variable, file, fileList) {
      // 更新选定文件列表
      this.$set(this.selectedFiles, variable, fileList);
      
      // 更新表单数据（存储文件ID列表）
      const fileIds = fileList.map(fileItem => fileItem.response?.id || fileItem.uid);
      this.$set(this.formData, variable, fileIds);
    },

    // 处理文件列表移除
    handleFileListRemove(variable, file, fileList) {
      // 更新选定文件列表
      this.$set(this.selectedFiles, variable, fileList);

      // 更新表单数据（存储文件ID列表）
      const fileIds = fileList.map(fileItem => fileItem.response?.id || fileItem.uid);
      this.$set(this.formData, variable, fileIds);
    },

    // 获取单文件允许的文件类型
    getSingleFileAcceptTypes(fieldConfig) {
      const allowedTypes = fieldConfig.allowed_file_types || [];
      const allowedExtensions = fieldConfig.allowed_file_extensions || [];

      // 如果有明确指定扩展名，优先使用
      if (allowedExtensions.length > 0) {
        return allowedExtensions.join(',');
      }

      // 否则根据文件类型生成
      const acceptTypes = [];

      if (allowedTypes.includes('image')) {
        acceptTypes.push('.png,.jpg,.jpeg,.webp,.gif');
      }

      if (allowedTypes.includes('document')) {
        acceptTypes.push('.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.md');
      }

      if (allowedTypes.includes('audio')) {
        acceptTypes.push('.mp3,.wav,.ogg,.m4a');
      }

      if (allowedTypes.includes('video')) {
        acceptTypes.push('.mp4,.avi,.mov,.wmv,.flv');
      }

      return acceptTypes.join(',');
    },

    // 获取文件类型描述（用于提示信息）
    getFileTypeDescription(allowedTypes) {
      if (!allowedTypes || allowedTypes.length === 0) {
        return '所有';
      }

      const typeMap = {
        'image': '图片',
        'document': '文档',
        'audio': '音频',
        'video': '视频'
      };

      return allowedTypes.map(type => typeMap[type] || type).join('、');
    },

    // 处理单文件变化
    handleSingleFileChange(variable, file, fileList) {
      // 单文件上传只保留最后一个文件
      const latestFile = fileList.length > 0 ? fileList[fileList.length - 1] : null;

      if (latestFile) {
        // 更新选定文件
        this.$set(this.selectedFiles, variable, [latestFile]);

        // 更新表单数据（存储文件对象或ID）
        this.$set(this.formData, variable, latestFile.response?.id || latestFile.uid);

        console.log(`单文件上传 ${variable}:`, latestFile);
      } else {
        this.$set(this.selectedFiles, variable, []);
        this.$set(this.formData, variable, null);
      }
    },

    // 处理单文件移除
    handleSingleFileRemove(variable, file, fileList) {
      this.$set(this.selectedFiles, variable, []);
      this.$set(this.formData, variable, null);
      console.log(`移除单文件 ${variable}`);
    },

    handleFileSelect(file, fileList) {
      this.selectedFiles = fileList
    },

    handleBatchFileSelect(file, fileList) {
      // 处理批量文件选择
      console.log('批量文件:', file, fileList)
    },

    /**
     * 执行工作流
     */
    async executeWorkflow() {
      if (this.executing) return

      // 验证必填字段
      if (!this.validateForm()) {
        return
      }

      try {
        // 保存表单数据到缓存
        this.saveFormDataToCache();
        
        // 收起输入参数区域
        this.showInputSection = false;
        
        this.executing = true
        this.showProgress = true
        this.workflowResult = null
        this.workflowLogs = []
        this.initWorkflowNodes()

        // 准备请求参数
        const inputs = { ...this.formData }

        // 处理文件上传
        for (const [variable, fileList] of Object.entries(this.selectedFiles)) {
          if (Array.isArray(fileList) && fileList.length > 0) {
            // 查找该字段的配置
            const fieldConfig = this.inputFields.find(field => field.variable === variable);

            if (!fieldConfig) {
              console.warn(`未找到字段配置: ${variable}`);
              continue;
            }

            // 判断是单文件还是文件列表
            const isSingleFile = fieldConfig.type === 'file';
            const isFileList = fieldConfig.type === 'file-list';

            if (isSingleFile) {
              // 单文件类型：只上传第一个文件，返回单个文件对象
              const fileItem = fileList[0];
              if (fileItem && fileItem.raw) {
                console.log(`上传单文件 ${variable}:`, fileItem.name || fileItem.raw.name);
                const uploadResult = await this.difyClient.uploadFile(fileItem.raw);
                inputs[variable] = {
                  type: this.getFileType(fileItem.name || fileItem.raw.name),
                  transfer_method: 'local_file',
                  upload_file_id: uploadResult.id
                };
                console.log(`单文件 ${variable} 上传成功:`, inputs[variable]);
              }
            } else if (isFileList) {
              // 文件列表类型：上传所有文件，返回文件数组
              const uploadedFiles = [];
              for (const fileItem of fileList) {
                if (fileItem.raw) {
                  console.log(`上传文件列表 ${variable} 中的文件:`, fileItem.name || fileItem.raw.name);
                  const uploadResult = await this.difyClient.uploadFile(fileItem.raw);
                  uploadedFiles.push({
                    type: this.getFileType(fileItem.name || fileItem.raw.name),
                    transfer_method: 'local_file',
                    upload_file_id: uploadResult.id
                  });
                }
              }
              inputs[variable] = uploadedFiles;
              console.log(`文件列表 ${variable} 上传成功，共 ${uploadedFiles.length} 个文件`);
            }
          }
        }

        if (this.fileLink) {
          inputs.file_link = this.fileLink
        }

        console.log('执行工作流参数:', inputs)

        // 执行工作流
        const response = await this.difyClient.runWorkflow({ inputs })
        
        // 使用 handleStreamResponse 处理流式响应
        await handleStreamResponse(response, {
          onMessage: (data) => {
            this.handleStreamEvent(data)
          },
          onError: (error) => {
            console.error('工作流执行错误:', error)
            this.$message.error('工作流执行出错: ' + (error.message || '未知错误'))
            this.executing = false
          },
          onEnd: (data) => {
            console.log('工作流执行完成:', data)
            this.executing = false
          }
        })

      } catch (error) {
        console.error('执行工作流失败:', error)
        this.$message.error('执行工作流失败: ' + error.message)
        this.executing = false
        this.showProgress = false
      }
    },
    
    /**
     * 保存表单数据到 localStorage 缓存
     */
    saveFormDataToCache() {
      try {
        const cacheKey = this.getCacheKey();
        const cacheData = {
          formData: { ...this.formData },
          fileLink: this.fileLink,
          timestamp: Date.now()
        };
        
        // 清理文件列表字段，因为文件对象不能序列化
        Object.keys(cacheData.formData).forEach(key => {
          const fieldConfig = this.inputFields.find(field => field.variable === key);
          if (fieldConfig && fieldConfig.type === 'file-list') {
            // 只保存文件ID数组，不保存文件对象
            cacheData.formData[key] = Array.isArray(this.formData[key]) ? [...this.formData[key]] : [];
          }
        });
        
        localStorage.setItem(cacheKey, JSON.stringify(cacheData));
        console.log('表单数据已保存到缓存');
      } catch (error) {
        console.error('保存缓存数据失败:', error);
      }
    },

    /**
     * 获取文件类型
     */
    getFileType(fileName) {
      const ext = fileName.split('.').pop().toLowerCase();
      if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext)) {
        return 'image';
      } else if (['mp3', 'wav', 'ogg', 'flac'].includes(ext)) {
        return 'audio';
      } else if (['mp4', 'avi', 'mov', 'wmv', 'flv'].includes(ext)) {
        return 'video';
      } else {
        return 'document'; // 默认为文档类型
      }
    },

    validateForm() {
      // 验证必填字段
      for (const fieldConfig of this.inputFields) {
        if (fieldConfig.required) {
          const value = this.formData[fieldConfig.variable]
          if (value === undefined || value === null || value === '' || (Array.isArray(value) && value.length === 0)) {
            this.$message.error(`请填写必填字段: ${fieldConfig.label}`)
            return false
          }
        }
      }
      
      return true
    },

    handleStreamEvent(data) {
      switch (data.event) {
        case 'workflow_started':
          this.workflowRunId = data.workflow_run_id
          break
        case 'node_started':
          this.updateNodeStatus(data.data.id, 'running', data.data.title)
          break
        case 'node_finished':
          this.updateNodeStatus(data.data.id, 'completed', data.data.title)
          break
        case 'workflow_finished':
          this.workflowResult = data.data
          // 初始化展开状态，默认展开所有输出
          if (this.workflowResult.outputs) {
            Object.keys(this.workflowResult.outputs).forEach(key => {
              this.$set(this.expandedOutputs, key, true)
            })
            this.allExpanded = true
          }
          this.executing = false
          this.loadWorkflowLogs()
          break
        case 'error':
          this.$message.error('工作流执行出错: ' + data.data.message)
          this.executing = false
          // 出错时展开输入区域，方便用户修改参数
          this.showInputSection = true
          break
      }
    },

    initWorkflowNodes() {
      // 清空节点列表,不再显示固定的占位符节点
      // 节点将通过 node_started 和 node_finished 事件动态添加
      this.workflowNodes = []
    },

    updateNodeStatus(nodeId, status, title) {
      const node = this.workflowNodes.find(n => n.id === nodeId)
      if (node) {
        node.status = status
        if (title) node.title = title
      } else {
        this.workflowNodes.push({ id: nodeId, title: title || nodeId, status })
      }
    },

    async loadWorkflowLogs() {
      if (!this.workflowRunId) return
      
      try {
        const result = await this.difyClient.getWorkflowResult(this.workflowRunId)
        // workflow result 中可能包含日志信息，这里简单处理
        this.workflowLogs = result
      } catch (error) {
        console.warn('加载工作流日志失败:', error)
      }
    },

    async stopWorkflow() {
      if (!this.workflowRunId) return
      
      try {
        await this.difyClient.stopTask(this.workflowRunId)
        this.executing = false
        this.$message.success('已停止工作流执行')
        // 停止时展开输入区域
        this.showInputSection = true
      } catch (error) {
        this.$message.error('停止工作流失败: ' + error.message)
      }
    },

    clearForm() {
      Object.keys(this.formData).forEach(key => {
        const fieldConfig = this.inputFields.find(field => field.variable === key);
        if (fieldConfig) {
          if (fieldConfig.type === 'text-input' || fieldConfig.type === 'paragraph') {
            this.formData[key] = fieldConfig.default || '';
          } else if (fieldConfig.type === 'select') {
            this.formData[key] = fieldConfig.default || '';
          } else if (fieldConfig.type === 'number') {
            this.formData[key] = fieldConfig.default || 0;
          } else if (fieldConfig.type === 'file-list') {
            this.formData[key] = [];
            this.$set(this.selectedFiles, key, []);
          }
        }
      });
      this.selectedFiles = {};
      this.fileLink = '';
      this.workflowResult = null;
      this.workflowLogs = [];
      this.showProgress = false;
      
      // 清除缓存数据
      this.clearCache();
    },
    
    /**
     * 清除缓存数据
     */
    clearCache() {
      try {
        const cacheKey = this.getCacheKey();
        localStorage.removeItem(cacheKey);
        console.log('缓存数据已清除');
      } catch (error) {
        console.error('清除缓存数据失败:', error);
      }
    },

    clearStatusTimer() {
      if (this.statusTimer) {
        clearInterval(this.statusTimer)
        this.statusTimer = null
      }
    },

    getNodeStatusText(status) {
      const statusMap = {
        pending: '等待中',
        running: '执行中',
        completed: '已完成',
        failed: '失败'
      }
      return statusMap[status] || status
    },

    formatTime(timestamp) {
      if (!timestamp) return '-'
      return new Date(timestamp).toLocaleString()
    },
    
    /**
     * 切换单个输出的展开/收起状态
     */
    toggleOutput(key) {
      this.$set(this.expandedOutputs, key, !this.expandedOutputs[key])
    },
    
    /**
     * 切换所有输出的展开/收起状态
     */
    toggleAllOutputs() {
      this.allExpanded = !this.allExpanded
      if (this.workflowResult && this.workflowResult.outputs) {
        Object.keys(this.workflowResult.outputs).forEach(key => {
          this.$set(this.expandedOutputs, key, this.allExpanded)
        })
      }
    },
    
    /**
     * 渲染 Markdown 内容
     */
    renderMarkdown(content) {
      if (!content) return ''
      try {
        // 使用 marked 库将 Markdown 转换为 HTML
        return marked(content)
      } catch (error) {
        console.error('Markdown 渲染失败:', error)
        // 如果渲染失败，返回原始内容
        return content
      }
    },
    
    /**
     * 切换输入区域的显示状态
     */
    toggleInputSection() {
      this.showInputSection = !this.showInputSection;
    },

    /**
     * 获取模式文本描述
     */
    getModeText(mode) {
      const modeMap = {
        'workflow': '工作流',
        'chat': '对话',
        'completion': '文本生成',
        'agent-chat': '智能体对话'
      };
      return modeMap[mode] || mode;
    }
  }
}
</script>

<style scoped>
.dify-workflow-container {
  height: 100%;
  display: flex;
  flex-direction: column;
  background: #f5f5f5;
  overflow-y: auto; /* 允许垂直滚动 */
  overflow-x: hidden; /* 防止横向滚动 */
}

/* 应用信息卡片样式 */
.app-info-card {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 12px;
  margin: 16px 16px 8px 16px;
  padding: 20px 24px;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
  color: white;
}

.app-header {
  display: flex;
  align-items: center;
  gap: 16px;
}

.app-icon {
  width: 56px;
  height: 56px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  flex-shrink: 0;
}

.app-icon i {
  color: white;
}

.app-details {
  flex: 1;
  min-width: 0;
}

.app-name {
  margin: 0 0 8px 0;
  font-size: 24px;
  font-weight: 600;
  color: white;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.app-meta {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.app-meta .el-tag {
  background: rgba(255, 255, 255, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.3);
  color: white;
  font-weight: 500;
}

.app-description {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: flex-start;
  gap: 8px;
  font-size: 14px;
  line-height: 1.6;
  color: rgba(255, 255, 255, 0.95);
}

.app-description i {
  font-size: 16px;
  margin-top: 2px;
  flex-shrink: 0;
}

.workflow-input-section {
  background: white;
  border-radius: 8px;
  margin: 8px 16px 16px 16px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.section-header h3 {
  margin: 0;
  color: #333;
}

.section-header .el-button {
  padding: 0;
}

.workflow-tabs {
  margin-bottom: 20px;
}

.input-form {
  max-width: 800px;
}

.input-field {
  margin-bottom: 16px;
}

.input-field label {
  display: block;
  margin-bottom: 4px;
  font-weight: 500;
  color: #333;
}

.input-field label .required {
  color: #f56c6c;
  margin-left: 4px;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  font-weight: 500;
  color: #606266;
  margin-bottom: 12px;
}

.section-title i {
  font-size: 16px;
  color: #909399;
}

.file-upload-section {
  margin: 20px 0;
  padding: 16px;
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  background: #fafafa;
}

.upload-tabs {
  margin-bottom: 16px;
}

.action-buttons {
  text-align: right;
  margin-top: 20px;
}

.action-buttons .el-button {
  margin-left: 12px;
}

.workflow-progress-section {
  background: white;
  border-radius: 8px;
  margin: 0 16px 16px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.progress-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  cursor: pointer;
  user-select: none;
}

.progress-header h3 {
  margin: 0;
  color: #333;
  display: flex;
  align-items: center;
  gap: 8px;
}

.progress-header h3 i {
  transition: transform 0.3s ease;
  font-size: 16px;
}

.progress-content {
  max-height: 400px;
  overflow-y: auto;
}

.workflow-nodes {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}

.node-item {
  display: flex;
  align-items: center;
  padding: 12px 16px;
  border-radius: 6px;
  border: 2px solid #e4e7ed;
  background: #f8f9fa;
  min-width: 180px;
}

.node-item.status-running {
  border-color: #409eff;
  background: #ecf5ff;
}

.node-item.status-completed {
  border-color: #67c23a;
  background: #f0f9ff;
}

.node-item.status-failed {
  border-color: #f56c6c;
  background: #fef0f0;
}

.node-icon {
  margin-right: 12px;
  font-size: 18px;
}

.status-running .node-icon {
  color: #409eff;
}

.status-completed .node-icon {
  color: #67c23a;
}

.status-failed .node-icon {
  color: #f56c6c;
}

.node-content .node-title {
  font-weight: 500;
  margin-bottom: 4px;
}

.node-content .node-status {
  font-size: 12px;
  color: #666;
}

.workflow-result-section {
  background: white;
  border-radius: 8px;
  margin: 0 16px 16px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  flex: 1;
  overflow: hidden;
}

.result-section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  cursor: pointer;
  user-select: none;
}

.result-section-header h3 {
  margin: 0;
  color: #333;
  display: flex;
  align-items: center;
  gap: 8px;
}

.result-section-header h3 i {
  transition: transform 0.3s ease;
  font-size: 16px;
}

.result-section-content {
  margin-top: 20px;
}

.result-content, .detail-content {
  height: 100%;
  overflow: auto;
}

.output-item {
  margin-bottom: 20px;
  padding: 16px;
  border: 1px solid #e4e7ed;
  border-radius: 6px;
  background: #f8f9fa;
}

.output-item h4 {
  margin: 0 0 12px 0;
  color: #333;
}

.text-output {
  white-space: pre-wrap;
  line-height: 1.6;
}

.json-output pre {
  background: #f5f5f5;
  padding: 12px;
  border-radius: 4px;
  overflow: auto;
}

.logs-section {
  margin-top: 20px;
}

.logs-content {
  max-height: 300px;
  overflow: auto;
  border: 1px solid #e4e7ed;
  border-radius: 6px;
}

.log-item {
  display: flex;
  align-items: center;
  padding: 8px 12px;
  border-bottom: 1px solid #f0f0f0;
}

.log-time {
  color: #999;
  font-size: 12px;
  width: 120px;
}

.log-level {
  width: 60px;
  text-align: center;
  font-size: 12px;
  font-weight: 500;
  border-radius: 12px;
  padding: 2px 8px;
}

.level-info {
  background: #e1f3ff;
  color: #0084ff;
}

.level-warn {
  background: #fff7e6;
  color: #fa8c16;
}

.level-error {
  background: #fff2f0;
  color: #ff4d4f;
}

.log-message {
  flex: 1;
  margin-left: 12px;
  font-size: 13px;
}

.no-output {
  text-align: center;
  color: #999;
  padding: 40px;
}

.batch-form {
  padding: 20px;
}

/* Markdown 渲染样式 */
.markdown-content {
  padding: 16px;
  background: white;
  border-radius: 4px;
  margin-top: 8px;
}

.markdown-content h1,
.markdown-content h2,
.markdown-content h3,
.markdown-content h4,
.markdown-content h5,
.markdown-content h6 {
  margin: 16px 0 8px 0;
  font-weight: 600;
  line-height: 1.25;
}

.markdown-content h1 {
  font-size: 2em;
  border-bottom: 1px solid #eaecef;
  padding-bottom: 0.3em;
}

.markdown-content h2 {
  font-size: 1.5em;
  border-bottom: 1px solid #eaecef;
  padding-bottom: 0.3em;
}

.markdown-content p {
  margin: 8px 0;
  line-height: 1.6;
}

.markdown-content ul,
.markdown-content ol {
  padding-left: 24px;
  margin: 8px 0;
}

.markdown-content li {
  margin: 4px 0;
}

.markdown-content pre {
  background: #f6f8fa;
  border-radius: 6px;
  padding: 16px;
  overflow: auto;
  margin: 16px 0;
}

.markdown-content code {
  background: #f6f8fa;
  padding: 2px 4px;
  border-radius: 3px;
  font-family: monospace;
}

.markdown-content blockquote {
  margin: 16px 0;
  padding: 0 16px;
  border-left: 4px solid #dfe2e5;
  color: #6a737d;
}

.markdown-content table {
  border-collapse: collapse;
  width: 100%;
  margin: 16px 0;
}

.markdown-content table th,
.markdown-content table td {
  border: 1px solid #dfe2e5;
  padding: 6px 13px;
}

.markdown-content table tr:nth-child(2n) {
  background-color: #f6f8fa;
}

.markdown-content a {
  color: #0366d6;
  text-decoration: none;
}

.markdown-content a:hover {
  text-decoration: underline;
}

.markdown-content img {
  max-width: 100%;
  box-sizing: content-box;
}

.output-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  cursor: pointer;
  padding: 8px 12px;
  background: #f0f2f5;
  border-radius: 4px;
}

.output-header h4 {
  margin: 0;
  font-size: 16px;
  color: #333;
}

.output-header .el-icon-arrow-down {
  transition: transform 0.3s;
}

.output-header .el-icon-arrow-down.expanded {
  transform: rotate(180deg);
}

.result-header {
  text-align: right;
  margin-bottom: 16px;
}
</style>
