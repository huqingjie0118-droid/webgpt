/*
 * @Description:
 * @Author: 张潇康
 * @LastEditTime: 2023-12-15 10:59:04
 * @FilePath: \demo\src\store\modules\user.js
 */
import { getInfo } from "@shared/api/Login";
import { getAllUser } from "@shared/api/System/User";
import axios from "axios";
import { Message } from "element-ui";
const getDefaultState = () => {
  return {
    token: localStorage.getItem("token"),
    name: "",
    avatar: "",
    userInfo: "",
    loginUser: [],
  };
};
const state = getDefaultState();
const getters = {
  userInfo: (state) => {
    return state.userInfo;
  },
  loginUser: (state) => {
    return state.loginUser;
  },
};
const mutations = {
  RESET_STATE: (state) => {
    Object.assign(state, getDefaultState());
  },
  SET_TOKEN: (state, token) => {
    localStorage.setItem("token", token);
    state.token = token;
  },
  SET_NAME: (state, name) => {
    state.name = name;
  },
  SET_AVATAR: (state, avatar) => {
    state.avatar = avatar;
  },
  USER_INFO: (state, userInfo) => {
    state.userInfo = userInfo;
  },
  IM_LOGINUSER: (state, loginUser) => {
    state.loginUser = loginUser;
  },
};
const actions = {
  // user login
  async login({ commit }, userInfo) {
    try {
      // OAuth 2.0 标准接口：使用POST方法和Form数据
      const formData = new URLSearchParams();
      formData.append('grant_type', 'password');
      formData.append('username', userInfo.username);
      // 使用Base64编码密码（配合HTTPS确保安全）
      formData.append('password', btoa(encodeURI(userInfo.permit)));
      formData.append('client_id', userInfo.client_id || window.VUE_APP_OAUTH_CLIENT_ID || 'orientgpt-admin-default');
      formData.append('client_secret', userInfo.client_secret || window.VUE_APP_OAUTH_CLIENT_SECRET || 'default-secret-change-in-production');
      formData.append('scope', 'all');

      const response = await axios({
        url: "/api/login/oauth/token",
        data: formData,
        method: "POST",
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        }
      });

      const { data } = response;
      commit("SET_TOKEN", data.access_token);

      // 保存 refresh token 和过期时间
      localStorage.setItem("refreshToken", data.refresh_token);
      localStorage.setItem("tokenExpireTime", Date.now() + data.expires_in * 1000);

      // 获取用户信息（token已保存到localStorage，request拦截器会自动添加）
      const userInfoResponse = await getInfo();
      const userInfoData = userInfoResponse.data.results;

      // 获取用户角色信息
      const rolesResponse = await getAllUser(userInfoData.id);
      userInfoData.roles = rolesResponse.data.results.roles;

      // 存储用户信息到 localStorage
      localStorage.setItem("userInfo", JSON.stringify(userInfoData));

      // 提交用户信息到 Vuex
      commit("USER_INFO", {
        id: userInfoData.id,
        fullname: userInfoData.fullName,
        username: userInfoData.username,
      });

      // 确保所有操作完成后再 resolve
      return Promise.resolve();
    } catch (error) {
      console.error(error);

      // 错误处理
      const msg = error.response?.data?.message || "登录失败";
      if (
        msg.includes("Access token denied") ||
        msg.includes("Error requesting access token")
      ) {
        Message.error("用户名或密码错误,请重新输入!");
      }

      return Promise.reject(error);
    }
  },
};
export default {
  namespaced: true,
  state,
  mutations,
  getters,
  actions,
};
