import axios from "@shared/request/request";

/**
 * @description: 向量数据分页查询
 * @param {Object} queryData 查询参数
 * @param {string} queryData.file_id 文件ID（可选）
 * @param {string} queryData.vector_name 向量名称（可选）
 * @param {string} queryData.keyword 搜索关键词（可选）- 在content和block_content字段中进行模糊匹配
 * @param {number} queryData.page 页码
 * @param {number} queryData.limit 每页条数
 * @returns {Promise} 返回向量数据列表的Promise
 */
export function queryVectors(queryData) {
  return axios({
    url: "/api/vectors/query",
    method: "post",
    data: queryData,
  });
}

/**
 * @description: 更新向量内容
 * @param {Object} updateData 更新参数
 * @param {string} updateData.id 向量记录ID (对应pk_id字段)
 * @param {string} updateData.pk_id 向量记录主键ID
 * @param {string} updateData.vector_name 向量名称
 * @param {string} updateData.content 内容
 * @param {string} updateData.block_content 块内容
 * @returns {Promise} 返回更新结果的Promise
 */
export function updateVector(updateData) {
  return axios({
    url: "/api/vectors/update",
    method: "post",
    data: updateData,
  });
}

/**
 * @description: 向量维护模块健康检查
 * @returns {Promise} 返回健康检查结果的Promise
 */
export function checkVectorHealth() {
  return axios({
    url: "/api/vectors/health",
    method: "get",
  });
}

/**
 * @description: 重新分块向量数据
 * @param {Object} rechunkData 重新分块参数
 * @param {string} rechunkData.vector_name 向量库名称
 * @param {string} rechunkData.file_id 文件ID (可选)
 * @param {string} rechunkData.strategy 分块策略 (parent_child|paragraph|full_text)
 * @param {string} rechunkData.parent_separator 父块分隔符
 * @param {number} rechunkData.parent_chunk_size 父块最大长度
 * @param {string} rechunkData.child_separator 子块分隔符  
 * @param {number} rechunkData.child_chunk_size 子块最大长度
 * @param {boolean} rechunkData.enable_preprocessing 是否启用文本预处理
 * @param {boolean} rechunkData.remove_extra_spaces 替换连续的空格、换行符和制表符
 * @param {boolean} rechunkData.remove_urls_emails 删除URL和邮箱地址
 * @returns {Promise} 返回重新分块结果的Promise
 */
export function rechunkVectors(rechunkData) {
  return axios({
    url: "/api/vectors/rechunk",
    method: "post",
    data: rechunkData,
  });
}