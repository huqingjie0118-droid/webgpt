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
    chat_mode: "chat_normal",
    custom_mode:'',
    id: "",
    role_id: "",
    selectedIndex: 0,
    temperature: 0.9,
    chat_scene:''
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
    }
  },
  actions: {
    /*
     *@功能：请求知识库select列表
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
  },
  plugins: [new VuexPersist().plugin],
});