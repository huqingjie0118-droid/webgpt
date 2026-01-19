/*
 * @description: 智能体状态管理模块
 */
import { 
  getAgentList, 
  addAgent as addAgentAPI, 
  updateAgent as updateAgentAPI, 
  deleteAgent as deleteAgentAPI, 
  getAgentDetail,
  updateAgentStatus,
  getUserAgents,
  searchAgents,
  getDifyList,
  registerDify,
  updateDify,
  deleteDify,
  getDifyDetail
} from '@shared/api/Agent';

const getDefaultState = () => {
  return {
    agents: [],
    currentAgent: null,
    agentSessions: [],
    currentSession: null,
    difyApps: [], // Dify应用列表
    difyClient: null, // Dify客户端实例
    currentDifyApp: null // 当前使用的Dify应用
  };
};

const state = getDefaultState();

const getters = {
  agents: (state) => state.agents,
  currentAgent: (state) => state.currentAgent,
  agentSessions: (state) => state.agentSessions,
  currentSession: (state) => state.currentSession,
  difyApps: (state) => state.difyApps,
  backendDifyApps: (state) => state.backendDifyApps,
  difyClient: (state) => state.difyClient,
  currentDifyApp: (state) => state.currentDifyApp,
  // 根据ID获取智能体
  getAgentById: (state) => (id) => {
    return state.agents.find(agent => agent.id === id || agent.id === parseInt(id));
  }
};

const mutations = {
  SET_AGENTS(state, agents) {
    state.agents = agents;
  },
  SET_CURRENT_AGENT(state, agent) {
    state.currentAgent = agent;
  },
  SET_AGENT_SESSIONS(state, sessions) {
    state.agentSessions = sessions;
  },
  SET_CURRENT_SESSION(state, session) {
    state.currentSession = session;
  },
  SET_DIFY_APPS(state, apps) {
    state.difyApps = apps;
  },
  SET_BACKEND_DIFY_APPS(state, apps) {
    state.backendDifyApps = apps;
  },
  SET_DIFY_CLIENT(state, client) {
    state.difyClient = client;
  },
  SET_CURRENT_DIFY_APP(state, app) {
    state.currentDifyApp = app;
  },
  RESET_STATE(state) {
    Object.assign(state, getDefaultState());
  }
};

