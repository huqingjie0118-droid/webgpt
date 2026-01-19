/*
 * @Description:
 * @Author: 张潇康
 * @LastEditTime: 2024-08-09 16:28:17
 * @FilePath: \demo\src\store\index.js
 */
import SecercyStore from "@/store/modules/SecercyStore";
import Vue from "vue";
import Vuex from "vuex";
import VuexPersist from "vuex-persist";
import { chatKnowledge_list } from "@shared/request/requestChat";
import baselist from "./modules/baseList";
import tools from "./modules/tools";
import theme from "./modules/theme";
import user from "./modules/user";
import agent from "./modules/agent";  // 引入智能体状态管理模块
import resourceSearch from "./modules/resourceSearch";  // 引入资源检索状态管理模块
import knowledgeTools from "./modules/knowledgeTools";  // 引入知识库工具状态管理模块

Vue.use(Vuex);

export default new Vuex.Store({
  state: {
    options: [],
    tableLoading: false,
    knowledge:[],
    sql:[],
    selectValue: "",
    leftWidth: 266,
    isShow: true,
    chat_mode: "chat_document",
    custom_mode:'',
    id: "",
    role_id: "",
    selectedIndex: 0,
    temperature: 0.9,
    chat_scene:'',
    currentAgent: null,  // 当前使用的智能体配置
    // 新增：对话列表缓存
    dialogueList: [],
    dialogueListLoading: false,
    lastDialogueListFetchTime: 0,  // 最后一次获取对话列表的时间戳
  },
  getters: {
    tableLoading: (state) => {
      return state.tableLoading;
    },
  },
  mutations: {
    SAVE_OPTIONS(state, params) {
      state.options = params;
    },
    SAVE_KNOWLEDGE(state, params) {
      state.knowledge = params;
    },
    SAVE_SQL(state, params) {
      state.sql = params;
    },
    SAVE_SELECTVALUE(state, params) {
      state.selectValue = params;
    },
    SAVE_LEFTWIDTH(state, params) {
      state.leftWidth = params;
    },
    SAVE_ISSHOW(state, params) {
      state.isShow = params;
    },
    SAVE_CHAT_MODE(state, params) {
      state.chat_mode = params;
    },
    SAVE_CUSTOM_MODE(state, params) {
      state.custom_mode = params;
    },
    SAVE_ID(state, params) {
      state.id = params;
    },
    SAVE_ROLE_ID(state, params) {
      state.role_id = params;
    },
    SAVE_SELECTEDINDEX(state, params) {
      state.selectedIndex = params;
    },
    SAVE_TEMPERATURE(state, params) {
      state.temperature = params;
    },
    SET_TABLE_LOADING: (state, loading) => {
      state.tableLoading = loading;
    },
    SAVE_CHAT_SCENE:(state,params)=>{
      state.chat_scene = params
    },
    SAVE_CURRENT_AGENT(state, params) {
      state.currentAgent = params;
    },
    CLEAR_CURRENT_AGENT(state) {
      state.currentAgent = null;
    },
    // 新增：对话列表相关 mutations
    SAVE_DIALOGUE_LIST(state, list) {
      state.dialogueList = list;
      state.lastDialogueListFetchTime = Date.now();
    },
    SET_DIALOGUE_LIST_LOADING(state, loading) {
      state.dialogueListLoading = loading;
    },
  },
  actions: {
    /**
     * @功能：请求知识库列表 - 按需加载优化
     */
    async REQUEST_KNOWLEDGE_LIST({ commit }) {
      try {
        let res = await chatKnowledge_list('chat_knowledge');
        let knowledge = [];
        for (let key in res.data.data) {
          knowledge.push({ label: key, value: res.data.data[key] });
        }
        commit("SAVE_KNOWLEDGE", knowledge);
      } catch (error) {
        console.error('请求知识库列表失败:', error);
      }
    },

    /**
     * @功能：请求数据库列表 - 按需加载优化
     */
    async REQUEST_SQL_LIST({ commit }) {
      try {
        let sqlRes = await chatKnowledge_list('chat_with_db_execute');
        let sqlOptions = [];
        for (let index = 0; index < sqlRes.data.data.length; index++) {
          const element = sqlRes.data.data[index];
          sqlOptions.push({
            label: element.param + '<' + element.type + '>',
            value: element.param
          });
        }
        commit("SAVE_SQL", sqlOptions);
      } catch (error) {
        console.error('请求数据库列表失败:', error);
      }
    },

    /**
     * @功能：请求知识库select列表 - 保留原有方法以兼容旧代码
     * @deprecated 建议使用 REQUEST_KNOWLEDGE_LIST 和 REQUEST_SQL_LIST
     */
    async REQUESTCHAT_CHATKNOWLEDGE_LIST({ commit }, params) {
      let res= await  chatKnowledge_list(params)
      let options = [];
      let knowledge=[]
      for (let key in res.data.data) {
        knowledge.push({ label: key, value: res.data.data[key] });
      }
      commit("SAVE_KNOWLEDGE",knowledge)
      let sqlRes = await  chatKnowledge_list('chat_with_db_execute')
      let sqlOptions=[]
      for (let index = 0; index < sqlRes.data.data.length; index++) {
        const element = sqlRes.data.data[index];
        sqlOptions.push({ label: element.param+'<'+ element.type+'>', value: element.param });
      }
      // options.push({ label: "普通回答", value: "normal_answer" });
      // options.push({ label: "知识库问答", value: "chat_knowledge",children:knowledge });
      // options.push({ label: "数据库问答", value: "chat_with_db_execute",children:sqlOptions });

      commit("SAVE_SQL", sqlOptions);
    },

    /**
     * @功能：获取对话列表 - 带缓存和防抖优化
     * @param {Object} params { user_id, chat_mode, sys_code, forceRefresh }
     */
    async FETCH_DIALOGUE_LIST({ commit, state }, params) {
      const { user_id, chat_mode, sys_code, forceRefresh = false } = params;

      // 计算缓存有效期(5秒内不重复请求)
      const CACHE_DURATION = 5000;
      const now = Date.now();
      const isCacheValid = (now - state.lastDialogueListFetchTime) < CACHE_DURATION;

      // 如果缓存有效且不是强制刷新，直接返回缓存数据
      if (!forceRefresh && isCacheValid && state.dialogueList.length > 0) {
        console.log('使用缓存的对话列表');
        return state.dialogueList;
      }

      // 如果正在加载中，避免重复请求
      if (state.dialogueListLoading) {
        console.log('对话列表正在加载中，跳过重复请求');
        return state.dialogueList;
      }

      try {
        commit('SET_DIALOGUE_LIST_LOADING', true);

        // 动态导入 history_list 函数
        const { history_list } = await import('@shared/request/requestChat');

        const res = await history_list({ user_id, chat_mode, sys_code });

        if (res.data.success) {
          commit('SAVE_DIALOGUE_LIST', res.data.data);
          return res.data.data;
        }

        return [];
      } catch (error) {
        console.error('获取对话列表失败:', error);
        return [];
      } finally {
        commit('SET_DIALOGUE_LIST_LOADING', false);
      }
    },

    /**
     * @功能：左侧栏展开收缩
     * @params：width
     */
    IS_SHOW_LEFT({ commit, state }, params) {
      commit("SAVE_ISSHOW", !params);
      if (state.isShow) {
        commit("SAVE_LEFTWIDTH", 266);
      } else {
        commit("SAVE_LEFTWIDTH", 66);
      }
    },
  },
  modules: {
    user,
    theme,
    baselist,
    SecercyStore,
    tools,
    agent,  // 注册智能体状态管理模块
    resourceSearch,  // 注册资源检索状态管理模块
    knowledgeTools,  // 注册知识库工具状态管理模块
  },
  plugins: [new VuexPersist().plugin],
});