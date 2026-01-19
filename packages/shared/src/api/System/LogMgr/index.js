/*
 * @Description: 日志管理API接口
 * @Author: 肖一飞
 * @Date: 2022-02-28 09:34:23
 */
import axios from "@shared/request/request";

/**
 * @description: 获取日志列表
 * @param {number} page 页码
 * @param {number} limit 每页条数
 * @param {Object} params 查询参数
 * @returns {Promise} 返回日志列表数据的Promise
 */
export function getList(page, limit, params) {
  return axios({
    url: "/api/sysMgr/webapi/operation-logs",
    method: "get",
    params: {
      page,
      page_size: limit,  // Backend expects page_size, not limit
      ...params,
    },
  });
}

/**
 * @description: 删除日志
 * @param {string} ids 日志ID列表，多个ID用逗号分隔
 * @returns {Promise} 返回删除结果的Promise
 */
export function deleteIds(ids) {
  return axios({
    url: "/api/sysMgr/webapi/operation-logs/" + ids,
    method: "delete",
  });
}

/**
 * @description: 获取日志详情
 * @param {string} id 日志ID
 * @returns {Promise} 返回日志详情数据的Promise
 */
export function getDetail(id) {
  return axios({
    url: "/api/sysMgr/webapi/operation-logs/" + id,
    method: "get",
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

/**
 * @description: 导出日志文件
 * @param {Object} data 导出参数
 * @returns {Promise} 返回导出文件的Promise
 */
export function exportFile(data) {
  return axios({
    url: "/api/sysMgr/webapi/operation-logs/logs-all/export",
    method: "get",
    params: data,
  });
}

/**
 * @description: 统计最近七天的日志
 * @returns {Promise} 返回统计结果的Promise
 */
export function statisticsLog() {
  return axios({
    url: "/api/sysMgr/webapi/operation-logs/statistic/logsInLatestSevenDays",
    method: "get",
  });
}

/**
 * @description: 统计日志
 * @param {number} interval 时间间隔
 * @param {string} timeUnit 时间单位
 * @returns {Promise} 返回统计结果的Promise
 */
export function statisticsLogs(interval, timeUnit) {
  return axios({
    url: "/api/sysMgr/webapi/operation-logs/statistic",
    method: "get",
    params: { interval, timeUnit },
  });
}

/**
 * @description: 获取阈值信息
 * @param {string} thresholdCode 阈值代码
 * @returns {Promise} 返回阈值信息的Promise
 */
export function getThreshold(thresholdCode) {
  return axios({
    url: `/api/sysMgr/webapi/operation-logs-threshold/infoByCode/${thresholdCode}`,
    method: "get",
  });
}

/**
 * @description: 设置阈值
 * @param {Object} data 阈值数据
 * @returns {Promise} 返回设置结果的Promise
 */
export function setThreshold(data) {
  return axios({
    url: "/api/sysMgr/webapi/operation-logs-threshold",
    method: "put",
    data,
  });
}

/**
 * @description: 获取操作名称列表
 * @returns {Promise} 返回操作名称列表的Promise
 */
export function getActionName() {
  return axios({
    url: "/api/sysMgr/webapi/operation-logs/action-list",
    method: "get",
  });
}

/**
 * @description: 获取操作名称映射 (action_name -> 中文名称)
 * @returns {Promise} 返回操作名称映射对象的Promise
 * @example 返回格式: {"CREATE_SPACE": "创建知识库", "DELETE_SPACE": "删除知识库", ...}
 */
export function getActionNameMapping() {
  return axios({
    url: "/api/sysMgr/webapi/operation-logs/action-names",
    method: "get",
  });
}

/**
 * @description: 获取模块名称映射 (action_module -> 中文名称)
 * @returns {Promise} 返回模块名称映射对象的Promise
 * @example 返回格式: {"KNOWLEDGE": "知识库管理", "DATABASE": "数据库管理", ...}
 */
export function getActionModuleMapping() {
  return axios({
    url: "/api/sysMgr/webapi/operation-logs/action-modules",
    method: "get",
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

/**
 * @description: 导出日志审计报告
 * @returns {Promise} 返回导出文件的Promise
 */
export function exportLogAuditReport() {
  return axios({
    url: "/api/sysMgr/webapi/operation-logs/exportLogAuditReport",
    method: "get",
    responseType: "blob",
  });
}

/**
 * @description: 记录用户密级变更
 * @param {Object} data 密级变更数据
 * @param {string} data.username 用户名
 * @param {string} data.oldGradeText 旧密级文本
 * @param {string} data.newGradeText 新密级文本
 * @returns {Promise} 返回记录结果的Promise
 */
export function recordUserGradeChanged(data) {
  return axios({
    url: "/api/sysMgr/webapi/operation-logs/recordUserGradeChanged",
    method: "post",
    data,
  });
}
