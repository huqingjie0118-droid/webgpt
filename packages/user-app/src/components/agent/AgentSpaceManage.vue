<!-- 智能体空间管理组件 -->
<!-- 用于管理智能体、Dify智能体和智能体空间的综合性管理界面 -->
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
          <!-- 标签页组件，用于切换不同的管理视图 -->
          <el-tabs v-model="activeTab" @tab-click="handleTabClick" class="agent-tabs">
            <!-- 智能体管理标签页 -->
            <el-tab-pane label="智能体管理" name="management">
              <div class="agent-management-container">
                
                <!-- 创建智能体按钮 -->
                <div class="create-button-container">
                  <el-button type="primary" @click="createAgent">创建智能体</el-button>
                </div>

                <div class="agent-list">
                  <!-- 条件渲染：当没有智能体时显示提示信息 -->
                  <div v-if="agents.length === 0" style="width: 100%; text-align: center; padding: 20px;">
                    暂无智能体数据
                  </div>
                  <!-- 当存在智能体时显示智能体卡片列表 -->
                  <template v-else>
                    <!-- 遍历所有智能体，为每个智能体创建一个卡片 -->
                    <el-card v-for="agent in agents" :key="agent.id" class="agent-card">
                      <!-- 卡片头部，包含智能体名称和操作标签 -->
                      <div slot="header" class="clearfix">
                        <span>{{ agent.name }}</span>
                        <div style="float: right;">
                          <!-- 显示智能体的对话模式标签 -->
                          <el-tag v-if="agent.chat_mode" size="mini" :type="getChatModeType(agent.chat_mode)" style="margin-left: 10px;">
                            {{ getChatModeLabel(agent.chat_mode) }}
                          </el-tag>
                          <!-- 显示智能体是否公开的标签 -->
                          <el-tag v-if="agent.is_public" size="mini" type="success" style="margin-left: 10px;">公开</el-tag>
                          <!-- 编辑按钮 -->
                          <el-button style="margin-left: 10px; padding: 3px 0" type="text" @click="editAgent(agent)">编辑</el-button>
                        </div>
                      </div>
                      <!-- 智能体描述信息 -->
                      <div class="agent-description">
                        <el-tooltip :content="agent.description || '暂无描述'" placement="top" :disabled="!agent.description">
                          <span>{{ agent.description || '暂无描述' }}</span>
                        </el-tooltip>
                      </div>
                      <!-- 智能体详细信息 -->
                      <div class="agent-info">
                        <div>对话模式: {{ getChatModeLabel(agent.chat_mode) }}</div>
                        <!-- 知识库信息，仅在知识库问答模式下显示 -->
                        <div v-if="agent.chat_mode === 'chat_knowledge' && agent.knowledge_space">
                          知识库: {{ formatKnowledgeSpace(agent.knowledge_space) }}
                        </div>
                        <div>温度参数: {{ agent.temperature }}</div>
                        <div>最大Token: {{ agent.max_tokens }}</div>
                        <!-- 密级信息 -->
                        <div v-if="agent.secrecy">密级: {{ getSecrecyText(agent.secrecy) }}</div>
                        <!-- 创建时间 -->
                        <div>创建时间: {{ formatDate(agent.created_at || agent.createdAt) }}</div>
                      </div>
                      <!-- 智能体操作按钮 -->
                      <div class="agent-actions">
                        <el-button type="primary" @click="useAgent(agent)" size="small" >使用</el-button>
                        <!-- 未公开的智能体显示发布按钮 -->
                        <el-button v-if="!agent.is_public" type="warning" @click="publishAgent(agent)" size="small">发布</el-button>
                        <!-- 删除按钮 -->
                        <el-button type="danger" @click="confirmDeleteAgent(agent.id)" size="small">删除</el-button>
                      </div>
                    </el-card>
                  </template>
                </div>
              </div>
            </el-tab-pane>
            
            <!-- Dify智能体管理标签页 -->
            <el-tab-pane label="Dify智能体" name="difyManagement">
              <div class="agent-management-container">
                
                <!-- 注册Dify智能体按钮 -->
                <div class="create-button-container">
                  <el-button type="primary" @click="createDifyAgent">注册Dify智能体</el-button>
                  <el-button type="success" icon="el-icon-connection" @click="openDifyInNewTab">智能体编排平台</el-button>
                </div>
                <div class="agent-list">
                  <!-- 条件渲染：当没有Dify智能体时显示提示信息 -->
                  <div v-if="difyApps.length === 0" style="width: 100%; text-align: center; padding: 20px;">
                    暂无Dify智能体数据
                  </div>
                  <!-- 当存在Dify智能体时显示智能体卡片列表 -->
                  <template v-else>
                    <!-- 遍历所有Dify智能体，为每个智能体创建一个卡片 -->
                    <el-card v-for="agent in difyApps" :key="agent.id" class="agent-card">
                      <!-- 卡片头部，包含智能体名称和操作标签 -->
                      <div slot="header" class="clearfix">
                        <span>{{ agent.name }}</span>
                        <div style="float: right;">
                          <!-- 显示Dify智能体状态标签 -->
                          <el-tag v-if="agent.status" size="mini" :type="getDifyAgentStatusType(agent.status)" style="margin-left: 10px;">
                            {{ getDifyAgentStatusLabel(agent.status) }}
                          </el-tag>
                          <el-tag v-if="agent.is_public" size="mini" type="success" style="margin-left: 10px;">公开</el-tag>
                          <!-- 编辑按钮 -->
                          <el-button style="margin-left: 10px; padding: 3px 0" type="text" @click="editDifyAgent(agent)">编辑</el-button>
                        </div>
                      </div>
                      <!-- 智能体描述信息 -->
                      <div class="agent-description">
                        <el-tooltip :content="agent.description || '暂无描述'" placement="top" :disabled="!agent.description">
                          <span>{{ agent.description || '暂无描述' }}</span>
                        </el-tooltip>
                      </div>
                      <!-- 智能体详细信息 -->
                      <div class="agent-info">
                        <!-- 创建时间 -->
                        <div>创建时间: {{ formatDate(agent.created_at) }}</div>
                        <!-- 密级信息 -->
                        <div v-if="agent.secrecy">密级: {{ getSecrecyText(agent.secrecy) }}</div>
                      </div>
                      <!-- 智能体操作按钮 -->
                      <div class="agent-actions">
                        <el-button type="primary" @click="useDifyAgent(agent)" size="small">使用</el-button>
                        <!-- 未公开的智能体显示发布按钮 -->
                        <el-button v-if="!agent.is_public" type="warning" @click="publishDifyAgent(agent)" size="small">发布</el-button>
                        <!-- 删除按钮 -->
                        <el-button type="danger" @click="confirmDeleteDifyAgent(agent.id)" size="small">删除</el-button>
                      </div>
                    </el-card>
                  </template>
                </div>
              </div>
            </el-tab-pane>
            
            <!-- 智能体空间标签页 -->
            <el-tab-pane label="智能体空间" name="space">
              <div class="agent-space-container">
                <!-- 标签页切换组件，用于切换智能体空间内的不同视图 -->
                <el-tabs v-model="spaceActiveTab" @tab-click="handleSpaceTabClick">
                  <!-- 我的智能体列表 -->
                  <el-tab-pane label="我的智能体" name="myAgents">
                    <div class="agent-list">
                      <!-- 条件渲染：当没有智能体时显示提示信息 -->
                      <div v-if="agents.length === 0" style="width: 100%; text-align: center; padding: 20px;">
                        暂无智能体数据
                      </div>
                      <!-- 当存在智能体时显示智能体卡片列表 -->
                      <template v-else>
                        <!-- 遍历所有智能体，为每个智能体创建一个卡片 -->
                        <el-card v-for="agent in agents" :key="agent.id" class="agent-card">
                          <!-- 卡片头部，包含智能体名称和模型信息 -->
                          <div slot="header" class="clearfix">
                            <span>{{ agent.name }}</span>
                            <!-- 显示智能体模型标签 -->
                            <el-tag v-if="agent.model" size="mini" style="margin-left: 10px;">{{ agent.model }}</el-tag>
                          </div>
                          <!-- 智能体描述信息 -->
                          <div class="agent-description">
                            <el-tooltip :content="agent.description" placement="top" :disabled="!agent.description">
                              <span>{{ agent.description }}</span>
                            </el-tooltip>
                          </div>
                          <!-- 智能体创建时间信息 -->
                          <div class="agent-info" v-if="agent.createdAt">
                            创建时间: {{ formatDate(agent.createdAt) }}
                          </div>
                          <!-- 智能体操作按钮 -->
                          <div class="agent-actions">
                            <el-button type="primary" @click="useAgent(agent)" size="small">使用</el-button>
                          </div>
                        </el-card>
                      </template>
                    </div>
                  </el-tab-pane>
                  
                  <!-- Dify应用列表 -->
                  <el-tab-pane label="Dify应用" name="difyApps">
                    <div class="agent-list">
                      <!-- 遍历所有Dify应用，为每个应用创建一个卡片 -->
                      <el-card v-for="app in difyApps" :key="app.id" class="agent-card">
                        <!-- 卡片头部，包含应用名称和模型信息 -->
                        <div slot="header" class="clearfix">
                          <span>{{ app.name }}</span>
                          <!-- 显示应用模型标签 -->
                          <el-tag v-if="app.model" size="mini" style="margin-left: 10px;">{{ app.model }}</el-tag>
                        </div>
                        <!-- 应用描述信息 -->
                        <div class="agent-description">
                          <el-tooltip :content="app.description" placement="top" :disabled="!app.description">
                            <span>{{ app.description }}</span>
                          </el-tooltip>
                        </div>
                        <!-- 使用按钮 -->
                        <div class="agent-actions">
                          <el-button type="primary" @click="useDifyAgent(app)" size="small">使用</el-button>
                        </div>
                      </el-card>
                    </div>
                  </el-tab-pane>
                </el-tabs>
              </div>
            </el-tab-pane>
          </el-tabs>
        </div>
      </template>
    </base-layout>

    <!-- 创建/编辑智能体表单对话框 -->
    <el-dialog :title="dialogTitle" :visible.sync="dialogVisible" width="60%" @close="resetForm">
      <!-- 智能体表单 -->
      <el-form :model="currentAgent" label-width="120px" ref="agentForm">
        <!-- 智能体名称输入项 -->
        <el-form-item label="名称" prop="name" :rules="[{ required: true, message: '请输入名称', trigger: 'blur' }]">
          <el-input v-model="currentAgent.name" placeholder="请输入智能体名称"></el-input>
        </el-form-item>
        
        <!-- 智能体描述输入项 -->
        <el-form-item label="描述" prop="description">
          <el-input type="textarea" v-model="currentAgent.description" placeholder="请输入智能体描述" :rows="3"></el-input>
        </el-form-item>
        
        <!-- 系统提示词输入项 -->
        <el-form-item label="系统提示词" prop="prompt">
          <el-input type="textarea" v-model="currentAgent.prompt" placeholder="请输入系统提示词，用于指导智能体的行为" :rows="4"></el-input>
        </el-form-item>
        
        <!-- 对话模式选择项 -->
        <el-form-item label="对话模式" prop="chat_mode" :rules="[{ required: true, message: '请选择对话模式', trigger: 'change' }]">
          <el-select v-model="currentAgent.chat_mode" placeholder="请选择对话模式">
            <el-option label="普通对话" value="chat_normal"></el-option>
            <el-option label="知识库问答" value="chat_knowledge"></el-option>
            <el-option label="文档问答" value="chat_document"></el-option>
            <el-option label="数据库查询" value="chat_with_db_execute"></el-option>
          </el-select>
        </el-form-item>
        
        <!-- 温度参数滑块 -->
        <el-form-item label="温度参数" prop="temperature">
          <el-slider v-model="currentAgent.temperature" :min="0" :max="2" :step="0.1" show-tooltip></el-slider>
          <span style="font-size: 12px; color: #999;">控制回答的随机性，值越小回答越确定</span>
        </el-form-item>
        
        <!-- 最大Token数输入项 -->
        <el-form-item label="最大Token数" prop="max_tokens">
          <el-input-number v-model="currentAgent.max_tokens" :min="100" :max="8000" placeholder="2000"></el-input-number>
          <span style="font-size: 12px; color: #999; margin-left: 10px;">限制回答的长度</span>
        </el-form-item>
        
        <!-- 知识空间选择项 -->
        <el-form-item 
          label="知识空间" 
          prop="knowledge_space"
          :rules="knowledgeSpaceRules">
          <!-- 知识库问答模式下显示多选下拉框 -->
          <el-select 
            v-if="currentAgent.chat_mode === 'chat_knowledge'"
            v-model="currentAgent.knowledge_space" 
            placeholder="请选择一个或多个知识库"
            @focus="loadKnowledgeList"
            multiple
            collapse-tags
            clearable>
            <el-option
              :style="{ maxWidth: 300 + 'px' }"
              :title="item.label"
              v-for="item in knowledgeList"
              :key="item.value"
              :label="item.label"
              :value="item.value">
            </el-option>
          </el-select>
          <!-- 其他模式下显示只读输入框 -->
          <el-input 
            v-else
            v-model="currentAgent.knowledge_space" 
            placeholder="选择关联的知识空间（可选）"
            readonly>
          </el-input>
          <!-- 知识库问答模式下的提示信息 -->
          <span v-if="currentAgent.chat_mode === 'chat_knowledge'" style="font-size: 12px; color: #999;">
            选择知识库问答模式时必须选择知识库
          </span>
        </el-form-item>
        
        <!-- 密级选择项 -->
        <el-form-item label="密级" prop="secrecy">
          <el-select v-model="currentAgent.secrecy" placeholder="请选择密级">
            <el-option 
              v-for="grade in resourceGradeOptions" 
              :key="grade.code" 
              :label="grade.text" 
              :value="grade.code">
            </el-option>
          </el-select>
        </el-form-item>
        
        <!-- 是否公开发布开关 -->
        <el-form-item label="是否公开发布">
          <el-switch v-model="currentAgent.is_public" active-text="公开" inactive-text="私有"></el-switch>
        </el-form-item>
        
        <!-- 备注输入项 -->
        <el-form-item label="备注" prop="remark">
          <el-input type="textarea" v-model="currentAgent.remark" placeholder="其他备注信息" :rows="2"></el-input>
        </el-form-item>
      </el-form>
      <!-- 对话框底部按钮 -->
      <span slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="saveAgent" :loading="loading">{{ loading ? '保存中...' : '确 定' }}</el-button>
      </span>
    </el-dialog>
    
    <!-- 注册/编辑Dify智能体对话框 -->
    <el-dialog :title="difyDialogTitle" :visible.sync="difyDialogVisible" width="60%" @close="resetDifyForm">
      <!-- Dify智能体表单 -->
      <el-form :model="currentDifyAgent" label-width="120px" ref="difyAgentForm">
        <!-- 智能体名称输入项 -->
        <el-form-item label="名称" prop="name" :rules="[{ required: true, message: '请输入名称', trigger: 'blur' }]">
          <el-input v-model="currentDifyAgent.name" placeholder="请输入Dify智能体名称"></el-input>
        </el-form-item>
        
        <!-- 智能体描述输入项 -->
        <el-form-item label="描述" prop="description">
          <el-input type="textarea" v-model="currentDifyAgent.description" placeholder="请输入Dify智能体描述" :rows="3"></el-input>
        </el-form-item>
        
        <!-- API Key输入项 -->
        <el-form-item label="API Key" prop="api_key" :rules="[{ required: true, message: '请输入API Key', trigger: 'blur' }]">
          <el-input v-model="currentDifyAgent.api_key" placeholder="请输入Dify API Key" show-password></el-input>
        </el-form-item>
        
        <!-- Base URL输入项 -->
        <el-form-item label="Base URL" prop="api_base_url" :rules="[{ required: true, message: '请输入Base URL', trigger: 'blur' }]">
          <div style="display: flex; align-items: center; gap: 10px;">
            <el-input v-model="currentDifyAgent.api_base_url" placeholder="http://127.0.0.1/v1" style="flex: 1;"></el-input>
            <el-button type="primary" @click="getAgentInfo" :loading="gettingAgentInfo" size="small">
              {{ gettingAgentInfo ? '获取中...' : '获取智能体信息' }}
            </el-button>
          </div>
        </el-form-item>
        
        <!-- 密级选择项 -->
        <el-form-item label="密级" prop="secrecy">
          <el-select v-model="currentDifyAgent.secrecy" placeholder="请选择密级">
            <el-option 
              v-for="grade in resourceGradeOptions" 
              :key="grade.code" 
              :label="grade.text" 
              :value="grade.code">
            </el-option>
          </el-select>
        </el-form-item>
        
        <!-- 是否公开发布开关 -->
        <el-form-item label="是否公开发布">
          <el-switch v-model="currentDifyAgent.is_public" active-text="公开" inactive-text="私有"></el-switch>
        </el-form-item>
        
        <!-- 可见角色输入项 -->
        <!-- <el-form-item label="可见角色" prop="review_role">
          <el-input v-model="currentDifyAgent.review_role" placeholder="设置可见角色范围（可选）"></el-input>
        </el-form-item> -->
      </el-form>
      <!-- 对话框底部按钮 -->
      <span slot="footer" class="dialog-footer">
        <el-button @click="difyDialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="saveDifyAgent" :loading="loading">{{ loading ? '保存中...' : '确 定' }}</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<!-- 组件逻辑脚本 -->
