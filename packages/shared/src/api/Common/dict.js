/*
 * @Description: 字典相关API接口
 * @Author: 张潇康
 * @LastEditTime: 2023-11-29 19:17:17
 * @FilePath: \demo\src\api\Common\dict.js
 */
import axios from "@shared/request/request";

/**
 * @description: 根据字典code获取字段项
 * @param {string} dictCode 字典代码
 * @returns {Promise} 返回字段项数据的Promise
 */
export function faltTreeDictByDictCode(dictCode) {
  return axios({
    url: `/api/sysMgr/webapi/flat-tree-dict/${dictCode}/tree4def`,
    method: "get",
  });
}
