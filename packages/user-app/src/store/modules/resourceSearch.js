import { Message } from "element-ui";
import {
  getResourceList,
  getKnowledgeSpaceList,
  getResourceDetail,
  getSpacePermissionList,
  knowledgeQuery,
  titleSearch,
  addDocumentToSpace
} from "@shared/api/System/ResourceSearch";

const resourceSearch = {
  namespaced: true,
  state: {
    // 搜索关键词
    searchQuery: '',
    // 知识检索设置
    searchSettings: {
      searchType: 'similarity', // similarity | title
      selectedKnowledgeBases: [],
      topK: 25,
      scoreThreshold: 0.3,
      resourceGrades: []
    },
    // 筛选条件
    filterOptions: {
      sortBy: 'score',
      scoreThreshold: 0.3,
      docTypes: [],
      secrecyLevels: [],
      dateRange: [],
      searchType: 'similarity'
    },
    // 检索结果
    searchResults: [],
    // 加载状态
    loading: false,
    // 总数
    total: 0,
    // 当前页
    currentPage: 1,
    // 每页大小
    pageSize: 25,
    // 当前查看的资源详情
    currentResource: null,
    // 权限信息
    permissions: {},
    // 知识库列表
    knowledgeSpaces: [],
    // 用户信息
    userInfo: {}
  },
  mutations: {
    // 设置搜索关键词
    SET_SEARCH_QUERY(state, query) {
      state.searchQuery = query;
    },
    
    // 设置筛选条件
    SET_FILTER_OPTIONS(state, filters) {
      state.filterOptions = { ...state.filterOptions, ...filters };
    },
    
    // 设置搜索设置
    SET_SEARCH_SETTINGS(state, settings) {
      state.searchSettings = { ...state.searchSettings, ...settings };
    },

    // 设置检索结果
    SET_SEARCH_RESULTS(state, results) {
      state.searchResults = results;
    },
    
    // 设置加载状态
    SET_LOADING(state, loading) {
      state.loading = loading;
    },
    
    // 设置总数
    SET_TOTAL(state, total) {
      state.total = total;
    },
    
    // 设置当前页
    SET_CURRENT_PAGE(state, page) {
      state.currentPage = page;
    },
    
    // 设置每页大小
    SET_PAGE_SIZE(state, pageSize) {
      state.pageSize = pageSize;
    },
    
    // 设置当前资源
    SET_CURRENT_RESOURCE(state, resource) {
      state.currentResource = resource;
    },
    
    // 设置权限信息
    SET_PERMISSIONS(state, permissions) {
      state.permissions = permissions;
    },
    
    // 设置用户信息
    SET_USER_INFO(state, userInfo) {
      state.userInfo = userInfo;
    },

    // 设置知识库列表
    SET_KNOWLEDGE_SPACES(state, spaces) {
      state.knowledgeSpaces = spaces;
    }
  },
  actions: {
    // 初始化资源检索模块
    initResourceSearch({ commit }) {
      // 初始化默认值
      commit('SET_SEARCH_QUERY', '');
      commit('SET_SEARCH_SETTINGS', {
        searchType: 'similarity',
        selectedKnowledgeBases: [],
        topK: 25,
        scoreThreshold: 0.3,
        resourceGrades: []
      });
      commit('SET_FILTER_OPTIONS', {
        sortBy: 'score',
        scoreThreshold: 0.3,
        docTypes: [],
        secrecyLevels: [],
        dateRange: [],
        searchType: 'similarity'
      });
      commit('SET_SEARCH_RESULTS', []);
      commit('SET_TOTAL', 0);
      commit('SET_CURRENT_PAGE', 1);
      commit('SET_PAGE_SIZE', 25);
      commit('SET_CURRENT_RESOURCE', null);

      // 初始化用户信息
      const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
      commit('SET_USER_INFO', userInfo);
    },
    
    // 知识检索
    async performKnowledgeSearch({ commit, state }, searchParams) {
      commit('SET_LOADING', true);
      commit('SET_SEARCH_QUERY', searchParams.query);

      try {
        let response;

        if (searchParams.searchType === 'similarity') {
          // 相似度检索
          const userAllowResourceGrades = JSON.parse(
            localStorage.getItem('userAllowResourceGradesChat') || '[]'
          );

          const params = {
            query: searchParams.query,
            knowledge_spaces: searchParams.selectedKnowledgeBases || [],
            top_k: searchParams.topK || 25,
            userInfo: state.userInfo,
            resource_grades: Array.isArray(userAllowResourceGrades)
              ? userAllowResourceGrades.join(',')
              : (userAllowResourceGrades || '')
          };

          response = await knowledgeQuery(params);
        } else {
          // 标题检索
          const params = {
            query: searchParams.query,
            knowledge_spaces: searchParams.selectedKnowledgeBases || [],
            top_k: searchParams.topK || 25,
            page: state.currentPage,
            page_size: searchParams.topK || 25
          };

          response = await titleSearch(params);
        }

        if (response.data && response.data.response) {
          // 相似度检索的结果格式
          const results = response.data.response || [];
          commit('SET_SEARCH_RESULTS', results);
          commit('SET_TOTAL', results.length);
        } else if (response.data && response.data.success) {
          // 标题检索的结果格式
          const results = response.data.data?.data || [];
          commit('SET_SEARCH_RESULTS', results);
          commit('SET_TOTAL', response.data.data?.total || 0);
        } else {
          Message.error('知识检索失败: ' + (response.data?.message || '未知错误'));
          commit('SET_SEARCH_RESULTS', []);
          commit('SET_TOTAL', 0);
        }
      } catch (error) {
        console.error('知识检索失败:', error);
        Message.error('知识检索失败，请稍后重试');
        commit('SET_SEARCH_RESULTS', []);
        commit('SET_TOTAL', 0);
      } finally {
        commit('SET_LOADING', false);
      }
    },
    
    // 切换页面
    changePage({ commit }, page) {
      commit('SET_CURRENT_PAGE', page);
    },
    
    // 更新搜索设置
    updateSearchSettings({ commit }, settings) {
      commit('SET_SEARCH_SETTINGS', settings);
    },

    // 更新筛选条件
    updateFilterOptions({ commit }, filters) {
      commit('SET_FILTER_OPTIONS', filters);
    },
    
    // 获取资源详情
    async fetchResourceDetail({ commit }, resourceId) {
      try {
        // 调用API获取资源详情
        const response = await getResourceDetail(resourceId);
        
        if (response.data.success) {
          commit('SET_CURRENT_RESOURCE', response.data.data);
        } else {
          Message.error('获取资源详情失败: ' + (response.data.message || '未知错误'));
        }
      } catch (error) {
        console.error('获取资源详情失败:', error);
        Message.error('获取资源详情失败，请稍后重试');
      }
    },
    
    // 获取权限信息
    async fetchPermissions({ commit }, spaceName) {
      try {
        // 调用API获取权限信息
        const response = await getSpacePermissionList(spaceName);
        
        if (response.data.success) {
          commit('SET_PERMISSIONS', response.data.data);
        } else {
          Message.error('获取权限信息失败: ' + (response.data.message || '未知错误'));
        }
      } catch (error) {
        console.error('获取权限信息失败:', error);
        Message.error('获取权限信息失败，请稍后重试');
      }
    },
    
    // 获取知识库列表
    async fetchKnowledgeSpaces({ commit, state }) {
      try {
        if (!state.userInfo.id) {
          const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
          if (!userInfo.id) {
            Message.error("未找到用户信息，请重新登录");
            return;
          }
          commit('SET_USER_INFO', userInfo);
        }

        // 调用API获取知识库列表
        const params = {
          userInfo: state.userInfo,
          user_permission_info: {
            user_id: state.userInfo.id,
            role_ids: state.userInfo.roles ? state.userInfo.roles.map(r => r.id) : [],
            dept_ids: state.userInfo.depts ? state.userInfo.depts.map(d => d.id) : [],
            is_dept_manager: false
          }
        };

        const response = await getKnowledgeSpaceList(params);

        if (response.data.success) {
          commit('SET_KNOWLEDGE_SPACES', response.data.data || []);
        } else {
          Message.error('获取知识库列表失败: ' + (response.data.message || '未知错误'));
        }
      } catch (error) {
        console.error('获取知识库列表失败:', error);
        Message.error('获取知识库列表失败，请稍后重试');
      }
    },
    
    // 添加文档到知识库
    async addToKnowledgeSpace({ commit }, { spaceName, docInfo }) {
      try {
        const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
        if (!userInfo.id) {
          Message.error("未找到用户信息，请重新登录");
          return;
        }
        
        // 构造添加参数
        const params = {
          space_name: spaceName,
          doc_type: docInfo.doc_type || "DOCUMENT",
          secrecy: docInfo.secrecy || "F8DCCCE3E063D128",
          owner: String(userInfo.id),
          user_full_name: userInfo.fullName || userInfo.username || "未知用户",
          review_role: "-2",
          doc_file_links: [docInfo.url || docInfo.link],
          task_types: "Fast"
        };
        
        // 调用API添加文档到知识库
        const response = await addDocumentToSpace(params);
        
        if (response.data.success) {
          Message.success('文档已成功添加到知识库');
          return true;
        } else {
          Message.error('添加文档失败: ' + (response.data.message || '未知错误'));
          return false;
        }
      } catch (error) {
        console.error('添加文档到知识库失败:', error);
        Message.error('添加文档到知识库失败，请稍后重试');
        return false;
      }
    }
  },
  getters: {
    // 知识检索结果
    searchResults: (state) => {
      return state.searchResults;
    },

    // 检索结果总数
    resultCount: (state) => {
      return state.total;
    },

    // 知识库列表
    knowledgeSpaces: (state) => {
      return state.knowledgeSpaces;
    },

    // 搜索设置
    searchSettings: (state) => {
      return state.searchSettings;
    },

    // 筛选条件
    filterOptions: (state) => {
      return state.filterOptions;
    }
  }
};

export default resourceSearch;