<script>
// 导入Vuex的mapState和mapActions辅助函数
import { mapState, mapActions } from 'vuex';
// 导入基础布局组件
import BaseLayout from '@/components/common/BaseLayout'
// 导入获取密级选项的API
import { getAllResourceGrade } from '@shared/api/System/Secrecy'
// 导入获取知识库列表的请求方法
import { chatKnowledge_list } from '@shared/request/requestChat'
// 导入Dify API类
import { createDifyApiInstance } from '@shared/api/DifyClient/index.js'

export default {
  // 组件名称
  name: 'AgentSpaceManage',
  // 注册组件
  components: {
    BaseLayout
  },
  // 组件数据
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
      // 加载状态
      loading: false,
      // 激活的标签页名称
      activeTab: localStorage.getItem('agentSpaceManageActiveTab') || 'management', // 从localStorage获取上次选择的标签页，默认为management
      // 智能体空间内的默认标签页
      spaceActiveTab: localStorage.getItem('agentSpaceInnerActiveTab') || 'myAgents', 
      // 智能体对话框可见性
      dialogVisible: false,
      // 对话框标题
      dialogTitle: '',
      // 当前编辑的智能体数据
      currentAgent: {
        id: '',
        name: '',
        description: '',
        prompt: '',
        chat_mode: 'chat_normal',
        temperature: 0.7,
        max_tokens: 2000,
        knowledge_space: '',
        review_role: '',
        secrecy: '',
        is_public: false,
        remark: ''
      },
      // 用户信息
      userInfo: {},
      
      // Dify智能体对话框可见性
      difyDialogVisible: false,
      // Dify对话框标题
      difyDialogTitle: '',
      // 当前编辑的Dify智能体数据
      currentDifyAgent: {
        id: '',
        name: '',
        description: '',
        api_key: '',
        api_base_url: 'http://127.0.0.1/v1',
        created_by: '',
        is_public: false,
        review_role: '',
        secrecy: '',
        mode: ''
      },

      // 获取智能体信息的加载状态
      gettingAgentInfo: false,

      // Dify 平台 URL
      difyUrl: window.project?.difyUrl || 'http://192.168.3.141:80',


      // 密级选项
      resourceGradeOptions: [],
      
      // 知识库列表
      knowledgeList: []
    }
  },
  // 计算属性
  computed: {
    // 映射agent模块的状态
    ...mapState('agent', ['agents', 'difyApps', 'backendDifyApps']),
    
    // 知识空间验证规则
    knowledgeSpaceRules() {
      return this.currentAgent.chat_mode === 'chat_knowledge' 
        ? [{ required: true, message: '知识库问答模式下必须选择知识库', trigger: 'change' }] 
        : [];
    }
  },
  // 监听器
  watch: {
    // 监听对话模式变化
    'currentAgent.chat_mode'(newMode, oldMode) {
      // 当从知识库问答模式切换到其他模式时，清空知识空间
      if (oldMode === 'chat_knowledge' && newMode !== 'chat_knowledge') {
        this.currentAgent.knowledge_space = '';
      }
      // 当切换到知识库问答模式时，确保knowledge_space是数组格式
      if (newMode === 'chat_knowledge') {
        if (!Array.isArray(this.currentAgent.knowledge_space)) {
          this.currentAgent.knowledge_space = [];
        }
        // 如果还没有知识空间数据则加载
        if (this.knowledgeList.length === 0) {
          this.loadKnowledgeList();
        }
      }
    }
  },
  // 组件创建时的钩子函数
  created() {
    this.loadAgents();
    // 加载Dify应用
    this.loadDifyApps();
    // 加载密级选项
    this.loadResourceGradeOptions();
    // 预加载知识库列表（用于显示现有智能体的知识库信息）
    this.loadKnowledgeList();
    
    // 获取用户信息
    this.userInfo = JSON.parse(localStorage.getItem('userInfo')) || {};

  },
  // 组件方法
  methods: {
    // 映射agent模块的actions
    ...mapActions('agent', [
      'fetchAgents', 
      'addAgent', 
      'updateAgent', 
      'deleteAgentAction',  // 重命名以避免冲突
      'fetchDifyApps', 
      'fetchBackendDifyApps', 
      'initDifyClient',
      'fetchDifyAgents',
      'addDifyAgent',  // 重命名以避免冲突
      'updateDifyAgent',
      'deleteDifyAgent'
    ]),
    
    
    // 加载智能体列表
    async loadAgents() {
      this.loading = true;
      try {
        await this.fetchAgents();

      } catch (error) {
        console.error('获取智能体列表失败:', error);
        this.$message.error('获取智能体列表失败: ' + (error.message || '未知错误'));
      } finally {
        this.loading = false;
      }
    },
    
    // 加载Dify应用列表
    async loadDifyApps() {
      try {
        await this.fetchDifyApps();
      } catch (error) {
        console.error('获取Dify应用列表失败:', error);
        // 不显示错误消息，因为Dify可能未配置
      } finally {
        this.loading = false;
      }
    },
    
    
    // 加载密级选项
    async loadResourceGradeOptions() {
      try {
        const response = await getAllResourceGrade();
        if (response.data && response.data.success) {
          this.resourceGradeOptions = response.data.results || [];
        }
      } catch (error) {
        console.error('获取密级选项失败:', error);
        // 如果API调用失败，使用默认选项
        this.resourceGradeOptions = [
          { code: 'public', text: '公开' },
          { code: 'internal', text: '内部' },
          { code: 'secret', text: '机密' }
        ];
      }
      
      // 设置默认密级值
      if (this.resourceGradeOptions.length > 0 && !this.currentAgent.secrecy) {
        this.currentAgent.secrecy = this.resourceGradeOptions[0].code;
      }
    },
    
    // 获取默认密级
    getDefaultSecrecy() {
      // 优先使用第一个选项，如果没有则使用'public'
      return this.resourceGradeOptions.length > 0 ? this.resourceGradeOptions[0].code : 'public';
    },
    
    // 根据密级代码获取密级文本
    getSecrecyText(secrecyCode) {
      const grade = this.resourceGradeOptions.find(g => g.code === secrecyCode);
      return grade ? grade.text : secrecyCode;
    },
    
    // 加载知识库列表
    async loadKnowledgeList() {
      try {
        // 如果已经加载过且有数据，直接使用store中的数据
        if (this.$store.state.knowledge && this.$store.state.knowledge.length > 0) {
          this.knowledgeList = this.$store.state.knowledge;
          return;
        }
        
        // 调用API获取知识库列表
        const res = await chatKnowledge_list('chat_knowledge');
        if (res.data && res.data.data) {
          const knowledgeList = [];
          for (let key in res.data.data) {
            knowledgeList.push({ label: key, value: res.data.data[key] });
          }
          this.knowledgeList = knowledgeList;
          // 同时更新store中的知识库数据
          this.$store.commit('SAVE_KNOWLEDGE', knowledgeList);
        }
      } catch (error) {
        console.error('获取知识库列表失败:', error);
        this.$message.error('获取知识库列表失败: ' + (error.message || '未知错误'));
      }
    },
    
    // 格式化知识库显示文本
    formatKnowledgeSpace(knowledgeSpace) {
      if (!knowledgeSpace) return '未设置';
      
      if (Array.isArray(knowledgeSpace)) {
        // 如果是数组，显示知识库名称
        const knowledgeNames = knowledgeSpace.map(value => {
          const knowledge = this.knowledgeList.find(k => k.value === value);
          return knowledge ? knowledge.label : value;
        });
        return knowledgeNames.join(', ');
      } else if (typeof knowledgeSpace === 'string') {
        // 如果是字符串（可能是逗号分隔的），分割后显示名称
        const knowledgeValues = knowledgeSpace.split(',').filter(v => v.trim());
        const knowledgeNames = knowledgeValues.map(value => {
          const knowledge = this.knowledgeList.find(k => k.value === value.trim());
          return knowledge ? knowledge.label : value.trim();
        });
        return knowledgeNames.join(', ');
      }
      
      return knowledgeSpace;
    },
    
    // 处理标签页点击事件
    handleTabClick(tab) {
      // 保存当前选择的标签页到localStorage
      localStorage.setItem('agentSpaceManageActiveTab', tab.name);
      
      // 切换标签页时的处理
      console.log('切换到标签页:', tab.name);
      // 如果切换到Dify智能体管理标签页，加载数据
      if (tab.name === 'difyManagement' && this.difyApps.length === 0) {
        this.loadDifyApps();
      }
    },
    
    // 处理智能体空间标签页点击事件
    handleSpaceTabClick(tab) {
      // 保存当前选择的内部标签页到localStorage
      localStorage.setItem('agentSpaceInnerActiveTab', tab.name);
      
      // 切换智能体空间内的标签页时的处理
      if (tab.name === 'difyApps' && this.difyApps.length === 0) {
        this.loadDifyApps();
      }
    },
    
    // 创建智能体
    createAgent() {
      this.dialogTitle = '创建智能体'
      this.currentAgent = {
        id: '',
        name: '',
        description: '',
        prompt: '',
        chat_mode: 'chat_normal',
        temperature: 0.7,
        max_tokens: 2000,
        knowledge_space: '', // 默认为空字符串，在选择知识库问答模式时会转换为数组
        review_role: '',
        secrecy: this.getDefaultSecrecy(),
        is_public: false,
        remark: ''
      }
      this.dialogVisible = true
    },
    
    // 编辑智能体
    editAgent(agent) {
      this.dialogTitle = '编辑智能体'
      
      // 处理知识库数据回显
      let knowledgeSpace = agent.knowledge_space;
      if (typeof knowledgeSpace === 'string' && knowledgeSpace) {
        // 如果是字符串，转换为数组以供多选组件使用
        knowledgeSpace = knowledgeSpace.split(',').map(v => v.trim()).filter(v => v);
      } else if (!knowledgeSpace) {
        knowledgeSpace = agent.chat_mode === 'chat_knowledge' ? [] : '';
      }
      
      this.currentAgent = { 
        ...agent,
        knowledge_space: knowledgeSpace
      }
      this.dialogVisible = true
    },
    
    // 重置智能体表单
    resetForm() {
      this.currentAgent = {
        id: '',
        name: '',
        description: '',
        prompt: '',
        chat_mode: 'chat_normal',
        temperature: 0.7,
        max_tokens: 2000,
        knowledge_space: '', // 默认为空字符串，在选择知识库问答模式时会转换为数组
        review_role: '',
        secrecy: this.getDefaultSecrecy(),
        is_public: false,
        remark: ''
      }
    },
    
    // 保存智能体
    saveAgent() {
      console.log('开始保存智能体');
      
      // 检查表单引用是否存在
      if (!this.$refs.agentForm) {
        console.error('表单引用不存在');
        this.$message.error('表单初始化失败，请重新打开对话框');
        return;
      }
      
      this.$refs.agentForm.validate(async (valid) => {
        if (valid) {
          this.loading = true;
          try {
            if (this.currentAgent.id) {
              // 更新智能体
              await this.updateAgent({ 
                id: this.currentAgent.id, 
                agentData: this.currentAgent 
              });
              this.$message.success('更新成功');
            } else {
              // 创建智能体
              await this.addAgent(this.currentAgent);
              this.$message.success('创建成功');
            }
            this.dialogVisible = false;
            // 重新加载数据
            await this.loadAgents();
          } catch (error) {
            console.error('保存智能体失败:', error);
            this.$message.error('保存智能体失败: ' + (error.message || '未知错误'));
          } finally {
            this.loading = false;
          }
        } else {
          console.log('表单验证失败');
          this.$message.warning('请检查表单填写是否正确');
        }
      });
    },
    
    // 确认删除智能体
    confirmDeleteAgent(agentId) {
      this.$confirm('确认删除该智能体吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        this.loading = true;
        try {
          await this.deleteAgentAction(agentId);  // 使用重命名后的action
          this.$message.success('删除成功');
          // 重新加载数据
          await this.loadAgents();
        } catch (error) {
          console.error('删除智能体失败:', error);
          this.$message.error('删除智能体失败: ' + (error.message || '未知错误'));
        } finally {
          this.loading = false;
        }
      }).catch(() => {
        this.$message.info('已取消删除');
      });
    },
    
    // 使用智能体
    useAgent(agent) {
      // 数据验证
      if (!agent || !agent.id) {
        this.$message.error('智能体数据无效');
        return;
      }

      // 使用智能体的逻辑
      console.log('使用智能体:', agent);

      // 将智能体完整配置存储到 Vuex,避免通过 URL 传递敏感信息
      this.$store.commit('SAVE_CURRENT_AGENT', {
        id: agent.id,
        name: agent.name,
        prompt: agent.prompt,
        temperature: agent.temperature,
        max_tokens: agent.max_tokens,
        chat_mode: agent.chat_mode,
        knowledge_space: agent.knowledge_space
      });

      // 设置对话模式
      this.$store.commit('SAVE_CHAT_MODE', agent.chat_mode || 'chat_normal');
      this.$store.commit('SAVE_CUSTOM_MODE', agent.id);

      // 只传递必要的 ID 和名称,其他配置从 Vuex 获取
      this.$router.push({
        path: '/chatWindow',
        query: {
          agentId: agent.id,
          agentName: agent.name
        }
      });
    },
    
    // 格式化日期
    formatDate(dateString) {
      if (!dateString) return '';
      const date = new Date(dateString);
      return date.toLocaleString('zh-CN');
    },
    
    // 获取对话模式标签
    getChatModeLabel(chatMode) {
      const labels = {
        'chat_normal': '普通对话',
        'chat_knowledge': '知识库问答',
        'chat_document': '文档问答',
        'chat_with_db_execute': '数据库查询'
      }
      return labels[chatMode] || chatMode
    },
    
    // 获取对话模式标签类型
    getChatModeType(chatMode) {
      const types = {
        'chat_normal': 'primary',
        'chat_knowledge': 'success',
        'chat_doccument': 'info',
        'chat_with_db_execute': 'warning'
      }
      return types[chatMode] || ''
    },
    
    // 发布智能体为公共智能体
    publishAgent(agent) {
      this.$confirm('确认发布该智能体为公共智能体吗？发布后其他用户也可以使用。', '发布确认', {
        confirmButtonText: '确定发布',
        cancelButtonText: '取消',
        type: 'info'
      }).then(async () => {
        this.loading = true;
        try {
          await this.updateAgent({ 
            id: agent.id, 
            agentData: { ...agent, is_public: true } 
          });
          this.$message.success('发布成功');
          // 重新加载数据
          await this.loadAgents();
        } catch (error) {
          console.error('发布智能体失败:', error);
          this.$message.error('发布智能体失败: ' + (error.message || '未知错误'));
        } finally {
          this.loading = false;
        }
      }).catch(() => {
        this.$message.info('已取消发布');
      });
    },
    
    // 遮蔽API Key显示
    maskApiKey(apiKey) {
      if (!apiKey) return '';
      if (apiKey.length <= 8) return apiKey;
      return apiKey.substring(0, 4) + '****' + apiKey.substring(apiKey.length - 4);
    },
    

    

    
    // 导航方法
    logout() {
      localStorage.clear();
      this.$router.push('/login');
    },

    goBack() {
      this.$router.go(-1);
    },

    goToTransit() {
      this.$router.push('/Transit');
    },
    
    // 注册Dify智能体
    createDifyAgent() {
      this.difyDialogTitle = '注册Dify智能体';
      this.currentDifyAgent = {
        id: '',
        name: '',
        description: '',
        api_key: '',
        api_base_url: 'http://127.0.0.1/v1',
        created_by: String(this.userInfo.id) || 'current_user',
        is_public: false,
        review_role: '',
        secrecy: this.getDefaultSecrecy(),
        mode: ''
      };
      this.difyDialogVisible = true;
    },
    
    // 编辑Dify智能体
    editDifyAgent(agent) {
      this.difyDialogTitle = '编辑Dify智能体';
      this.currentDifyAgent = { ...agent };
      this.difyDialogVisible = true;
    },
    
    // 保存Dify智能体
    saveDifyAgent() {
      this.$refs.difyAgentForm.validate(async (valid) => {
        if (valid) {
          this.loading = true;
          try {
            if (this.currentDifyAgent.id) {
              // 更新Dify智能体
              await this.updateDifyAgent({ 
                id: this.currentDifyAgent.id, 
                agentData: this.currentDifyAgent 
              });
              this.$message.success('更新成功');
            } else {
              // 注册Dify智能体
              await this.addDifyAgent(this.currentDifyAgent);
              this.$message.success('创建成功');
            }
            this.difyDialogVisible = false;
            // 重新加载数据
            await this.loadDifyApps();
          } catch (error) {
            console.error('保存Dify智能体失败:', error);
            this.$message.error('保存Dify智能体失败: ' + (error.message || '未知错误'));
          } finally {
            this.loading = false;
          }
        } else {
          console.log('表单验证失败');
          this.$message.warning('请检查表单填写是否正确');
        }
      });
    },
    
    // 确认删除Dify智能体
    confirmDeleteDifyAgent(agentId) {
      this.$confirm('确认删除该Dify智能体吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        this.loading = true;
        try {
          await this.deleteDifyAgent(agentId);
          this.$message.success('删除成功');
          // 重新加载数据
          await this.loadDifyApps();
        } catch (error) {
          console.error('删除Dify智能体失败:', error);
          this.$message.error('删除Dify智能体失败: ' + (error.message || '未知错误'));
        } finally {
          this.loading = false;
        }
      }).catch(() => {
        this.$message.info('已取消删除');
      });
    },
    
    // 使用Dify智能体
    useDifyAgent(agent) {
      // 数据验证
      if (!agent || !agent.id) {
        this.$message.error('Dify智能体数据无效');
        return;
      }
      
      // 验证必要的Dify配置
      if (!agent.api_base_url || !agent.api_key) {
        this.$message.error('Dify智能体配置不完整，缺少API地址或密钥');
        return;
      }
      
      console.log('使用Dify智能体:', agent);
      
      // 保存当前Dify应用配置到Vuex
      this.$store.commit('agent/SET_CURRENT_DIFY_APP', agent);
      
      
      // 根据mode决定跳转到对话窗口还是工作流窗口
      const targetPath = agent.mode === 'workflow' ? '/difyWorkflow' : '/difyChat';
      this.$router.push({
        path: targetPath,
        query: {
          appId: agent.id,
          appName: agent.name,
          apiBase: agent.api_base_url,
          apiKey: agent.api_key,
          user: agent.created_by || 'default-user',
          mode: agent.mode || 'chat'
        }
      });
      
      this.$message.success(`正在启动与 ${agent.name} 的对话`);
    },
    
    // 发布Dify智能体为公共智能体
    publishDifyAgent(agent) {
      this.$confirm('确认发布该Dify智能体为公共智能体吗？发布后其他用户也可以使用。', '发布确认', {
        confirmButtonText: '确定发布',
        cancelButtonText: '取消',
        type: 'info'
      }).then(async () => {
        this.loading = true;
        try {
          await this.updateDifyAgent({ 
            id: agent.id, 
            agentData: { ...agent, is_public: true } 
          });
          this.$message.success('发布成功');
          // 重新加载数据
          await this.loadDifyApps();
        } catch (error) {
          console.error('发布Dify智能体失败:', error);
          this.$message.error('发布Dify智能体失败: ' + (error.message || '未知错误'));
        } finally {
          this.loading = false;
        }
      }).catch(() => {
        this.$message.info('已取消发布');
      });
    },
    
    // 获取Dify智能体状态标签
    getDifyAgentStatusLabel(status) {
      const labels = {
        'active': '活跃',
        'inactive': '停用',
        'pending': '待审核'
      };
      return labels[status] || status;
    },
    
    // 获取Dify智能体状态标签类型
    getDifyAgentStatusType(status) {
      const types = {
        'active': 'success',
        'inactive': 'danger',
        'pending': 'warning'
      };
      return types[status] || '';
    },
    
    // 重置Dify智能体表单
    resetDifyForm() {
      this.currentDifyAgent = {
        id: '',
        name: '',
        description: '',
        api_key: '',
        api_base_url: 'http://127.0.0.1/v1',
        created_by: String(this.userInfo.id) || 'current_user',
        is_public: false,
        review_role: '',
        secrecy: this.getDefaultSecrecy(),
        mode: ''
      };
      this.gettingAgentInfo = false;
    },

    // 获取智能体信息
    async getAgentInfo() {
      // 验证必需字段
      if (!this.currentDifyAgent.api_key || !this.currentDifyAgent.api_base_url) {
        this.$message.warning('请先输入API Key和Base URL');
        return;
      }

      this.gettingAgentInfo = true;
      try {
        // 创建Dify API实例
        const difyApi = createDifyApiInstance({
          apiKey: this.currentDifyAgent.api_key,
          apiBase: this.currentDifyAgent.api_base_url,
          user: String(this.userInfo.id) || 'current_user'
        });

        // 调用getAppInfo接口获取智能体信息
        const appInfo = await difyApi.getAppInfo();
        
        console.log('获取到的智能体信息:', appInfo);

        // 根据返回的数据自动填充表单
        if (appInfo && appInfo.name) {
          this.currentDifyAgent.name = appInfo.name;
        }
        if (appInfo && appInfo.description) {
          this.currentDifyAgent.description = appInfo.description;
        }
        if (appInfo && appInfo.mode) {
          this.currentDifyAgent.mode = appInfo.mode;
        }

        this.$message.success('智能体信息获取成功');
      } catch (error) {
        console.error('获取智能体信息失败:', error);
        this.$message.error('获取智能体信息失败: ' + (error.message || error.response?.data?.message || '网络错误'));
      } finally {
        this.gettingAgentInfo = false;
      }
    },

    // 在新窗口打开 Dify
    openDifyInNewTab() {
      window.open(this.difyUrl, '_blank');
      this.$message.success('已在新窗口打开 Dify 平台');
    },
  }
}
</script>

