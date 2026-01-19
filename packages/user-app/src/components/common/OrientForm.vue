<!--
 * @description: 基础表单
 * @author: 王磊
 * @date: 2020-09-18 16:20
 -->
<template>
  <el-form @submit.native.prevent
           :model="form"
           v-bind="$attrs"
           v-on="$listeners"
           :disabled="disabled"
           :rules="formRules"
           :label-width="labelWidth"
           ref="form">
    <el-row>
      <el-col :span="column.span"
              v-for="(column, index) in converColumn"
              :key="index"
              v-if="column.formDisPlay === undefined ? true : column.formDisPlay">
        <el-form-item :label="labelWidth === '0' ? '' : column[columnConfig.title]"
                      :prop="column[columnConfig.field]">
          <component :is="column[columnConfig.type]"
                     :columnDesc="column"
                     v-model="form[column[columnConfig.field]]"
                     @node-click="nodeClick"
                     :disabled="column.disabled"></component>
        </el-form-item>
      </el-col>
    </el-row>
  </el-form>
</template>

<script>
import { clearObj, getFormItemSpan } from '@shared/utils/util';
import { validatenull } from '@shared/utils/validate';

export default {
  name: 'OrientForm',
  data () {
    return {
      converColumn: [],
      formRules: {},
    };
  },
  model: {
    prop: 'formData',
    event: 'update:form',
  },
  props: {
    /**
     * 表单数据
     */
    formData: {
      type: Object,
      default: () => ({}),
    },
    /**
     * 列信息
     */
    columns: {
      type: Array,
    },
    /**
     * 列信息参数化配置
     */
    option: {
      type: Object,
      default: () => ({}),
    },
    disabled: {
      type: Boolean,
      default: false,
    },
    customValidate: {
      type: Function,
    },
    labelWidth: {
      type: String,
      default: () => 'auto',
    },
    needRules: {
      type: Boolean,
      default: true,
    },
  },
  watch: {
    formData: {
      handler: function (newVal, oldVal) {
        this.form = newVal;
      },
      deep: true,
      immediate: true,
    },
    columns: {
      handler: function (val) {
        this.converColumn = val;
        if (this.$refs.form) {
          this.$refs.form.resetFields();
        }
      },
      deep: true,
      immediate: true,
    },
  },
  computed: {
    columnConfig () {
      return this.initFormConfig(this.option ? this.option : {});
    },
    form: {
      get () {
        return this.formData;
      },
      set (newVal, oldVal) {
        this.$emit('update:form', newVal);
      },
    },
  },
  created () {
    this.converColumn = this.columns;
    this.initForm(this.formData);
    // if (this.needRules) {
    //   this.initRule()
    // }
  },
  mounted () {
    this.$refs.form.resetFields();
  },
  methods: {
    /**
     * 初始化默认校验
     */
    initRule () {
      let rules = {};
      // let that = this;
      this.converColumn.forEach(item => {
        let columnRules = [];
        let obj = {};
        if (item.isRequired) {
          obj = {
            validator: (rule, value, callback) => {
              if (validatenull(value)) {
                callback(new Error(rule.message));
              } else {
                callback();
              }
            },
            required: true,
            message: item.text + '不能为空',
            trigger: ['blur', 'change'],
          };
        }
        columnRules.push(obj);
        let field = this.columnConfig.field;
        rules[item[field]] = columnRules;
      });
      this.formRules = rules;
    },
    // 设置默认值
    initForm (params) {
      let obj = {};
      let field = this.columnConfig.field;
      this.converColumn.forEach(column => {
        obj[column[field]] =
          column.defaultValue === undefined ? '' : column.defaultValue;
      });
      obj = Object.assign({}, obj, params);
      this.form = obj;
    },
    initFormConfig (obj) {
      // 添加默认参数
      let init = {
        title: 'text',
        type: 'className',
        field: 'sColumnName',
      };
      return Object.assign({}, init, obj);
    },
    /**
     * 获取 布局
     * @param column
     * @returns {number}
     */
    getSpan (column) {
      return getFormItemSpan(column, this.converColumn);
    },
    clearForm () {
      this.form = clearObj(this.form);
    },
    nodeClick (data, node, vm) {
      this.$emit('node-click', data, node, vm);
    },
  },
};
</script>

<style scoped lang="scss">
.disPlay {
  display: none;
}
</style>
