import request from '@shared/request/request';

// 获取所有Xinference模型
export function getXinferenceModels() {
  return request({
    url: '/api/xinference/models/xinference',
    method: 'get'
  }).catch(error => {
    console.error('获取Xinference模型失败:', error);
    return Promise.reject(error);
  });
}

// 获取LLM模型
export function getAllLLMModels() {
  return request({
    url: '/api/xinference/models/all-llm',
    method: 'get'
  }).catch(error => {
    console.error('获取所有LLM模型失败:', error);
    return Promise.reject(error);
  });
}


// 获取LLM模型
export function getLLMModels() {
  return request({
    url: '/api/xinference/models/xinference/llm',
    method: 'get'
  }).catch(error => {
    console.error('获取LLM模型失败:', error);
    return Promise.reject(error);
  });
}

// 获取Embedding模型
export function getEmbeddingModels() {
  return request({
    url: '/api/xinference/models/xinference/embedding',
    method: 'get'
  }).catch(error => {
    console.error('获取Embedding模型失败:', error);
    return Promise.reject(error);
  });
}

// 获取Rerank模型
export function getRerankModels() {
  return request({
    url: '/api/xinference/models/xinference/rerank',
    method: 'get'
  }).catch(error => {
    console.error('获取Rerank模型失败:', error);
    return Promise.reject(error);
  });
}

// 获取注册的模型列表
export function getRegisteredModels(params) {
  return request({
    url: '/api/xinference/models/registered',
    method: 'get',
    params
  }).catch(error => {
    console.error('获取注册模型列表失败:', error);
    return Promise.reject(error);
  });
}

// 获取特定注册模型详情
export function getRegisteredModelDetail(modelUid) {
  return request({
    url: `/api/xinference/models/registered/${encodeURIComponent(modelUid)}`,
    method: 'get'
  }).catch(error => {
    console.error('获取注册模型详情失败:', error);
    return Promise.reject(error);
  });
}

// 注册新模型
export function registerModel(data) {
  return request({
    url: '/api/xinference/models/register',
    method: 'post',
    data
  }).catch(error => {
    console.error('注册模型失败:', error);
    return Promise.reject(error);
  });
}

// 更新注册模型
export function updateRegisteredModel(modelUid, data) {
  return request({
    url: `/api/xinference/models/registered/${encodeURIComponent(modelUid)}`,
    method: 'put',
    data
  }).catch(error => {
    console.error('更新注册模型失败:', error);
    return Promise.reject(error);
  });
}

// 删除注册模型
export function deleteRegisteredModel(modelUid) {
  return request({
    url: `/api/xinference/models/registered/${encodeURIComponent(modelUid)}`,
    method: 'delete'
  }).catch(error => {
    console.error('删除注册模型失败:', error);
    return Promise.reject(error);
  });
}

// 获取模型汇总信息
export function getModelSummary() {
  return request({
    url: '/api/xinference/summary',
    method: 'get'
  }).catch(error => {
    console.error('获取模型汇总信息失败:', error);
    return Promise.reject(error);
  });
}

// 健康检查
export function healthCheck() {
  return request({
    url: '/api/xinference/health',
    method: 'get'
  }).catch(error => {
    console.error('健康检查失败:', error);
    return Promise.reject(error);
  });
}

// 获取Xinference平台地址
export function getXinferenceBaseUrl() {
  return request({
    url: '/api/xinference/base_url',
    method: 'get'
  }).catch(error => {
    console.error('获取Xinference平台地址失败:', error);
    return Promise.reject(error);
  });
}

// 查询大模型使用统计
export function getLLMUsageStatistics(params) {
  return request({
    url: '/api/v1/statistics/llm/usage',
    method: 'get',
    params
  }).catch(error => {
    console.error('获取大模型使用统计失败:', error);
    return Promise.reject(error);
  });
}

// 查询知识库使用统计
export function getKnowledgeUsageStatistics(params) {
  return request({
    url: '/api/v1/statistics/knowledge/usage',
    method: 'get',
    params
  }).catch(error => {
    console.error('获取知识库使用统计失败:', error);
    return Promise.reject(error);
  });
}

// 查询知识库基本信息统计
export function getKnowledgeBaseInfoStatistics(params) {
  return request({
    url: '/api/v1/statistics/knowledge/base_info',
    method: 'get',
    params
  }).catch(error => {
    console.error('获取知识库基本信息统计失败:', error);
    return Promise.reject(error);
  });
}