import axios from "@shared/request/request";

/**
 * @description: 获取功能点树
 * @param {number} nodeId 节点ID
 * @returns {Promise} 返回功能点树数据的Promise
 */
export function getFunctionTree(nodeId = 2) {
  return axios.get("/api/sysMgr/webapi/functions/tree/" + nodeId);
}

/**
 * @description: 创建功能点按钮
 * @param {Object} data 按钮数据
 * @returns {Promise} 返回创建结果的Promise
 */
export function createBtn(data) {
  return axios({
    url: "/api/sysMgr/webapi/functions/button",
    method: "post",
    data,
  });
}

/**
 * @description: 更新功能点按钮
 * @param {Object} data 按钮数据
 * @param {string} data.functionId 功能点ID
 * @returns {Promise} 返回更新结果的Promise
 */
export function updateBtn(data) {
  return axios({
    url: `/api/sysMgr/webapi/functions/button/${data.functionId}`,
    method: "put",
    data,
  });
}

/**
 * @description: 删除功能点按钮
 * @param {string} functionId 功能点ID
 * @param {string} btnKeys 按钮键值
 * @returns {Promise} 返回删除结果的Promise
 */
export function removeBtn(functionId, btnKeys) {
  return axios({
    url: `/api/sysMgr/webapi/functions/button/${functionId}/${btnKeys}`,
    method: "delete",
  });
}

/**
 * @description: 查询功能点下的按钮
 * @param {string} functionId 功能点ID
 * @returns {Promise} 返回按钮列表数据的Promise
 */
export function queryBtns(functionId) {
  return axios({
    url: `/api/sysMgr/webapi/functions/button/${functionId}`,
    method: "get",
  });
}

/**
 * @description: 删除功能点
 * @param {string} ids 功能点ID列表，多个ID用逗号分隔
 * @returns {Promise} 返回删除结果的Promise
 */
export function remove(ids) {
  return axios({
    url: "/api/sysMgr/webapi/functions/" + ids,
    method: "delete",
  });
}

/**
 * @description: 更新功能点
 * @param {Object} formData 功能点数据
 * @returns {Promise} 返回更新结果的Promise
 */
export function update(formData) {
  return axios({
    url: "/api/sysMgr/webapi/functions/function",
    method: "put",
    data: formData,
  });
}

/**
 * @description: 创建功能点
 * @param {Object} formData 功能点数据
 * @returns {Promise} 返回创建结果的Promise
 */
export function create(formData) {
  return axios({
    url: "/api/sysMgr/webapi/functions",
    method: "post",
    data: formData,
  });
}

/**
 * @description: 获取Tbom树
 * @param {string} filter 过滤条件
 * @returns {Promise} 返回Tbom树数据的Promise
 */
export function getTbomTree(filter = "") {
  return axios({
    url: "/api/dataMgr/tbom-tree/tbomsForSelector?filter=" + filter,
    method: "get",
  });
}
