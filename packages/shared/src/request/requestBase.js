import axios from "./request.js";
/**
 * @deprecated 此函数已废弃。用户身份现在通过JWT token在后端获取
 * @note 保留此函数以避免破坏现有代码，但不再添加userInfo
 */
function addInfo(params = {}) {
  // 用户身份通过JWT token在后端获取，无需在请求中添加userInfo
  // 保留此函数为空操作，以兼容现有调用
}
// 知识库列表
function knowledge_space_list(params = {}) {
  addInfo(params);
  return axios.post(`/knowledge/space/list`, params);
}
// 删除知识库
function knowledge_space_delete(params = {}) {
  addInfo(params);
  return axios.post(`/knowledge/space/delete`, params);
}
//创建知识库
function knowledge_space_add(params = {}) {
  addInfo(params);
  return axios.post(`/knowledge/space/add`, params);
}
//修改知识库
function knowledge_space_save(params = {}) {
  addInfo(params);
  return axios.post(`/knowledge/space/save`, params);
}
//数据处理方式
function knowledge_task_create(params = {}) {
  return axios.post(`/knowledge/task/create`, params);
}
function knowledge_task_retry(params = {}) {
  return axios.post(`/knowledge/task/retry`, params);
}
// 预览分段效果（旧接口，通过 doc_ids）
function preview_segments(params = {}) {
  return axios.post(`/api/v1/vectors/preview-segments`, params);
}

// 预览分段效果（新接口，通过文件上传到 fileloader 服务）
function preview_segments_file(file, config = {}) {
  const formData = new FormData();

  // 添加文件
  formData.append('file', file);

  // 添加文档模式
  formData.append('document_mode', config.document_mode || 'normal');

  // 添加主分段配置
  if (config.segmentation) {
    formData.append('segment_identifier', config.segmentation.segment_identifier || '\\n\\n');
    formData.append('max_segment_length', config.segmentation.max_segment_length || 1000);
    formData.append('segment_overlap', config.segmentation.segment_overlap || 50);
  }

  // 添加子分段配置（层级模式）
  if (config.document_mode === 'hierarchical' && config.sub_segmentation) {
    formData.append('sub_segment_identifier', config.sub_segmentation.segment_identifier || '\\n');
    formData.append('sub_max_segment_length', config.sub_segmentation.max_segment_length || 500);
    formData.append('sub_segment_overlap', config.sub_segmentation.segment_overlap || 25);
  }

  // 父上下文模式映射
  if (config.parent_context_mode) {
    // 前端使用 'paragraph' 和 'fullText'，后端使用 'segment' 和 'full_text'
    const modeMap = {
      'paragraph': 'segment',
      'fullText': 'full_text',
      'segment': 'segment',
      'full_text': 'full_text'
    };
    formData.append('parent_context_mode', modeMap[config.parent_context_mode] || 'segment');
  }

  // 添加预处理规则
  if (config.preprocessing_rules) {
    formData.append('replace_consecutive_whitespace', config.preprocessing_rules.replace_consecutive_whitespace !== false);
    formData.append('remove_urls_and_emails', config.preprocessing_rules.remove_urls_and_emails || false);
  }

  // 调用 fileloader 服务（通过代理）
  const fileloaderUrl = '/api/fileloader/api/preview';

  return axios.post(fileloaderUrl, formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    },
    // 禁用默认的 axios 拦截器添加的额外 headers
    transformRequest: [(data) => data]
  });
}
//获取配置参数
function knowledge_space_arguments(params) {
  addInfo(params);
  return axios.post(`/knowledge/default/arguments`, params);
}
//个人知识获取
function knowledge_document_list(space_name, params = {}) {
  addInfo(params);
  return axios.post(`/knowledge/${space_name}/document/list`, params);
}
//个人知识删除
function knowledge_document_delete(space_name, params = {}) {
  addInfo(params);
  return axios.post(`/knowledge/${space_name}/document/delete`, params);
}
//校验数据库名是否存在
function knowledge_space_check(params = {}) {
  addInfo(params);
  return axios.post(`/knowledge/space/check`, params);
}
//更改可见范围
function knowledge_space_update(space_name, params) {
  addInfo(params);
  return axios.post(`/knowledge/${space_name}/document/update`, params);
}
// 数据库列表
function sql_space_list() {
  return axios.get(`/api/v1/chat/db/list`);
}
// 新增数据库
function addSql_space(data) {
  return axios.post(`/api/v1/chat/db/add`, data);
}
// 编辑数据库
function editSql_space(data) {
  return axios.post(`/api/v1/chat/db/edit`, data);
}
// 删除数据库
function deleteSql_space(data) {
  return axios.post(`/api/v1/chat/db/delete?db_name=${data}`);
}
// 数据库测试
function test_sql(data) {
  return axios.post("/api/v1/chat/db/test/connect", data);
}
/**
 * 重试失败任务
 * @note 用户身份通过JWT token在后端获取，无需传递userInfo
 */
function retry_failed(data) {
  return axios.post(`/knowledge/task/retry_failed`, data);
}
/**
 * 上传到知识库
 * @note 用户身份通过JWT token在后端获取，无需传递userInfo
 */
function upload_to_space(params = {}) {
  return axios.post(`/knowledge/document/upload2taskcreate`, params);
}
// 获取文档关键词和摘要
function knowledge_document_abstract_keywords(doc_id) {
  return axios.get(`/knowledge/document/${doc_id}/abstract_keywords`);
}
// 知识库检索测试
function knowledge_query(params = {}) {
  addInfo(params);
  return axios.post(`/knowledge/query`, params);
}
// 获取知识库权限配置
function knowledge_space_permission_list(params = {}) {
  addInfo(params);
  return axios.post(`/knowledge/space/permission/list`, params);
}
// 保存知识库权限配置
function knowledge_space_permission_save(params = {}) {
  addInfo(params);
  return axios.post(`/knowledge/space/permission/save`, params);
}

export {
  knowledge_document_delete,
  knowledge_document_list,
  knowledge_space_add,
  knowledge_space_arguments,
  knowledge_space_check,
  knowledge_space_delete,
  knowledge_space_list,
  knowledge_space_save,
  knowledge_space_update,
  knowledge_task_create,
  knowledge_task_retry,
  preview_segments,
  preview_segments_file,
  sql_space_list,
  addSql_space,
  editSql_space,
  deleteSql_space,
  test_sql,
  retry_failed,
  upload_to_space,
  knowledge_document_abstract_keywords,
  knowledge_query,
  knowledge_space_permission_list,
  knowledge_space_permission_save,
};
