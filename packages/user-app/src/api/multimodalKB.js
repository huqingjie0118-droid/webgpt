/**
 * 多模态知识库 API 服务模块
 * 提供与后端多模态知识库服务的接口调用
 *
 * 注意：后端 API 使用 space_name 作为空间标识（而非 space_id）
 */

import request from '@shared/request/request';

// 获取多模态知识库服务的基础 URL
const getBaseURL = () => {
  return window.project?.multimodalKBUrl || '/multimodal-kb';
};

// ==================== 知识空间管理 ====================

/**
 * 获取知识空间列表
 * @param {Object} params - 查询参数
 * @param {number} params.page - 页码（默认1）
 * @param {number} params.page_size - 每页数量（默认20）
 * @returns {Promise}
 */
export function getSpaceList(params = {}) {
  return request({
    url: `${getBaseURL()}/api/v1/spaces`,
    method: 'get',
    params: {
      page: params.page || 1,
      page_size: params.page_size || 20,
      ...params
    }
  });
}

/**
 * 获取知识空间详情
 * @param {string} spaceName - 空间名称（注意：使用 name 而非 id）
 * @returns {Promise}
 */
export function getSpaceDetail(spaceName) {
  return request({
    url: `${getBaseURL()}/api/v1/spaces/${encodeURIComponent(spaceName)}`,
    method: 'get'
  });
}

/**
 * 创建知识空间
 * @param {Object} data - 空间数据
 * @param {string} data.name - 空间名称（唯一标识）
 * @param {string} data.display_name - 显示名称
 * @param {string} data.description - 空间描述
 * @param {string} data.space_type - 空间类型 (PERSONAL/DEPARTMENT/PUBLIC)
 * @param {number} data.secrecy_level - 密级（0-4）
 * @param {string} data.dept_id - 部门ID（DEPARTMENT类型必填）
 * @param {Object} data.config - 空间配置
 * @returns {Promise}
 */
export function createSpace(data) {
  return request({
    url: `${getBaseURL()}/api/v1/spaces`,
    method: 'post',
    data
  });
}

/**
 * 更新知识空间
 * @param {string} spaceName - 空间名称
 * @param {Object} data - 更新数据
 * @param {string} data.display_name - 显示名称
 * @param {string} data.description - 描述
 * @param {Object} data.config - 配置
 * @returns {Promise}
 */
export function updateSpace(spaceName, data) {
  return request({
    url: `${getBaseURL()}/api/v1/spaces/${encodeURIComponent(spaceName)}`,
    method: 'put',
    data
  });
}

/**
 * 删除知识空间
 * @param {string} spaceName - 空间名称
 * @returns {Promise}
 */
export function deleteSpace(spaceName) {
  return request({
    url: `${getBaseURL()}/api/v1/spaces/${encodeURIComponent(spaceName)}`,
    method: 'delete'
  });
}

/**
 * 获取空间分享列表
 * @param {string} spaceName - 空间名称
 * @returns {Promise}
 */
export function getSpaceShares(spaceName) {
  return request({
    url: `${getBaseURL()}/api/v1/spaces/${encodeURIComponent(spaceName)}/shares`,
    method: 'get'
  });
}

/**
 * 添加空间分享
 * @param {string} spaceName - 空间名称
 * @param {Object} data - 分享数据
 * @param {string} data.share_type - 分享类型 (USER/DEPT/ROLE/PUBLIC)
 * @param {string} data.target_id - 目标ID
 * @returns {Promise}
 */
export function addSpaceShare(spaceName, data) {
  return request({
    url: `${getBaseURL()}/api/v1/spaces/${encodeURIComponent(spaceName)}/shares`,
    method: 'post',
    data
  });
}

/**
 * 移除空间分享
 * @param {string} spaceName - 空间名称
 * @param {string} shareType - 分享类型
 * @param {string} targetId - 目标ID
 * @returns {Promise}
 */
export function removeSpaceShare(spaceName, shareType, targetId) {
  return request({
    url: `${getBaseURL()}/api/v1/spaces/${encodeURIComponent(spaceName)}/shares/${shareType}/${targetId}`,
    method: 'delete'
  });
}

// ==================== 统计信息 ====================

/**
 * 获取总体统计信息
 * @returns {Promise}
 */
export function getOverallStats() {
  return request({
    url: `${getBaseURL()}/api/v1/statistics/overview`,
    method: 'get'
  });
}

/**
 * 获取空间统计信息
 * @returns {Promise}
 */
export function getSpaceStats() {
  return request({
    url: `${getBaseURL()}/api/v1/statistics/spaces`,
    method: 'get'
  });
}

