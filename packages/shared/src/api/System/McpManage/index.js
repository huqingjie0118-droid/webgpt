/**
 * MCP服务器管理API
 * 用于统一管理和调用外部MCP服务器工具
 */
import request from "@shared/request";

// ==================== MCP服务器CRUD ====================

/**
 * 列出MCP服务器
 * @param {Object} params - 查询参数
 * @param {number} params.page - 页码
 * @param {number} params.pageSize - 每页数量
 * @param {string} params.name - 名称过滤
 * @param {boolean} params.isDisabled - 是否禁用
 * @returns {Promise}
 */
export const listMcpServers = (params) => {
  return request({
    url: "/api/ai-mcp-servers",
    method: "get",
    params,
  });
};

/**
 * 获取MCP服务器详情
 * @param {string} serverId - 服务器ID
 * @returns {Promise}
 */
export const getMcpServer = (serverId) => {
  return request({
    url: `/api/ai-mcp-servers/${serverId}`,
    method: "get",
  });
};

/**
 * 创建MCP服务器
 * @param {Object} data - 服务器配置
 * @param {string} data.name - 服务器名称
 * @param {string} data.url - 服务器地址
 * @param {string} data.alias - 别名
 * @param {string} data.description - 描述
 * @param {number} data.timeout - 超时时间(秒)
 * @param {Object} data.customHeaders - 自定义请求头
 * @returns {Promise}
 */
export const createMcpServer = (data) => {
  return request({
    url: "/api/ai-mcp-servers",
    method: "post",
    data,
  });
};

/**
 * 更新MCP服务器
 * @param {string} serverId - 服务器ID
 * @param {Object} data - 更新数据
 * @returns {Promise}
 */
export const updateMcpServer = (serverId, data) => {
  return request({
    url: `/api/ai-mcp-servers/${serverId}`,
    method: "put",
    data,
  });
};

/**
 * 删除MCP服务器
 * @param {string} serverId - 服务器ID
 * @returns {Promise}
 */
export const deleteMcpServer = (serverId) => {
  return request({
    url: `/api/ai-mcp-servers/${serverId}`,
    method: "delete",
  });
};

/**
 * 批量删除MCP服务器
 * @param {Array<string>} serverIds - 服务器ID列表
 * @returns {Promise}
 */
export const batchDeleteMcpServers = (serverIds) => {
  return request({
    url: "/api/ai-mcp-servers/batch-delete",
    method: "post",
    data: { ids: serverIds },
  });
};

// ==================== 连接测试 ====================

/**
 * 测试MCP服务器连接
 * @param {string} serverId - 服务器ID
 * @returns {Promise}
 */
export const checkMcpConnection = (serverId) => {
  return request({
    url: `/api/ai-mcp-servers/${serverId}/check-connection`,
    method: "post",
  });
};

/**
 * 批量测试连接
 * @param {Array<string>} serverIds - 服务器ID列表
 * @returns {Promise}
 */
export const batchCheckConnection = (serverIds) => {
  return request({
    url: "/api/ai-mcp-servers/batch-check-connection",
    method: "post",
    data: { mcpServerIds: serverIds },
  });
};

// ==================== 工具管理和调用 (新增) ====================

/**
 * 获取MCP服务器的工具列表
 * @param {string} serverId - 服务器ID
 * @returns {Promise}
 */
export const getMcpServerTools = (serverId) => {
  return request({
    url: `/api/ai-mcp-servers/${serverId}/tools`,
    method: "get",
  });
};

/**
 * 调用MCP工具
 * @param {string} serverId - MCP服务器ID
 * @param {string} toolName - 工具名称
 * @param {Object} arguments - 工具参数
 * @returns {Promise}
 */
export const invokeMcpTool = (serverId, toolName, arguments) => {
  return request({
    url: `/api/ai-mcp-servers/${serverId}/tools/${toolName}/invoke`,
    method: "post",
    data: { arguments },
  });
};

// ==================== 便捷方法 ====================

/**
 * 注册知识库MCP服务器
 * @param {Object} config - 服务器配置(可选,使用默认值)
 * @param {string} config.url - MCP服务器地址,默认: http://localhost:5001
 * @returns {Promise}
 */
export const registerKnowledgeMcpServer = async (config = {}) => {
  const defaultConfig = {
    name: "orientgpt-knowledge",
    alias: "知识库MCP工具",
    description: "提供知识库检索、文档搜索等功能",
    url: config.url || "http://localhost:5001",
    timeout: 60,
    type: "system",
    isDisabled: false,
  };

  const serverData = { ...defaultConfig, ...config };

  try {
    const response = await createMcpServer(serverData);
    const serverId = response.data.data.id;

    // 立即测试连接并同步工具
    await checkMcpConnection(serverId);

    return response;
  } catch (error) {
    // 如果服务器已存在,获取现有服务器
    if (
      error.response?.status === 400 &&
      error.response?.data?.message?.includes("已存在")
    ) {
      const servers = await listMcpServers({
        name: serverData.name,
        page: 1,
        pageSize: 10,
      });

      if (servers.data.data.items && servers.data.data.items.length > 0) {
        const existingServer = servers.data.data.items[0];

        // 测试现有服务器的连接
        await checkMcpConnection(existingServer.id);

        return { data: { data: existingServer } };
      }
    }

    throw error;
  }
};

/**
 * 通过MCP调用知识库工具
 * @param {string} toolName - 工具名称
 * @param {Object} arguments - 工具参数
 * @returns {Promise}
 */
export const callKnowledgeTool = async (toolName, arguments) => {
  // 1. 获取知识库MCP服务器
  const response = await listMcpServers({
    name: "orientgpt-knowledge",
    page: 1,
    pageSize: 10,
  });

  if (
    !response.data.data.items ||
    response.data.data.items.length === 0
  ) {
    throw new Error(
      "知识库MCP服务器未注册,请先调用 registerKnowledgeMcpServer()"
    );
  }

  const server = response.data.data.items[0];

  if (!server.connectable) {
    throw new Error(`MCP服务器不可用: ${server.connectError || "连接失败"}`);
  }

  // 2. 调用工具
  return invokeMcpTool(server.id, toolName, arguments);
};

// ==================== 其他功能 ====================

/**
 * 设置快捷菜单
 * @param {string} serverId - 服务器ID
 * @returns {Promise}
 */
export const setQuickMenu = (serverId) => {
  return request({
    url: `/api/ai-mcp-servers/quick-menu/${serverId}`,
    method: "post",
  });
};

/**
 * 导入JSON配置
 * @param {string} jsonString - JSON字符串
 * @returns {Promise}
 */
export const importMcpServersFromJson = (jsonString) => {
  return request({
    url: "/api/ai-mcp-servers/import-json-string",
    method: "post",
    data: { jsonString },
  });
};
