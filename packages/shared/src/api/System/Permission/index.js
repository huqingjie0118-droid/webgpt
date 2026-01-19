/*
 * @Description: 权限管理API接口
 * @Author: 张潇康
 * @LastEditTime: 2023-11-29 17:42:44
 * @FilePath: \demo\src\api\System\Permission\index.js
 */
import axios from "@shared/request/request";

/**
 * @description: 获取用户的顶级功能点
 * @returns {Promise} 返回顶级功能点数据的Promise
 */
export function getTop() {
  return axios({
    url: "/api/sysMgr/webapi/functions/current-user/top",
    method: "get",
  });
}

/**
 * @description: 获取用户拥有的子系统功能点
 * @returns {Promise} 返回子系统功能点数据的Promise
 */
export function getSubSystem() {
  return axios({
    url: "/api/sysMgr/webapi/functions/current-user/sub-system",
    method: "get",
  });
}

/**
 * @description: 获取用户的所有功能点
 * @returns {Promise} 返回所有功能点数据的Promise
 */
export function getAll() {
  return axios({
    url: "/api/sysMgr/webapi/functions/current-user/all",
    method: "get",
  });
}
