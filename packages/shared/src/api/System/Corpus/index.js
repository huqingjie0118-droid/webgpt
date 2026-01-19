import axios from "@shared/request/request";

/**
 * @description: 获取语料列表
 * @param {Object} formData 查询条件
 * @returns {Promise} 返回语料列表数据的Promise
 */
export function getCorpusList (formData) {
  return axios({
    url: "/corpus/list",
    method: "post",
    data: formData,
  });
}

/**
 * @description: 预览语料
 * @param {string} id 语料id
 * @param {number|string} page 页码
 * @param {number|string} limit 每页条数
 * @returns {Promise} 返回语料预览数据的Promise
 */
export function getCorpusPreview (id, page = 1, limit = 10) {
  return axios({
    url: "/api/corpus/preview",
    method: "post",
    data: {
      id,
      page,
      limit
    }
  });
}

/**
 * @description: 创建功能点（疑似命名错误，应为创建功能点而非语料）
 * @param {Object} formData 功能点数据
 * @returns {Promise} 返回创建结果的Promise
 */
export function create (formData) {
  return axios({
    url: "/api/sysMgr/webapi/functions",
    method: "post",
    data: formData,
  });
}

/**
 * @description: 根据ID删除语料
 * @param {string} id 语料ID
 * @returns {Promise} 返回删除结果的Promise
 */
export function deleteCorpusId (id) {
  return axios({
    url: "/api/corpus/delete?corpus_id=" + id,
    method: "post",

  });
}

/**
 * @description: 根据ID获取语料详情
 * @param {string} id 语料ID
 * @returns {Promise} 返回语料详情数据的Promise
 */
export function getCorpusById (id) {
  return axios({
    url: "/api/corpus/get?corpus_id=" + id,
    method: "post",
  });
}

/**
 * @description: 创建语料
 * @param {Object} data 语料数据
 * @returns {Promise} 返回创建结果的Promise
 */
export function createCorpus (data) {
  return axios({
    url: "/api/corpus/create",
    method: "post",
    data: data
  });
}

/**
 * @description: 更新语料
 * @param {Object} data 语料数据
 * @returns {Promise} 返回更新结果的Promise
 */
export function updateCorpus (data) {
  return axios({
    url: "/api/corpus/update",
    method: "post",
    data: data
  });
}

/**
 * @description: 清理语料
 * @param {Object} data 清理参数
 * @returns {Promise} 返回清理结果的Promise
 */
export function cleanCorpus (data) {
  return axios({
    url: "/api/corpus/clean",
    method: "post",
    params: data
  })
}