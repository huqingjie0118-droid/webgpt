/*
 * @Description:
 * @Author: 张潇康
 * @LastEditTime: 2023-12-27 17:41:03
 * @FilePath: \demo\src\utils\util.js
 */
import { download } from "@shared/api/FileService";
import { validatenull } from "@shared/utils/validate";

export function redirectToLogin() {
  const loginUrl =
    window.project?.loginUrl ||
    process.env.VUE_APP_LOGIN_URL ||
    `${window.location.origin}/#/login`;
  window.location.href = loginUrl;
}

const uuid = {};
export function getUUID() {
  var getResult = () => {
    let result = Math.random().toString(36).substr(2, 10).toUpperCase();
    if (uuid[result]) {
      return getResult();
    } else {
      uuid[result] = 1;
      return result;
    }
  };
  return getResult();
}
export function each(data, callback, childName = "children") {
  let current;
  let children;
  for (let i = 0, len = data.length; i < len; i++) {
    current = data[i];
    children = [];
    if (current[childName] && current[childName].length > 0) {
      children = current[childName];
    }
    callback && callback(current, children);
    if (children.length > 0) {
      each(children, callback, childName);
    }
  }
}
/**
 * 为属性清空值
 * @param _obj
 * @returns {*}
 */
export function clearObj(_obj) {
  if (!validatenull(_obj)) {
    Object.keys(_obj).forEach((item) => {
      if (!validatenull(_obj[item])) {
        if (typeof _obj[item] === "boolean") {
          _obj[item] = false;
        }
        if (typeof _obj[item] === "number") {
          _obj[item] = "";
        }
        if (typeof _obj[item] === "string") {
          _obj[item] = "";
        }
        if (_obj[item] instanceof Array) {
          _obj[item] = [];
        }
        if (_obj[item] instanceof Object) {
          clearObj(_obj[item]);
        }
      }
    });
  } else {
    _obj = {};
  }
  return _obj;
}
/**
 *  清空对象里面为空的属性
 * @param obj
 * @returns {*}
 */
export function removePropertyOfNull(obj) {
  Object.keys(obj).forEach((item) => {
    if (validatenull(obj[item])) {
      delete obj[item];
    }
  });
  return obj;
}
/**
 * 判断表单 span数
 * @param column 当前列
 * @param columns 总列(转换之后)
 */
export function getFormItemSpan(column, columns) {
  if (!validatenull(column.span)) {
    return column.span;
  }
  const { selector } = column;
  let type = "";
  if (!validatenull(selector)) {
    type = JSON.parse(selector).selectorType;
  }
  if (column.className === "SimpleColumnDescForSelector" && type === "1") {
    return 24;
  }
  if (!simpleColumn.includes(column.type)) {
    return 24;
  }
  if (!validatenull(columns)) {
    if (columns instanceof Array) {
      // 需要单行排列的
      let comPlex = columns.filter((item) => {
        return !simpleColumn.includes(item.type);
      }).length;
      // 简单行
      let easyCol = columns.length - comPlex;
      if (columns.length <= 4) {
        return 24;
      } else if (Math.ceil(easyCol / 2) + comPlex <= 10) {
        return 12;
      } else if (Math.ceil(easyCol / 3) + comPlex <= 10) {
        return 8;
      } else {
        return 6;
      }
    }
  }
}
/**
 * @description: 获取是否拥有通用权限
 * @param {Object} r: vue.$route
 * @param {String} k: 权限btnKey
 * @return {Boolean} 是否拥有此权限
 */
export function getPrivilege(r, k) {
  const privilege = JSON.parse(localStorage.getItem("allBtn"));
  const p = (r.matched.filter((i) => r.path.match(i.regex))[0] || []).path;
  return !!(privilege[`${p}#${k}`]||privilege[`${p}#${k}`] === null);
}
/**
 * @description: 下载文件
 * @param {string} id 文件ID
 * @param {string} name 文件名
 *
 * ✅ 安全修复：移除 username 获取和传递
 * 用户身份由后端从 JWT token 获取并验证访问权限
 */
export function fileDownload(id, name) {
  // ✅ 安全修复：移除 username 获取
  // 后端从 JWT token 验证用户身份和文件访问权限
  download(id).then((res) => {
    let fileUrl = window.URL.createObjectURL(new File([res.data], name));
    const link = document.createElement("a");
    link.href = fileUrl;
    link.setAttribute("download", name);
    document.body.appendChild(link);
    link.click();
    link.remove();
  });
}
/**
 * 文件通过  window.open打开
 * @param file
 */
export function openByWindow(file) {
  if (file.converState && file.converState === "1") {
    api.fileService.preview(file.id, true).then((response) => {
      let pdfUrl = window.URL.createObjectURL(
        new Blob([response.data], { type: "application/pdf" })
      );
      window.open(pdfUrl + "#toolbar=0", file.filename);
    });
  } else if (file.converState && file.converState === "0") {
    Message.error("数据转换中,请稍后再试");
  }
}
/**
 *判断resourceGrade资源密级是否在 根据用户能访问的资源密级列表中
 * @param resourceGrade 资源密级
 * @returns {boolean} true该用户能访问 false 无权访问
 */
