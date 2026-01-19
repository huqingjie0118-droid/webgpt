import axios from "axios";

// Dify API基础配置
const DIFY_BASE_URL = process.env.VUE_APP_DIFY_API_BASE_URL || 'http://localhost:5001';
const DIFY_API_KEY = process.env.VUE_APP_DIFY_API_KEY || 'your-dify-api-key';

// 创建Dify API实例
const createDifyApi = (apiKey = DIFY_API_KEY) => {
  return axios.create({
    baseURL: DIFY_BASE_URL,
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    }
  });
};

// 获取默认的Dify API实例 (延迟初始化)
let defaultDifyApi = null;
const getDefaultDifyApi = () => {
  if (!defaultDifyApi) {
    defaultDifyApi = createDifyApi();
  }
  return defaultDifyApi;
};

/**
 * 获取应用列表
 */
export function getApps(apiKey) {
  const api = apiKey ? createDifyApi(apiKey) : getDefaultDifyApi();
  return api.get('/v1/apps');
}

/**
 * 创建应用
 */
export function createApp(data, apiKey) {
  const api = apiKey ? createDifyApi(apiKey) : getDefaultDifyApi();
  return api.post('/v1/apps', data);
}

/**
 * 更新应用
 */
export function updateApp(appId, data, apiKey) {
  const api = apiKey ? createDifyApi(apiKey) : getDefaultDifyApi();
  return api.post(`/v1/apps/${appId}`, data);
}

/**
 * 删除应用
 */
export function deleteApp(appId, apiKey) {
  const api = apiKey ? createDifyApi(apiKey) : getDefaultDifyApi();
  return api.delete(`/v1/apps/${appId}`);
}

/**
 * 获取应用详情
 */
export function getAppDetail(appId, apiKey) {
  const api = apiKey ? createDifyApi(apiKey) : getDefaultDifyApi();
  return api.get(`/v1/apps/${appId}`);
}

/**
 * 与应用对话
 */
export function chatWithApp(appId, data, apiKey) {
  const api = apiKey ? createDifyApi(apiKey) : getDefaultDifyApi();
  return api.post(`/v1/apps/${appId}/chat`, data);
}

/**
 * 获取对话历史
 */
export function getConversationMessages(appId, conversationId, params = {}, apiKey) {
  const api = apiKey ? createDifyApi(apiKey) : getDefaultDifyApi();
  return api.get(`/v1/apps/${appId}/conversations/${conversationId}/messages`, { params });
}

/**
 * 获取应用统计数据
 */
export function getAppStatistics(appId, apiKey) {
  const api = apiKey ? createDifyApi(apiKey) : getDefaultDifyApi();
  return api.get(`/v1/apps/${appId}/statistics`);
}