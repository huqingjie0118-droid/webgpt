import axios from "./request.js";

/**
 * @deprecated 已废弃：不再添加用户信息到请求参数
 * 用户身份通过 JWT token 在后端获取，防止身份伪造
 * ✅ 安全修复：空函数保留接口兼容性
 */
function addInfo(params = {}) {
  // 空函数，不再添加 user_info
  // 后端从 JWT token 自动获取用户身份
}

// 工具库相关

/**
 * 工具库查询
 */
function tools_space_list(params = {}) {
  addInfo(params);
  return axios.post(`/tool/space/list`, params);
}
/**
 * 工具库删除
 */
function tools_space_delete(params = {}) {
  addInfo(params);
  return axios.post(`/tool/space/delete`, params);
}
/**
 * 工具库增加
 */
function tools_space_add(params = {}) {
  addInfo(params);
  return axios.post(`/tool/space/add`, params);
}

// 个人工具相关

/**
 * 查询
 */
function tools_list(params = {}) {
  addInfo(params);
  return axios.post(`/tool/list`, params);
}
/**
 * 新增
 */
function tools_add(params = {}) {
  addInfo(params);
  return axios.post(`/tool/add`, params);
}
/**
 * 修改
 */
function tools_edit(params = {}) {
  addInfo(params);
  return axios.post(`/tool/update`, params);
}
/**
 * 删除
 */
function tools_delete(params = {}) {
  addInfo(params);
  return axios.post(`/tool/delete`, params);
}
/**
 * 批量删除
 * @param {*} params 
 * @returns 
 */
function tools_batch_delete(params = {}) {
  addInfo(params);
  return axios.post(`/tool/batch/delete`, params);
}
/**
 * 批量创建
 * @param {*} params 
 * @returns 
 */
function tools_batch_add(params = {}) {
  addInfo(params);
  return axios.post(`/tool/batch/add`, params);
}
export {
  tools_add,
  tools_batch_delete,
  tools_delete,
  tools_list,
  tools_space_add,
  tools_space_delete,
  tools_space_list,
  tools_batch_add,
  tools_edit,
};
