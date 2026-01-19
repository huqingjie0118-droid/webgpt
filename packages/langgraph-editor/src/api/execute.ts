/**
 * Graph执行API
 */

import type { ExecutionRequest, NodeEvent } from '@/types/execution';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

export const executeApi = {
  /**
   * 执行Graph(流式)
   */
  executeGraph: async (request: ExecutionRequest) => {
    // ✅ 获取 JWT token 用于身份认证
    const token = localStorage.getItem('token');

    const response = await fetch(`${API_BASE_URL}/langgraph/graph/execute`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`, // ✅ 添加 JWT 认证
      },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const reader = response.body?.getReader();
    if (!reader) {
      throw new Error('Response body is not readable');
    }

    const decoder = new TextDecoder();

    return {
      async *stream(): AsyncGenerator<NodeEvent, void, unknown> {
        try {
          while (true) {
            const { done, value } = await reader.read();

            if (done) {
              break;
            }

            const chunk = decoder.decode(value, { stream: true });
            const lines = chunk.split('\n').filter((line) => line.trim());

            for (const line of lines) {
              try {
                // 尝试解析为JSON
                const data = JSON.parse(line);

                // 检查是否为NodeEvent格式
                if (data.node_id && data.status) {
                  yield data as NodeEvent;
                }
              } catch (e) {
                // 非JSON数据,可能是纯文本消息
                console.debug('Non-JSON chunk:', line);
              }
            }
          }
        } finally {
          reader.releaseLock();
        }
      },
    };
  },
};
