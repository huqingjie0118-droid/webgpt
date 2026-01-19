/*
 * @Description: 反馈功能API接口
 * @Author: 胡庆杰
 * @LastEditTime: 2025-09-04
 * @FilePath: \src\api\Feedback\index.js
 */
import axios from "@shared/request/request";

/**
 * @description: 提交普通反馈
 * @param {FormData} data 反馈数据
 * @returns {Promise} 返回提交结果的Promise
 */
export function submitGeneralFeedback(data) {
  return axios({
    url: "/api/v1/feedback/general/submit",
    method: "post",
    data,
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
}

/**
 * @description: 获取当前用户的反馈列表
 * @param {Object} params 查询参数
 * @returns {Promise} 返回反馈列表数据的Promise
 */
export function getMyFeedbackList(params) {
  return axios({
    url: "/api/v1/feedback/general/my-list",
    method: "get",
    params,
  });
}

/**
 * @description: 获取所有用户的反馈列表
 * @param {Object} params 查询参数
 * @returns {Promise} 返回反馈列表数据的Promise
 */
export function getAllFeedbackList(params) {
  return axios({
    url: "/api/v1/feedback/general/all-list", 
    method: "get",
    params,
  });
}

/**
 * @description: 删除反馈
 * @param {string} id 反馈ID
 * @returns {Promise} 返回删除结果的Promise
 */
export function deleteFeedback(id) {
  return axios({
    url: `/api/v1/feedback/general/${id}`,
    method: "delete",
  });
}

/**
 * @description: 更新反馈状态
 * @param {string} id 反馈ID
 * @param {string} status 新状态
 * @returns {Promise} 返回更新结果的Promise
 *
 * ✅ 安全修复：移除 adminUserInfo 参数
 * 管理员身份由后端从 JWT token 验证，防止权限提升��击
 */
export function updateFeedbackStatus(id, status) {
  const formData = new FormData()
  formData.append('status', status)
  // ✅ 安全修复：移除 admin_user_id 和 admin_user_name 传递
  // 管理员身份由后端从 JWT token 自动获取并验证权限

  return axios({
    url: `/api/v1/feedback/general/${id}/status`,
    method: "put",
    data: formData,
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
}

/**
 * @description: 回复反馈
 * @param {string} id 反馈ID
 * @param {string} reply 回复内容
 * @returns {Promise} 返回回复结果的Promise
 *
 * ✅ 安全修复：移除 adminUserInfo 参数
 * 管理员身份由后端从 JWT token 验证，防止权限提升攻击
 */
export function replyToFeedback(id, reply) {
  const formData = new FormData()
  formData.append('reply', reply)
  // ✅ 安全修复：移除 admin_user_id 和 admin_user_name 传递
  // 管理员身份由后端从 JWT token 自动获取并验证权限

  return axios({
    url: `/api/v1/feedback/general/${id}/reply`,
    method: "post",
    data: formData,
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
}

/**
 * @description: 获取反馈详情
 * @param {string} id 反馈ID
 * @returns {Promise} 返回反馈详情数据的Promise
 */
export function getFeedbackDetail(id) {
  return axios({
    url: `/api/v1/feedback/general/${id}`,
    method: "get",
  });
}