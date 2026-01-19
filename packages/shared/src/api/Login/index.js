/*
 * @Description: 登录相关API接口
 * @Author: 张潇康
 * @LastEditTime: 2023-11-30 16:24:35
 * @FilePath: \demo\src\api\Login\index.js
 */
import axios from "@shared/request/request";
import FingerprintJS from "@fingerprintjs/fingerprintjs";
// import axios from "@shared/request/intercept"

/**
 * @description: 用户登录
 * @param {Object} params 登录参数
 * @returns {Promise} 返回登录结果的Promise
 */
export function login(params) {
  return axios({
    url: "/api/login/webapi/auth/open/oauth-token",
    method: "get",
    params,
  });
}

/**
 * @description: 验证账户策略
 * @param {Object} data 验证数据
 * @returns {Promise} 返回验证结果的Promise
 */
export function validate(data) {
  return axios({
    url: "/api/sysMgr/webapi/account-strategy/validate",
    method: "post",
    data,
  });
}

const fpPromise = FingerprintJS.load();

/**
 * @description: 获取用户信息
 * @returns {Promise} 返回用户信息的Promise
 * 注意：不再需要传递token参数，request.js拦截器会自动添加Authorization header
 */
export async function getInfo() {
  const fp = await fpPromise;
  const result = await fp.get();
  const visitorId = result.visitorId;
  return axios({
    url: "/api/sysMgr/webapi/home-page/user-detail",
    method: "get",
    params: { visitorId },
  });
}

/**
 * @description: 用户登出并记录日志
 * @param {string} username 用户名
 * @returns {Promise} 返回登出结果的Promise
 */
export function loginOutAndSetLog(username) {
  return axios({
    url: "/api/sysMgr/webapi/admin-monitor/logout",
    method: "POST",
    params: {
      username,
    },
  });
}
