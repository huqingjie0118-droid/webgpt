import axios from 'axios';

// Types
import {
  EventEnum,
  IUsage,
  IRetrieverResource,
  IMessageEvent,
  IAgentMessageEvent,
  IAgentThoughtEvent,
  IAgentThought,
  IMessageFileEvent,
  IMessageEndEvent,
  ITTSMessageEvent,
  ITTSMessageEndEvent,
  IMessageReplaceEvent,
  IErrorEvent,
  IPingEvent,
  IWorkflowStartedEvent,
  IWorkflowFinishedEvent,
  IWorkflowNodeStarted,
  IWorkflowNodeFinished,
  IFileType,
  MessageFileBelongsToEnum
} from './types';

/**
 * 用户输入表单控件类型
 */
export const IUserInputFormItemType = {
  TEXT_INPUT: 'text-input',
  PARAGRAPH: 'paragraph',
  SELECT: 'select',
  NUMBER: 'number',
  FILE: 'file',
  FILE_LIST: 'file-list'
};

/**
 * 用户输入表单控件对象基类
 */
export class IUserInputFormItemValueBase {
  constructor(data = {}) {
    // 处理嵌套在控件类型键下的配置对象
    let config = data;
    if (typeof data === 'object' && data !== null && Object.keys(data).length > 0) {
      // 获取第一个键的值作为配置对象
      const keys = Object.keys(data);
      if (keys.length > 0) {
        config = data[keys[0]];
      }
    }
    
    this.default = config.default || '';
    this.label = config.label || '';
    this.required = config.required || false;
    this.hide = config.hide || false;
    this.variable = config.variable || '';
    this.options = config.options || [];
    this.max_length = config.max_length || 0;
    this.type = config.type || '';
    this.allowed_file_types = config.allowed_file_types || [];
  }
}

/**
 * 应用输入配置
 */
export class IUserInputForm {
  constructor(data = {}) {
    // This would typically be a map of form item types to their values
    this.items = data.items || [];
  }
}

/**
 * 获取应用参数-响应体
 */
export class IGetAppParametersResponse {
  constructor(data = {}) {
    this.opening_statement = data.opening_statement || '';
    this.user_input_form = (data.user_input_form || []).map(item => new IUserInputFormItemValueBase(item));
    this.suggested_questions = data.suggested_questions || [];
    this.suggested_questions_after_answer = {
      enabled: (data.suggested_questions_after_answer || {}).enabled || false
    };
    this.file_upload = {
      enabled: (data.file_upload || {}).enabled || false,
      allowed_file_extensions: (data.file_upload || {}).allowed_file_extensions || [],
      allowed_file_types: (data.file_upload || {}).allowed_file_types || [],
      allowed_file_upload_methods: (data.file_upload || {}).allowed_file_upload_methods || [],
      fileUploadConfig: {
        file_size_limit: ((data.file_upload || {}).fileUploadConfig || {}).file_size_limit || 0,
        batch_count_limit: ((data.file_upload || {}).fileUploadConfig || {}).batch_count_limit || 0,
        image_file_size_limit: ((data.file_upload || {}).fileUploadConfig || {}).image_file_size_limit || 0,
        video_file_size_limit: ((data.file_upload || {}).fileUploadConfig || {}).video_file_size_limit || 0,
        audio_file_size_limit: ((data.file_upload || {}).fileUploadConfig || {}).audio_file_size_limit || 0,
        workflow_file_upload_limit: ((data.file_upload || {}).fileUploadConfig || {}).workflow_file_upload_limit || 0
      },
      image: {
        enabled: ((data.file_upload || {}).image || {}).enabled || false,
        number_limits: ((data.file_upload || {}).image || {}).number_limits || 3,
        transfer_methods: ((data.file_upload || {}).image || {}).transfer_methods || ['local_file', 'remote_url']
      },
      number_limits: (data.file_upload || {}).number_limits || 0
    };
    this.text_to_speech = {
      enabled: (data.text_to_speech || {}).enabled || false,
      autoPlay: (data.text_to_speech || {}).autoPlay || 'disabled',
      language: (data.text_to_speech || {}).language || '',
      voice: (data.text_to_speech || {}).voice || ''
    };
    this.speech_to_text = {
      enabled: (data.speech_to_text || {}).enabled || false
    };
  }
}

