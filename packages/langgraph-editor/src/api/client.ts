/**
 * Axios客户端配置
 */

import axios, { AxiosError } from 'axios';
import { message } from 'antd';
import type { ApiResponse } from '@/types/graph';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 请求拦截器
apiClient.interceptors.request.use(
  (config) => {
    // 可以在这里添加token
    // const token = localStorage.getItem('token');
    // if (token) {
    //   config.headers.Authorization = `Bearer ${token}`;
    // }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 响应拦截器
apiClient.interceptors.response.use(
  (response) => {
    const data = response.data as ApiResponse;

    // 统一处理业务错误
    if (!data.success) {
      message.error(data.msg || '请求失败');
      return Promise.reject(new Error(data.msg || '请求失败'));
    }

    return data;
  },
  (error: AxiosError<ApiResponse>) => {
    // 统一处理HTTP错误
    if (error.response) {
      const { data, status } = error.response;

      let errorMsg = data?.msg || error.message || '请求失败';

      switch (status) {
        case 400:
          errorMsg = '请求参数错误';
          break;
        case 401:
          errorMsg = '未授权,请先登录';
          break;
        case 403:
          errorMsg = '权限不足';
          break;
        case 404:
          errorMsg = '请求的资源不存在';
          break;
        case 500:
          errorMsg = '服务器内部错误';
          break;
      }

      message.error(errorMsg);
    } else if (error.request) {
      message.error('网络错误,请检查网络连接');
    } else {
      message.error(error.message || '请求失败');
    }

    return Promise.reject(error);
  }
);

export default apiClient;
