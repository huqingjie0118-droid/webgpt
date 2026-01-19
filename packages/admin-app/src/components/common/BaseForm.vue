<!--
 * @description: 基础表单
 * @author: 王磊
 * @date: 2020-09-18 16:20
 -->
 <template>
  <el-form @submit.native.prevent
           :validate-on-rule-change="false"
           :model="form"
           v-bind="$attrs"
           v-on="$listeners"
           :disabled="bindDisabled"
           :label-width="labelWidth"
           ref="form"
           :rules="formRules">
    <!--    :rules="formRules"-->
    <el-row class="row-flex">
      <el-collapse v-model="activeNames"
                   v-if="showGroup">
        <el-collapse-item :name="index"
                          :key="index"
                          v-for="(item, index) in bindGroups">
          <template slot="title">
            <span style="font-size: 18px;color: #40a9fe;"><i :class="item.fontAwesome"
                 aria-hidden="true"></i>
              {{ item.title }}</span>:
          </template>
          <el-col :span="getSpan(column)"
                  v-for="(column, index) in item.columns"
                  v-if="item.columns.length > 0"
                  :key="index">
            <el-form-item :title="column[columnConfig.field]"
                          :label="labelWidth === '0' ? '' : column[columnConfig.title]"
                          :prop="column[columnConfig.field]">
              <component :ref="column[columnConfig.title]"
                         :is="column[columnConfig.type]"
                         :columnDesc="column"
                         v-bind="column.eloptions || {}"
                         v-model="form[column[columnConfig.field]]"
                         @node-click="nodeClick"
                         :disabled="columnDisabled(column)"
                         v-on="column.listeners"></component>
            </el-form-item>
          </el-col>
        </el-collapse-item>
      </el-collapse>
      <el-col :span="getSpan(column)"
              v-for="(column, index) in converColumn"
              :key="index"
              v-if="
          (column.hidden === undefined ? true : !column.hidden) && !showGroup
        ">
        <el-form-item :label="labelWidth === '0' ? '' : column[columnConfig.title]"
                      :prop="column[columnConfig.field]"
                      :rules="column.rules">
          <component :is="column[columnConfig.type]"
                     :ref="column[columnConfig.field]"
                     :columnDesc="column"
                     v-bind="column.eloptions || {}"
                     v-model="form[column[columnConfig.field]]"
                     @node-click="nodeClick"
                     :disabled="columnDisabled(column)"
                     v-on="column.listeners"></component>
        </el-form-item>
      </el-col>
    </el-row>
  </el-form>
</template>

<script>
import { clearObj } from '@shared/utils/util';
import { validatenull } from '@shared/utils/validate';

