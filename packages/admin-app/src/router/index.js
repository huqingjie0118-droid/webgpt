import sysMgrMenu from "@/router/sysMgr";
import { Message } from "element-ui";
import Vue from "vue";
import VueRouter from "vue-router";

Vue.use(VueRouter);

const ADMIN_IDS = [-1, -2, -3];

function flattenModule(moduleMenu) {
  const children = [];
  collectChildren(moduleMenu, children);
  return {
    path: moduleMenu.path,
    redirect: moduleMenu.redirect,
    component: moduleMenu.component,
    meta: moduleMenu.meta,
    children,
  };
}

function collectChildren(node, bucket) {
  if (!node.children || node.children.length === 0) {
    bucket.push(node);
    return;
  }
  node.children.forEach((child) => collectChildren(child, bucket));
}

const sysMgrRouter = flattenModule(sysMgrMenu);

const routes = [
  {
    path: "/login",
    name: "login",
    meta: { title: "登录" },
    component: () => import("@/views/Login.vue"),
  },
  {
    path: "/",
    redirect: "/sysMgr",
  },
  sysMgrRouter,
  {
    path: "*",
    component: () => import("@/views/NoFound.vue"),
  },
];

const router = new VueRouter({
  mode: "hash",
  base: process.env.BASE_URL,
  routes,
});

router.beforeEach((to, from, next) => {
  document.title = window.project?.name || "智能化知识平台-管理员";
  const token = localStorage.getItem("token");

  if (to.path === "/login") {
    if (token) {
      const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
      const userId = Number(userInfo.id);
      if (ADMIN_IDS.includes(userId)) {
        return next("/sysMgr");
      }
    }
    return next();
  }

  if (!token) {
    if (to.path !== "/login") {
      Message({
        message: "请先登录管理员账号",
        type: "error",
        duration: 3 * 1000,
      });
    }
    return next("/login");
  }

  const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
  const userId = Number(userInfo.id);
  const isAdmin = ADMIN_IDS.includes(userId);

  if (!isAdmin) {
    Message({
      message: "当前账号无权访问管理员端",
      type: "error",
      duration: 3 * 1000,
    });
    localStorage.removeItem("token");
    localStorage.removeItem("userInfo");
    return next("/login");
  }

  return next();
});

export default router;
