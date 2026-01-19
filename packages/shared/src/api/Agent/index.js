import axios from "@shared/request/request";

/**
 * 智能体API
 */

/**
 * @description: 获取智能体列表
 * @param {Object} params 查询参数
 * @param {number} params.page 页码
 * @param {number} params.limit 每页条数
 * @param {string} params.name 智能体名称
 * @param {string} params.status 状态
 * @param {string} params.chat_mode 聊天模式
 * @param {string} params.created_by 创建者
 * @param {string} params.visibility 可见性
 * @param {Array} params.tags 标签
 * @returns {Promise} 返回智能体列表数据的Promise
 */
export function getAgentList(params = {}) {
  // 构建请求体，符合后端AgentQueryRequest模型
  const requestBody = {
    page: params.page || 1,
    limit: params.limit || 25,
    name: params.name || null,
    status: params.status || null,
    chat_mode: params.chat_mode || null,
    created_by: params.created_by || null,
    visibility: params.visibility || null,
    tags: params.tags || []
  };

  return axios.post('/api/v1/agent-manage/agents/list', requestBody);
}

/**
 * @description: 获取智能体详情
 * @param {string} agentId 智能体ID
 * @returns {Promise} 返回智能体详情数据的Promise
 */
export function getAgentDetail(agentId) {
  return axios.get(`/api/v1/agent-manage/agents/${agentId}/detail`)
}

/**
 * @description: 创建智能体
 * @param {Object} data 智能体数据
 * @returns {Promise} 返回创建结果的Promise
 */
export function addAgent(data) {
  return axios.post('/api/v1/agent-manage/agents', data);
}

/**
 * @description: 更新智能体
 * @param {string} agentId 智能体ID
 * @param {Object} data 智能体数据
 * @returns {Promise} 返回更新结果的Promise
 */
export function updateAgent(agentId, data) {
  return axios.put(`/api/v1/agent-manage/agents/${agentId}`, data)
}

/**
 * @description: 删除智能体
 * @param {string} agentId 智能体ID
 * @returns {Promise} 返回删除结果的Promise
 */
export function deleteAgent(agentId) {
  return axios.delete(`/api/v1/agent-manage/agents/${agentId}`)
}

/**
 * @description: 更新智能体状态（激活/发布等）
 * @param {string} agentId 智能体ID
 * @param {string} status 状态值（active/inactive）
 * @returns {Promise} 返回更新状态结果的Promise
 */
export function updateAgentStatus(agentId, status) {
  return axios.patch(`/api/v1/agent-manage/agents/${agentId}/status?status=${status}`)
}

/**
 * @description: 获取用户的智能体
 * @param {string} userId 用户ID
 * @returns {Promise} 返回用户智能体列表数据的Promise
 */
export function getUserAgents(userId) {
  return axios.get(`/api/v1/agent-manage/agents/user/${userId}`)
}

/**
 * @description: 搜索智能体
 * @param {Object} params 搜索参数
 * @returns {Promise} 返回搜索结果数据的Promise
 */
export function searchAgents(params) {
  return axios.get('/api/v1/agent-manage/agents/search', { params })
}

/**
 * @description: 克隆智能体
 * @param {string} agentId 智能体ID
 * @param {string} name 新智能体名称（可选）
 * @param {string} createdBy 创建者ID（可选）
 * @returns {Promise} 返回克隆结果的Promise
 */
export function cloneAgent(agentId, name = null, createdBy = null) {
  const params = new URLSearchParams();
  if (name) params.append('name', name);
  if (createdBy) params.append('created_by', createdBy);

  const queryString = params.toString();
  const url = `/api/v1/agent-manage/agents/${agentId}/clone${queryString ? '?' + queryString : ''}`;

  return axios.post(url);
}

/**
 * @description: 导出智能体配置
 * @param {string} agentId 智能体ID
 * @returns {Promise} 返回导出结果的Promise
 */
export function exportAgent(agentId) {
  return axios.get(`/api/v1/agent-manage/agents/export?id=${agentId}`)
}

/**
 * @description: 导入智能体配置
 * @param {Object} payload 智能体配置数据
 * @param {string} createdBy 创建者ID
 * @returns {Promise} 返回导入结果的Promise
 */
