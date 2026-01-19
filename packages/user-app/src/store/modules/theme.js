/*
 * @Description:
 * @Author: 张潇康
 * @LastEditTime: 2023-11-28 13:55:23
 * @FilePath: \demo\src\store\modules\theme.js
 */
const state = {
  // 网站头部高度
  headerHeight: 0,
  tabHeight: 40,
  // 左侧功能点区域宽度
  funcWidth: 128,
  sideMenuCollapse: false, // 侧边栏默认是否收缩
  sideMenuWidth: 250, // 侧边栏宽度
  sideMenuCollapseWidth: 65, // 侧边栏收缩后宽度
  sideMenuFooterHeight: 0, // 侧边栏底部工具条高度  如果不需要，设置为0；如果需要，值不小于40
  projectMenu: 100, // 项目管理头部高度
};

const getters = {
  headerHeight: (state) => {
    return state.headerHeight;
  },
  funcWidth: (state) => {
    return state.funcWidth;
  },
  tabHeight: (state) => {
    return state.tabHeight;
  },
  sideMenuCollapse: (state) => {
    return state.sideMenuCollapse;
  },
  sideMenuCollapseWidth: (state) => {
    return state.sideMenuCollapseWidth;
  },
  sideMenuWidth: (state) => {
    return state.sideMenuWidth;
  },
  sideMenuFooterHeight: (state) => {
    return state.sideMenuFooterHeight;
  },
  projectMenu: (state) => {
    return state.projectMenu;
  },
};

const mutations = {
  // 这里是set方法
  toggleSideMenuCollapse(state, value) {
    state.sideMenuCollapse = !state.sideMenuCollapse;
  },
};

export default {
  state: state,
  getters: getters,
  mutations: mutations,
  actions: {},
};
