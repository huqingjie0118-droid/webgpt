/*
 * @Description: 部门管理API接口
 * @Author: 张潇康
 * @LastEditTime: 2023-11-30 14:20:23
 * @FilePath: \demo\src\api\System\Dept\index.js
 */
import axios from "@shared/request/request";

/**
 * @description: 获取部门树
 * @returns {Promise} 返回部门树数据的Promise
 */
export function getDeptList() {
  return axios({
    url: "/api/sysMgr/webapi/depts/tree/-2",
    method: "get",
  });
}

/**
 * @description: 获取部门的扁平结构
 * @param {string} id 部门ID
 * @returns {Promise} 返回部门扁平结构数据的Promise
 */
export function flatStructure(id) {
  return axios({
    url: "/api/sysMgr/webapi/depts/flat-structure/" + id,
    method: "get",
  });
}

/**
 * @description: 获取部门详情
 * @param {string} id 部门ID
 * @returns {Promise} 返回部门详情数据的Promise
 */
export function getDeptDetail(id) {
  return axios({
    url: "/api/sysMgr/webapi/depts/" + id,
    method: "get",
  });
}

/**
 * @description: 检查部门名称是否存在
 * @param {string} pid 父部门ID
 * @param {string} name 部门名称
 * @returns {Promise} 返回检查结果的Promise
 */
export function existName(pid, name) {
  return axios({
    url: "/api/sysMgr/webapi/depts/exist/" + pid + "/" + name,
    method: "get",
  });
}

/**
 * @description: 创建部门
 * @param {Object} formData 部门数据
 * @returns {Promise} 返回创建结果的Promise
 */
export function create(formData) {
  return axios({
    url: "/api/sysMgr/webapi/depts",
    method: "post",
    data: formData,
  });
}

/**
 * @description: 编辑部门
 * @param {Object} formData 部门数据
 * @returns {Promise} 返回编辑结果的Promise
 */
export function edit(formData) {
  return axios({
    url: "/api/sysMgr/webapi/depts",
    method: "put",
    data: formData,
  });
}

/**
 * @description: 删除部门
 * @param {string} ids 部门ID列表，多个ID用逗号分隔
 * @returns {Promise} 返回删除结果的Promise
 */
export function deleteDept(ids) {
  return axios({
    url: "/api/sysMgr/webapi/depts/" + ids,
    method: "delete",
  });
}
