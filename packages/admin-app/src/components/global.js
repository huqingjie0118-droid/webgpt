/*
 * @Description: 全局组件注册文件，用于注册项目中常用的公共组件
 * @Author: 张潇康
 * @LastEditTime: 2023-12-29 14:04:24
 * @FilePath: \demo\src\components\global.js
 */
import BaseDialog from "@/components/common/BaseDialog";
import BaseLayout from "@/components/common/BaseLayout";
import BaseLayoutBottom from "@/components/common/BaseLayoutBottom";
import BaseLayoutCenter from "@/components/common/BaseLayoutCenter";
import BaseLayoutLeft from "@/components/common/BaseLayoutLeft";
import BaseLayoutRight from "@/components/common/BaseLayoutRight";
import BaseLayoutTop from "@/components/common/BaseLayoutTop";
import BaseTable from "@/components/common/BaseTable";
import BaseTree from "@/components/common/BaseTree";
import BooleanColumnDesc from "@/components/common/BooleanColumnDesc";
import DateTimeRange from "@/components/common/DateTimeRange";
import DicColumn from "@/components/common/DicColumn";
import IconColumn from "@/components/common/IconColumn";
import NumberColumnDesc from "@/components/common/NumberColumnDesc";
import SimpleColumnDesc from "@/components/common/SimpleColumnDesc";
import SingleEnumColumnDesc from "@/components/common/SingleEnumColumnDesc";
import TbomTreeSelect from "@/components/common/TbomTreeSelect";
import TextColumnDesc from "@/components/common/TextColumnDesc";
import DeptTreeSelect from "@/components/pages/Common/Tree/DeptTree/DeptTreeSelect";
import FileColumnDesc from "./common/FileColumnDesc.vue";

/**
 * @description 注册全局组件
 * @param {Object} Vue Vue实例
 */
export default (Vue) => {
  /**
   * @description 注册基础对话框组件
   */
  Vue.component("BaseDialog", BaseDialog);
  /**
   * @description 注册基础布局组件
   */
  Vue.component("BaseLayout", BaseLayout);
  /**
   * @description 注册左侧布局组件
   */
  Vue.component("left", BaseLayoutLeft);
  /**
   * @description 注册右侧布局组件
   */
  Vue.component("right", BaseLayoutRight);
  /**
   * @description 注册顶部布局组件
   */
  Vue.component("top", BaseLayoutTop);
  /**
   * @description 注册中心布局组件
   */
  Vue.component("center", BaseLayoutCenter);
  /**
   * @description 注册底部布局组件
   */
  Vue.component("bottom", BaseLayoutBottom);
  /**
   * @description 注册基础树形组件
   */
  Vue.component("BaseTree", BaseTree);
  /**
   * @description 注册基础表格组件
   */
  Vue.component("BaseTable", BaseTable);
  /**
   * @description 注册简单列描述组件
   */
  Vue.component("SimpleColumnDesc", SimpleColumnDesc);
  /**
   * @description 注册字典列组件
   */
  Vue.component("DicColumn", DicColumn);
  /**
   * @description 注册数字列描述组件
   */
  Vue.component("NumberColumnDesc", NumberColumnDesc);
  /**
   * @description 注册布尔列描述组件
   */
  Vue.component("BooleanColumnDesc", BooleanColumnDesc);
  /**
   * @description 注册图标列组件
   */
  Vue.component("IconColumn", IconColumn);
  /**
   * @description 注册Tbom树选择组件
   */
  Vue.component("TbomTreeSelect", TbomTreeSelect);
  /**
   * @description 注册日期时间范围组件
   */
  Vue.component("DateTimeRange", DateTimeRange);
  /**
   * @description 注册部门树选择组件
   */
  Vue.component("DeptTreeSelect", DeptTreeSelect);
  /**
   * @description 注册文本列描述组件
   */
  Vue.component("TextColumnDesc", TextColumnDesc);
  /**
   * @description 注册单枚举列描述组件
   */
  Vue.component("SingleEnumColumnDesc", SingleEnumColumnDesc);
  /**
   * @description 注册文件列描述组件
   */
  Vue.component("FileColumnDesc", FileColumnDesc);
  
};
