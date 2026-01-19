/**
 * iframe消息通信工具
 * 用于React编辑器与Vue父页面的通信
 */

export enum MessageType {
  GRAPH_SAVED = 'GRAPH_SAVED',
  GRAPH_DELETED = 'GRAPH_DELETED',
  GRAPH_UPDATED = 'GRAPH_UPDATED',
  GRAPH_EXECUTED = 'GRAPH_EXECUTED',
  ERROR = 'ERROR',
  READY = 'READY',
}

export interface IframeMessage {
  type: MessageType;
  data: any;
}

/**
 * 检查是否在iframe中运行
 */
export const isInIframe = (): boolean => {
  try {
    return window.self !== window.top;
  } catch (e) {
    return true;
  }
};

/**
 * 向父窗口发送消息
 */
export const sendMessageToParent = (type: MessageType, data?: any): void => {
  if (!isInIframe()) {
    console.log('[IframeMessaging] 不在iframe中,跳过消息发送:', type, data);
    return;
  }

  try {
    const message: IframeMessage = { type, data };

    // 发送到父窗口
    window.parent.postMessage(message, '*');

    console.log('[IframeMessaging] 已发送消息到父窗口:', message);
  } catch (error) {
    console.error('[IframeMessaging] 发送消息失败:', error);
  }
};

/**
 * 监听来自父窗口的消息
 */
export const listenToParentMessages = (
  callback: (message: IframeMessage) => void
): (() => void) => {
  const handler = (event: MessageEvent) => {
    // 在生产环境应该验证origin
    // if (event.origin !== expectedOrigin) return;

    if (event.data && event.data.type) {
      console.log('[IframeMessaging] 收到父窗口消息:', event.data);
      callback(event.data);
    }
  };

  window.addEventListener('message', handler);

  // 返回清理函数
  return () => {
    window.removeEventListener('message', handler);
  };
};

/**
 * 通知父窗口编辑器已就绪
 */
export const notifyReady = (): void => {
  sendMessageToParent(MessageType.READY, {
    timestamp: new Date().toISOString(),
  });
};

/**
 * 通知父窗口Graph保存成功
 */
export const notifyGraphSaved = (graphId: string, graphName: string): void => {
  sendMessageToParent(MessageType.GRAPH_SAVED, {
    id: graphId,
    name: graphName,
    timestamp: new Date().toISOString(),
  });
};

/**
 * 通知父窗口Graph删除成功
 */
export const notifyGraphDeleted = (graphId: string): void => {
  sendMessageToParent(MessageType.GRAPH_DELETED, {
    id: graphId,
    timestamp: new Date().toISOString(),
  });
};

/**
 * 通知父窗口Graph更新成功
 */
export const notifyGraphUpdated = (graphId: string, graphName: string): void => {
  sendMessageToParent(MessageType.GRAPH_UPDATED, {
    id: graphId,
    name: graphName,
    timestamp: new Date().toISOString(),
  });
};

/**
 * 通知父窗口Graph执行完成
 */
export const notifyGraphExecuted = (
  graphId: string,
  success: boolean,
  result?: any
): void => {
  sendMessageToParent(MessageType.GRAPH_EXECUTED, {
    id: graphId,
    success,
    result,
    timestamp: new Date().toISOString(),
  });
};

/**
 * 通知父窗口发生错误
 */
export const notifyError = (message: string, error?: any): void => {
  sendMessageToParent(MessageType.ERROR, {
    message,
    error: error?.message || error,
    timestamp: new Date().toISOString(),
  });
};
