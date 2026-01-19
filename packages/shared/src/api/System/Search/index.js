import axios from "@shared/request/request";

/**
 * @description: 获取搜索结果
 * @param {Object} params 搜索参数
 * @returns {Promise} 返回搜索结果数据的Promise
 */
export function getSearchResult(params) {
  return axios({
    url: "/api/utils/yacy/yacysearch",
    method: "get",
    params, 
  });
}