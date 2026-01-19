/**
 * @Description：密级相关
 * @Author: 王磊
 * @Date: 2023-10-23
 */

const state = {
  /**
   * 当前登录用户能访问到的资源密级
   */
  ALLOW_RESOURCE_GRADES: [],
  /**
   * 最低资源密级
   */
  LOWEST_RESOURCE_GRADE: [],
  /**
   * 所有用户密级列表
   */
  USER_SECRECY_LIST: [],
  /**
   * 所有资源密级MAP(key-资源密级code,value-资源密级text)
   */
  RESOURCE_GRADE_MAP: {},
  /**
   * 所有资源密级列表
   */
  RESOURCE_GRADE_LIST: [],
};

const mutations = {
  /**
   * 设置用户能访问到的资源密级
   * @param state
   * @param params
   * @constructor
   */
  SET_ALLOW_RESOURCE_GRADES: (state, params) => {
    state.ALLOW_RESOURCE_GRADES = params;
  },
  /**
   * 设置最低资源密级
   */
  SET_LOWEST_RESOURCE_GRADE: (state, params) => {
    state.LOWEST_RESOURCE_GRADE = params;
  },
  SET_USER_SECRECY_LIST: (state, params) => {
    state.USER_SECRECY_LIST = params;
  },
  SET_RESOURCE_GRADE_MAP: (state, params) => {
    state.RESOURCE_GRADE_MAP = params;
  },
  SET_RESOURCE_GRADE_LIST: (state, params) => {
    state.RESOURCE_GRADE_LIST = params;
  },
};

const getters = {
  /**
   * 获取用户能访问的资源密级
   * @param state
   * @returns {[]}
   * @constructor
   */
  ALLOW_RESOURCE_GRADES: (state) => {
    return state.ALLOW_RESOURCE_GRADES;
  },
  /**
   * 获取最低的资源密级
   * @param state
   * @returns {[]}
   * @constructor
   */
  LOWEST_RESOURCE_GRADE: (state) => {
    return state.LOWEST_RESOURCE_GRADE;
  },
  /**
   * 获取用户密级列表
   * @param state
   * @returns {[]}
   * @constructor
   */
  USER_SECRECY_LIST: (state) => {
    return state.USER_SECRECY_LIST;
  },
  /**
   * 获取所有资源密级
   * @param state
   * @returns {map{key(code):value(text)}}
   * @constructor
   */
  RESOURCE_GRADE_MAP: (state) => {
    return state.RESOURCE_GRADE_MAP;
  },
  /**
   * 获取所有资源列表
   * @param state
   * @returns {[]}
   * @constructor
   */
  RESOURCE_GRADE_LIST: (state) => {
    return state.RESOURCE_GRADE_LIST;
  },
};

export default {
  state: state,
  getters: getters,
  mutations: mutations,
  actions: {},
};
