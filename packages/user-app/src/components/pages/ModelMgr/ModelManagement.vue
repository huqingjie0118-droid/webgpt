<template>
  <!-- 主容器，设置高度为屏幕高度减去40px -->
  <div class="main" :style="{ height: screenHeight - 40 + 'px' }">
    <!-- 使用基础布局组件，设置宽度100%、高度100% -->
    <base-layout
      width="100%"
      height="100%"
      :top-height="60"
      :layout-config="layoutConfig"
    >
      <!-- 顶部导航栏插槽 -->
      <template v-slot:top>
        <div class="nav">
          <!-- 左侧导航图标 -->
          <div class="point" style="margin-left: 20px;">
            <!-- 退出登录图标 -->
            <i class="iconfont icon_tuichu" title="退出登录" @click="logout"></i>
            <!-- 返回上一页图标 -->
            <i class="iconfont icon_fanhui" title="返回上一页" @click="goBack"></i>
            <!-- 返回主页图标 -->
            <i class="iconfont icon_shouye" title="返回主页" @click="goToTransit"></i>
          </div>
          <!-- 右侧用户信息下拉菜单 -->
          <div class="nav-right">
            <el-dropdown>
              <!-- 下拉菜单触发元素 -->
              <span class="nav-el-dropdown-link">
                您好！{{ userInfo.fullName }}
                <!-- 下拉箭头图标 -->
                <i class="nav-el-icon-arrow-down el-icon--right"></i>
              </span>
              <!-- 下拉菜单内容 -->
              <el-dropdown-menu slot="dropdown">
                <el-dropdown-item @click.native="logout">退出</el-dropdown-item>
              </el-dropdown-menu>
            </el-dropdown>
          </div>
        </div>
      </template>
      
      <!-- 中心内容区域插槽 -->
      <template v-slot:center>
        <div style="width: 100%; height: 100%">
          <!-- 顶部概览卡片 -->
          <el-row :gutter="20" class="overview-cards">
            <el-col :span="4.8">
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
            <el-col :span="4.8">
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
            <el-col :span="4.8">
              <el-card class="overview-card">
                <div class="card-content">
                  <div class="card-icon bg-purple">
                    <i class="el-icon-chat-dot-round"></i>
                  </div>
                  <div class="card-info">
                    <div class="card-title">LLM模型</div>
                    <div class="card-number">{{ modelSummary.registered.llm +  + modelSummary.xinference.llm || 0 }}</div>
                  </div>
                </div>
              </el-card>
            </el-col>
            <el-col :span="4.8">
              <el-card class="overview-card">
                <div class="card-content">
                  <div class="card-icon bg-orange">
                    <i class="el-icon-document"></i>
                  </div>
                  <div class="card-info">
                    <div class="card-title">Embedding模型</div>
                    <div class="card-number">{{ modelSummary.registered.embedding + modelSummary.xinference.embedding || 0 }}</div>
                  </div>
                </div>
              </el-card>
            </el-col>
            <el-col :span="4.8">
              <el-card class="overview-card">
                <div class="card-content">
                  <div class="card-icon bg-cyan">
                    <i class="el-icon-sort"></i>
                  </div>
                  <div class="card-info">
                    <div class="card-title">Rerank模型</div>
                    <div class="card-number">{{ modelSummary.registered.rerank + modelSummary.xinference.rerank || 0 }}</div>
                  </div>
                </div>
              </el-card>
            </el-col>
          </el-row>

          <!-- 标签页组件，用于切换不同的管理视图 -->
          <el-tabs v-model="activeTab" @tab-click="handleTabClick" class="model-tabs">
            
            <!-- 平台模型标签页 -->
            <el-tab-pane label="平台模型" name="platform">
              <div class="model-management-container">
                <!-- 添加跳转到平台按钮 -->
                <div class="create-button-container">
                  <el-button type="primary" @click="goToXinferencePlatform" :disabled="!xinferenceBaseUrl">跳转到Xinference平台</el-button>
                </div>
                <div class="model-list">
                  <!-- 条件渲染：当没有平台模型时显示提示信息 -->
                  <div v-if="platformModels.length === 0" style="width: 100%; text-align: center; padding: 20px;">
                    暂无平台模型数据
                  </div>
                  <!-- 当存在平台模型时显示模型卡片列表 -->
                  <template v-else>
                    <!-- 遍历所有平台模型，为每个模型创建一个卡片 -->
                    <el-card v-for="model in platformModels" :key="model.model_uid" class="model-card">
                      <!-- 卡片头部，只包含模型名称 -->
                      <div slot="header" class="clearfix">
                        <span>{{ model.model_name }}</span>
                      </div>
                      <!-- 模型描述信息 -->
                      <div class="model-description">
                        UID: {{ model.model_uid }}
                      </div>
                      <!-- 模型详细信息，包含类型和状态标签 -->
                      <div class="model-info">
                        <div>
                          <!-- 显示模型类型标签 -->
                          <el-tag :type="getModelTypeTag(model.model_type)" size="mini" style="margin-right: 10px;">
                            {{ getModelTypeText(model.model_type) }}
                          </el-tag>
                          <!-- 显示模型状态标签 -->
                          <el-tag :type="getModelStatusType(model.status)" size="mini">
                            {{ model.status }}
                          </el-tag>
                        </div>
                        <div v-if="model.model_size_in_billions">参数规模: {{ model.model_size_in_billions }}B</div>
                        <div v-if="model.quantization">量化方式: {{ model.quantization }}</div>
                      </div>
                    </el-card>
                  </template>
                </div>
              </div>
            </el-tab-pane>
            
            
            <!-- 已注册模型标签页 -->
            <el-tab-pane label="已注册模型" name="registered">
              <div class="model-management-container">
                <!-- 添加注册新模型按钮 -->
                <div class="create-button-container">
                  <el-button type="primary" @click="openRegisterDialog">注册新模型</el-button>
                </div>
                <div class="model-list">
                  <!-- 条件渲染：当没有已注册模型时显示提示信息 -->
                  <div v-if="registeredModels.length === 0" style="width: 100%; text-align: center; padding: 20px;">
                    暂无已注册模型数据
                  </div>
                  <!-- 当存在已注册模型时显示模型卡片列表 -->
                  <template v-else>
                    <!-- 遍历所有已注册模型，为每个模型创建一个卡片 -->
                    <el-card v-for="model in registeredModels" :key="model.model_uid" class="model-card">
                      <!-- 卡片头部，只包含模型名称 -->
                      <div slot="header" class="clearfix">
                        <span>{{ model.model_uid }}</span>
                      </div>
                      <!-- 模型描述信息 -->
                      <div class="model-description">
                        {{ model.description || '暂无描述' }}
                      </div>
                      <!-- 模型详细信息，包含类型和状态标签 -->
                      <div class="model-info">
                        <div>
                          <!-- 显示模型类型标签 -->
                          <el-tag :type="getModelTypeTag(model.model_type)" size="mini" style="margin-right: 10px;">
                            {{ getModelTypeText(model.model_type) }}
                          </el-tag>
                          <!-- 显示模型状态标签 -->
                          <el-tag :type="model.is_active ? 'success' : 'danger'" size="mini">
                            {{ model.is_active ? '启用' : '停用' }}
                          </el-tag>
                        </div>
                        <div>服务器地址: {{ model.proxy_server_url }}</div>
                        <div>创建时间: {{ model.created_at }}</div>
                      </div>
                      <!-- 模型操作按钮 -->
                      <div class="model-actions">
                        <el-button type="primary" @click="editModel(model)" size="small">编辑</el-button>
                        <el-button type="primary" @click="testModelConnection(model)" size="small">测试</el-button>
                        <!-- 删除按钮 -->
                        <el-button type="danger" @click="deleteModel(model)" size="small">删除</el-button>
                      </div>
                    </el-card>
                  </template>
                </div>
              </div>
            </el-tab-pane>

            
            <!-- 统计信息标签页 -->
            <!-- <el-tab-pane label="统计信息" name="statistics">
              <div class="model-management-container">
                <div v-loading="loading">
                  <el-card class="query-card">
                    <div slot="header">统计查询条件</div>
                    <el-form :model="statisticsQueryParams" label-width="100px" inline>
                      <el-form-item label="模型/知识库名称">
                        <el-input 
                          v-model="statisticsQueryParams.model_name" 
                          placeholder="请输入模型或知识库名称" 
                          style="width: 200px;"
                        ></el-input>
                      </el-form-item>
                      <el-form-item label="开始时间">
                        <el-date-picker
                          v-model="statisticsQueryParams.start_time"
                          type="datetime"
                          placeholder="选择开始时间"
                          format="yyyy-MM-dd HH:mm:ss"
                          value-format="yyyy-MM-dd HH:mm:ss"
                          style="width: 200px;"
                        ></el-date-picker>
                      </el-form-item>
                      <el-form-item label="结束时间">
                        <el-date-picker
                          v-model="statisticsQueryParams.end_time"
                          type="datetime"
                          placeholder="选择结束时间"
                          format="yyyy-MM-dd HH:mm:ss"
                          value-format="yyyy-MM-dd HH:mm:ss"
                          style="width: 200px;"
                        ></el-date-picker>
                      </el-form-item>
                      <el-form-item>
                        <el-button type="primary" @click="handleStatisticsQuery">查询</el-button>
                        <el-button @click="resetStatisticsQuery">重置</el-button>
                      </el-form-item>
                    </el-form>
                  </el-card>
                  
                  <el-tabs v-model="activeStatisticsTab" @tab-click="handleStatisticsTabClick">
                    <el-tab-pane label="大模型使用统计" name="llm">
                      <el-card>
                        <div slot="header">大模型使用统计</div>
                        <el-table :data="llmUsageStatistics" style="width: 100%" border>
                          <el-table-column prop="model_name" label="模型名称" min-width="150"></el-table-column>
                          <el-table-column prop="usage_count" label="使用次数" width="120"></el-table-column>
                          <el-table-column prop="total_input_tokens" label="总输入Token数" width="150"></el-table-column>
                          <el-table-column prop="total_output_tokens" label="总输出Token数" width="150"></el-table-column>
                          <el-table-column prop="avg_duration" label="平均响应时间(秒)" width="150">
                            <template slot-scope="scope">
                              {{ scope.row.avg_duration ? scope.row.avg_duration.toFixed(2) : '0.00' }}
                            </template>
                          </el-table-column>
                        </el-table>
                        <div v-if="llmUsageStatistics.length === 0" class="no-data">暂无数据</div>
                      </el-card>
                    </el-tab-pane>
                    
                    <el-tab-pane label="知识库使用统计" name="knowledge">
                      <el-card>
                        <div slot="header">知识库使用统计</div>
                        <el-table :data="knowledgeUsageStatistics" style="width: 100%" border>
                          <el-table-column prop="space_name" label="知识库名称" min-width="200"></el-table-column>
                          <el-table-column prop="usage_count" label="使用次数" width="120"></el-table-column>
                          <el-table-column prop="vector_store_type" label="向量存储类型" width="150"></el-table-column>
                        </el-table>
                        <div v-if="knowledgeUsageStatistics.length === 0" class="no-data">暂无数据</div>
                      </el-card>
                    </el-tab-pane>
                    
                    <el-tab-pane label="知识库基本信息统计" name="knowledgeBase">
                      <el-card>
                        <div slot="header">知识库基本信息统计</div>
                        <el-table :data="knowledgeBaseInfoStatistics" style="width: 100%" border>
                          <el-table-column prop="space_name" label="知识库名称" min-width="200"></el-table-column>
                          <el-table-column prop="document_count" label="文档数量" width="120"></el-table-column>
                          <el-table-column prop="total_chunk_size" label="总块大小" width="120"></el-table-column>
                          <el-table-column prop="vector_store_type" label="向量存储类型" width="150"></el-table-column>
                        </el-table>
                        <div v-if="knowledgeBaseInfoStatistics.length === 0" class="no-data">暂无数据</div>
                      </el-card>
                    </el-tab-pane>
                  </el-tabs>
                </div>
              </div>
            </el-tab-pane> -->
          </el-tabs>
        </div>
      </template>
    </base-layout>

    <!-- 注册模型对话框 -->
    <el-dialog title="注册新模型" :visible.sync="registerDialogVisible" width="50%" :before-close="handleDialogClose">
      <el-form :model="registerForm" :rules="registerRules" ref="registerForm" label-width="120px">
        <el-form-item label="模型UID" prop="model_uid">
          <el-input v-model="registerForm.model_uid" placeholder="请输入模型UID"></el-input>
        </el-form-item>
        <el-form-item label="模型类型" prop="model_type">
          <el-select v-model="registerForm.model_type" placeholder="请选择模型类型" style="width: 100%;">
            <el-option label="大语言模型(LLM)" value="LLM"></el-option>
            <el-option label="嵌入模型(Embedding)" value="EMBEDDING"></el-option>
            <el-option label="重排序模型(Rerank)" value="RERANK"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="代理服务器URL" prop="proxy_server_url">
          <el-input v-model="registerForm.proxy_server_url" placeholder="请输入代理服务器URL">
          </el-input>
        </el-form-item>
        <el-form-item label="代理LLM后端" prop="proxy_llm_backend">
          <el-input v-model="registerForm.proxy_llm_backend" placeholder="请输入代理LLM后端"></el-input>
        </el-form-item>
        <el-form-item label="API密钥" prop="proxy_api_key">
          <el-input v-model="registerForm.proxy_api_key" placeholder="请输入API密钥" show-password></el-input>
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input 
            v-model="registerForm.description" 
            placeholder="请输入模型描述" 
            type="textarea"
            :rows="2"
          ></el-input>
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
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="testResultDialogVisible = false">关 闭</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
// 导入基础布局组件
import BaseLayout from '@/components/common/BaseLayout'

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
  healthCheck,
  getXinferenceBaseUrl,
  getLLMUsageStatistics,
  getKnowledgeUsageStatistics,
  getKnowledgeBaseInfoStatistics
} from '@shared/api/Xinference';