export function importAgent(payload, createdBy) {
  return axios.post(`/api/v1/agent-manage/agents/import?created_by=${createdBy}`, payload)
}

/**
 * Dify智能体API
 */

/**
 * @description: 获取Dify智能体列表
 * @param {Object} params 查询参数
 * @param {number} params.page 页码
 * @param {number} params.limit 每页条数
 * @param {string} params.name 智能体名称
 * @param {string} params.status 状态
 * @param {string} params.created_by 创建者
 * @param {string} params.review_role 审核角色
 * @returns {Promise} 返回Dify智能体列表数据的Promise
 */
export function getDifyList(params = {}) {
  // 构建请求体，符合DifyQueryRequest模型
  const requestBody = {
    page: params.page || 1,
    limit: params.limit || 25,
    name: params.name || null,
    status: params.status || null,
    created_by: params.created_by || null,
    review_role: params.review_role || null
  };
  
  return axios.post('/api/difys/list', requestBody);
}

/**
 * @description: 获取Dify智能体详情
 * @param {string} difyId Dify智能体ID
 * @returns {Promise} 返回Dify智能体详情数据的Promise
 */
export function getDifyDetail(difyId) {
  return axios.get(`/api/difys/${difyId}/detail`)
}

/**
 * @description: 注册Dify智能体
 * @param {Object} data Dify智能体数据
 * @returns {Promise} 返回创建结果的Promise
 */
export function registerDify(data) {
  return axios.post('/api/difys', data)
}

/**
 * @description: 更新Dify智能体
 * @param {string} difyId Dify智能体ID
 * @param {Object} data Dify智能体数据
 * @returns {Promise} 返回更新结果的Promise
 */
export function updateDify(difyId, data) {
  return axios.put(`/api/difys/${difyId}`, data)
}

/**
 * @description: 删除Dify智能体
 * @param {string} difyId Dify智能体ID
 * @returns {Promise} 返回删除结果的Promise
 */
export function deleteDify(difyId) {
  return axios.delete(`/api/difys/${difyId}`)
}

/**
 * @description: 更新Dify智能体状态
 * @param {string} difyId Dify智能体ID
 * @param {string} status 状态
 * @returns {Promise} 返回更新状态结果的Promise
 */
export function updateDifyStatus(difyId, status) {
  return axios.patch(`/api/difys/${difyId}/status`, { status })
}

/**
 * @description: 获取用户的Dify智能体
 * @param {string} userId 用户ID
 * @returns {Promise} 返回用户Dify智能体列表数据的Promise
 */
export function getUserDifys(userId) {
  return axios.get(`/api/difys/user/${userId}`)
}

/**
 * @description: 搜索Dify智能体
 * @param {Object} params 搜索参数
 * @returns {Promise} 返回搜索结果数据的Promise
 */
export function searchDifys(params) {
  return axios.get('/api/difys/search', { params })
}

/**
 * 智能体模板管理API
 */

/**
 * @description: 获取智能体模板列表
 * @param {Object} params 查询参数
 * @param {string} params.keyword 关键词
 * @param {Array} params.categories 分类
 * @param {Array} params.tags 标签
 * @param {boolean} params.recommended 是否推荐
 * @returns {Promise} 返回模板列表数据的Promise
 */
export function getAgentTemplates(params = {}) {
  return axios.get('/api/v1/agent-manage/agents/templates', { params })
}

/**
 * @description: 获取模板分类
 * @returns {Promise} 返回模板分类列表的Promise
 */
export function getTemplateCategories() {
  return axios.get('/api/v1/agent-manage/agents/templates/categories')
}

/**
 * @description: 获取推荐模板
 * @returns {Promise} 返回推荐模板列表的Promise
 */
export function getRecommendedTemplates() {
  return axios.get('/api/v1/agent-manage/agents/templates/recommended')
}

/**
 * @description: 创建智能体模板
 * @param {Object} data 模板数据
 * @returns {Promise} 返回创建结果的Promise
 */
export function createAgentTemplate(data) {
  return axios.post('/api/v1/agent-manage/agents/templates', data)
}

/**
 * @description: 更新智能体模板
 * @param {string} templateId 模板ID
 * @param {Object} data 模板数据
 * @returns {Promise} 返回更新结果的Promise
 */
export function updateAgentTemplate(templateId, data) {
  return axios.put(`/api/v1/agent-manage/agents/templates/${templateId}`, data)
}

