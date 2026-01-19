/**
 * 知识库 MCP 工具 API 服务
 * @module KnowledgeMCP
 */

import request from '../../../request/request';

/**
 * 获取所有可用的知识库工具
 * @returns {Promise<Object>} 工具列表响应
 */
export function getKnowledgeTools() {
  return request({
    url: '/api/mcp/knowledge/tools',
    method: 'get'
  });
}

/**
 * 调用指定的知识库工具
 * @param {string} toolName - 工具名称
 * @param {Object} params - 工具参数
 * @returns {Promise<Object>} 工具执行结果
 */
export function callKnowledgeTool(toolName, params) {
  return request({
    url: `/api/mcp/knowledge/tools/${toolName}/call`,
    method: 'post',
    data: params
  });
}

/**
 * 列出用户可访问的知识库
 * @param {Object} params - 查询参数
 * @param {string} [params.filter_name] - 过滤名称
 * @returns {Promise<Object>} 知识库列表
 */
export function listKnowledgeSpaces(params = {}) {
  return callKnowledgeTool('list_knowledge_spaces', params);
}

/**
 * 通过元数据搜索文档
 * @param {Object} params - 搜索参数
 * @param {string} params.space_name - 知识库名称
 * @param {string} params.query - 查询内容
 * @param {Array<string>} [params.search_fields] - 搜索字段
 * @param {number} [params.top_k] - 返回数量
 * @returns {Promise<Object>} 文档列表
 */
export function searchDocumentsByMetadata(params) {
  return callKnowledgeTool('search_documents_by_metadata', params);
}

/**
 * 搜索文档块
 * @param {Object} params - 搜索参数
 * @param {string} params.space_name - 知识库名称
 * @param {string} params.query - 查询内容
 * @param {number} [params.page] - 页码
 * @param {number} [params.page_size] - 每页数量
 * @param {Array<string>} [params.doc_ids] - 文档ID列表
 * @returns {Promise<Object>} 块列表
 */
export function searchBlocks(params) {
  return callKnowledgeTool('search_blocks', params);
}

/**
 * 获取文档详情
 * @param {Object} params - 查询参数
 * @param {string} params.space_name - 知识库名称
 * @param {string} params.doc_id - 文档ID
 * @returns {Promise<Object>} 文档详情
 */
export function getDocumentDetail(params) {
  return callKnowledgeTool('get_document_detail', params);
}

/**
 * 知识检索 (两阶段)
 * @param {Object} params - 检索参数
 * @param {string} params.space_name - 知识库名称
 * @param {string} params.query - 查询内容
 * @param {number} [params.top_k_docs] - 文档数量
 * @param {number} [params.top_k_blocks] - 块数量
 * @param {string} [params.retrieval_strategy] - 检索策略 (two_stage|direct)
 * @returns {Promise<Object>} 检索结果
 */
export function retrieveKnowledge(params) {
  return callKnowledgeTool('retrieve_knowledge', params);
}