export function getResourceGradeInUserAllowSecrecyStatus(resourceGrade) {
  console.log("资源密级为:", resourceGrade);
  if (validatenull(resourceGrade)) {
    return true;
  }
  if (resourceGrade === "*") {
    return true;
  }
  let userAllowSecrecy = JSON.parse(
    localStorage.getItem("userAllowResourceGrades")
  );
  const userAllowSecrecyCode = (userAllowSecrecy || []).map((i) => i.code);
  console.log("当前登录用户可访问的资源密级CODE为:", userAllowSecrecyCode);
  return !validatenull(userAllowSecrecy)
    ? userAllowSecrecyCode.includes(resourceGrade)
    : false;
}

// 数组对象比较某个属性值进行 ASCII 进行排序 abc...
export function compare(prop) {
  return function(obj1, obj2) {
    var val1 = obj1[prop];
    var val2 = obj2[prop];
    if (val1 < val2) {
      return -1;
    } else if (val1 > val2) {
      return 1;
    } else {
      return 0;
    }
  };
}

/**
 * 获取树形结构 父节点及其子节点相应字段值
 * @param data
 * @param callbackChildren
 * @param childName
 * @param dataColumn
 * @returns {*[]}
 */
export function getAllChildrenColumnValue(
  data,
  callbackChildren = [],
  childName = "children",
  dataColumn = "id",
) {
  if (!validatenull(data)) {
    if (data instanceof Object) {
      if (!validatenull(data[dataColumn])) {
        callbackChildren.push(data[dataColumn]);
      }
      if (data.hasOwnProperty(childName)) {
        getAllChildrenColumnValue(data[childName], callbackChildren);
      }
    }
    if (data instanceof Array) {
      data.forEach(item => {
        callbackChildren.push(item[dataColumn]);
        if (!validatenull(item[childName])) {
          getAllChildrenColumnValue(item[childName], callbackChildren);
        }
      });
    }
  }
  return callbackChildren;
}

/**
 * 简化的用户数据管理器 - 回退到更稳定的实现
 * 避免复杂的异步操作导致卡死
 */
class UserDataManager {
  constructor() {
    this.cacheKey = 'allUser';
    this.cacheExpireTime = 1000 * 60 * 60; // 1小时
  }

  /**
   * 获取所有用户数据 - 简化实现
   */
  async getAllUsers(forceRefresh = false) {
    // 如果不强制刷新，尝试从localStorage获取缓存
    if (!forceRefresh && localStorage.getExpire && localStorage.getExpire(this.cacheKey)) {
      try {
        const cachedUser = JSON.parse(localStorage.getExpire(this.cacheKey));
        if (cachedUser && cachedUser.length > 0) {
          return cachedUser;
        }
      } catch (error) {
        console.warn('解析用户缓存数据失败:', error);
      }
    }

    // 缓存不存在或强制刷新时返回空数组，让组件使用原有逻辑
    return [];
  }

  /**
   * 刷新缓存
   */
  async refresh() {
    if (localStorage.removeItem) {
      localStorage.removeItem(this.cacheKey);
    }
    return [];
  }

  /**
   * 清除所有缓存
   */
  clearCache() {
    if (localStorage.removeItem) {
      localStorage.removeItem(this.cacheKey);
    }
  }
}

// 创建全局实例
export const userDataManager = new UserDataManager();

/**
 * 事件监听器管理器
 * 帮助避免内存泄漏
 */
export class EventListenerManager {
  constructor() {
    this.listeners = new Map();
  }

  /**
   * 添加事件监听器
   */
  addEventListener(target, eventType, listener, options) {
    const key = `${target.constructor.name}_${eventType}`;

    // 如果已经存在相同的监听器，先移除
    if (this.listeners.has(key)) {
      const oldListener = this.listeners.get(key);
      target.removeEventListener(eventType, oldListener.listener, oldListener.options);
    }

    target.addEventListener(eventType, listener, options);
    this.listeners.set(key, { target, eventType, listener, options });
  }

  /**
   * 移除事件监听器
   */
  removeEventListener(target, eventType) {
    const key = `${target.constructor.name}_${eventType}`;
    if (this.listeners.has(key)) {
      const { listener, options } = this.listeners.get(key);
      target.removeEventListener(eventType, listener, options);
      this.listeners.delete(key);
    }
  }

  /**
   * 清理所有事件监听器
   */
  cleanup() {
    this.listeners.forEach(({ target, eventType, listener, options }) => {
      target.removeEventListener(eventType, listener, options);
    });
    this.listeners.clear();
  }
}