export class IConversationItem {
  constructor(data = {}) {
    this.created_at = data.created_at || 0;
    this.id = data.id || '';
    this.inputs = data.inputs || {};
    this.introduction = data.introduction || '';
    this.name = data.name || '';
    this.status = data.status || 'normal';
    this.updated_at = data.updated_at || 0;
  }
}

/**
 * 获取工作流执行结果-响应体
 */
export class IGetWorkflowResultResponse {
  constructor(data = {}) {
    this.id = data.id || '';
    this.workflow_id = data.workflow_id || '';
    this.status = data.status || '';
    this.inputs = data.inputs || {};
    this.outputs = data.outputs || {};
    this.error = data.error || '';
    this.total_steps = data.total_steps || 0;
    this.total_tokens = data.total_tokens || 0;
    this.created_at = data.created_at || 0;
    this.finished_at = data.finished_at || 0;
    this.elapsed_time = data.elapsed_time || 0;
  }
}

/**
 * 获取会话列表-参数
 */
export class IListConversationsRequest {
  constructor(data = {}) {
    this.limit = data.limit || 20;
  }
}

/**
 * 获取会话列表-响应体
 */
export class IGetConversationListResponse {
  constructor(data = {}) {
    this.data = (data.data || []).map(item => new IConversationItem(item));
  }
}

/**
 * 消息文件 Item 结构
 */
export class IMessageFileItem {
  constructor(data = {}) {
    this.id = data.id || '';
    this.filename = data.filename || '';
    this.type = data.type || '';
    this.url = data.url || '';
    this.mime_type = data.mime_type || '';
    this.size = data.size || 0;
    this.transfer_method = data.transfer_method || '';
    this.belongs_to = data.belongs_to || '';
    this.upload_file_id = data.upload_file_id || '';
  }
}

/**
 * 会话历史 Item 结构
 */
export class IMessageItem {
  constructor(data = {}) {
    this.id = data.id || '';
    this.conversation_id = data.conversation_id || '';
    this.inputs = data.inputs || {};
    this.query = data.query || '';
    this.answer = data.answer || '';
    this.message_files = (data.message_files || []).map(file => new IMessageFileItem(file));
    this.feedback = data.feedback || null;
    this.status = data.status || 'normal';
    this.error = data.error || null;
    this.agent_thoughts = (data.agent_thoughts || []).map(thought => new IAgentThought(thought));
    this.created_at = data.created_at || 0;
    this.retriever_resources = (data.retriever_resources || []).map(resource => new IRetrieverResource(resource));
  }
}

export class IListMessagesResponse {
  constructor(data = {}) {
    this.data = (data.data || []).map(item => new IMessageItem(item));
    this.has_more = data.has_more || false;
    this.limit = data.limit || 0;
  }
}

export class IDifyApiOptions {
  constructor(data = {}) {
    this.user = data.user || '';
    this.apiBase = data.apiBase || 'http://127.0.0.1/v1';
    this.apiKey = data.apiKey || '';
  }
}

export class IGetAppInfoResponse {
  constructor(data = {}) {
    this.name = data.name || '';
    this.description = data.description || '';
    this.mode = data.mode || '';
    this.tags = data.tags || [];
  }
}

export class IGetAppMetaResponse {
  constructor(data = {}) {
    this.tool_icons = data.tool_icons || {
      dalle2: '',
      api_tool: {
        background: '',
        content: ''
      }
    };
  }
}

export class IFileBase {
  constructor(data = {}) {
    this.type = data.type || '';
  }
}

export class IFileRemote extends IFileBase {
  constructor(data = {}) {
    super(data);
    this.transfer_method = 'remote_url';
    this.url = data.url || '';
  }
}

export class IFileLocal extends IFileBase {
  constructor(data = {}) {
    super(data);
    this.transfer_method = 'local_file';
    this.upload_file_id = data.upload_file_id || '';
  }
}

/**
 * 上传文件接口详情
 */
export class IUploadFileResponse {
  constructor(data = {}) {
    this.id = data.id || '';
    this.name = data.name || '';
    this.size = data.size || 0;
    this.extension = data.extension || '';
    this.mime_type = data.mime_type || '';
    this.created_by = data.created_by || 0;
    this.created_at = data.created_at || 0;
  }
}

/**
 * 语音转文字的响应
 */