/**
 * 获取文档统计信息
 * @param {number} spaceId - 空间ID（可选）
 * @returns {Promise}
 */
export function getDocumentStats(spaceId) {
  return request({
    url: `${getBaseURL()}/api/v1/statistics/documents`,
    method: 'get',
    params: spaceId ? { space_id: spaceId } : {}
  });
}

/**
 * 获取当前用户统计信息
 * @returns {Promise}
 */
export function getUserStats() {
  return request({
    url: `${getBaseURL()}/api/v1/statistics/user`,
    method: 'get'
  });
}

// ==================== 文档管理 ====================

/**
 * 获取文档列表
 * @param {string} spaceName - 空间名称
 * @param {Object} params - 查询参数
 * @param {number} params.page - 页码
 * @param {number} params.page_size - 每页数量
 * @returns {Promise}
 */
export function getDocumentList(spaceName, params = {}) {
  return request({
    url: `${getBaseURL()}/api/v1/spaces/${encodeURIComponent(spaceName)}/documents`,
    method: 'get',
    params: {
      page: params.page || 1,
      page_size: params.page_size || 20,
      ...params
    }
  });
}

/**
 * 获取文档详情
 * @param {string} spaceName - 空间名称
 * @param {string} docId - 文档ID（UUID）
 * @returns {Promise}
 */
export function getDocumentDetail(spaceName, docId) {
  return request({
    url: `${getBaseURL()}/api/v1/spaces/${encodeURIComponent(spaceName)}/documents/${docId}`,
    method: 'get'
  });
}

/**
 * 上传文档
 * @param {string} spaceName - 空间名称
 * @param {FormData} formData - 文件数据，需包含 file, doc_name, secrecy_level
 * @param {Function} onProgress - 上传进度回调
 * @returns {Promise}
 */
export function uploadDocument(spaceName, formData, onProgress) {
  return request({
    url: `${getBaseURL()}/api/v1/spaces/${encodeURIComponent(spaceName)}/documents/upload`,
    method: 'post',
    data: formData,
    headers: {
      'Content-Type': 'multipart/form-data'
    },
    onUploadProgress: (progressEvent) => {
      if (onProgress && progressEvent.total) {
        const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        onProgress(percent);
      }
    }
  });
}

/**
 * 创建文档记录（不上传文件）
 * @param {string} spaceName - 空间名称
 * @param {Object} data - 文档数据
 * @returns {Promise}
 */
export function createDocument(spaceName, data) {
  return request({
    url: `${getBaseURL()}/api/v1/spaces/${encodeURIComponent(spaceName)}/documents`,
    method: 'post',
    data
  });
}

/**
 * 删除文档
 * @param {string} spaceName - 空间名称
 * @param {string} docId - 文档ID
 * @returns {Promise}
 */
export function deleteDocument(spaceName, docId) {
  return request({
    url: `${getBaseURL()}/api/v1/spaces/${encodeURIComponent(spaceName)}/documents/${docId}`,
    method: 'delete'
  });
}

/**
 * 批量删除文档
 * @param {string} spaceName - 空间名称
 * @param {string[]} docIds - 文档ID列表
 * @returns {Promise}
 */
export function batchDeleteDocuments(spaceName, docIds) {
  // 后端暂未实现批量删除，逐个删除
  return Promise.all(docIds.map(id => deleteDocument(spaceName, id)));
}

/**
 * 获取文档可见范围列表
 * @param {string} spaceName - 空间名称
 * @param {string} docId - 文档ID
 * @returns {Promise}
 */
export function getDocumentVisibility(spaceName, docId) {
  return request({
    url: `${getBaseURL()}/api/v1/spaces/${encodeURIComponent(spaceName)}/documents/${docId}/visibility`,
    method: 'get'
  });
}

/**
 * 添加文档可见范围
 * @param {string} spaceName - 空间名称
 * @param {string} docId - 文档ID
 * @param {Object} data - 可见范围数据
 * @param {string} data.visibility_type - 类型 (USER/DEPT/ROLE)
 * @param {string} data.target_id - 目标ID
 * @returns {Promise}
 */
export function addDocumentVisibility(spaceName, docId, data) {
  return request({
    url: `${getBaseURL()}/api/v1/spaces/${encodeURIComponent(spaceName)}/documents/${docId}/visibility`,
    method: 'post',
    data
  });
}

/**
 * 移除文档可见范围
 * @param {string} spaceName - 空间名称
 * @param {string} docId - 文档ID
 * @param {string} visibilityType - 类型
 * @param {string} targetId - 目标ID
 * @returns {Promise}
 */