/**
 * @description: 删除智能体模板
 * @param {string} templateId 模板ID
 * @returns {Promise} 返回删除结果的Promise
 */
export function deleteAgentTemplate(templateId) {
  return axios.delete(`/api/v1/agent-manage/agents/templates/${templateId}`)
}

/**
 * @description: 从模板实例化智能体
 * @param {string} templateId 模板ID
 * @param {string} createdBy 创建者ID
 * @param {Object} overrides 覆盖配置（可选）
 * @returns {Promise} 返回创建结果的Promise
 */
export function instantiateFromTemplate(templateId, createdBy, overrides = {}) {
  return axios.post(`/api/v1/agent-manage/agents/templates/${templateId}/instantiate?created_by=${createdBy}`, overrides)
}

/**
 * 智能体发布管理API
 */

/**
 * @description: 发布智能体
 * @param {string} agentId 智能体ID
 * @param {Object} data 发布配置
 * @returns {Promise} 返回发布结果的Promise（包含publish_token、api_key等）
 */
export function publishAgent(agentId, data) {
  return axios.post(`/api/v1/agent-manage/agents/${agentId}/publish`, data)
}

/**
 * @description: 取消发布智能体
 * @param {string} agentId 智能体ID
 * @returns {Promise} 返回取消发布结果的Promise
 */
export function unpublishAgent(agentId) {
  return axios.delete(`/api/v1/agent-manage/agents/${agentId}/publish`)
}

/**
 * @description: 获取已发布的智能体列表
 * @param {Object} params 查询参数
 * @param {number} params.page 页码
 * @param {number} params.limit 每页条数
 * @returns {Promise} 返回已发布智能体列表的Promise
 */
export function getPublishedAgents(params = {}) {
  return axios.get('/api/v1/agent-manage/agents/published', { params })
}

/**
 * @description: 获取公开智能体详情
 * @param {string} publishToken 发布token
 * @returns {Promise} 返回公开智能体详情的Promise
 */
export function getPublicAgentDetail(publishToken) {
  return axios.get(`/api/v1/agent-manage/public/agents/${publishToken}`)
}

/**
 * @description: 与公开智能体对话
 * @param {string} publishToken 发布token
 * @param {Object} data 对话数据
 * @returns {Promise} 返回对话结果的Promise
 */
export function chatWithPublicAgent(publishToken, data) {
  return axios.post(`/api/v1/agent-manage/public/agents/${publishToken}/chat`, data)
}

/**
 * @description: 通过API Key与智能体对话
 * @param {string} apiKey API密钥
 * @param {Object} data 对话数据
 * @returns {Promise} 返回对话结果的Promise
 */
export function chatWithApiKey(apiKey, data) {
  return axios.post(`/api/v1/agent-manage/api/agents/chat?api_key=${apiKey}`, data)
}

/**
 * 智能体对话API
 */

/**
 * @description: 与智能体对话
 * @param {Object} data 对话数据
 * @param {string} data.agent_id 智能体ID
 * @param {string} data.query 用户查询
 * @param {string} data.user_id 用户ID
 * @param {string} data.conversation_id 会话ID（可选）
 * @param {Object} data.inputs 输入参数（可选）
 * @returns {Promise} 返回对话结果的Promise
 */
export function chatWithAgent(data) {
  return axios.post('/api/v1/agent-manage/agents/chat', data)
}

/**
 * @description: 获取智能体会话记录列表
 * @param {string} agentId 智能体ID
 * @param {Object} params 查询参数
 * @param {number} params.page 页码
 * @param {number} params.limit 每页条数
 * @param {string} params.keyword 关键词（可选）
 * @param {string} params.user_id 用户ID（可选）
 * @returns {Promise} 返回会话记录列表的Promise
 */
export function getChatRecords(agentId, params = {}) {
  const { page = 1, limit = 20, keyword, user_id } = params;
  let url = `/api/v1/agent-manage/agents/${agentId}/records?page=${page}&limit=${limit}`;
  if (keyword) url += `&keyword=${encodeURIComponent(keyword)}`;
  if (user_id) url += `&user_id=${user_id}`;

  return axios.get(url);
}