const actions = {
  // 获取智能体列表
  async fetchAgents({ commit }) {
    try {
      // 获取当前用户的智能体列表
      const userInfo = JSON.parse(localStorage.getItem('userInfo')) || {};
      const params = {
        created_by: String(userInfo.id),
      };
      const response = await getAgentList(params);
      // 正确处理嵌套的数据结构
      const data = response.data && response.data.success ? response.data.data.data : response.data || response;
      commit('SET_AGENTS', Array.isArray(data) ? data : []);
      return response;
    } catch (error) {
      console.error('获取智能体列表失败:', error);
      commit('SET_AGENTS', []); // 设置空数组避免组件报错
      throw error;
    }
  },
  
  // 创建智能体
  async addAgent({ commit, dispatch }, agentData) {
    try {
      // 添加创建者信息
      const userInfo = JSON.parse(localStorage.getItem('userInfo')) || {};
      
      // 处理知识空间数据格式 - 后端期望字符串，前端可能传入数组
      let knowledgeSpace = agentData.knowledge_space;
      if (Array.isArray(knowledgeSpace)) {
        // 如果是数组，转换为逗号分隔的字符串
        knowledgeSpace = knowledgeSpace.length > 0 ? knowledgeSpace.join(',') : null;
      } else if (!knowledgeSpace) {
        knowledgeSpace = null;
      }
      
      const requestData = {
        name: agentData.name, // 必填
        description: agentData.description || null,
        prompt: agentData.prompt || null,
        chat_mode: agentData.chat_mode || 'chat_normal', // 必填
        temperature: agentData.temperature || 0.7,
        max_tokens: agentData.max_tokens || 2000,
        created_by: String(userInfo.id) || 'current_user', // 必填
        review_role: agentData.review_role || null,
        secrecy: agentData.secrecy || null,
        remark: agentData.remark || null,
        knowledge_space: knowledgeSpace,
        is_public: agentData.is_public || false
      };
      
      const response = await addAgentAPI(requestData);
      
      // 重新获取智能体列表以确保状态同步
      await dispatch('fetchAgents');
      
      return response;
    } catch (error) {
      console.error('创建智能体失败:', error);
      console.error('错误详情:', error.response?.data);
      throw error;
    }
  },
  
  // 更新智能体
  async updateAgent({ commit, dispatch }, { id, agentData }) {
    try {
      // 处理知识空间数据格式 - 后端期望字符串，前端可能传入数组
      let knowledgeSpace = agentData.knowledge_space;
      if (Array.isArray(knowledgeSpace)) {
        // 如果是数组，转换为逗号分隔的字符串
        knowledgeSpace = knowledgeSpace.length > 0 ? knowledgeSpace.join(',') : null;
      } else if (!knowledgeSpace) {
        knowledgeSpace = null;
      }
      
      const requestData = {
        id: id, // 添加id字段
        name: agentData.name,
        description: agentData.description || null,
        prompt: agentData.prompt || null,
        chat_mode: agentData.chat_mode || 'chat_normal',
        temperature: agentData.temperature || 0.7,
        max_tokens: agentData.max_tokens || 2000,
        review_role: agentData.review_role || null,
        secrecy: agentData.secrecy || null,
        remark: agentData.remark || null,
        knowledge_space: knowledgeSpace,
        is_public: agentData.is_public || false
      };
      
      const response = await updateAgentAPI(id, requestData);
      
      // 重新获取智能体列表以确保状态同步
      await dispatch('fetchAgents');
      
      return response;
    } catch (error) {
      console.error('更新智能体失败:', error);
      console.error('错误详情:', error.response?.data);
      throw error;
    }
  },
  
  // 删除智能体
  async deleteAgentAction({ commit, dispatch }, id) {
    try {
      const response = await deleteAgentAPI(id);
      // 重新获取智能体列表以确保状态同步
      await dispatch('fetchAgents');
      return response;
    } catch (error) {
      console.error('删除智能体失败:', error);
      throw error;
    }
  },
  
  // 更新智能体状态
  async updateAgentStatus({ commit, dispatch }, { id, status }) {
    try {
      const response = await updateAgentStatus(id, status);
      // 重新获取智能体列表以确保状态同步
      await dispatch('fetchAgents');
      return response;
    } catch (error) {
      console.error('更新智能体状态失败:', error);
      throw error;
    }
  },
  
  // 获取智能体详情
  async getAgentDetail({ commit }, id) {
    try {
      const response = await getAgentDetail(id);
      const data = response.data && response.data.success ? response.data.data : response.data || response;
      commit('SET_CURRENT_AGENT', data);
      return response;
    } catch (error) {
      console.error('获取智能体详情失败:', error);
      throw error;
    }
  },
  
  // 与智能体对话（模拟响应）
  async chatWithAgent({ commit, state }, { agentId, message, conversationId }) {
    try {
      // 查找智能体
      const agent = state.agents.find(a => a.id === agentId);
      if (!agent) {
        throw new Error('智能体不存在');
      }
      
      // 生成模拟响应
      const response = {
        content: `这是智能体"${agent.name}"的模拟回复：${message}`,
        message_type: 'text'
      };
      
      return {
        data: {
          success: true,
          data: {
            answer: response.content,
            conversation_id: conversationId || `conv_${Date.now()}`,
            message_type: response.message_type
          }
        }
      };
    } catch (error) {
      console.error('与智能体对话失败:', error);
      throw error;
    }
  },
  
  // 获取Dify应用列表
  async fetchDifyApps({ commit }) {
    try {
      // 获取当前用户的智能体列表
      const userInfo = JSON.parse(localStorage.getItem('userInfo')) || {};
      const params = {
        created_by: String(userInfo.id),
      };
      const response = await getDifyList(params);
      // 正确处理嵌套的数据结构
      const data = response.data && response.data.success ? response.data.data.data : response.data || response;
      commit('SET_DIFY_APPS', Array.isArray(data) ? data : []);
      return response;
    } catch (error) {
      console.error('获取Dify应用列表失败:', error);
      commit('SET_DIFY_APPS', []); // 设置空数组避免组件报错
      throw error;
    }
  },
  
  // 创建Dify应用
  async createDifyApp({ commit, dispatch }, appData) {
    try {
      const response = await registerDify(appData);
      // 重新获取应用列表以确保状态同步
      await dispatch('fetchDifyApps');
      return response;
    } catch (error) {
      console.error('创建Dify应用失败:', error);
      throw error;
    }
  },
  
  // 更新Dify应用
  async updateDifyApp({ commit, dispatch }, { appId, appData }) {
    try {
      const response = await updateDify(appId, appData);
      // 重新获取应用列表以确保状态同步
      await dispatch('fetchDifyApps');
      return response;
    } catch (error) {
      console.error('更新Dify应用失败:', error);
      throw error;
    }
  },
  
  // 删除Dify应用
  async deleteDifyApp({ commit, dispatch }, appId) {
    try {
      const response = await deleteDify(appId);
      // 重新获取应用列表以确保状态同步
      await dispatch('fetchDifyApps');
      return response;
    } catch (error) {
      console.error('删除Dify应用失败:', error);
      throw error;
    }
  },
  
  // 与Dify应用对话（模拟响应）
  async chatWithDifyApp({ commit, state }, { appId, message, conversationId, inputs }) {
    try {
      // 查找Dify应用
      const app = state.difyApps.find(a => a.id === appId);
      if (!app) {
        throw new Error('Dify应用不存在');
      }
      
      // 生成模拟响应
      const response = {
        content: `这是Dify应用"${app.name}"的模拟回复：${message}`,
        message_type: 'text'
      };
      
      return {
        data: {
          success: true,
          data: {
            answer: response.content,
            conversation_id: conversationId || `conv_${Date.now()}`,
            message_type: response.message_type
          }
        }
      };
    } catch (error) {
      console.error('与Dify应用对话失败:', error);
      throw error;
    }
  },
  
  
  // 初始化Dify客户端（简化版）
  initDifyClient({ commit }, appConfig) {
    try {
      // 简化的客户端配置
      const client = {
        user: appConfig.user || 'default-user',
        apiBase: appConfig.apiBase || 'http://127.0.0.1/v1',
        apiKey: appConfig.apiKey,
        initialized: true
      };
      commit('SET_DIFY_CLIENT', client);
      commit('SET_CURRENT_DIFY_APP', appConfig);
      return client;
    } catch (error) {
      console.error('初始化Dify客户端失败:', error);
      throw error;
    }
  },
  
  // 获取Dify智能体列表
  async fetchDifyAgents({ commit }) {
    try {
      const response = await getDifyList();
      // 根据响应数据结构正确解析Dify智能体列表
      // 响应结构: { success: true, data: { data: [...], total: 1, page: 1, limit: 25 } }
      if (response.data && response.data.success && response.data.data) {
        return Array.isArray(response.data.data.data) ? response.data.data.data : [];
      } else {
        return [];
      }
    } catch (error) {
      console.error('获取Dify智能体列表失败:', error);
      throw error;
    }
  },
  
  // 注册Dify智能体
  async addDifyAgent({ commit, dispatch }, agentData) {
    try {
      const response = await registerDify(agentData);
      return response;
    } catch (error) {
      console.error('注册Dify智能体失败:', error);
      throw error;
    }
  },
  
  // 更新Dify智能体
  async updateDifyAgent({ commit, dispatch }, { id, agentData }) {
    try {
      const response = await updateDify(id, agentData);
      return response;
    } catch (error) {
      console.error('更新Dify智能体失败:', error);
      throw error;
    }
  },
  
  // 删除Dify智能体
  async deleteDifyAgent({ commit, dispatch }, id) {
    try {
      const response = await deleteDify(id);
      return response;
    } catch (error) {
      console.error('删除Dify智能体失败:', error);
      throw error;
    }
  },
  
  // 获取Dify智能体详情
  async getDifyAgentDetail({ commit }, id) {
    try {
      const response = await getDifyDetail(id);
      const data = response.data && response.data.success ? response.data.data : response.data || response;
      return data;
    } catch (error) {
      console.error('获取Dify智能体详情失败:', error);
      throw error;
    }
  }
};

export default {
  namespaced: true,
  state,
  getters,
  mutations,
  actions
};