export function removeDocumentVisibility(spaceName, docId, visibilityType, targetId) {
  return request({
    url: `${getBaseURL()}/api/v1/spaces/${encodeURIComponent(spaceName)}/documents/${docId}/visibility/${visibilityType}/${targetId}`,
    method: 'delete'
  });
}

// ==================== 文档状态同步 ====================

/**
 * 同步单个文档的解析状态
 * @param {string} spaceName - 空间名称
 * @param {string} docId - 文档ID
 * @returns {Promise}
 */
export function syncDocumentStatus(spaceName, docId) {
  return request({
    url: `${getBaseURL()}/api/v1/spaces/${encodeURIComponent(spaceName)}/documents/${docId}/sync-status`,
    method: 'post'
  });
}

/**
 * 同步空间内所有处理中文档的状态
 * @param {string} spaceName - 空间名称
 * @returns {Promise}
 */
export function syncAllDocumentsStatus(spaceName) {
  return request({
    url: `${getBaseURL()}/api/v1/spaces/${encodeURIComponent(spaceName)}/documents/sync-all-status`,
    method: 'post'
  });
}

/**
 * 下载文档（返回解析后的 Markdown 格式内容）
 *
 * 注意：仅当文档状态为 FINISHED 时可下载
 *
 * @param {string} spaceName - 空间名称
 * @param {string} docId - 文档ID
 * @returns {Promise<Blob>} 返回 Markdown 格式的文件 Blob
 */
export function downloadDocument(spaceName, docId) {
  return request({
    url: `${getBaseURL()}/api/v1/spaces/${encodeURIComponent(spaceName)}/documents/${docId}/download`,
    method: 'get',
    responseType: 'blob'
  });
}

/**
 * 重新处理文档
 *
 * 从文件服务下载原始文件，重新提交给 FileLoader 解析
 *
 * @param {string} spaceName - 空间名称
 * @param {string} docId - 文档ID
 * @returns {Promise}
 */
export function reprocessDocument(spaceName, docId) {
  return request({
    url: `${getBaseURL()}/api/v1/spaces/${encodeURIComponent(spaceName)}/documents/${docId}/reprocess`,
    method: 'post'
  });
}

// ==================== 检索功能 ====================

/**
 * 执行检索
 * @param {string} spaceName - 空间名称
 * @param {Object} data - 检索参数
 * @param {string} data.query - 查询文本
 * @param {string} data.mode - 检索模式 (vector/graph/hybrid)
 * @param {number} data.top_k - 返回数量
 * @returns {Promise}
 */
export function executeRetrieval(spaceName, data) {
  return request({
    url: `${getBaseURL()}/api/v1/spaces/${encodeURIComponent(spaceName)}/retrieve`,
    method: 'post',
    data
  });
}

// ==================== 知识图谱 ====================

/**
 * 获取图谱统计
 * @param {string} spaceName - 空间名称
 * @returns {Promise}
 */
export function getGraphStats(spaceName) {
  return request({
    url: `${getBaseURL()}/api/v1/spaces/${encodeURIComponent(spaceName)}/knowledge-graph/stats`,
    method: 'get'
  });
}

/**
 * 搜索实体（全局）
 * @param {Object} params - 查询参数
 * @param {string} params.query - 搜索关键词
 * @param {string} params.entity_type - 实体类型（可选）
 * @param {number} params.space_id - 指定空间ID（可选）
 * @param {number} params.limit - 返回数量限制
 * @returns {Promise}
 */
export function searchEntities(params = {}) {
  return request({
    url: `${getBaseURL()}/api/v1/knowledge-graph/entities`,
    method: 'get',
    params
  });
}

/**
 * 获取实体详情
 * @param {string} entityId - 实体ID
 * @returns {Promise}
 */
export function getEntityDetail(entityId) {
  return request({
    url: `${getBaseURL()}/api/v1/knowledge-graph/entities/${entityId}`,
    method: 'get'
  });
}

/**
 * 获取实体关系
 * @param {string} entityId - 实体ID
 * @param {Object} params - 查询参数
 * @param {string} params.direction - 关系方向 (in/out/both)
 * @param {number} params.limit - 返回数量限制
 * @returns {Promise}
 */
export function getEntityRelations(entityId, params = {}) {
  return request({
    url: `${getBaseURL()}/api/v1/knowledge-graph/entities/${entityId}/relations`,
    method: 'get',
    params
  });
}

// ==================== 系统服务 ====================

/**
 * 检查服务健康状态
 * @returns {Promise}
 */
export function checkHealth() {
  return request({
    url: `${getBaseURL()}/health`,
    method: 'get'
  });
}