/**
 * @description: 获取会话记录详情
 * @param {string} recordId 记录ID
 * @returns {Promise} 返回会话记录详情的Promise
 */
export function getChatRecordDetail(recordId) {
  return axios.get(`/api/v1/agent-manage/agents/records/${recordId}`)
}

/**
 * @description: 删除会话记录
 * @param {Array} recordIds 记录ID数组
 * @returns {Promise} 返回删除结果的Promise
 */
export function deleteChatRecords(recordIds) {
  return axios.post('/api/v1/agent-manage/agents/records/delete', { record_ids: recordIds })
}

/**
 * @description: 获取会话中的消息列表
 * @param {string} recordId 记录ID
 * @param {Object} params 查询参数
 * @param {number} params.limit 每页条数
 * @param {number} params.offset 偏移量
 * @returns {Promise} 返回消息列表的Promise
 */
export function getChatMessages(recordId, params = {}) {
  const { limit = 50, offset = 0 } = params;
  return axios.get(`/api/v1/agent-manage/agents/records/${recordId}/messages?limit=${limit}&offset=${offset}`)
}

/**
 * @description: 更新消息反馈
 * @param {Object} data 反馈数据
 * @param {string} data.message_id 消息ID
 * @param {string} data.feedback_state 反馈状态（helpful/unhelpful/flagged）
 * @returns {Promise} 返回更新结果的Promise
 */
export function updateMessageFeedback(data) {
  return axios.post('/api/v1/agent-manage/agents/messages/feedback', data)
}

/**
 * 智能体注释（标注）管理API
 */

/**
 * @description: 创建智能体注释
 * @param {string} agentId 智能体ID
 * @param {Object} data 注释数据
 * @param {string} data.question 问题
 * @param {string} data.answer 答案
 * @param {number} data.similarity_threshold 相似度阈值
 * @param {Object} data.metadata 元数据（可选）
 * @param {string} data.message_id 消息ID（可选）
 * @returns {Promise} 返回创建结果的Promise
 */
export function createAgentAnnotation(agentId, data) {
  return axios.post(`/api/v1/agent-manage/agents/${agentId}/annotations`, data)
}

/**
 * @description: 获取智能体注释列表
 * @param {string} agentId 智能体ID
 * @param {Object} params 查询参数
 * @param {string} params.review_status 审核状态（可选）
 * @param {boolean} params.enabled 是否启用（可选）
 * @returns {Promise} 返回注释列表的Promise
 */
export function getAgentAnnotations(agentId, params = {}) {
  return axios.get(`/api/v1/agent-manage/agents/${agentId}/annotations`, { params })
}

/**
 * @description: 更新智能体注释
 * @param {string} annotationId 注释ID
 * @param {Object} data 注释数据
 * @returns {Promise} 返回更新结果的Promise
 */
export function updateAgentAnnotation(annotationId, data) {
  return axios.put(`/api/v1/agent-manage/agents/annotations/${annotationId}`, data)
}

/**
 * @description: 删除智能体注释
 * @param {string} annotationId 注释ID
 * @returns {Promise} 返回删除结果的Promise
 */
export function deleteAgentAnnotation(annotationId) {
  return axios.delete(`/api/v1/agent-manage/agents/annotations/${annotationId}`)
}

/**
 * @description: 审核智能体注释
 * @param {string} annotationId 注释ID
 * @param {Object} data 审核数据
 * @param {string} data.review_status 审核状态（approved/rejected）
 * @param {string} data.reviewer_id 审核者ID
 * @returns {Promise} 返回审核结果的Promise
 */
export function reviewAgentAnnotation(annotationId, data) {
  return axios.post(`/api/v1/agent-manage/agents/annotations/${annotationId}/review`, data)
}

/**
 * @description: 匹配智能体注释
 * @param {string} agentId 智能体ID
 * @param {Object} data 匹配数据
 * @param {string} data.question 问题
 * @param {number} data.top_k 返回数量
 * @returns {Promise} 返回匹配结果的Promise
 */
export function matchAgentAnnotation(agentId, data) {
  return axios.post(`/api/v1/agent-manage/agents/${agentId}/annotations/match`, data)
}

/**
 * 智能体统计分析API
 */

/**
 * @description: 获取智能体使用统计
 * @param {string} agentId 智能体ID
 * @param {Object} params 查询参数
 * @param {string} params.start_date 开始日期
 * @param {string} params.end_date 结束日期
 * @returns {Promise} 返回统计数据的Promise
 */