export class IAudio2TextResponse {
  constructor(data = {}) {
    this.text = data.text || '';
  }
}

/**
 * Dify API 类
 */
export class DifyApi {
  constructor(options) {
    this.options = new IDifyApiOptions(options);
    this.baseRequest = axios.create({
      baseURL: this.options.apiBase,
      headers: {
        'Authorization': `Bearer ${this.options.apiKey}`,
        'Content-Type': 'application/json'
      }
    });
  }

  /**
   * 底层请求方法，支持流式响应
   */
  async baseStreamRequest(url, options = {}) {
    const requestOptions = {
      method: options.method || 'GET',
      headers: {
        'Authorization': `Bearer ${this.options.apiKey}`,
        'Content-Type': 'application/json',
        ...options.headers
      }
    };

    // 如果有请求体，添加到fetch选项中
    if (options.data) {
      requestOptions.body = JSON.stringify(options.data);
    }

    const fullUrl = this.options.apiBase + url;
    console.log('发起流式请求:', fullUrl, requestOptions);

    try {
      const response = await fetch(fullUrl, requestOptions);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('API请求失败:', response.status, response.statusText, errorText);
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      return response;
    } catch (error) {
      console.error('请求发生错误:', error);
      throw error;
    }
  }

  /**
   * 更新 API 配置, 一般在切换应用时调用
   */
  updateOptions(options) {
    this.options = new IDifyApiOptions(options);
    this.baseRequest = axios.create({
      baseURL: this.options.apiBase,
      headers: {
        'Authorization': `Bearer ${this.options.apiKey}`,
        'Content-Type': 'application/json'
      }
    });
  }

  /**
   * 获取应用基本信息
   */
  async getAppInfo() {
    const response = await this.baseRequest.get('/info');
    return new IGetAppInfoResponse(response.data);
  }

  /**
   * 获取应用 Meta 信息
   */
  async getAppMeta() {
    const response = await this.baseRequest.get('/meta');
    return new IGetAppMetaResponse(response.data);
  }

  /**
   * 获取应用参数
   */
  async getAppParameters() {
    const response = await this.baseRequest.get('/parameters');
    return new IGetAppParametersResponse(response.data);
  }

  /**
   * 获取应用 WebAPP 设置
   */
  async getAppSiteSetting() {
    const response = await this.baseRequest.get('/site');
    return response.data;
  }

  /**
   * 获取当前用户的会话列表（默认返回最近20条）
   */
  async listConversations(params = {}) {
    const requestParams = new IListConversationsRequest(params);
    const response = await this.baseRequest.get('/conversations', {
      params: {
        user: this.options.user,
        limit: requestParams.limit
      }
    });
    return new IGetConversationListResponse(response.data);
  }

  /**
   * 会话重命名
   */
  async renameConversation(conversationId, params = {}) {
    const response = await this.baseRequest.post(`/conversations/${conversationId}/name`, {
      ...params,
      user: this.options.user
    });
    return response.data;
  }

  /**
   * 删除会话
   */
  async deleteConversation(conversationId) {
    const response = await this.baseRequest.delete(`/conversations/${conversationId}`, {
      data: {
        user: this.options.user
      }
    });
    return response.data;
  }

  /**
   * 获取会话历史消息
   */
  async listMessages(conversationId) {
    const response = await this.baseRequest.get('/messages', {
      params: {
        user: this.options.user,
        conversation_id: conversationId
      }
    });
    return new IListMessagesResponse(response.data);
  }

  /**
   * 发送对话消息 (流式响应)
   */
  async sendMessage(params) {
    // 确保设置流式响应模式
    const requestParams = {
      ...params,
      user: this.options.user,
      response_mode: 'streaming'
    };

    return this.baseStreamRequest('/chat-messages', {
      method: 'POST',
      data: requestParams,
      headers: {
        'Content-Type': 'application/json'
      }
    });
  }

  /**
   * 停止对话流式响应
   */
  async stopTask(taskId) {
    const response = await this.baseRequest.post(`/chat-messages/${taskId}/stop`, {
      user: this.options.user
    });
    return response.data;
  }

  /**
   * 上传文件
   */
  async uploadFile(file) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('user', this.options.user);
    
    const response = await this.baseRequest.post('/files/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return new IUploadFileResponse(response.data);
  }

