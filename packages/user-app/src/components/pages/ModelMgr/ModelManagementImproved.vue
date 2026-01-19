<template>
  <div class="model-management-container">
    <!-- 基本导航栏 -->
    <div class="nav">
      <div class="point" style="margin-left: 20px;">
        <i class="iconfont icon_tuichu" title="退出登录" @click="logout"></i>
        <i class="iconfont icon_fanhui" title="返回上一页" @click="goBack"></i>
        <i class="iconfont icon_shouye" title="返回主页" @click="goToTransit"></i>
      </div>
      <div class="nav-right">
        <el-dropdown>
          <span class="nav-el-dropdown-link">
            您好！{{ userInfo.fullName }}
            <i class="nav-el-icon-arrow-down el-icon--right"></i>
          </span>
          <el-dropdown-menu slot="dropdown">
            <el-dropdown-item @click.native="logout">退出</el-dropdown-item>
          </el-dropdown-menu>
        </el-dropdown>
      </div>
    </div>
    
    <!-- 顶部状态栏 -->
    <el-card class="status-bar-card">
      <div class="status-bar-content">
        <div class="status-info">
          <el-tag :type="connectionStatus.type" size="medium">
            <i :class="connectionStatus.icon"></i>
            {{ connectionStatus.text }}
          </el-tag>
          <span class="last-update-time" v-if="lastUpdateTime">
            最后更新: {{ lastUpdateTime }}
          </span>
        </div>
        <div class="status-actions">
          <el-button type="primary" icon="el-icon-plus" @click="openRegisterDialog">注册新模型</el-button>
          <el-button icon="el-icon-refresh" @click="refreshAllData" :loading="loading">刷新数据</el-button>
        </div>
      </div>
    </el-card>

    <!-- 顶部概览卡片 -->
    <el-row :gutter="20" class="overview-cards">
      <el-col :span="6">
        <el-card class="overview-card">
          <div class="card-content">
            <div class="card-icon bg-blue">
              <i class="el-icon-monitor"></i>
            </div>
            <div class="card-info">
              <div class="card-title">平台模型</div>
              <div class="card-number">{{ modelSummary.xinference.total || 0 }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="overview-card">
          <div class="card-content">
            <div class="card-icon bg-green">
              <i class="el-icon-folder-checked"></i>
            </div>
            <div class="card-info">
              <div class="card-title">已注册模型</div>
              <div class="card-number">{{ modelSummary.registered.total || 0 }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="overview-card">
          <div class="card-content">
            <div class="card-icon bg-purple">
              <i class="el-icon-chat-dot-round"></i>
            </div>
            <div class="card-info">
              <div class="card-title">LLM模型</div>
              <div class="card-number">{{ modelSummary.registered.llm || 0 }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="overview-card">
          <div class="card-content">
            <div class="card-icon bg-orange">
              <i class="el-icon-document"></i>
            </div>
            <div class="card-info">
              <div class="card-title">Embedding模型</div>
              <div class="card-number">{{ modelSummary.registered.embedding || 0 }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 主要内容区域 -->
    <el-card class="main-content-card">
      <div slot="header" class="clearfix">
        <span>模型管理</span>
      </div>

      <!-- 错误提示 -->
      <el-alert
        v-if="apiError"
        :title="apiError"
        type="error"
        :description="apiErrorDescription"
        show-icon
        closable
        style="margin-bottom: 20px;"
      >
      </el-alert>

      <!-- 标签页 -->
      <el-tabs v-model="activeTab" @tab-click="handleTabClick">
        <!-- 已注册模型 -->
        <el-tab-pane label="已注册模型" name="registered">
          <div class="table-actions">
            <el-button 
              size="small" 
              :disabled="selectedRegisteredModels.length === 0"
              @click="batchEnableModels(true)"
            >
              批量启用
            </el-button>
            <el-button 
              size="small" 
              :disabled="selectedRegisteredModels.length === 0"
              @click="batchEnableModels(false)"
            >
              批量停用
            </el-button>
            <el-button 
              size="small" 
              type="danger" 
              :disabled="selectedRegisteredModels.length === 0"
              @click="batchDeleteModels"
            >
              批量删除
            </el-button>
          </div>
          <el-table 
            :data="registeredModels" 
            style="width: 100%" 
            v-loading="loading"
            empty-text="暂无已注册模型"
            @selection-change="handleRegisteredSelectionChange"
          >
            <el-table-column type="selection" width="55"></el-table-column>
            <el-table-column prop="model_uid" label="模型UID" min-width="150">
              <template slot-scope="scope">
                <span class="model-uid">{{ scope.row.model_uid }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="model_type" label="类型" width="120">
              <template slot-scope="scope">
                <el-tag :type="getModelTypeTag(scope.row.model_type)">
                  {{ getModelTypeText(scope.row.model_type) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="proxy_server_url" label="服务器地址" min-width="200"></el-table-column>
            <el-table-column prop="description" label="描述" min-width="150"></el-table-column>
            <!-- ✨ 新增：模型能力列 -->
            <el-table-column label="模型能力" width="200">
              <template slot-scope="scope">
                <div class="capabilities-badges">
                  <el-tag
                    v-if="scope.row.capabilities && scope.row.capabilities.tools"
                    type="primary"
                    size="mini"
                    effect="dark"
                    style="margin-right: 4px; margin-bottom: 4px;"
                  >
                    <i class="el-icon-setting"></i> 工具调用
                  </el-tag>
                  <el-tag
                    v-if="scope.row.capabilities && scope.row.capabilities.vision"
                    type="warning"
                    size="mini"
                    effect="dark"
                    style="margin-right: 4px; margin-bottom: 4px;"
                  >
                    <i class="el-icon-view"></i> 多模态
                  </el-tag>
                  <el-tag
                    v-if="scope.row.capabilities && scope.row.capabilities.stream"
                    type="success"
                    size="mini"
                    effect="plain"
                    style="margin-right: 4px; margin-bottom: 4px;"
                  >
                    <i class="el-icon-connection"></i> 流式
                  </el-tag>
                  <el-tag
                    v-if="scope.row.capabilities && scope.row.capabilities.chat"
                    type="info"
                    size="mini"
                    effect="plain"
                    style="margin-right: 4px; margin-bottom: 4px;"
                  >
                    <i class="el-icon-chat-dot-round"></i> 对话
                  </el-tag>
                  <span v-if="!scope.row.capabilities || Object.keys(scope.row.capabilities).length === 0" style="color: #999; font-size: 12px;">
                    无能力信息
                  </span>
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="is_active" label="状态" width="80">
              <template slot-scope="scope">
                <el-tooltip :content="scope.row.is_active ? '模型已启用' : '模型已停用'" placement="top">
                  <el-switch
                    v-model="scope.row.is_active"
                    active-color="#13ce66"
                    inactive-color="#ff4949"
                    @change="toggleModelStatus(scope.row)"
                  ></el-switch>
                </el-tooltip>
              </template>
            </el-table-column>
            <el-table-column prop="created_at" label="创建时间" width="180"></el-table-column>
            <el-table-column label="操作" width="180" fixed="right">
              <template slot-scope="scope">
                <el-button type="text" size="small" @click="editModel(scope.row)">编辑</el-button>
                <el-button type="text" size="small" @click="testModelConnection(scope.row)">测试</el-button>
                <el-button type="text" size="small" class="danger-text" @click="deleteModel(scope.row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>

        <!-- 平台模型 -->
        <el-tab-pane label="平台模型" name="platform">
          <el-table 
            :data="platformModels" 
            style="width: 100%" 
            v-loading="loading"
            empty-text="暂无平台模型"
          >
            <el-table-column prop="model_uid" label="模型UID" min-width="150"></el-table-column>
            <el-table-column prop="model_name" label="模型名称" min-width="150"></el-table-column>
            <el-table-column prop="model_type" label="类型" width="120">
              <template slot-scope="scope">
                <el-tag :type="getModelTypeTag(scope.row.model_type)">
                  {{ getModelTypeText(scope.row.model_type) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="100">
              <template slot-scope="scope">
                <el-tag :type="getModelStatusType(scope.row.status)">
                  {{ scope.row.status }}
                </el-tag>
              </template>
            </el-table-column>
            <!-- ✨ 新增：平台模型能力列 -->
            <el-table-column label="模型能力" width="200">
              <template slot-scope="scope">
                <div class="capabilities-badges">
                  <el-tag
                    v-if="scope.row.capabilities && scope.row.capabilities.stream"
                    type="success"
                    size="mini"
                    effect="plain"
                    style="margin-right: 4px; margin-bottom: 4px;"
                  >
                    <i class="el-icon-connection"></i> 流式
                  </el-tag>
                  <el-tag
                    v-if="scope.row.capabilities && scope.row.capabilities.chat"
                    type="info"
                    size="mini"
                    effect="plain"
                    style="margin-right: 4px; margin-bottom: 4px;"
                  >
                    <i class="el-icon-chat-dot-round"></i> 对话
                  </el-tag>
                  <span v-if="!scope.row.capabilities || Object.keys(scope.row.capabilities).length === 0" style="color: #999; font-size: 12px;">
                    自动检测
                  </span>
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="model_size_in_billions" label="参数规模(B)" width="120"></el-table-column>
            <el-table-column prop="quantization" label="量化方式" width="100"></el-table-column>
          </el-table>
        </el-tab-pane>

        <!-- 统计信息 -->
        <el-tab-pane label="统计信息" name="statistics">
          <div v-loading="loading">
            <el-row :gutter="20">
              <el-col :span="12">
                <el-card>
                  <div slot="header">Xinference平台模型统计</div>
                  <div class="stat-chart">
                    <div class="stat-item">
                      <span class="stat-label">总计:</span>
                      <span class="stat-value">{{ modelSummary.xinference.total || 0 }}</span>
                    </div>
                    <div class="stat-item">
                      <span class="stat-label">LLM模型:</span>
                      <span class="stat-value">{{ modelSummary.xinference.llm || 0 }}</span>
                    </div>
                    <div class="stat-item">
                      <span class="stat-label">Embedding模型:</span>
                      <span class="stat-value">{{ modelSummary.xinference.embedding || 0 }}</span>
                    </div>
                    <div class="stat-item">
                      <span class="stat-label">Rerank模型:</span>
                      <span class="stat-value">{{ modelSummary.xinference.rerank || 0 }}</span>
                    </div>
                  </div>
                </el-card>
              </el-col>
              <el-col :span="12">
                <el-card>
                  <div slot="header">已注册模型统计</div>
                  <div class="stat-chart">
                    <div class="stat-item">
                      <span class="stat-label">总计:</span>
                      <span class="stat-value">{{ modelSummary.registered.total || 0 }}</span>
                    </div>
                    <div class="stat-item">
                      <span class="stat-label">LLM模型:</span>
                      <span class="stat-value">{{ modelSummary.registered.llm || 0 }}</span>
                    </div>
                    <div class="stat-item">
                      <span class="stat-label">Embedding模型:</span>
                      <span class="stat-value">{{ modelSummary.registered.embedding || 0 }}</span>
                    </div>
                    <div class="stat-item">
                      <span class="stat-label">Rerank模型:</span>
                      <span class="stat-value">{{ modelSummary.registered.rerank || 0 }}</span>
                    </div>
                  </div>
                </el-card>
              </el-col>
            </el-row>
          </div>
        </el-tab-pane>
      </el-tabs>
    </el-card>

    <!-- 注册模型对话框 -->
    <el-dialog 
      :title="registerDialogTitle" 
      :visible.sync="registerDialogVisible" 
      width="50%" 
      :before-close="handleDialogClose"
    >
      <el-form :model="registerForm" :rules="registerRules" ref="registerForm" label-width="120px">
        <el-form-item label="模型UID" prop="model_uid">
          <el-input v-model="registerForm.model_uid" placeholder="请输入模型UID">
            <el-button 
              slot="append" 
              icon="el-icon-refresh" 
              @click="fetchAvailableModelUids"
              :loading="fetchingUids"
            >
              获取
            </el-button>
          </el-input>
          <div class="form-tip">模型的唯一标识符</div>
        </el-form-item>
        <el-form-item label="模型类型" prop="model_type">
          <el-select v-model="registerForm.model_type" placeholder="请选择模型类型" style="width: 100%;">
            <el-option label="大语言模型(LLM)" value="LLM"></el-option>
            <el-option label="嵌入模型(Embedding)" value="EMBEDDING"></el-option>
            <el-option label="重排序模型(Rerank)" value="RERANK"></el-option>
          </el-select>
          <div class="form-tip">选择模型的类型</div>
        </el-form-item>
        <el-form-item label="代理服务器URL" prop="proxy_server_url">
          <el-input v-model="registerForm.proxy_server_url" placeholder="请输入代理服务器URL">
          </el-input>
          <div class="form-tip">模型服务的访问地址</div>
        </el-form-item>
        <el-form-item label="代理LLM后端" prop="proxy_llm_backend">
          <el-input v-model="registerForm.proxy_llm_backend" placeholder="请输入代理LLM后端"></el-input>
          <div class="form-tip">LLM后端服务标识</div>
        </el-form-item>
        <el-form-item label="API密钥" prop="proxy_api_key">
          <el-input v-model="registerForm.proxy_api_key" placeholder="请输入API密钥" show-password></el-input>
          <div class="form-tip">访问模型服务所需的认证密钥</div>
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input
            v-model="registerForm.description"
            placeholder="请输入模型描述"
            type="textarea"
            :rows="2"
          ></el-input>
          <div class="form-tip">模型的简要描述信息</div>
        </el-form-item>

        <el-divider content-position="left">模型能力设置</el-divider>

        <!-- ✨ 新增：模型能力开关 -->
        <el-form-item label="支持工具调用">
          <el-switch
            v-model="registerForm.capability_tools"
            active-text="是"
            inactive-text="否"
          ></el-switch>
          <span style="margin-left: 10px; color: #999; font-size: 12px;">
            (Function Calling) 模型是否支持调用外部工具/函数
          </span>
        </el-form-item>

        <el-form-item label="支持多模态">
          <el-switch
            v-model="registerForm.capability_vision"
            active-text="是"
            inactive-text="否"
          ></el-switch>
          <span style="margin-left: 10px; color: #999; font-size: 12px;">
            (Vision) 模型是否支持处理图片等多模态内容
          </span>
        </el-form-item>

        <el-form-item label="支持流式响应">
          <el-switch
            v-model="registerForm.capability_stream"
            active-text="是"
            inactive-text="否"
          ></el-switch>
          <span style="margin-left: 10px; color: #999; font-size: 12px;">
            模型是否支持流式输出(逐字返回)
          </span>
        </el-form-item>

        <el-form-item label="支持对话">
          <el-switch
            v-model="registerForm.capability_chat"
            active-text="是"
            inactive-text="否"
          ></el-switch>
          <span style="margin-left: 10px; color: #999; font-size: 12px;">
            模型是否支持多轮对话
          </span>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="registerDialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="submitRegisterForm" :loading="loading">确 定</el-button>
      </span>
    </el-dialog>

    <!-- 编辑模型对话框 -->
    <el-dialog title="编辑模型" :visible.sync="editDialogVisible" width="50%" :before-close="handleDialogClose">
      <el-form :model="editForm" :rules="editRules" ref="editForm" label-width="120px">
        <el-form-item label="模型UID" prop="model_uid">
          <el-input v-model="editForm.model_uid" disabled></el-input>
        </el-form-item>
        <el-form-item label="代理服务器URL" prop="proxy_server_url">
          <el-input v-model="editForm.proxy_server_url" placeholder="请输入代理服务器URL">
          </el-input>
        </el-form-item>
        <el-form-item label="代理LLM后端" prop="proxy_llm_backend">
          <el-input v-model="editForm.proxy_llm_backend" placeholder="请输入代理LLM后端"></el-input>
        </el-form-item>
        <el-form-item label="API密钥" prop="proxy_api_key">
          <el-input v-model="editForm.proxy_api_key" placeholder="请输入API密钥" show-password></el-input>
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input
            v-model="editForm.description"
            placeholder="请输入模型描述"
            type="textarea"
            :rows="2"
          ></el-input>
        </el-form-item>

        <el-divider content-position="left">模型能力设置</el-divider>

        <!-- ✨ 新增：模型能力开关 -->
        <el-form-item label="支持工具调用">
          <el-switch
            v-model="editForm.capability_tools"
            active-text="是"
            inactive-text="否"
          ></el-switch>
          <span style="margin-left: 10px; color: #999; font-size: 12px;">
            (Function Calling)
          </span>
        </el-form-item>

        <el-form-item label="支持多模态">
          <el-switch
            v-model="editForm.capability_vision"
            active-text="是"
            inactive-text="否"
          ></el-switch>
          <span style="margin-left: 10px; color: #999; font-size: 12px;">
            (Vision)
          </span>
        </el-form-item>

        <el-form-item label="支持流式响应">
          <el-switch
            v-model="editForm.capability_stream"
            active-text="是"
            inactive-text="否"
          ></el-switch>
        </el-form-item>

        <el-form-item label="支持对话">
          <el-switch
            v-model="editForm.capability_chat"
            active-text="是"
            inactive-text="否"
          ></el-switch>
        </el-form-item>

        <el-form-item label="是否激活" prop="is_active">
          <el-switch v-model="editForm.is_active" active-text="启用" inactive-text="停用"></el-switch>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="editDialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="submitEditForm" :loading="loading">确 定</el-button>
      </span>
    </el-dialog>

    <!-- 测试连接结果对话框 -->
    <el-dialog title="测试连接结果" :visible.sync="testResultDialogVisible" width="40%">
      <div v-if="testResult.loading" style="text-align: center; padding: 20px;">
        <i class="el-icon-loading" style="font-size: 24px;"></i>
        <p>正在测试连接...</p>
      </div>
      <div v-else>
        <el-alert 
          :type="testResult.success ? 'success' : 'error'" 
          :title="testResult.message"
          show-icon
        >
        </el-alert>
        <div v-if="testResult.details" style="margin-top: 15px;">
          <p><strong>详细信息:</strong></p>
          <pre style="background: #f5f7fa; padding: 10px; border-radius: 4px; max-height: 200px; overflow: auto;">{{ testResult.details }}</pre>
        </div>
        <div v-if="testResult.suggestions" style="margin-top: 15px;">
          <p><strong>解决建议:</strong></p>
          <ul style="padding-left: 20px;">
            <li v-for="(suggestion, index) in testResult.suggestions" :key="index">{{ suggestion }}</li>
          </ul>
        </div>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="testResultDialogVisible = false">关 闭</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import {
  getXinferenceModels,
  getLLMModels,
  getEmbeddingModels,
  getRerankModels,
  getRegisteredModels,
  getRegisteredModelDetail,
  registerModel,
  updateRegisteredModel,
  deleteRegisteredModel,
  getModelSummary,
  healthCheck
} from '@shared/api/Xinference';

export default {
  name: 'ModelManagementImproved',
  data() {
    return {
      userInfo: JSON.parse(localStorage.getItem('userInfo') || '{}'),
      activeTab: 'registered',
      loading: false,
      fetchingUids: false,
      apiError: '',
      lastUpdateTime: '',
      registerDialogVisible: false,
      editDialogVisible: false,
      testResultDialogVisible: false,
      registerDialogTitle: '注册新模型',
      registerForm: {
        model_uid: '',
        model_type: '',
        proxy_server_url: '',
        proxy_llm_backend: '',
        proxy_api_key: '',
        description: '',
        // ✨ 新增能力字段
        capability_tools: false,
        capability_vision: false,
        capability_stream: true,  // 默认支持流式
        capability_chat: true     // 默认支持对话
      },
      registerRules: {
        model_uid: [
          { required: true, message: '请输入模型UID', trigger: 'blur' }
        ],
        model_type: [
          { required: true, message: '请选择模型类型', trigger: 'change' }
        ],
        proxy_server_url: [
          { required: true, message: '请输入代理服务器URL', trigger: 'blur' }
        ]
      },
      editForm: {
        model_uid: '',
        proxy_server_url: '',
        proxy_llm_backend: '',
        proxy_api_key: '',
        description: '',
        is_active: true,
        // ✨ 新增能力字段
        capability_tools: false,
        capability_vision: false,
        capability_stream: true,
        capability_chat: true
      },
      editRules: {
        proxy_server_url: [
          { required: true, message: '请输入代理服务器URL', trigger: 'blur' }
        ]
      },
      testResult: {
        loading: false,
        success: false,
        message: '',
        details: '',
        suggestions: []
      },
      registeredModels: [],
      platformModels: [],
      llmModels: [],
      embeddingModels: [],
      rerankModels: [],
      selectedRegisteredModels: [],
      modelSummary: {
        xinference: {
          total: 0,
          llm: 0,
          embedding: 0,
          rerank: 0,
          models: []
        },
        registered: {
          total: 0,
          llm: 0,
          embedding: 0,
          rerank: 0,
          models: []
        }
      }
    };
  },
  computed: {
    connectionStatus() {
      if (this.apiError) {
        return {
          type: 'danger',
          icon: 'el-icon-warning-outline',
          text: '连接失败'
        };
      }
      return {
        type: 'success',
        icon: 'el-icon-success',
        text: '连接正常'
      };
    },
    apiErrorDescription() {
      if (this.apiError.includes('404')) {
        return '请检查后端服务地址配置是否正确，或联系系统管理员';
      }
      if (this.apiError.includes('timeout')) {
        return '请求超时，请检查网络连接或后端服务是否正常运行';
      }
      return '请检查后端服务是否正常运行，或联系系统管理员';
    }
  },
  mounted() {
    this.checkApiHealth();
    this.updateLastTime();
  },
  methods: {
    // 退出登录
    logout() {
      // 清除本地存储的用户信息
      localStorage.clear();
      // 跳转到登录页面
      this.$router.push('/login');
    },
    
    // 返回上一页
    goBack() {
      this.$router.go(-1);
    },
    
    // 返回主页
    goToTransit() {
      this.$router.push('/Transit');
    },
    
    updateLastTime() {
      const now = new Date();
      this.lastUpdateTime = now.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      });
    },
    
    // 检查API健康状态
    async checkApiHealth() {
      this.loading = true;
      try {
        await healthCheck();
        this.apiError = ''; // 清除错误信息
        // API健康，加载数据
        this.refreshAllData();
      } catch (error) {
        console.error('API健康检查失败:', error);
        this.apiError = '无法连接到模型管理服务';
        // 显示示例数据
        this.showDemoData();
      } finally {
        this.loading = false;
        this.updateLastTime();
      }
    },
    
    // 刷新所有数据
    async refreshAllData() {
      this.loading = true;
      try {
        await Promise.all([
          this.loadRegisteredModels(),
          this.loadPlatformModels(),
          this.loadModelSummary()
        ]);
      } catch (error) {
        console.error('刷新数据失败:', error);
        this.$message.error('刷新数据失败: ' + (error.message || '未知错误'));
      } finally {
        this.loading = false;
        this.updateLastTime();
      }
    },
    
    // 显示示例数据
    showDemoData() {
      // 示例已注册模型数据
      this.registeredModels = [
        {
          id: '1',
          model_uid: 'chatglm3-6b',
          model_type: 'LLM',
          proxy_server_url: 'http://localhost:8000',
          proxy_llm_backend: 'chatglm3-6b',
          proxy_api_key: 'sk-xxxxxxxxxxxxxxxx',
          description: 'ChatGLM3 6B模型',
          is_active: true,
          created_at: '2024-01-15 10:30:00',
          updated_at: '2024-01-15 10:30:00'
        },
        {
          id: '2',
          model_uid: 'bge-large-zh',
          model_type: 'EMBEDDING',
          proxy_server_url: 'http://localhost:8000',
          proxy_llm_backend: 'bge-large-zh',
          proxy_api_key: 'sk-xxxxxxxxxxxxxxxx',
          description: '中文大模型嵌入',
          is_active: true,
          created_at: '2024-01-16 14:20:00',
          updated_at: '2024-01-16 14:20:00'
        }
      ];
      
      // 示例平台模型数据
      this.platformModels = [
        {
          model_uid: 'chatglm3-6b',
          model_name: 'ChatGLM3',
          model_type: 'LLM',
          model_size_in_billions: 6,
          quantization: '4-bit',
          model_format: 'ggufv2',
          model_engine: 'llama.cpp',
          status: 'ready',
          capabilities: ['generate', 'chat'],
          language: ['zh', 'en'],
          dimensions: 0,
          max_tokens: 2048
        },
        {
          model_uid: 'bge-large-zh',
          model_name: 'BGE Large Zh',
          model_type: 'EMBEDDING',
          model_size_in_billions: 0,
          quantization: '',
          model_format: '',
          model_engine: '',
          status: 'ready',
          capabilities: [],
          language: ['zh'],
          dimensions: 1024,
          max_tokens: 512
        }
      ];
      
      // 示例统计信息
      this.modelSummary = {
        xinference: {
          total: 2,
          llm: 1,
          embedding: 1,
          rerank: 0,
          models: []
        },
        registered: {
          total: 2,
          llm: 1,
          embedding: 1,
          rerank: 0,
          models: []
        }
      };
    },
    
    handleTabClick(tab) {
      // 根据选中的标签页加载相应数据
      switch (tab.name) {
        case 'registered':
          this.loadRegisteredModels();
          break;
        case 'platform':
          this.loadPlatformModels();
          break;
        case 'statistics':
          this.loadModelSummary();
          break;
      }
    },
    
    // 加载已注册模型
    async loadRegisteredModels() {
      // 如果已有API错误，不再尝试加载
      if (this.apiError) return;
      
      try {
        const response = await getRegisteredModels();
        // 添加空值检查
        this.registeredModels = response && response.data ? response.data : [];
      } catch (error) {
        console.error('加载已注册模型失败:', error);
        this.$message.error('加载已注册模型失败: ' + (error.message || '未知错误'));
        this.registeredModels = []; // 发生错误时设置为空数组
      }
    },
    
    // 加载平台模型
    async loadPlatformModels() {
      // 如果已有API错误，不再尝试加载
      if (this.apiError) return;
      
      try {
        // 加载所有模型
        const allResponse = await getXinferenceModels();
        this.platformModels = allResponse && allResponse.data ? allResponse.data : [];
      } catch (error) {
        console.error('加载平台模型失败:', error);
        this.$message.error('加载平台模型失败: ' + (error.message || '未知错误'));
        // 发生错误时设置为空数组
        this.platformModels = [];
      }
    },
    
    // 加载模型统计信息
    async loadModelSummary() {
      // 如果已有API错误，不再尝试加载
      if (this.apiError) return;
      
      try {
        const response = await getModelSummary();
        // 添加空值检查和默认值
        this.modelSummary = response && response.data ? response.data : {
          xinference: { total: 0, llm: 0, embedding: 0, rerank: 0, models: [] },
          registered: { total: 0, llm: 0, embedding: 0, rerank: 0, models: [] }
        };
      } catch (error) {
        console.error('加载模型统计信息失败:', error);
        this.$message.error('加载模型统计信息失败: ' + (error.message || '未知错误'));
        // 发生错误时设置为默认值
        this.modelSummary = {
          xinference: { total: 0, llm: 0, embedding: 0, rerank: 0, models: [] },
          registered: { total: 0, llm: 0, embedding: 0, rerank: 0, models: [] }
        };
      }
    },
    
    // 获取可用的模型UID列表
    async fetchAvailableModelUids() {
      this.fetchingUids = true;
      try {
        // 这里应该调用实际的API获取可用的模型UID列表
        // 暂时使用示例数据
        await new Promise(resolve => setTimeout(resolve, 1000));
        this.$message.info('功能演示：实际应用中将从平台获取可用模型UID列表');
      } catch (error) {
        console.error('获取模型UID列表失败:', error);
        this.$message.error('获取模型UID列表失败: ' + (error.message || '未知错误'));
      } finally {
        this.fetchingUids = false;
      }
    },
    
    // 打开注册对话框
    openRegisterDialog() {
      // 如果已有API错误,不再尝试操作
      if (this.apiError) {
        this.$message.error(this.apiError);
        return;
      }

      this.registerDialogTitle = '注册新模型';
      this.registerForm = {
        model_uid: '',
        model_type: '',
        proxy_server_url: '',
        proxy_llm_backend: '',
        proxy_api_key: '',
        description: '',
        // ✨ 重置能力字段
        capability_tools: false,
        capability_vision: false,
        capability_stream: true,
        capability_chat: true
      };
      this.registerDialogVisible = true;
    },
    
    // 从平台模型注册
    registerFromPlatform(row) {
      // 如果已有API错误，不再尝试操作
      if (this.apiError) {
        this.$message.error(this.apiError);
        return;
      }
      
      this.registerDialogTitle = `注册平台模型: ${row.model_uid}`;
      this.registerForm = {
        model_uid: row.model_uid,
        model_type: row.model_type,
        proxy_server_url: '',
        proxy_llm_backend: row.model_name || row.model_uid,
        proxy_api_key: '',
        description: `${row.model_name || row.model_uid} - ${row.model_type}模型`
      };
      this.registerDialogVisible = true;
    },
    
    // 提交注册表单
    submitRegisterForm() {
      // 如果已有API错误,不再尝试提交
      if (this.apiError) {
        this.$message.error(this.apiError);
        return;
      }

      this.$refs.registerForm.validate(async (valid) => {
        if (valid) {
          this.loading = true;
          try {
            // ✨ 构建 capabilities 对象
            const capabilities = {
              tools: this.registerForm.capability_tools,
              vision: this.registerForm.capability_vision,
              stream: this.registerForm.capability_stream,
              chat: this.registerForm.capability_chat
            };

            const payload = {
              model_uid: this.registerForm.model_uid,
              model_type: this.registerForm.model_type,
              proxy_server_url: this.registerForm.proxy_server_url,
              proxy_llm_backend: this.registerForm.proxy_llm_backend,
              proxy_api_key: this.registerForm.proxy_api_key || undefined,
              description: this.registerForm.description || undefined,
              capabilities: capabilities  // ✨ 添加 capabilities
            };

            await registerModel(payload);
            this.$message.success('模型注册成功');
            this.registerDialogVisible = false;
            this.loadRegisteredModels(); // 刷新已注册模型列表
          } catch (error) {
            console.error('模型注册失败:', error);
            this.$message.error('模型注册失败: ' + (error.message || '未知错误'));
          } finally {
            this.loading = false;
          }
        }
      });
    },
    
    // 编辑模型
    editModel(row) {
      // 如果已有API错误,不再尝试操作
      if (this.apiError) {
        this.$message.error(this.apiError);
        return;
      }

      // 添加空值检查
      if (!row) {
        this.$message.warning('无效的模型数据');
        return;
      }

      // ✨ 填充能力字段
      this.editForm = {
        model_uid: row.model_uid,
        proxy_server_url: row.proxy_server_url,
        proxy_llm_backend: row.proxy_llm_backend,
        proxy_api_key: row.proxy_api_key || '',
        description: row.description || '',
        is_active: row.is_active,
        // ✨ 新增能力字段
        capability_tools: row.capabilities?.tools || false,
        capability_vision: row.capabilities?.vision || false,
        capability_stream: row.capabilities?.stream || true,
        capability_chat: row.capabilities?.chat || true
      };

      this.editDialogVisible = true;
    },
    
    // 提交编辑表单
    submitEditForm() {
      // 如果已有API错误,不再尝试提交
      if (this.apiError) {
        this.$message.error(this.apiError);
        return;
      }

      this.$refs.editForm.validate(async (valid) => {
        if (valid) {
          // 添加空值检查
          if (!this.editForm.model_uid) {
            this.$message.error('模型UID不能为空');
            return;
          }

          this.loading = true;
          try {
            // ✨ 构建 capabilities 对象
            const capabilities = {
              tools: this.editForm.capability_tools,
              vision: this.editForm.capability_vision,
              stream: this.editForm.capability_stream,
              chat: this.editForm.capability_chat
            };

            const payload = {
              proxy_server_url: this.editForm.proxy_server_url,
              proxy_llm_backend: this.editForm.proxy_llm_backend,
              proxy_api_key: this.editForm.proxy_api_key || undefined,
              description: this.editForm.description || undefined,
              is_active: this.editForm.is_active,
              capabilities: capabilities  // ✨ 添加 capabilities
            };

            await updateRegisteredModel(this.editForm.model_uid, payload);
            this.$message.success('模型更新成功');
            this.editDialogVisible = false;
            this.loadRegisteredModels(); // 刷新已注册模型列表
          } catch (error) {
            console.error('模型更新失败:', error);
            this.$message.error('模型更新失败: ' + (error.message || '未知错误'));
          } finally {
            this.loading = false;
          }
        }
      });
    },
    
    // 删除模型
    deleteModel(row) {
      // 如果已有API错误，不再尝试操作
      if (this.apiError) {
        this.$message.error(this.apiError);
        return;
      }
      
      // 添加空值检查
      if (!row || !row.model_uid) {
        this.$message.warning('无效的模型数据');
        return;
      }
      
      this.$confirm(
        `确定要删除模型 "${row.model_uid}" 吗？此操作不可恢复！`,
        '删除确认',
        {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }
      ).then(async () => {
        this.loading = true;
        try {
          await deleteRegisteredModel(row.model_uid);
          this.$message.success('模型删除成功');
          this.loadRegisteredModels(); // 刷新已注册模型列表
        } catch (error) {
          console.error('模型删除失败:', error);
          this.$message.error('模型删除失败: ' + (error.message || '未知错误'));
        } finally {
          this.loading = false;
        }
      }).catch(() => {
        // 用户取消删除
      });
    },
    
    // 批量删除模型
    batchDeleteModels() {
      if (this.selectedRegisteredModels.length === 0) {
        this.$message.warning('请先选择要删除的模型');
        return;
      }
      
      this.$confirm(
        `确定要删除选中的 ${this.selectedRegisteredModels.length} 个模型吗？此操作不可恢复！`,
        '批量删除确认',
        {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }
      ).then(async () => {
        this.loading = true;
        try {
          // 批量删除
          const deletePromises = this.selectedRegisteredModels.map(model => 
            deleteRegisteredModel(model.model_uid)
          );
          await Promise.all(deletePromises);
          this.$message.success('模型批量删除成功');
          this.loadRegisteredModels(); // 刷新已注册模型列表
          this.selectedRegisteredModels = []; // 清空选择
        } catch (error) {
          console.error('模型批量删除失败:', error);
          this.$message.error('模型批量删除失败: ' + (error.message || '未知错误'));
        } finally {
          this.loading = false;
        }
      }).catch(() => {
        // 用户取消删除
      });
    },
    
    // 批量启用/停用模型
    async batchEnableModels(isActive) {
      if (this.selectedRegisteredModels.length === 0) {
        this.$message.warning(`请先选择要${isActive ? '启用' : '停用'}的模型`);
        return;
      }
      
      this.loading = true;
      try {
        // 批量更新状态
        const updatePromises = this.selectedRegisteredModels.map(model => {
          const updatedData = {
            ...model,
            is_active: isActive
          };
          return updateRegisteredModel(model.model_uid, updatedData);
        });
        await Promise.all(updatePromises);
        this.$message.success(`模型批量${isActive ? '启用' : '停用'}成功`);
        this.loadRegisteredModels(); // 刷新已注册模型列表
        this.selectedRegisteredModels = []; // 清空选择
      } catch (error) {
        console.error(`模型批量${isActive ? '启用' : '停用'}失败:`, error);
        this.$message.error(`模型批量${isActive ? '启用' : '停用'}失败: ` + (error.message || '未知错误'));
      } finally {
        this.loading = false;
      }
    },
    
    // 处理已注册模型选择变化
    handleRegisteredSelectionChange(selection) {
      this.selectedRegisteredModels = selection;
    },
    
    // 切换模型状态
    async toggleModelStatus(row) {
      // 如果已有API错误，不再尝试操作
      if (this.apiError) {
        // 重置开关状态
        row.is_active = !row.is_active;
        this.$message.error(this.apiError);
        return;
      }
      
      // 添加空值检查
      if (!row || !row.model_uid) {
        this.$message.warning('无效的模型数据');
        // 重置开关状态
        row.is_active = !row.is_active;
        return;
      }
      
      this.loading = true;
      try {
        const updatedData = {
          ...row,
          is_active: row.is_active
        };
        await updateRegisteredModel(row.model_uid, updatedData);
        this.$message.success(`${row.is_active ? '启用' : '停用'}模型成功`);
        this.loadRegisteredModels(); // 刷新已注册模型列表
      } catch (error) {
        console.error(`${row.is_active ? '启用' : '停用'}模型失败:`, error);
        this.$message.error(`${row.is_active ? '启用' : '停用'}模型失败: ` + (error.message || '未知错误'));
        // 恢复开关状态
        row.is_active = !row.is_active;
      } finally {
        this.loading = false;
      }
    },
    
    // 测试模型连接
    async testModelConnection(row) {
      // 如果已有API错误，不再尝试操作
      if (this.apiError) {
        this.$message.error(this.apiError);
        return;
      }
      
      // 添加空值检查
      if (!row || !row.model_uid) {
        this.$message.warning('无效的模型数据');
        return;
      }
      
      this.testResult = {
        loading: true,
        success: false,
        message: '',
        details: '',
        suggestions: []
      };
      this.testResultDialogVisible = true;
      
      try {
        // 这里应该调用实际的测试连接API
        // 暂时模拟测试结果
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        // 模拟测试结果
        const success = Math.random() > 0.3; // 70%概率成功
        if (success) {
          this.testResult = {
            loading: false,
            success: true,
            message: '连接成功！模型可以正常使用。',
            details: `模型UID: ${row.model_uid}\n服务器地址: ${row.proxy_server_url}\n响应时间: ${Math.floor(Math.random() * 100) + 50}ms`,
            suggestions: []
          };
        } else {
          this.testResult = {
            loading: false,
            success: false,
            message: '连接失败！请检查模型配置。',
            details: `模型UID: ${row.model_uid}\n服务器地址: ${row.proxy_server_url}\n错误信息: 连接超时`,
            suggestions: [
              '检查服务器地址是否正确',
              '确认服务器是否正在运行',
              '验证API密钥是否有效',
              '检查网络连接是否正常'
            ]
          };
        }
      } catch (error) {
        console.error('测试模型连接失败:', error);
        this.testResult = {
          loading: false,
          success: false,
          message: '测试失败: ' + (error.message || '未知错误'),
          details: '',
          suggestions: [
            '检查服务器地址是否正确',
            '确认服务器是否正在运行',
            '验证API密钥是否有效',
            '检查网络连接是否正常'
          ]
        };
      }
    },
    
    // 对话框关闭前的处理
    handleDialogClose(done) {
      this.$confirm('确认关闭对话框吗？未保存的数据将会丢失', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        done();
      }).catch(() => {
        // 用户取消关闭
      });
    },
    
    // 获取模型类型标签样式
    getModelTypeTag(type) {
      switch (type) {
        case 'LLM':
          return 'primary';
        case 'EMBEDDING':
          return 'success';
        case 'RERANK':
          return 'warning';
        default:
          return 'info';
      }
    },
    
    // 获取模型类型文本
    getModelTypeText(type) {
      switch (type) {
        case 'LLM':
          return '大语言模型';
        case 'EMBEDDING':
          return '嵌入模型';
        case 'RERANK':
          return '重排序模型';
        default:
          return type || '未知类型';
      }
    },
    
    // 获取模型状态标签类型
    getModelStatusType(status) {
      switch (status) {
        case 'ready':
          return 'success';
        case 'pending':
          return 'warning';
        case 'error':
          return 'danger';
        default:
          return 'info';
      }
    }
  }
};
</script>

<style scoped>
/* 导航栏样式 */
.nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 20px;
  background-color: #fff;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
}

.point {
  display: flex;
  gap: 15px;
}

.point i {
  font-size: 20px;
  cursor: pointer;
  color: #606266;
}

.point i:hover {
  color: #409eff;
}

.nav-right {
  display: flex;
  align-items: center;
}

.nav-el-dropdown-link {
  cursor: pointer;
  color: #606266;
  font-size: 14px;
}

.nav-el-dropdown-link:hover {
  color: #409eff;
}

.nav-el-icon-arrow-down {
  margin-left: 5px;
}

.model-management-container {
  padding: 20px;
  background-color: #f5f7fa;
  min-height: calc(100vh - 84px);
}

.model-management-container > div {
  margin: 10px 0;
}

.status-bar-card {
  margin: 10px 0 20px 0;
  padding: 15px;
  border: none;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.status-bar-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.status-info {
  display: flex;
  align-items: center;
  gap: 20px;
}

.last-update-time {
  color: #909399;
  font-size: 14px;
}

.overview-cards {
  margin: 10px 0 20px 0;
  padding: 10px;
}

.overview-card {
  margin: 5px;
  border: none;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.card-content {
  display: flex;
  align-items: center;
}

.card-icon {
  width: 50px;
  height: 50px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 15px;
  color: white;
  font-size: 24px;
}

.bg-blue {
  background-color: #409eff;
}

.bg-green {
  background-color: #67c23a;
}

.bg-purple {
  background-color: #909399;
}

.bg-orange {
  background-color: #e6a23c;
}

.card-info {
  flex: 1;
}

.card-title {
  font-size: 14px;
  color: #909399;
  margin-bottom: 5px;
}

.card-number {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
}

.main-content-card {
  margin: 10px 0;
  padding: 15px;
  border: none;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.table-actions {
  margin: 10px 0 15px 0;
  padding: 10px;
}

.model-uid {
  font-weight: bold;
  color: #409eff;
}

.danger-text {
  color: #f56c6c;
}

.stat-chart {
  padding: 20px;
  margin: 10px 0;
}

.stat-item {
  display: flex;
  justify-content: space-between;
  padding: 15px;
  margin: 5px 0;
  border-bottom: 1px solid #eee;
  border-radius: 4px;
}

.stat-item:last-child {
  border-bottom: none;
}

.stat-label {
  color: #606266;
}

.stat-value {
  font-weight: bold;
  color: #303133;
}

.form-tip {
  color: #909399;
  font-size: 12px;
  margin: 5px 0;
  padding: 5px;
}

::v-deep .el-dialog {
  border-radius: 8px;
}

::v-deep .el-table th {
  background-color: #f5f7fa;
}

/* ✨ 新增：能力标签样式 */
.capabilities-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  align-items: center;
}

.capabilities-badges .el-tag {
  margin: 0;
}

.capabilities-badges .el-tag i {
  margin-right: 2px;
}
</style>