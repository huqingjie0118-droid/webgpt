/**
 * Graph相关API
 */

import apiClient from './client';
import type {
  GraphConfig,
  GraphListRequest,
  GraphListResponse,
  GraphCreateRequest,
  GraphUpdateRequest,
  GraphDeleteRequest,
  GraphValidateRequest,
  ValidationResult,
  ApiResponse,
} from '@/types/graph';

export const graphApi = {
  /**
   * 创建Graph配置
   */
  createGraph: async (data: GraphCreateRequest): Promise<GraphConfig> => {
    const response = await apiClient.post<ApiResponse<GraphConfig>>(
      '/langgraph/graph/create',
      data
    );
    return response.data!;
  },

  /**
   * 获取Graph详情
   */
  getGraph: async (graphId: string): Promise<GraphConfig> => {
    const response = await apiClient.get<ApiResponse<GraphConfig>>(
      `/langgraph/graph/${graphId}`
    );
    return response.data!;
  },

  /**
   * 更新Graph配置
   */
  updateGraph: async (data: GraphUpdateRequest): Promise<GraphConfig> => {
    const response = await apiClient.post<ApiResponse<GraphConfig>>(
      '/langgraph/graph/update',
      data
    );
    return response.data!;
  },

  /**
   * 删除Graph配置
   */
  deleteGraph: async (data: GraphDeleteRequest): Promise<void> => {
    await apiClient.post('/langgraph/graph/delete', data);
  },

  /**
   * 查询Graph列表
   */
  listGraphs: async (
    params: GraphListRequest
  ): Promise<GraphListResponse['data']> => {
    const response = await apiClient.post<GraphListResponse>(
      '/langgraph/graph/list',
      params
    );
    return response.data!;
  },

  /**
   * 验证Graph配置有效性
   */
  validateGraph: async (
    data: GraphValidateRequest
  ): Promise<ValidationResult> => {
    const response = await apiClient.post<ApiResponse<ValidationResult>>(
      '/langgraph/graph/validate',
      data
    );
    return response.data!;
  },
};
