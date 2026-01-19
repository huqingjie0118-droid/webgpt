/*
 * @Description:
 * @Author: 张潇康
 * @LastEditTime: 2023-12-27 15:48:37
 * @FilePath: \demo\src\router\sysMgr.js
 */
// 系统管理路由
const sysMgrMenu = {
  path: "/sysMgr",
  redirect: "/sysMgr/index",
  component: () => import("@/components/pages/SysMgr/SysMgr.vue"),
  meta: { title: "系统管理", icon: "el-icon-s-tools", secerityText: "机密" },
  children: [
    {
      path: "/sysMgr/index",
      component: () => import("@/components/pages/SysMgr/index.vue"),
      hidden: true,
      meta: { title: "首页", icon: "el-icon-s-tools", secerityText: "机密" },
    },
    {
      path: "/sysMgr/userMgr",
      component: () => import("@/components/pages/SysMgr/UserMgr/UserMgr.vue"),
      meta: {
        title: "人员管理",
        icon: "el-icon-s-tools",
        secerityText: "机密",
      },
    },
    {
      path: "/sysMgr/roleMgr",
      component: () => import("@/components/pages/SysMgr/RoleMgr/RoleMgr.vue"),
      meta: {
        title: "角色管理",
        icon: "el-icon-s-tools",
        secerityText: "机密",
      },
    },
    {
      path: "/sysMgr/logMgr",
      component: () => import("@/components/pages/SysMgr/LogMgr/LogMgr.vue"),
      meta: {
        title: "日志管理",
        icon: "el-icon-s-tools",
        secerityText: "机密",
      },
    },
    {
      path: "/sysMgr/deptMgr",
      component: () => import("@/components/pages/SysMgr/DeptMgr/DeptMgr.vue"),
      meta: {
        title: "部门管理",
        icon: "el-icon-s-tools",
        secerityText: "机密",
      },
    },
    {
      path: "/implConfigMgr/funcMgr",
      component: () =>
        import("@/components/pages/SysMgr/FuncMgr/FuncMgrBackground.vue"),
      meta: {
        title: "功能点管理",
        icon: "el-icon-s-tools",
        secerityText: "机密",
      },
    },
  ],
};
export default sysMgrMenu;