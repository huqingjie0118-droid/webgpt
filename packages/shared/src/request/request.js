/*
 * @Description:
 * @Author: 张潇康
 * @LastEditTime: 2024-06-04 10:36:10
 * @FilePath: \demo\src\request\request.js
 */
import axios from "axios";
import { Message } from "element-ui";
import { redirectToLogin } from "@shared/utils/util";

/**
 * 跳转登录页
 * 携带当前页面路由，以期在登录页面完成登录后返回当前页面
 */
const toLogin = () => {
  Message({ message: "登录信息已失效，请重新登录！", type: "error", duration: 5 * 1000 });
  localStorage.clear();
  // 延迟跳转，确保用户能看到错误提示
  setTimeout(() => {
    redirectToLogin();
  }, 500);
};

const errorCode = {
  10011039: "登录信息已失效，请重新登录！",
  401: "登录信息已失效，请重新登录！",
  403: "登录过期，请重新登录",
  404: "请求的资源不存在",
  400: "错误的请求",
  413: "请求内容过多",
  500: "后台服务出错，请联系管理员",
  0: "后台服务出错，请联系管理员",
  503: "服务未启动",
  504: "请求超时",
};

// Token 刷新状态
let isRefreshing = false;
let refreshSubscribers = [];

/**
 * 订阅 Token 刷新
 */
function subscribeTokenRefresh(cb) {
  refreshSubscribers.push(cb);
}

/**
 * 通知所有订阅者 Token 已刷新
 */
function onRefreshed(token) {
  refreshSubscribers.forEach((cb) => cb(token));
  refreshSubscribers = [];
}

/**
 * 刷新 Access Token
 */
async function refreshAccessToken() {
  const refreshToken = localStorage.getItem("refreshToken");
  if (!refreshToken) {
    return null;
  }

  try {
    const formData = new URLSearchParams();
    formData.append("grant_type", "refresh_token");
    formData.append("refresh_token", refreshToken);
    formData.append("client_id", window.VUE_APP_OAUTH_CLIENT_ID || "orientgpt-admin-default");
    formData.append("client_secret", window.VUE_APP_OAUTH_CLIENT_SECRET || "default-secret-change-in-production");

    const response = await axios.post("/api/login/oauth/token", formData, {
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
    });

    const { access_token, refresh_token, expires_in } = response.data;

    // 保存新 token
    localStorage.setItem("token", access_token);
    localStorage.setItem("refreshToken", refresh_token);
    localStorage.setItem("tokenExpireTime", Date.now() + expires_in * 1000);

    console.log("Token 自动刷新成功");
    return access_token;
  } catch (error) {
    console.error("Token 刷新失败:", error);
    return null;
  }
}

/**
 * 检查 Token 是否需要刷新
 * @returns {boolean} 是否需要刷新
 */
function shouldRefreshToken() {
  const expireTime = localStorage.getItem("tokenExpireTime");
  if (!expireTime) {
    return false;
  }

  // 如果 Token 在 5 分钟内过期，则刷新
  const timeUntilExpire = parseInt(expireTime) - Date.now();
  const fiveMinutes = 5 * 60 * 1000;

  return timeUntilExpire < fiveMinutes && timeUntilExpire > 0;
}

// 创建axios实例
const instance = axios.create({
  // baseURL: process.env.VUE_APP_LOGIN_API,
  timeout: 1000 * 600,
  // paramsSerializer: params => qs.stringify(params, { indices: false }),
});
// 设置axios默认请求地址
// instance.defaults.baseURL = '/';
// 设置post请求头（仅对 JSON 请求有效，FormData 会自动覆盖）
instance.defaults.headers.post["Content-Type"] =
  "application/json;charset=UTF-8";

/**
 * 请求拦截器
 * 每次请求前，如果存在token则在请求头中携带token
 */
instance.interceptors.request.use(
  async (config) => {
    // 排除 OAuth token 接口本身
    if (config.url && config.url.includes("/oauth/token")) {
      return config;
    }

    // 检查是否需要刷新 Token
    if (shouldRefreshToken()) {
      if (!isRefreshing) {
        isRefreshing = true;
        const newToken = await refreshAccessToken();
        isRefreshing = false;

        if (newToken) {
          onRefreshed(newToken);
        } else {
          // 刷新失败，跳转登录
          toLogin();
          return Promise.reject(new Error("Token refresh failed"));
        }
      } else {
        // 正在刷新，等待刷新完成
        return new Promise((resolve) => {
          subscribeTokenRefresh((token) => {
            config.headers["Authorization"] = "Bearer " + token;
            resolve(config);
          });
        });
      }
    }

    // 移除store依赖，表格加载状态由调用方管理
    const token = localStorage.getItem("token");
    config.headers["Authorization"] = "Bearer " + token; // 让每个请求携带自定义token 请根据实际情况自行修改

    // ✅ 关键修复：如果是 FormData，删除 Content-Type，让浏览器自动设置
    if (config.data instanceof FormData) {
      delete config.headers["Content-Type"];
    }

    return config;
  },
  (error) => Promise.error(error)
);

// 响应拦截器
instance.interceptors.response.use(
  (res) => {
    // 移除store依赖，表格加载状态由调用方管理

    // 未设置状态码则默认成功状态
    const code = res.data.status || res.data.code || 200;
    // console.log("code",code)
    // // 获取错误信息
    const msg = errorCode[code] || res.data.msg;

    if (code === 10011039 || code === 401 || code === 403) {
      Message({ message: msg, type: "error", duration: 5 * 1000 });
      localStorage.clear();
      toLogin();
    } else if (code === 500 || code === 0) {
      Message({ message: res.data.msg, type: "error", duration: 5 * 1000 });
      return Promise.reject("error");
    } else {
      return res;
    }
  },
  // 请求失败
  (error) => {
    let { message } = error;
    console.log(message);

    // 检查是否是 401/403 认证错误
    if (error.response && (error.response.status === 401 || error.response.status === 403)) {
      toLogin();
      return Promise.reject(error);
    }

    if (message == "Network Error") {
      message = "后端接口连接异常";
    } else if (message === "canceled") {
      message = "取消请求";
    } else if (message.includes("timeout")) {
      message = "系统接口请求超时";
    } else if (message.includes("Request failed with status code")) {
      message =
        error.response.data.msg ||
        "系统接口" + message.substr(message.length - 3) + "异常";
      Message.error(message);
      return Promise.reject(error);
    }
    Message({
      message: message,
      type: "error",
      duration: 5 * 1000,
    });
    return Promise.reject(error);
  }
);

export default instance;