  /**
   * 获取下一轮建议问题列表
   */
  async getNextSuggestions(messageId) {
    const response = await this.baseRequest.get(`/messages/${messageId}/suggested`, {
      params: {
        user: this.options.user
      }
    });
    return response.data;
  }

  /**
   * 消息反馈
   */
  async createMessageFeedback(messageId, params) {
    const response = await this.baseRequest.post(`/messages/${messageId}/feedbacks`, {
      ...params,
      user: this.options.user
    });
    return response.data;
  }

  /**
   * 文字转语音
   */
  async text2Audio(params) {
    const response = await this.baseRequest.post('/text-to-audio', {
      ...params,
      user: this.options.user
    });
    return response.data;
  }

  /**
   * 语音转文本
   * @param file 语音文件。 支持格式：['mp3', 'mp4', 'mpeg', 'mpga', 'm4a', 'wav', 'webm'] 文件大小限制：15MB
   */
  async audio2Text(file) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('user', this.options.user);
    
    const response = await this.baseRequest.post('/audio-to-text', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return new IAudio2TextResponse(response.data);
  }

  /**
   * 执行 workflow (流式响应)
   */
  async runWorkflow(params) {
    const requestParams = {
      ...params,
      response_mode: 'streaming',
      user: this.options.user
    };

    return this.baseStreamRequest('/workflows/run', {
      method: 'POST',
      data: requestParams,
      headers: {
        'Content-Type': 'application/json'
      }
    });
  }

  /**
   * 获取 workflow 执行情况
   */
  async getWorkflowResult(workflowRunId) {
    const response = await this.baseRequest.get(`/workflows/run/${workflowRunId}`);
    return new IGetWorkflowResultResponse(response.data);
  }

  /**
   * 执行文本生成 (流式响应)
   */
  async completion(params) {
    const requestParams = {
      ...params,
      response_mode: 'streaming',
      user: this.options.user
    };

    return this.baseStreamRequest('/completion-messages', {
      method: 'POST',
      data: requestParams,
      headers: {
        'Content-Type': 'application/json'
      }
    });
  }
}

/**
 * 创建 Dify API 实例
 */
export const createDifyApiInstance = (options) => {
  return new DifyApi(options);
}

/**
 * 处理流式响应的工具函数
 * @param {Object} response - axios 响应对象
 * @param {Function} onMessage - 消息处理回调函数
 * @param {Function} onError - 错误处理回调函数
 * @param {Function} onEnd - 结束处理回调函数
 * 
 * @example
 * // 发送消息并处理流式响应
 * const response = await api.sendMessage({
 *   query: '你好',
 *   inputs: {},
 *   files: []
 * });
 * 
 * await handleStreamResponse(response, {
 *   onMessage: (data) => {
 *     console.log('收到消息:', data.answer);
 *   },
 *   onError: (error) => {
 *     console.error('发生错误:', error.message);
 *   },
 *   onEnd: (data) => {
 *     console.log('消息结束');
 *   }
 * });
 */
export const handleStreamResponse = (response, { onMessage, onError, onEnd } = {}) => {
  return new Promise(async (resolve, reject) => {
    try {
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        
        if (done) {
          if (onEnd) onEnd({});
          resolve();
          break;
        }

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop(); // 保留不完整的行

        for (const line of lines) {
          if (line.trim() === '') continue;
          
          if (line.startsWith('data: ')) {
            try {
              const dataStr = line.substring(6);
              if (dataStr.trim() === '[DONE]') {
                if (onEnd) onEnd({});
                resolve();
                return;
              }
              
              const data = JSON.parse(dataStr);
              
              switch (data.event) {
                case EventEnum.MESSAGE:
                case EventEnum.AGENT_MESSAGE:
                  if (onMessage) onMessage(data);
                  break;
                case EventEnum.ERROR:
                  if (onError) onError(data);
                  break;
                case EventEnum.MESSAGE_END:
                  if (onEnd) onEnd(data);
                  resolve(data);
                  return;
                default:
                  // 处理其他事件类型
                  if (onMessage) onMessage(data);
                  break;
              }
            } catch (error) {
              console.error('解析流式数据错误:', error, 'line:', line);
              if (onError) onError({ message: error.message });
            }
          }
        }
      }
    } catch (error) {
      console.error('读取流式响应错误:', error);
      if (onError) onError({ message: error.message });
      reject(error);
    }
  });
};