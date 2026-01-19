/**
 * 知识库工具状态管理模块
 */

import {
  getKnowledgeTools,
  callKnowledgeTool
} from '@shared/api/System/KnowledgeMCP';

const state = {
  // 可用工具列表
  availableTools: [],
  // 工具加载状态
  toolsLoading: false,
  // 当前推荐的工具
  recommendedTools: [],
  // 工具调用历史
  toolCallHistory: [],
  // 当前工具调用结果
  currentResult: null,
  // 工具调用加载状态
  calling: false
};

const getters = {
  // 获取指定名称的工具
  getToolByName: (state) => (toolName) => {
    return state.availableTools.find(tool => tool.name === toolName);
  },

  // 检查工具是否可用
  isToolAvailable: (state) => (toolName) => {
    return state.availableTools.some(tool => tool.name === toolName);
  }
};

const mutations = {
  SET_AVAILABLE_TOOLS(state, tools) {
    state.availableTools = tools;
  },

  SET_TOOLS_LOADING(state, loading) {
    state.toolsLoading = loading;
  },

  SET_RECOMMENDED_TOOLS(state, tools) {
    state.recommendedTools = tools;
  },

  ADD_TOOL_CALL_HISTORY(state, record) {
    state.toolCallHistory.unshift({
      ...record,
      timestamp: new Date().toISOString()
    });
    // 限制历史记录数量
    if (state.toolCallHistory.length > 50) {
      state.toolCallHistory = state.toolCallHistory.slice(0, 50);
    }
  },

  SET_CURRENT_RESULT(state, result) {
    state.currentResult = result;
  },

  SET_CALLING(state, calling) {
    state.calling = calling;
  },

  CLEAR_RECOMMENDED_TOOLS(state) {
    state.recommendedTools = [];
  }
};

const actions = {
  /**
   * 加载可用工具列表
   */
  async loadAvailableTools({ commit }) {
    commit('SET_TOOLS_LOADING', true);
    try {
      const { data } = await getKnowledgeTools();
      if (data && data.tools) {
        commit('SET_AVAILABLE_TOOLS', data.tools);
      }
    } catch (error) {
      console.error('加载知识库工具失败:', error);
      throw error;
    } finally {
      commit('SET_TOOLS_LOADING', false);
    }
  },

  /**
   * 根据用户输入推荐工具
   * @param {string} userInput - 用户输入
   */
  recommendTools({ commit, state }, userInput) {
    if (!userInput) {
      commit('CLEAR_RECOMMENDED_TOOLS');
      return;
    }

    const input = userInput.toLowerCase();
    const recommended = [];

    // 关键词匹配逻辑 (与后端保持一致)
    const keywordsMap = {
      'list_knowledge_spaces': ['知识库列表', '有哪些知识库', '所有知识库', 'knowledge space', '查看知识库', '列出知识库'],
      'search_documents_by_metadata': ['文档', '标题', '关键词', '摘要', 'document', 'metadata', '找文档', '搜索文档'],
      'search_blocks': ['搜索', '查找', '检索', '内容', '块', 'block', 'search', '查询内容', '搜索内容'],
      'get_document_detail': ['文档详情', '文档信息', 'document detail', 'doc info', '查看文档', '文档内容'],
      'retrieve_knowledge': ['知识检索', 'rag', '检索知识', '查找知识', 'retrieve', '知识库搜索', '智能检索', '问答']
    };

    // 匹配关键词
    for (const [toolName, keywords] of Object.entries(keywordsMap)) {
      if (keywords.some(keyword => input.includes(keyword))) {
        const tool = state.availableTools.find(t => t.name === toolName);
        if (tool) {
          recommended.push({
            ...tool,
            relevance_score: 0.8
          });
        }
      }
    }

    // 如果没有匹配，推荐通用检索工具
    if (recommended.length === 0) {
      const generalKeywords = ['搜', '查', '找', '问', '什么', '如何', '怎么'];
      if (generalKeywords.some(kw => input.includes(kw))) {
        const retrieveTool = state.availableTools.find(t => t.name === 'retrieve_knowledge');
        if (retrieveTool) {
          recommended.push({
            ...retrieveTool,
            relevance_score: 0.5
          });
        }
      }
    }

    commit('SET_RECOMMENDED_TOOLS', recommended);
  },

  /**
   * 调用工具
   * @param {Object} payload - 调用参数
   * @param {string} payload.toolName - 工具名称
   * @param {Object} payload.params - 工具参数
   */
  async callTool({ commit, dispatch }, { toolName, params }) {
    commit('SET_CALLING', true);
    try {
      const { data } = await callKnowledgeTool(toolName, params);

      // 记录调用历史
      commit('ADD_TOOL_CALL_HISTORY', {
        toolName,
        params,
        result: data,
        success: data.success
      });

      // 设置当前结果
      commit('SET_CURRENT_RESULT', data);

      return data;
    } catch (error) {
      console.error(`调用工具 ${toolName} 失败:`, error);

      // 记录失败历史
      commit('ADD_TOOL_CALL_HISTORY', {
        toolName,
        params,
        error: error.message,
        success: false
      });

      throw error;
    } finally {
      commit('SET_CALLING', false);
    }
  },

  /**
   * 清除当前结果
   */
  clearCurrentResult({ commit }) {
    commit('SET_CURRENT_RESULT', null);
  }
};

export default {
  namespaced: true,
  state,
  getters,
  mutations,
  actions
};
