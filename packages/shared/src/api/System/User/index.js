import axios from "@shared/request/request";

/**
 * @description: 获取所有用户或指定用户信息
 * @param {string} id 用户ID（可选）
 * @returns {Promise} 返回用户信息的Promise
 */
export function getAllUser(id) {
  if(id){
    return axios({
      url: `/api/sysMgr/webapi/users/${id}`,
      method: "get",
    })
  }else {
    return axios({
      url: "/api/sysMgr/webapi/users",
      method: "get",
    })
  }
 ;
}

/**
 * @description: 获取用户列表
 * @param {number} page 页码
 * @param {number} limit 每页条数
 * @param {Object} params 查询参数
 * @returns {Promise} 返回用户列表数据的Promise
 */
export function getUserList(page, limit, params) {
  return axios({
    url: "/api/sysMgr/webapi/users",
    method: "get",
    params: { limit, page, ...params },
  });
}

/**
 * @description: 创建用户
 * @param {Object} formData 用户数据
 * @returns {Promise} 返回创建结果的Promise
 */
export function create(formData) {
  return axios({
    url: "/api/sysMgr/webapi/users",
    method: "post",
    data: formData,
  });
}

/**
 * @description: 验证用户名唯一性
 * @param {string} username 用户名
 * @returns {Promise} 返回验证结果的Promise
 */
export function valiNameUnique(username) {
  return axios({
    url: "/api/sysMgr/webapi/users/validation-name-unique",
    method: "get",
    params: {
      username,
    },
  });
}

/**
 * @description: 获取用户详情
 * @param {string} id 用户ID
 * @returns {Promise} 返回用户详情数据的Promise
 */
export function getDetail(id) {
  return axios({
    url: "/api/sysMgr/webapi/users/" + id,
    method: "get",
  });
}

/**
 * @description: 修改用户信息
 * @param {Object} formData 用户数据
 * @returns {Promise} 返回修改结果的Promise
 */
export function mod(formData) {
  return axios({
    url: "/api/sysMgr/webapi/users",
    method: "put",
    data: formData,
  });
}

/**
 * @description: 禁用用户
 * @param {string} userId 用户ID
 * @returns {Promise} 返回禁用结果的Promise
 */
export function disableUser(userId) {
  return axios({
    url: `/api/sysMgr/webapi/users/${userId}/disable-status`,
    method: "delete",
  });
}

/**
 * @description: 删除用户
 * @param {string} ids 用户ID列表，多个ID用逗号分隔
 * @returns {Promise} 返回删除结果的Promise
 */
export function remove(ids) {
  return axios({
    url: "/api/sysMgr/webapi/users/" + ids,
    method: "delete",
  });
}

/**
 * @description: 解锁用户
 * @param {string} userId 用户ID
 * @returns {Promise} 返回解锁结果的Promise
 */
export function unlockUser(userId) {
  return axios({
    url: "/api/sysMgr/webapi/account-strategy/unlock-user",
    method: "put",
    params: userId,
  });
}

/**
 * @description: 启用/禁用用户
 * @param {string} userId 用户ID
 * @returns {Promise} 返回操作结果的Promise
 */
export function ableUser(userId) {
  return axios({
    url: `/api/sysMgr/webapi/users/${userId}/disable-status`,
    method: "put",
  });
}

/**
 * @description: 重置用户密码
 * @param {string} userId 用户ID
 * @returns {Promise} 返回重置结果的Promise
 */
export function reset(userId) {
  return axios({
    url: `/api/sysMgr/webapi/users/${userId}/reset-password`,
    method: "post",
  });
}

/**
 * @description: 验证用户登录
 * @param {Object} params 登录参数
 * @returns {Promise} 返回验证结果的Promise
 */
export function valiLogin(params) {
  return axios({
    url: "/api/sysMgr/webapi/home-page/user-detail",
    method: "get",
    params,
  });
}

/**
 * @description: 获取license试用期信息
 * @returns {Promise} 返回license信息的Promise
 */
export function license() {
  return axios({
    url: "/api/sysMgr/webapi/admin-monitor/license",
    method: "get",
  });
}

/**
 * @description: 获取用户模板
 * @returns {Promise} 返回用户模板数据的Promise
 */
export function getTemplate() {
  return axios({
    url: "/api/sysMgr/webapi/users/template",
    method: "get",
  });
}

/**
 * @description: 批量导入用户
 * @param {FormData} data 导入数据
 * @returns {Promise} 返回导入结果的Promise
 */
export function impotrUser(data) {
  return axios({
    url: "/api/sysMgr/webapi/users/import",
    method: "post",
    data,
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
}
