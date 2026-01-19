// 智能体管理API
import request from '../request'

// 智能体API基础路径
const AGENT_API_BASE = '/v1/agents'

/**
 * 获取智能体列表
 * @param {Object} params - 查询参数
 * @param {number} params.page - 页码
 * @param {number} params.limit - 每页数量
 * @param {string} params.name - 智能体名称（模糊搜索）
 * @param {string} params.created_by - 创建者ID
 * @param {boolean} params.is_public - 是否公开
 * @param {string} params.chat_mode - 对话模式
 * @returns {Promise} 智能体列表
 */
export function apiGetAgentList(params = {}) {
  return request({
    url: `${AGENT_API_BASE}/list`,
    method: 'POST',
    data: params
  })
}

/**
 * 获取智能体详情
 * @param {string} agentId - 智能体ID
 * @returns {Promise} 智能体详情
 */
export function apiGetAgentDetail(agentId) {
  return request({
    url: `${AGENT_API_BASE}/${agentId}/detail`,
    method: 'GET'
  })
}

/**
 * 创建智能体
 * @param {Object} agentData - 智能体数据
 * @returns {Promise} 创建结果
 */
export function apiCreateAgent(agentData) {
  return request({
    url: AGENT_API_BASE,
    method: 'POST',
    data: agentData
  })
}

/**
 * 更新智能体
 * @param {string} agentId - 智能体ID
 * @param {Object} agentData - 更新的智能体数据
 * @returns {Promise} 更新结果
 */
export function apiUpdateAgent(agentId, agentData) {
  return request({
    url: `${AGENT_API_BASE}/${agentId}`,
    method: 'PUT',
    data: agentData
  })
}

/**
 * 删除智能体
 * @param {string} agentId - 智能体ID
 * @returns {Promise} 删除结果
 */
export function apiDeleteAgent(agentId) {
  return request({
    url: `${AGENT_API_BASE}/${agentId}`,
    method: 'DELETE'
  })
}

/**
 * 获取智能体模板列表
 * @param {Object} params - 查询参数
 * @returns {Promise} 模板列表
 */
export function apiGetAgentTemplates(params = {}) {
  return request({
    url: `${AGENT_API_BASE}/templates`,
    method: 'GET',
    params
  })
}

/**
 * 从模板创建智能体
 * @param {Object} templateData - 模板数据
 * @returns {Promise} 创建结果
 */
export function apiCreateFromTemplate(templateData) {
  return request({
    url: `${AGENT_API_BASE}/create-from-template`,
    method: 'POST',
    data: templateData
  })
}

/**
 * 导入智能体配置
 * @param {Object} agentConfig - 智能体配置
 * @returns {Promise} 导入结果
 */
export function apiImportAgent(agentConfig) {
  return request({
    url: `${AGENT_API_BASE}/import`,
    method: 'POST',
    data: agentConfig
  })
}

/**
 * 导出智能体配置
 * @param {string} agentId - 智能体ID
 * @returns {Promise} 导出结果
 */
export function apiExportAgent(agentId) {
  return request({
    url: `${AGENT_API_BASE}/${agentId}/export`,
    method: 'GET'
  })
}

/**
 * 发布智能体
 * @param {string} agentId - 智能体ID
 * @param {Object} publishData - 发布配置
 * @returns {Promise} 发布结果
 */
export function apiPublishAgent(agentId, publishData) {
  return request({
    url: `${AGENT_API_BASE}/${agentId}/publish`,
    method: 'POST',
    data: publishData
  })
}

/**
 * 取消发布智能体
 * @param {string} agentId - 智能体ID
 * @returns {Promise} 取消发布结果
 */
export function apiUnpublishAgent(agentId) {
  return request({
    url: `${AGENT_API_BASE}/${agentId}/publish`,
    method: 'DELETE'
  })
}

/**
 * 获取已发布的智能体列表
 * @param {Object} params - 查询参数
 * @returns {Promise} 已发布智能体列表
 */
export function apiGetPublishedAgents(params = {}) {
  return request({
    url: `${AGENT_API_BASE}/published`,
    method: 'GET',
    params
  })
}

/**
 * 与智能体对话
 * @param {Object} chatData - 对话数据
 * @returns {Promise} 对话结果
 */
export function apiChatWithAgent(chatData) {
  return request({
    url: `${AGENT_API_BASE}/chat`,
    method: 'POST',
    data: chatData
  })
}

/**
 * 搜索智能体
 * @param {Object} params - 搜索参数
 * @returns {Promise} 搜索结果
 */
export function apiSearchAgents(params = {}) {
  return request({
    url: `${AGENT_API_BASE}/search`,
    method: 'GET',
    params
  })
}

/**
 * 获取用户的智能体列表
 * @param {string} userId - 用户ID
 * @returns {Promise} 用户智能体列表
 */
export function apiGetUserAgents(userId) {
  return request({
    url: `${AGENT_API_BASE}/user/${userId}`,
    method: 'GET'
  })
}

/**
 * 更新智能体状态
 * @param {string} agentId - 智能体ID
 * @param {string} status - 状态
 * @returns {Promise} 更新结果
 */
export function apiUpdateAgentStatus(agentId, status) {
  return request({
    url: `${AGENT_API_BASE}/${agentId}/status`,
    method: 'PATCH',
    params: { status }
  })
}

export default {
  apiGetAgentList,
  apiGetAgentDetail,
  apiCreateAgent,
  apiUpdateAgent,
  apiDeleteAgent,
  apiGetAgentTemplates,
  apiCreateFromTemplate,
  apiImportAgent,
  apiExportAgent,
  apiPublishAgent,
  apiUnpublishAgent,
  apiGetPublishedAgents,
  apiChatWithAgent,
  apiSearchAgents,
  apiGetUserAgents,
  apiUpdateAgentStatus
}