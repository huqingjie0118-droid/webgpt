import axios from '@shared/request/request'

/**
 * @description: 创建目录
 * @param {Object} data 目录数据
 * @returns {Promise} 返回创建结果的Promise
 */
export const createDirectory = (data) => {
  return axios({
    url: '/api/corpus/directory/create',
    method: 'post',
    data
  })
}

/**
 * @description: 获取目录树
 * @param {Object} data 查询参数
 * @returns {Promise} 返回目录树数据的Promise
 */
export const getDirectoryTree = (data) => {
  return axios({
    url: '/api/corpus/directory/tree',
    method: 'post',
    data
  })
}

/**
 * @description: 更新目录
 * @param {Object} data 目录数据
 * @returns {Promise} 返回更新结果的Promise
 */
export const updateDirectory = (data) => {
  return axios({
    url: '/api/corpus/directory/update',
    method: 'post',
    data
  })
}

/**
 * @description: 删除目录
 * @param {string} directoryId 目录ID
 * @returns {Promise} 返回删除结果的Promise
 */
export const deleteDirectory = (directoryId) => {
  return axios({
    url: '/api/corpus/directory/delete',
    method: 'post',
    params: { directory_id: directoryId }
  })
}

/**
 * @description: 获取目录下的语料列表
 * @param {string} directoryId 目录ID
 * @param {number} page 页码
 * @param {number} limit 每页条数
 * @returns {Promise} 返回语料列表数据的Promise
 */
export const getDirectoryCorpusList = (directoryId, page = 1, limit = 25) => {
  return axios({
    url: '/api/corpus/directory/corpus/list',
    method: 'post',
    params: { 
      directory_id: directoryId,
      page,
      limit
    }
  })
}

/**
 * @description: 移动语料到指定目录
 * @param {string} corpusId 语料ID
 * @param {string} targetDirectoryId 目标目录ID
 * @returns {Promise} 返回移动结果的Promise
 */
export const moveCorpusToDirectory = (corpusId, targetDirectoryId) => {
  return axios({
    url: '/api/corpus/move',
    method: 'post',
    params: {
      corpus_id: corpusId,
      target_directory_id: targetDirectoryId
    }
  })
}

/**
 * @description: 获取语料所属的目录列表
 * @param {string} corpusId 语料ID
 * @returns {Promise} 返回目录列表数据的Promise
 */
export const getCorpusDirectories = (corpusId) => {
  return axios({
    url: '/api/corpus/directories',
    method: 'post',
    params: {
      corpus_id: corpusId
    }
  })
}