export default {
  name: 'BaseForm',
  data () {
    return {
      activeNames: [],
      showGroup: false,
      formRules: {},
      converColumn: [],
      groupColumns: [],
      bindGroups: [],
      bindColumns: [],
      bindDisabled: false,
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
      default: () => {
        return {};
      },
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
    /**
     *  设置全部 不可编辑
     */
    disabled: {
      type: Boolean,
      default: false,
    },
    /**
     *  表单label宽度
     */
    labelWidth: {
      type: String,
      default: () => '100px',
    },
    needRules: {
      type: Boolean,
      default: true,
    },
    /**
     * 表单分组信息
     */
    groups: {
      type: Array,
      default: () => {
        return [];
      },
    },
    colNum: {
      type: Number,
      default: () => {
        return 24;
      },
    },
  },
  // mounted() {
  //   // 未避免初始化时候 form表单就提示校验 先清空所有校验
  //   this.$refs.form.resetFields();
  // },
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
        if (!validatenull(val)) {
          this.bindColumns = val;
          this.bindGroups = this.groups;
          this.initColumns();
          this.initForm(this.formData);
        }
        // if (this.$refs.form) {
        //   this.$refs.form.resetFields();
        // }
      },
      deep: true,
      immediate: true,
    },
    disabled: {
      handler (val) {
        this.bindDisabled = val;
      },
      deep: true,
      immediate: true,
    },
  },
  computed: {
    getSpan () {
      return function (column) {
        // getFormItemSpan(column, this.bindColumns)
        return validatenull(column.span) ? this.colNum : column.span;
      };
    },
    columnConfig () {
      return this.initFormConfig(this.option ? this.option : {});
    },
    form: {
      get () {
        return this.formData;
      },
      set (newVal) {
        this.$emit('update:form', newVal);
      },
    },
    columnDisabled () {
      return function (column) {
        if (!this.bindDisabled) {
          return column.disabled === undefined ? false : column.disabled;
        }
        return this.bindDisabled;
      };
    },
  },
  created () {
    if (!validatenull(this.groups)) {
      this.$nextTick(() => {
        this.initActiveNames();
      });
    }
    this.$nextTick(() => {
      this.initRule();
    });
  },
  methods: {
    initActiveNames () {
      let activeNames = [];
      this.bindGroups.forEach((item, index) => {
        if (item.foldAble) {
          activeNames.push(index);
        }
      });
      this.activeNames = activeNames;
      this.showGroup = true;
    },
    initColumns () {
      let groups = this._.cloneDeep(this.bindGroups);
      // 默认分组
      let converColumn = [];
      // 分组对象
      // 先初始化rule
      if (groups instanceof Array && groups.length > 0) {
        let g = [];
        groups.forEach(i => {
          g = g.concat(i.columns);
        });
        groups.forEach(item => {
          let groupColumns = [];
          this.bindColumns.forEach(column => {
            if (item.columns.includes(column[this.columnConfig.field])) {
              groupColumns.push(column);
            } else if (!g.includes(column[this.columnConfig.field])) {
              converColumn.push(column);
            }
          });
          item.columns = groupColumns;
          this.groupColumns = this.groupColumns.concat(groupColumns);
        });
        if (converColumn.length > 0) {
          groups.push({
            title: '默认分组',
            columns: converColumn,
            foldAble: true,
          });
        }
        this.bindGroups = groups;
        this.showGroup = true;
      } else {
        this.showGroup = false;
        this.converColumn = this.bindColumns;
      }
    },
    /**
     * 初始化默认校验
     */
    initRule () {
      let finalRules = {};
      this.converColumn.forEach(item => {
        let columnRules = [];
        let obj = {};
        if (!validatenull(item.isRequired) && item.isRequired) {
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
        if (!validatenull(obj)) {
          columnRules.push(obj);
        }
        let { field } = this.columnConfig;
        if (!validatenull(item.rules)) {
          columnRules = columnRules.concat(item.rules);
        }
        if (!validatenull(columnRules)) {
          finalRules[item[field]] = columnRules;
        }
      });
      if (this.showGroup) {
        this.groupColumns.forEach(item => {
          let columnRules = [];
          let obj = {};
          if (!validatenull(item.isRequired) && item.isRequired) {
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
          if (!validatenull(obj)) {
            columnRules.push(obj);
          }
          let { field } = this.columnConfig;
          if (!validatenull(item.rules)) {
            columnRules = columnRules.concat(item.rules);
          }
          if (!validatenull(columnRules)) {
            finalRules[item[field]] = columnRules;
          }
        });
      }

      if (this.needRules) {
        this.formRules = finalRules;
      }
    },
    /**
     * 设置默认值
     */
    initForm (params) {
      let obj = {};
      let field = this.columnConfig.field;
      this.converColumn.forEach(column => {
        obj[column[field]] =
          column.defaultValue === undefined ? '' : column.defaultValue;
      });
      obj = Object.assign({}, obj, validatenull(params) ? {} : params);
      this.form = obj;
    },
    /**
     * 添加默认参数
     */
    initFormConfig (obj) {
      let init = {
        title: 'text',
        type: 'className',
        field: 'sColumnName',
      };
      return Object.assign({}, init, obj);
    },
    /**
     * 清空表单
     */
    clearForm () {
      this.form = clearObj(this.form);
    },
    nodeClick (data, node, vm) {
      this.$emit('node-click', data, node, vm);
    },
    addRule (prop, rule) {
      this.$set(this.formRules, prop, rule);
    },
    resetFields () {
      this.$refs.form.resetFields();
    },
    validate (value) {
      this.$refs.form.validate(value);
    },
    validateField (prop, cb) {
      this.$refs.form.validateField(prop, cb);
    },
  },
};
</script>

<style scoped lang="scss">
.disPlay {
  display: none;
}

.el-row.row-flex {
  display: flex;
  flex-wrap: wrap;
}

::v-deep .el-collapse {
  border-top: 1px solid #d2d7de;
  border-bottom: 1px solid #d2d7de;
  width: 100%;
}

::v-deep .el-collapse-item__header {
  padding-left: 16px;
}

::v-deep .el-form-item__content {
  line-height: 32px;
  position: relative;
  font-size: 14px;
  padding-right: 16px;
}
</style>
