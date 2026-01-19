import axios from "./request.js";
let controllerSingle = null;
/**
 * 取消上传
 */
function cancelUpload() {
  if (controllerSingle) {
    controllerSingle.abort();
    console.log("取消上传");
  }
}
/**
 * 对话列表
 */
function history_list(params = {}) {
  return axios.get(`/api/v1/chat/dialogue/list`, { params });
}
/**
 * 选择场景对话
 * @note 用户身份通过JWT token在后端获取，无需传递user_id和userInfo
 */
function new_chat(params = {}) {
  return axios.post(
    `/api/v1/chat/dialogue/new?chat_mode=${params.chat_mode}&sys_code=${params.sys_code}`
  );
}
/**
 * 选择知识库,此参数为字符串
 * @returns
 */
function chatKnowledge_list(params) {
  return axios.post(`/api/v1/chat/mode/params/list?chat_mode=${params}`);
}
function chatKnowledge_delect(params) {
  return axios.post(`/api/v1/chat/dialogue/delete?con_uid=${params}`);
}

/**
 * 单文件上传
 * @param {*} file 文件对象
 * @param {*} conv_id 会话ID
 * @param {*} sys_code 系统代码
 * @param {*} onUploadProgress 上传进度回调函数
 * @param {*} chat_mode 聊天模式（可选）用于区分表格问答和其他模式
 * @returns
 * @note 用户身份通过JWT token在后端获取，无需传递user_id和user_name
 */
function uploadSingle(file, conv_id, sys_code, onUploadProgress, chat_mode) {
  if (!conv_id || !file) {
    return Promise.reject("缺少文件参数");
  }
  const formData = new FormData();
  formData.append("file", file.raw);
  formData.append("conv_id", conv_id);
  formData.append("sys_code", sys_code);
  const controller = new AbortController();
  const signal = controller.signal;
  controllerSingle = controller;

  // ✅ 根据聊天模式选择不同的上传接口
  // chat_excel（表格问答）使用专用接口
  const uploadUrl = chat_mode === 'chat_excel'
    ? '/document/excel/chat/file/add'
    : '/document/chat/file/add';

  return axios.post(uploadUrl, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
    signal,
    onUploadProgress: onUploadProgress
  });
}

/**
 * 历史对话
 * @param {*} params
 * @returns
 */
function history_chat(params = {}) {
  return axios.get(`/api/v1/chat/dialogue/messages/history`, { params });
}
/**
 * 单文件列表
 * @param {*} params
 * @returns
 */
function single_list(params = "") {
  return axios.get(`/document/chat/files/${params}`);
}
// 单文件状态查询
function single_status(params = "") {
  return axios.get(`/document/chat/file/${params}/status`);
}
// 生成测试样例
function testcase(params ) {
  return axios.post(`/api/apps/testcase_generation/v2/generate`, params, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
}
// 测试样例状态查询
function testcase_status(taskIds) {
  return axios.post(`/api/apps/testcase_generation/v2/task_status`,{task_ids:taskIds});
}
//获取排队状态
function getConcurrency(data) {
  return axios({
    url: "/api/v1/worker/model/get_concurrency_status",
    method: "post",
    data
  });
}

/**
 * Excel表格分析
 * @param {string} file_id 文件ID
 * @param {string} conv_id 对话ID
 * @returns {Promise}
 */
function excelAnalysis(file_id, conv_id) {
  return axios.post(`/document/excel/chat/file/analysis`, {
    file_id: file_id,
    conv_id: conv_id
  });
}

export {
  cancelUpload,
  chatKnowledge_delect,
  chatKnowledge_list,
  history_chat,
  history_list,
  new_chat,
  single_list,
  single_status,
  uploadSingle,
  testcase,
  testcase_status,
  getConcurrency,
  excelAnalysis
};