<!-- 组件样式 -->
<style lang="scss" scoped>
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
      background: url(../../assets/transit/arrowDown.svg) no-repeat left top/100% 100%;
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
.agent-tabs {
  padding: 20px;
}

/* 智能体管理容器和智能体空间容器样式 */
.agent-management-container,
.agent-space-container {
  padding: 20px 0;
}

/* 智能体列表样式 */
.agent-list {
    display: flex;
    flex-wrap: wrap;
    gap: 20px;
    padding: 20px 16px;
    align-items: flex-start;
    justify-content: flex-start;
    ::v-deep .el-card{
      margin-top: 0px;
    }
  }

/* 智能体卡片样式 */
.agent-card {
  width: 350px;
  height: 300px;
  display: flex;
  flex-direction: column;
}

/* 卡片头部样式 */
::v-deep .agent-card .el-card__header {
  flex-shrink: 0;
}

/* 卡片内容主体样式 */
::v-deep .agent-card .el-card__body {
  flex-grow: 1;
  display: flex;
  flex-direction: column;
  padding: 10px;
}

/* 智能体描述样式 */
.agent-description {
  // margin: 10px 0;
  color: #666;
  min-height: 60px;
  flex-grow: 1;
}

.agent-description span {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
  line-height: 1.5;
  word-break: break-word;
}

/* 智能体信息样式 */
.agent-info {
  // margin: 10px 0;
  font-size: 14px;
  color: #999;
  flex-grow: 1;
}

/* 智能体模型信息样式 */
.agent-model {
  // margin: 5px 0;
  font-size: 12px;
  color: #999;
}

/* 智能体操作按钮样式 */
.agent-actions {
  display: flex;
  gap: 10px;
  margin-top: auto;
  margin-bottom: 10px;
  padding: 10px 0;
}

/* 创建按钮容器样式 */
.create-button-container {
 padding: 20px 16px;
}

/* 对话框底部样式 */
.dialog-footer {
  text-align: right;
}
</style>