export function getAgentStatistics(agentId, params = {}) {
  return axios.get(`/api/v1/agent-manage/agents/${agentId}/statistics`, { params })
}

/**
 * 智能体研究报告API
 */

/**
 * @description: 生成智能体研究报告
 * @param {string} agentId 智能体ID
 * @param {Object} data 研究请求数据
 * @param {string} data.topic 研究主题
 * @param {string} data.requirements 需求说明
 * @param {string} data.report_type 报告类型
 * @param {Array} data.knowledge_spaces 知识空间(可选)
 * @param {string} data.output_format 输出格式
 * @returns {Promise} 返回研究报告的Promise
 */
export function generateAgentResearch(agentId, data) {
  return axios.post(`/api/v1/agent-manage/agents/${agentId}/research`, data)
}

/**
 * LangChain Agent 自动工具调用API
 * 基于LangGraph实现的Human-in-the-Loop工作流
 */

/**
 * @description: 调用Agent处理用户消息(自动工具调用)
 * @param {Object} data 请求数据
 * @param {string} data.message 用户消息
 * @param {string} data.thread_id 会话线程ID(可选,自动生成)
 * @returns {Promise} 返回Agent响应
 * @example
 * // 返回格式:
 * {
 *   "status": "completed" | "interrupted",
 *   "thread_id": "xxx",
 *   "message": "Agent回复" (status=completed时),
 *   "pending_tool_call": {...} (status=interrupted时)
 * }
 */
export function invokeAgent(data) {
  return axios.post('/api/v1/agent/invoke', data)
}

/**
 * @description: 批准工具调用并执行
 * @param {Object} data 请求数据
 * @param {string} data.thread_id 会话线程ID
 * @param {Object} data.edited_args 可选的编辑后参数
 * @returns {Promise} 返回执行结果
 * @example
 * // 返回格式:
 * {
 *   "status": "completed",
 *   "thread_id": "xxx",
 *   "message": "Agent回复"
 * }
 */
export function approveToolCall(data) {
  return axios.post('/api/v1/agent/approve', data)
}

/**
 * @description: 拒绝工具调用
 * @param {Object} data 请求数据
 * @param {string} data.thread_id 会话线程ID
 * @returns {Promise} 返回拒绝响应
 * @example
 * // 返回格式:
 * {
 *   "status": "completed",
 *   "thread_id": "xxx",
 *   "message": "拒绝消息"
 * }
 */
export function rejectToolCall(data) {
  return axios.post('/api/v1/agent/reject', data)
}

/**
 * @description: 获取Agent对话历史
 * @param {string} threadId 会话线程ID
 * @returns {Promise} 返回对话历史
 * @example
 * // 返回格式:
 * {
 *   "thread_id": "xxx",
 *   "messages": [
 *     {"role": "user", "content": "..."},
 *     {"role": "assistant", "content": "..."}
 *   ]
 * }
 */
export function getAgentHistory(threadId) {
  return axios.get(`/api/v1/agent/history/${threadId}`)
}

/**
 * Agentic Knowledge Agent API
 */

/**
 * @description: 调用知识库智能体处理用户查询
 * @param {Object} data 请求数据
 * @param {string} data.message 用户查询
 * @param {string} data.thread_id 会话线程ID(可选,自动生成)
 * @param {string} data.model_uid 模型ID(可选)
 * @returns {Promise} 返回Agent响应
 * @example
 * // 返回格式:
 * {
 *   "status": "completed",
 *   "thread_id": "xxx",
 *   "message": "Agent回复",
 *   "iterations": 2,
 *   "final_relevance_score": 0.85,
 *   "retrieval_history": [
 *     {
 *       "iteration": 0,
 *       "query": "原始查询",
 *       "blocks_count": 5,
 *       "relevance_score": 0.45,
 *       "blocks": [...]
 *     }
 *   ]
 * }
 */
export function invokeAgenticKnowledgeAgent(data) {
  return axios.post('/api/v1/agent/invoke', data)
}

/**
 * 会话管理API（localStorage模拟）
 */

// localStorage key常量
const AGENT_SESSIONS_KEY = 'agentSessions'
const AGENT_FEEDBACK_KEY = 'agentFeedback'

