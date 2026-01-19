/*
 * @Description:
 * @Author: 张潇康
 * @LastEditTime: 2023-11-26 16:05:32
 * @FilePath: \demo\src\utils\validate.js
 */
export function validatenull(val) {
  if (typeof val === "boolean") {
    return false;
  }
  if (typeof val === "number") {
    return false;
  }
  let cache = [];
  if (val instanceof Array) {
    if (val.length === 0) return true;
  } else if (val instanceof Object) {
    if (
      JSON.stringify(val, function (key, value) {
        if (value instanceof Object) {
          if (cache.indexOf(value) !== -1) {
            return;
          }
          cache.push(value);
        }
        return value;
      }) === "{}"
    ) {
      return true;
    }
  } else {
    if (
      val == null ||
      val === "null" ||
      val === "undefined" ||
      val === undefined ||
      val === "" ||
      val === "{}" ||
      val === "[]"
    ) {
      return true;
    }
    return false;
  }
  return false;
}
/**
 * 手机验证
 */
export function validatePhone(val) {
  return /^1[3456789]\d{9}$/.test(val);
}
/**
 * 电话号码验证
 * @param {} val
 */
export function validateTel(val) {
  return /^((0\d{2,3})-)?(\d{7,8})(-(\d{3,4}))?$/.test(val);
}
/**
 * 邮箱验证
 * @param {} val
 */
export function validateEmail(val) {
  return /^([a-zA-Z0-9_-])+@([a-zA-Z0-9_-])+(\.[a-zA-Z0-9_-])+/.test(val);
}
/**
 * 不允许包含特殊字符验证
 * @param {} val
 */
export function validateSpecialCode(val) {
  // // 以下特殊字符禁用
  let specialKey =
    "[`~!@#$^&*-+=/=|{}';'\\[||]<>/?·~！@#￥%&……*————{}——|《》‘’【】''、？，。,.]";
  for (let i = 0; i < val.length; i++) {
    if (specialKey.indexOf(val.substr(i, 1)) !== -1) {
      return false;
    }
  }
  return true;
}
