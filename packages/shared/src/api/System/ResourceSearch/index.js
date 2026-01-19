import axios from "@shared/request/request";

/**
 * @description: 获取资源列表
 * @param {Object} params 搜索参数
 * @returns {Promise} 返回资源列表数据的Promise
 */
export function getResourceList(params) {
  return axios({
    url: "/knowledge/document/list_with_abstract",
    method: "post",
    data: params
  });
}

/**
 * @description: 获取知识库列表
 * @param {Object} params 查询参数
 * @returns {Promise} 返回知识库列表数据的Promise
 */
export function getKnowledgeSpaceList(params) {
  return axios({
    url: "/knowledge/space/list",
    method: "post",
    data: params
  });
}

/**
 * @description: 获取资源详情
 * @param {string} docId 文档ID
 * @returns {Promise} 返回资源详情数据的Promise
 */
export function getResourceDetail(docId) {
  return axios({
    url: `/knowledge/document/${docId}/abstract_keywords`,
    method: "get"
  });
}

/**
 * @description: 获取知识库权限列表
 * @param {string} spaceName 知识库名称
 * @returns {Promise} 返回权限列表数据的Promise
 */
export function getSpacePermissionList(spaceName) {
  return axios({
    url: "/knowledge/space/permission/list",
    method: "post",
    data: { space_name: spaceName }
  });
}

/**
 * @description: 相似度检索知识
 * @param {Object} params 检索参数
 * @returns {Promise} 返回检索结果数据的Promise
 */
export function knowledgeQuery(params) {
  return axios({
    url: "/knowledge/query",
    method: "post",
    data: params
  });
}

/**
 * @description: 标题检索知识(使用新的title_search接口)
 * @param {Object} params 检索参数
 * @returns {Promise} 返回检索结果数据的Promise
 */
export function titleSearch(params) {
  return axios({
    url: "/knowledge/title_search",
    method: "post",
    data: params
  });
}

/**
 * @description: 获取文档块列表
 * @param {Object} params 查询参数
 * @returns {Promise} 返回文档块数据的Promise
 */
export function getDocumentBlocks(params) {
  return axios({
    url: "/knowledge/blocks/query",
    method: "post",
    data: params
  });
}

/**
 * @description: 添加文档到知识库
 * @param {Object} params 添加参数
 * @returns {Promise} 返回添加结果的Promise
 */
export function addDocumentToSpace(params) {
  return axios({
    url: "/knowledge/document/upload2taskcreate",
    method: "post",
    data: params
  });
}

export default {
  getResourceList,
  getKnowledgeSpaceList,
  getResourceDetail,
  getSpacePermissionList,
  knowledgeQuery,
  titleSearch,
  getDocumentBlocks,
  addDocumentToSpace
};