/**
 * @description: 获取用户的所有会话列表
 * @returns {Promise} 返回会话列表数据的Promise
 */
export function getAgentSessions() {
  const sessions = JSON.parse(localStorage.getItem(AGENT_SESSIONS_KEY) || '[]')
  return Promise.resolve({ data: sessions })
}

/**
 * @description: 保存会话信息到localStorage
 * @param {Object} session 会话数据
 * @param {string} session.thread_id 会话ID
 * @param {string} session.title 会话标题
 * @param {number} session.message_count 消息数量
 * @param {number} session.created_at 创建时间戳
 * @param {number} session.updated_at 更新时间戳
 * @returns {Promise} 返回保存结果的Promise
 */
export function saveAgentSession(session) {
  const sessions = JSON.parse(localStorage.getItem(AGENT_SESSIONS_KEY) || '[]')
  const index = sessions.findIndex(s => s.thread_id === session.thread_id)
  if (index >= 0) {
    sessions[index] = { ...sessions[index], ...session }
  } else {
    sessions.unshift(session)
  }
  localStorage.setItem(AGENT_SESSIONS_KEY, JSON.stringify(sessions))
  return Promise.resolve({ data: session })
}

/**
 * @description: 删除会话
 * @param {string} threadId 会话ID
 * @returns {Promise} 返回删除结果的Promise
 */
export function deleteAgentSession(threadId) {
  const sessions = JSON.parse(localStorage.getItem(AGENT_SESSIONS_KEY) || '[]')
  const filtered = sessions.filter(s => s.thread_id !== threadId)
  localStorage.setItem(AGENT_SESSIONS_KEY, JSON.stringify(filtered))
  return Promise.resolve({ data: { success: true } })
}

/**
 * @description: 重命名会话
 * @param {string} threadId 会话ID
 * @param {string} newTitle 新标题
 * @returns {Promise} 返回更新结果的Promise
 */
export function renameAgentSession(threadId, newTitle) {
  const sessions = JSON.parse(localStorage.getItem(AGENT_SESSIONS_KEY) || '[]')
  const index = sessions.findIndex(s => s.thread_id === threadId)
  if (index >= 0) {
    sessions[index].title = newTitle
    sessions[index].updated_at = Date.now()
    localStorage.setItem(AGENT_SESSIONS_KEY, JSON.stringify(sessions))
    return Promise.resolve({ data: sessions[index] })
  }
  return Promise.reject(new Error('会话不存在'))
}

/**
 * @description: 保存消息反馈
 * @param {Object} feedback 反馈数据
 * @param {string} feedback.thread_id 会话ID
 * @param {number} feedback.message_index 消息索引
 * @param {string} feedback.type 反馈类型(like/dislike)
 * @param {string} feedback.comment 反馈评论(可选)
 * @returns {Promise} 返回保存结果的Promise
 */
export function saveAgentFeedback(feedback) {
  const feedbacks = JSON.parse(localStorage.getItem(AGENT_FEEDBACK_KEY) || '{}')
  const key = `${feedback.thread_id}_${feedback.message_index}`
  feedbacks[key] = {
    ...feedback,
    created_at: Date.now()
  }
  localStorage.setItem(AGENT_FEEDBACK_KEY, JSON.stringify(feedbacks))
  return Promise.resolve({ data: feedbacks[key] })
}

/**
 * @description: 获取消息反馈
 * @param {string} threadId 会话ID
 * @param {number} messageIndex 消息索引
 * @returns {Promise} 返回反馈数据的Promise
 */
export function getAgentFeedback(threadId, messageIndex) {
  const feedbacks = JSON.parse(localStorage.getItem(AGENT_FEEDBACK_KEY) || '{}')
  const key = `${threadId}_${messageIndex}`
  return Promise.resolve({ data: feedbacks[key] || null })
}

/**
 * @description: 获取可用模型列表
 * @returns {Promise} 返回模型列表数据的Promise
 * @example
 * // 返回格式:
 * {
 *   "xinference_models": [...],    // Xinference模型
 *   "registered_models": [...],     // 注册模型
 *   "all_models": [...]             // 所有可用模型
 * }
 */
export function getAvailableModels() {
  return axios.get('/api/xinference/models/all-llm')
}

