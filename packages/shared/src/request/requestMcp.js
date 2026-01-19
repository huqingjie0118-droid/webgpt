import axios from "./request.js";

/**
 * @deprecated 已废弃：不再添加用户信息到请求体
 * 用户身份通过 JWT token 在后端获取，防止身份伪造
 * ✅ 安全修复：空函数保留接口兼容性
 */
function addUserInfo(payload = {}) {
  // 空函数，不再添加 user_info
  // 后端从 JWT token 自动获取用户身份
}

export function mcpServerList(params = {}) {
  return axios.get("/api/ai-mcp-servers", { params });
}

export function mcpServerDetail(id) {
  return axios.get(`/api/ai-mcp-servers/${id}`);
}

export function createMcpServer(data = {}) {
  const payload = { ...data };
  addUserInfo(payload);
  return axios.post("/api/ai-mcp-servers", payload);
}

export function updateMcpServer(id, data = {}) {
  const payload = { ...data };
  addUserInfo(payload);
  return axios.put(`/api/ai-mcp-servers/${id}`, payload);
}

export function deleteMcpServer(id) {
  return axios.delete(`/api/ai-mcp-servers/${id}`);
}

export function batchDeleteMcpServers(ids = []) {
  return axios.post("/api/ai-mcp-servers/batch-delete", { ids });
}

export function setQuickMenu(id) {
  return axios.post(`/api/ai-mcp-servers/quick-menu/${id}`);
}

export function checkMcpServerConnect(id) {
  return axios.post(`/api/ai-mcp-servers/${id}/check-connection`);
}

export function importMcpServers(jsonString) {
  return axios.post("/api/ai-mcp-servers/import-json-string", { jsonString });
}

export function batchCheckMcpServerConnect(mcpServerIds = []) {
  return axios.post("/api/ai-mcp-servers/batch-check-connection", { mcpServerIds });
}