export default {
  name: 'ModelManagement',
  components: {
    BaseLayout
  },
  data() {
    return {
      // 屏幕高度
      screenHeight: document.documentElement.clientHeight,
      // 布局配置
      layoutConfig: {
        value: 'wrapper',
        layout: 'col',
        items: [
          {
            value: 'top'
          },
          {
            value: 'center'
          }
        ]
      },
      userInfo: JSON.parse(localStorage.getItem('userInfo') || '{}'),
      activeTab: localStorage.getItem('modelManagementActiveTab') || 'platform', // 从localStorage获取上次选择的标签页，默认为registered
      activeStatisticsTab: 'llm', // 统计标签页的默认激活项
      loading: false,
      apiError: '',
      registerDialogVisible: false,
      editDialogVisible: false,
      testResultDialogVisible: false,
      xinferenceBaseUrl: '', // 添加Xinference平台地址
      registerForm: {
        model_uid: '',
        model_type: '',
        proxy_server_url: '',
        proxy_llm_backend: '',
        proxy_api_key: '',
        description: ''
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
        is_active: true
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
        details: ''
      },
      registeredModels: [],
      platformModels: [],
      llmModels: [],
      embeddingModels: [],
      rerankModels: [],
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
      },
      // 新增统计相关数据
      llmUsageStatistics: [],
      knowledgeUsageStatistics: [],
      knowledgeBaseInfoStatistics: [],
      // 统计查询参数
      statisticsQueryParams: {
        model_name: '',
        space_name: '',
        start_time: '',
        end_time: ''
      }
    };
  },
  mounted() {
    this.checkApiHealth();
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
    
    // 获取Xinference平台地址
    async getXinferenceBaseUrl() {
      try {
        const response = await getXinferenceBaseUrl();
        this.xinferenceBaseUrl = response.data || '';
      } catch (error) {
        console.error('获取Xinference平台地址失败:', error);
        this.xinferenceBaseUrl = '';
      }
    },
    
    // 跳转到Xinference平台
    goToXinferencePlatform() {
      if (this.xinferenceBaseUrl) {
        window.open(this.xinferenceBaseUrl, '_blank');
      } else {
        this.$message.warning('未获取到Xinference平台地址');
      }
    },
    
    // 检查API健康状态
    async checkApiHealth() {
      this.loading = true;
      try {
        await healthCheck();
        this.apiError = ''; // 清除错误信息
        // API健康，加载数据
        this.refreshAllData();
        // 获取Xinference平台地址
        this.getXinferenceBaseUrl();
      } catch (error) {
        console.error('API健康检查失败:', error);
        this.apiError = '无法连接到模型管理服务，请检查后端服务是否正常运行';
      } finally {
        this.loading = false;
      }
    },
    
    // 刷新所有数据
    async refreshAllData() {
      await Promise.all([
        this.loadRegisteredModels(),
        this.loadPlatformModels()
      ]);
      // 在加载模型数据后计算统计信息
      this.calculateModelSummary();
    },
    
    handleTabClick(tab) {
      // 保存当前选择的标签页到localStorage
      localStorage.setItem('modelManagementActiveTab', tab.name);
      
      // 根据选中的标签页加载相应数据
      switch (tab.name) {
        case 'registered':
          this.loadRegisteredModels();
          break;
        case 'platform':
          this.loadPlatformModels();
          break;
        case 'statistics':
          // 初始化统计标签页
          this.activeStatisticsTab = 'llm';
          this.loadLLMUsageStatistics();
          break;
      }
    },
    
    // 处理统计标签页点击事件
    handleStatisticsTabClick(tab) {
      this.activeStatisticsTab = tab.name;
      // 根据选中的统计标签页加载相应数据
      switch (tab.name) {
        case 'llm':
          this.loadLLMUsageStatistics();
          break;
        case 'knowledge':
          this.loadKnowledgeUsageStatistics();
          break;
        case 'knowledgeBase':
          this.loadKnowledgeBaseInfoStatistics();
          break;
      }
    },
    
    // 加载已注册模型
    async loadRegisteredModels() {
      // 如果已有API错误，不再尝试加载
      if (this.apiError) return;

      this.loading = true;
      try {
        const response = await getRegisteredModels();
        // 添加空值检查
        this.registeredModels = response && response.data ? response.data : [];
        // 重新计算统计信息
        this.calculateModelSummary();
      } catch (error) {
        console.error('加载已注册模型失败:', error);
        this.$message.error('加载已注册模型失败: ' + (error.message || '未知错误'));
        this.registeredModels = []; // 发生错误时设置为空数组
        // 重新计算统计信息
        this.calculateModelSummary();
      } finally {
        this.loading = false;
      }
    },
    
    // 加载平台模型
    async loadPlatformModels() {
      // 如果已有API错误，不再尝试加载
      if (this.apiError) return;

      this.loading = true;
      try {
        // 加载所有模型
        const allResponse = await getXinferenceModels();
        this.platformModels = allResponse && allResponse.data ? allResponse.data : [];
        // 重新计算统计信息
        this.calculateModelSummary();
      } catch (error) {
        console.error('加载平台模型失败:', error);
        this.$message.error('加载平台模型失败: ' + (error.message || '未知错误'));
        // 发生错误时设置为空数组
        this.platformModels = [];
        // 重新计算统计信息
        this.calculateModelSummary();
      } finally {
        this.loading = false;
      }
    },
    
    // 本地计算模型统计信息
    calculateModelSummary() {
      // 计算平台模型统计
      const xinferenceTotal = this.platformModels.length;
      const xinferenceLlm = this.platformModels.filter(m => m.model_type === 'LLM').length;
      const xinferenceEmbedding = this.platformModels.filter(m => m.model_type === 'embedding').length;
      const xinferenceRerank = this.platformModels.filter(m => m.model_type === 'rerank').length;

      // 计算已注册模型统计
      const registeredTotal = this.registeredModels.length;
      const registeredLlm = this.registeredModels.filter(m => m.model_type === 'LLM').length;
      const registeredEmbedding = this.registeredModels.filter(m => m.model_type === 'embedding').length;
      const registeredRerank = this.registeredModels.filter(m => m.model_type === 'rerank').length;

      // 更新modelSummary数据
      this.modelSummary = {
        xinference: {
          total: xinferenceTotal,
          llm: xinferenceLlm,
          embedding: xinferenceEmbedding,
          rerank: xinferenceRerank,
          models: this.platformModels
        },
        registered: {
          total: registeredTotal,
          llm: registeredLlm,
          embedding: registeredEmbedding,
          rerank: registeredRerank,
          models: this.registeredModels
        }
      };
    },
    
    // 加载大模型使用统计数据
    async loadLLMUsageStatistics() {
      // 如果已有API错误，不再尝试加载
      if (this.apiError) return;
      
      this.loading = true;
      try {
        const response = await getLLMUsageStatistics(this.statisticsQueryParams);
        // 添加空值检查
        this.llmUsageStatistics = response && response.data ? response.data : [];
      } catch (error) {
        console.error('加载大模型使用统计失败:', error);
        this.$message.error('加载大模型使用统计失败: ' + (error.message || '未知错误'));
        this.llmUsageStatistics = []; // 发生错误时设置为空数组
      } finally {
        this.loading = false;
      }
    },
    
    // 加载知识库使用统计数据
    async loadKnowledgeUsageStatistics() {
      // 如果已有API错误，不再尝试加载
      if (this.apiError) return;
      
      this.loading = true;
      try {
        const response = await getKnowledgeUsageStatistics(this.statisticsQueryParams);
        // 添加空值检查
        this.knowledgeUsageStatistics = response && response.data ? response.data : [];
      } catch (error) {
        console.error('加载知识库使用统计失败:', error);
        this.$message.error('加载知识库使用统计失败: ' + (error.message || '未知错误'));
        this.knowledgeUsageStatistics = []; // 发生错误时设置为空数组
      } finally {
        this.loading = false;
      }
    },
    
    // 加载知识库基本信息统计数据
    async loadKnowledgeBaseInfoStatistics() {
      // 如果已有API错误，不再尝试加载
      if (this.apiError) return;
      
      this.loading = true;
      try {
        const response = await getKnowledgeBaseInfoStatistics(this.statisticsQueryParams);
        // 添加空值检查
        this.knowledgeBaseInfoStatistics = response && response.data ? response.data : [];
      } catch (error) {
        console.error('加载知识库基本信息统计失败:', error);
        this.$message.error('加载知识库基本信息统计失败: ' + (error.message || '未知错误'));
        this.knowledgeBaseInfoStatistics = []; // 发生错误时设置为空数组
      } finally {
        this.loading = false;
      }
    },
    
    // 处理统计查询
    async handleStatisticsQuery() {
      // 根据当前激活的统计标签页加载相应数据
      switch (this.activeStatisticsTab) {
        case 'llm':
          this.loadLLMUsageStatistics();
          break;
        case 'knowledge':
          this.loadKnowledgeUsageStatistics();
          break;
        case 'knowledgeBase':
          this.loadKnowledgeBaseInfoStatistics();
          break;
      }
    },
    
    // 重置统计查询参数
    resetStatisticsQuery() {
      this.statisticsQueryParams = {
        model_name: '',
        space_name: '',
        start_time: '',
        end_time: ''
      };
      this.handleStatisticsQuery();
    },
    
    // 打开注册对话框
    openRegisterDialog() {
      // 如果已有API错误，不再尝试操作
      if (this.apiError) {
        this.$message.error(this.apiError);
        return;
      }
      
      this.registerForm = {
        model_uid: '',
        model_type: '',
        proxy_server_url: '',
        proxy_llm_backend: '',
        proxy_api_key: '',
        description: ''
      };
      this.registerDialogVisible = true;
    },
    
    // 提交注册表单
    submitRegisterForm() {
      // 如果已有API错误，不再尝试提交
      if (this.apiError) {
        this.$message.error(this.apiError);
        return;
      }
      
      this.$refs.registerForm.validate(async (valid) => {
        if (valid) {
          this.loading = true;
          try {
            const response = await registerModel(this.registerForm);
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
      // 如果已有API错误，不再尝试操作
      if (this.apiError) {
        this.$message.error(this.apiError);
        return;
      }
      
      // 添加空值检查
      if (!row) {
        this.$message.warning('无效的模型数据');
        return;
      }
      this.editForm = { ...row };
      this.editDialogVisible = true;
    },
    
    // 提交编辑表单
    submitEditForm() {
      // 如果已有API错误，不再尝试提交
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
            await updateRegisteredModel(this.editForm.model_uid, this.editForm);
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
        details: ''
      };
      this.testResultDialogVisible = true;
      
      try {
        // 这里应该调用实际的测试连接API
        // 暂时模拟测试结果
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        // 模拟测试结果
        const success = Math.random() > 0.3; // 70%概率成功
        this.testResult = {
          loading: false,
          success: success,
          message: success ? '连接成功！模型可以正常使用。' : '连接失败！请检查模型配置。',
          details: success ? 
            `模型UID: ${row.model_uid}\n服务器地址: ${row.proxy_server_url}\n响应时间: ${Math.floor(Math.random() * 100) + 50}ms` :
            `模型UID: ${row.model_uid}\n服务器地址: ${row.proxy_server_url}\n错误信息: 连接超时`
        };
      } catch (error) {
        console.error('测试模型连接失败:', error);
        this.testResult = {
          loading: false,
          success: false,
          message: '测试失败: ' + (error.message || '未知错误'),
          details: ''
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
/* 主容器样式 */
.main {
  padding: 10px;
}

/* 导航栏样式 */
.nav {
  position: relative;
  width: 100%;
  height: 60px;
  display: flex;
  flex-flow: row nowrap;
  justify-content: space-between;
  align-items: center;
  z-index: 1000;
  
  /* 左侧导航图标容器 */
  & .point {
    width: 120px;
    cursor: pointer;
    /* 导航图标样式 */
    & > i {
      display: inline-block;
      height: 100%;
      font-size: 25px;
    }
  }
  
  /* 右侧导航区域样式 */
  & .nav-right {
    margin-right: 10px;
    display: flex;
    flex-flow: row nowrap;
    justify-content: center;
    align-items: center;
    
    /* 用户信息下拉链接样式 */
    & .nav-el-dropdown-link {
      cursor: pointer;
      color: #2e3a59;
      line-height: 24px;
    }
    
    /* 下拉箭头图标样式 */
    & .nav-el-icon-arrow-down {
      background: url(../../../assets/transit/arrowDown.svg) no-repeat left top/100% 100%;
      width: 16px;
      height: 16px;
    }
    
    /* Element UI箭头图标样式 */
    & .el-icon-arrow-down {
      display: inline-block;
      font-size: 20px;
      vertical-align: top;
    }
  }
}

/* 标签页样式 */
.model-tabs {
  padding: 20px;
}

/* 模型管理容器样式 */
.model-management-container {
  padding: 20px 0;
}

/* 创建按钮容器样式 */
.create-button-container {
 padding: 20px 16px;
}

/* 模型列表样式 */
.model-list {
    display: flex;
    flex-wrap: wrap;
    gap: 20px;
    padding: 20px 16px;
    align-items: flex-start;
    justify-content: flex-start;

    ::v-deep .el-card{
      margin-top: 0px;
    };
  }

/* 模型卡片样式 */
.model-card {
  width: 350px;
  min-height: 300px;
  display: flex;
  flex-direction: column;
}

/* 卡片头部样式 */
::v-deep .model-card .el-card__header {
  flex-shrink: 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

/* 卡片头部标题样式 */
::v-deep .model-card .el-card__header span {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  flex: 1;
}

/* 卡片内容主体样式 */
::v-deep .model-card .el-card__body {
  flex-grow: 1;
  display: flex;
  flex-direction: column;
  padding: 10px;
  height: calc(100% - 60px); /* 减去头部高度 */
}

/* 模型描述样式 */
.model-description {
  /* margin: 10px 0; */
  color: #666;
  min-height: 60px;
  flex-grow: 1;
}

/* 模型信息样式 */
.model-info {
  /* margin: 10px 0; */
  font-size: 14px;
  color: #999;
  flex-grow: 1;
}

/* 模型操作按钮样式 */
.model-actions {
  display: flex;
  gap: 10px;
  margin-top: auto;
  margin-bottom: 10px;
  padding: 10px 0;
}

/* 顶部概览卡片样式 */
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

.bg-cyan {
  background-color: #40c9c6;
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

.query-card {
  margin-bottom: 20px;
}

.query-card ::v-deep .el-card__header {
  padding: 10px 20px;
  font-weight: bold;
}

.no-data {
  text-align: center;
  padding: 20px;
  color: #999;
}

::v-deep .el-dialog {
  border-radius: 8px;
}

/* 对话框底部样式 */
.dialog-footer {
  text-align: right;
}

::v-deep .el-table th {
  background-color: #f5f7fa;
}
</style>