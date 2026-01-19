/*
 * @Description: 密级管理API接口
 * @Author: 张潇康
 * @LastEditTime: 2023-11-30 13:35:09
 * @FilePath: \demo\src\api\System\Secrecy\index.js
 */
import axios from "@shared/request/request";

/**
 * @description: 获取用户密级列表
 * @returns {Promise} 返回用户密级列表数据的Promise
 */
export function getUserGradeList() {
  return axios({
    url: "/api/sysMgr/webapi/data-dict/user-secrecy",
    method: "get",
  });
}

/**
 * @description: 获取最低资源密级
 * @returns {Promise} 返回最低资源密级数据的Promise
 */
export function getLowestResourceGrade() {
  return axios({
    url: "/api/sysMgr/webapi/data-dict/getLowestResourceGrade",
    method: "get",
  });
}

/**
 * @description: 获取用户可访问的密级资源
 * @returns {Promise} 返回可访问密级资源数据的Promise
 */
export function allowResourceGrades() {
  return axios({
    url: "/api/sysMgr/webapi/data-dict/allow-resource-grades",
    method: "get",
  });
}

/**
 * @description: 获取所有的密级资源
 * @returns {Promise} 返回所有密级资源数据的Promise
 */
export function getAllResourceGrade() {
  return axios({
    url: "/api/sysMgr/webapi/data-dict/all-resource-grades",
    method: "get",
  });
}

/**
 * @description: 获取用户允许的密级列表
 * @param {string} params 参数
 * @returns {Promise} 返回用户允许密级列表数据的Promise
 */
export function allowUserGrades(params) {
  return axios({
    url: `/api/sysMgr/rpc/secrecy/allow-user-grades/${params}`,
    method: "get",
  });
}

/**
 * 记录谁修改了谁的密级
 * @param {Object} data 密级变更记录数据
 * @param {string} data.oldGradeText 原密级文本
 * @param {string} data.newGradeText 新密级文本
 * @param {string} data.username 被修改密级的用户名
 * @returns {Promise} 返回记录操作结果的Promise
 */
export function recordUserGradeChanged(data) {
  return axios({
    url: "/api/sysMgr/operation-logs/recordUserGradeChanged",
    method: "POST",
    data,
  });
}
