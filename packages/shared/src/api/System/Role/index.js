import axios from "@shared/request/request";

/**
 * @description: 获取角色在功能点下的按钮权限
 * @param {string} functionId 功能点ID
 * @param {string} name 按钮名称
 * @param {string} roleId 角色ID
 * @returns {Promise} 返回按钮权限数据的Promise
 */
export function getBtn(functionId, name, roleId) {
  return axios({
    url: `/api/sysMgr/webapi/roles/granted-btn/${roleId}/${functionId}`,
    method: "GET",
    params: { name },
  });
}

/**
 * @description: 获取功能点树
 * @param {number} nodeId 节点ID
 * @returns {Promise} 返回功能点树数据的Promise
 */
export function getFunctionTree(nodeId = 2) {
  return axios.get("/api/sysMgr/webapi/functions/tree/" + nodeId);
}

/**
 * @description: 查询角色列表
 * @param {number} page 页码
 * @param {number} limit 每页条数
 * @param {Object} params 查询参数
 * @returns {Promise} 返回角色列表数据的Promise
 */
export function getList(page = 1, limit = 200, params) {
  return axios({
    url: "/api/sysMgr/webapi/roles",
    method: "get",
    params: {
      page,
      limit,
      ...params,
    },
  });
}

/**
 * @description: 获取角色详情
 * @param {string} id 角色ID
 * @returns {Promise} 返回角色详情数据的Promise
 */
export function getRoleDetail(id) {
  return axios({
    url: "/api/sysMgr/webapi/roles/" + id,
    method: "get",
  });
}

/**
 * @description: 保存角色
 * @param {Object} row 角色数据
 * @returns {Promise} 返回保存结果的Promise
 */
export function save(row) {
  return axios({
    url: "/api/sysMgr/webapi/roles",
    method: "POST",
    data: row,
  });
}

/**
 * @description: 编辑角色
 * @param {Object} row 角色数据
 * @returns {Promise} 返回编辑结果的Promise
 */
export function edit(row) {
  return axios({
    url: "/api/sysMgr/webapi/roles",
    method: "put",
    data: row,
  });
}

/**
 * @description: 删除角色
 * @param {string} ids 角色ID列表，多个ID用逗号分隔
 * @returns {Promise} 返回删除结果的Promise
 */
export function remove(ids) {
  return axios({
    url: "/api/sysMgr/webapi/roles/" + ids,
    method: "delete",
  });
}

/**
 * @description: 获取角色的功能点列表
 * @param {boolean} isAssigned 是否已分配
 * @param {string} roleId 角色ID
 * @returns {Promise} 返回功能点列表数据的Promise
 */
export function getFuncList(isAssigned, roleId) {
  return axios({
    url: "/api/sysMgr/webapi/roles/" + roleId + "/functionTrees",
    method: "get",
    params: {
      isAssigned,
    },
  });
}

/**
 * @description: 设置角色功能点
 * @param {string} roleId 角色ID
 * @param {string} optIds 功能点ID列表
 * @param {boolean} isAssigned 是否已分配
 * @returns {Promise} 返回设置结果的Promise
 */
export function setRoleFunc(roleId, optIds, isAssigned) {
  return axios({
    url: "/api/sysMgr/webapi/roles/" + roleId + "/functions",
    method: "post",
    params: {
      isAssigned,
      optIds,
    },
  });
}

/**
 * @description: 检查角色名称是否存在
 * @param {string} name 角色名称
 * @returns {Promise} 返回检查结果的Promise
 */
export function existName(name) {
  return axios({
    url: "/api/sysMgr/webapi/roles/exist/" + name,
    method: "GET",
  });
}

/**
 * @description: 获取功能点下的所有按钮
 * @param {string} functionId 功能点ID
 * @returns {Promise} 返回按钮列表数据的Promise
 */
export function getAllBtn(functionId) {
  return axios({
    url: `/api/sysMgr/webapi/functions/button/${functionId}`,
    method: "GET",
  });
}

