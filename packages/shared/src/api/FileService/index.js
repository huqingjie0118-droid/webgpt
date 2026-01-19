import axios from "@shared/request/request";
import { validatenull } from '@shared/utils/validate';

/**
 * @description: 获取文件基本信息
 * @param {string} fileId 文件ID
 * @returns {Promise} 返回文件基本信息的Promise
 */
export function getFileBase(fileId) {
  return axios({
    url: "/api/fileService/file/" + fileId,
    method: "get",
  });
}

/**
 * @description: 下载文件
 * @param {string} fileId 文件ID
 * @param {boolean} preview 是否预览（默认 false，直接下载）
 * @returns {Promise} 返回文件下载的Promise
 *
 * ✅ 安全修复：移除 username 参数
 * 用户身份由后端从 JWT token 获取并验证访问权限
 */
export function download(fileId, preview = false) {
  return axios({
    url: "/api/fileService/download",
    method: "get",
    params: {
      file_id: fileId,
      preview: preview
    },
    responseType: "blob",
    // ✅ 安全修复：移除 username 参数
    // 后端从 JWT token 验证用户身份和文件访问权限
  });
}

/**
 * @description: 预览文件
 * @param {string} fileId 文件ID
 * @param {boolean} showAll 是否显示所有内容（已废弃，保留参数以兼容旧代码）
 * @returns {Promise} 返回文件预览的Promise
 *
 * ✅ 安全修复：移除 username 参数
 * 用户身份由后端从 JWT token 获取并验证访问权限
 */
export function preview(fileId, showAll = true) {
  return axios({
    url: "/api/fileService/download",
    method: "get",
    params: {
      file_id: fileId,
      preview: true
    },
    responseType: "blob",
    // ✅ 安全修复：移除 username 参数
    // 后端从 JWT token 验证用户身份和文件访问权限
  });
}

/**
 * @description: 根据文件ID获取文件详情
 * @param {string} fileId 文件ID
 * @returns {Promise} 返回文件详情的Promise
 *
 * ✅ 安全修复：移除 username 参数
 * 用户身份由后端从 JWT token 获取并验证访问权限
 */
export function getFileDetailById(fileId) {
  return axios({
    url: "/api/fileService/file/" + fileId,
    method: "get",
    // ✅ 安全修复：移除 username 参数
    // 后端从 JWT token 验证用户身份和文件访问权限
  });
}

/**
 * @description: 上传文件
 * @param {FormData} file 文件数据
 * @returns {Promise} 返回文件上传结果的Promise
 */
export function uploadFile(file) {
  return axios({
    url: "/api/fileService/upload" ,
    method: "post",
    data: file,
    headers: {
      'Content-Type': 'multipart/form-data'
    },
  });
}