/**
 * @description: 保存角色在功能点下的按钮权限
 * @param {Object} data 按钮权限数据
 * @returns {Promise} 返回保存结果的Promise
 */
export function saveBtn(data) {
  return axios({
    url: "/api/sysMgr/webapi/roles/granted-btn",
    method: "post",
    data,
  });
}

/**
 * @description: 导出角色列表为Excel
 * @returns {Promise} 返回导出文件的Promise
 */
export function exportRoles() {
  return axios({
    url: "/api/sysMgr/webapi/roles/export",
    method: "GET",
    responseType: "blob",
  });
}

/**
 * @description: 导出用户角色关系为Excel
 * @returns {Promise} 返回导出文件的Promise
 */
export function exportUserRole() {
  return axios({
    url: "/api/sysMgr/webapi/roles/export-user-role",
    method: "GET",
    responseType: "blob",
  });
}

/**
 * @description: 角色分配数据模式
 * @param {string} roleId 角色ID
 * @param {boolean} assigned 是否已分配
 * @param {string} schemaIds 数据模式ID列表
 * @returns {Promise} 返回分配结果的Promise
 */
export function roleAssignSchema(roleId, assigned, schemaIds) {
  return axios({
    url: "/api/sysMgr/webapi/role-schema/" + roleId,
    method: "post",
    params: {
      assigned,
      schemaIds,
    },
  });
}

/**
 * @description: 设置角色按钮类型权限
 * @param {string} roleId 角色ID
 * @param {boolean} assigned 是否已分配
 * @param {string} buttonTypeIds 按钮类型ID列表
 * @returns {Promise} 返回设置结果的Promise
 */
export function setAuthority(roleId, assigned, buttonTypeIds) {
  return axios({
    url: "/api/sysMgr/webapi/role-button/" + roleId,
    method: "post",
    params: {
      buttonTypeIds,
      assigned,
    },
  });
}

/**
 * @description: 获取角色的数据模式列表
 * @param {number} limit 每页条数
 * @param {number} page 页码
 * @param {string} roleId 角色ID
 * @param {boolean} assigned 是否已分配
 * @returns {Promise} 返回数据模式列表数据的Promise
 */
export function getRoleSchemaList(limit, page, roleId, assigned) {
  return axios({
    url: "/api/sysMgr/webapi/role-schema/" + roleId,
    method: "get",
    params: {
      limit,
      page,
      assigned,
    },
  });
}

/**
 * @description: 获取角色的按钮类型权限
 * @param {number} page 页码
 * @param {number} limit 每页条数
 * @param {boolean} assigned 是否已分配
 * @param {string} roleId 角色ID
 * @returns {Promise} 返回按钮类型权限数据的Promise
 */
export function getAuthority(page, limit, assigned, roleId) {
  return axios({
    url: "/api/sysMgr/webapi/role-button/" + roleId,
    method: "get",
    params: {
      page,
      limit,
      assigned,
    },
  });
}

/**
 * @description: 设置角色下的用户
 * @param {string} roleId 角色ID
 * @param {boolean} isAssigned 是否已分配
 * @param {string} optIds 用户ID列表
 * @returns {Promise} 返回设置结果的Promise
 */
export function setUserByRole(roleId, isAssigned, optIds) {
  return axios({
    url: "/api/sysMgr/webapi/roles/" + roleId + "/users",
    method: "post",
    params: {
      isAssigned,
      optIds,
    },
  });
}

/**
 * @description: 查询角色下的用户列表
 * @param {number} page 页码
 * @param {number} limit 每页条数
 * @param {boolean} isAssigned 是否已分配
 * @param {Object} queryForm 查询表单
 * @param {string} roleId 角色ID
 * @returns {Promise} 返回用户列表数据的Promise
 */
export function getUserByRole(page, limit, isAssigned, queryForm, roleId) {
  return axios({
    url: "/api/sysMgr/webapi/roles/" + roleId + "/users",
    method: "get",
    params: {
      page,
      limit,
      ...queryForm,
      isAssigned,
    },
  });
}
