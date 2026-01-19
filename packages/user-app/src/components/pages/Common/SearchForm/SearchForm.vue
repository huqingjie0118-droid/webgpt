<!--
 * @description: 查询区
 * @author: 王磊
 * @date: 2020-09-17 08:42
 -->
<template>
  <div style="height: calc(100% - 8px);width: 100%">
    <el-form @submit.native.prevent
             ref="form"
             :model="formData"
             :rules="rules"
             v-on="$listeners"
             size="medium"
             label-width="100px"
             lable-position="right"
             style="margin-top: 8px"
             :disabled="disabled">
      <el-row type="flex"
              justify="start"
              style="flex-wrap: wrap">
        <el-col :span="converColumn.length < 3 ? 24 / converColumn.length : 8"
                v-for="(column, index) in converColumn"
                :key="index">
          <el-form-item :label="column[columnConfig.title]"
                        :prop="column.sColumnName"
                        style="text-align: right;">
            <component :is="column[columnConfig.type]"
                       :columnDesc="column"
                       v-model="formData[column[columnConfig.field]]"
                       v-on="column.listeners"
                       :ref="column.refShow ? column[columnConfig.type] : ''"></component>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row v-if="searchBtn">
        <el-col :span="24">
          <el-form-item style="float: right">
            <el-button plain
                       icon="el-icon-refresh"
                       @click="clearQuery()">
              重置
            </el-button>
            <el-button icon="el-icon-search"
                       type="primary"
                       @click="search">
              查询
            </el-button>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
  </div>
</template>

<script>
import CustomerFilter from '@shared/utils/CustomerFilter';
import { clearObj } from '@shared/utils/util';
import { validatenull } from '@shared/utils/validate';

export default {
  name: 'SearchForm',
  data () {
    return {
      converColumn: [],
      formData: {},
      showSearchForm: true,
      searchBtn: true,
    };
  },
  props: {
    span: {
      type: Number,
      default: 12,
    },
    // 列属性
    columns: {
      type: Array,
    },
    option: {
      type: Object,
      default: () => ({}),
    },
    rules: {
      type: Object,
      default: () => ({}),
    },
    showSearchBtn: {
      type: Boolean,
      default: true,
    },
    disabled: {
      type: Boolean,
      default: false,
    },
  },
  watch: {
    columns: {
      handler (val) {
        this.converColumn = val;
        this.initFormProps();
      },
      deep: true,
    },
    showSearchBtn: {
      handler (val) {
        this.searchBtn = val;
      },
      deep: true,
      immediate: true,
    },
  },
  mounted () {
    this.converColumn = this.columns;
    this.initFormProps();
  },
  methods: {
    initFormProps () {
      let field = this.columnConfig.field;
      let obj = {};
      if (validatenull(this.formData)) {
        this.converColumn.forEach(function (column, index) {
          obj[column[field]] = '';
        });
      }
      this.formData = obj;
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
    search () {
      let customerFilter = [];
      this.converColumn.forEach(item => {
        let sColumnName = item.sColumnName;
        let columnValue = '';
        if (
          item.className === 'DateColumnDescForSearch' ||
          item.className === 'DateTimeColumnDescForSearch' ||
          item.className === 'NumberColumnDescForSearch'
        ) {
          // 区间值
          columnValue =
            this.formData[sColumnName + '_START'] +
            '<!=!>' +
            this.formData[sColumnName + '_END'];
        } else {
          columnValue = this.formData[sColumnName];
        }
        if (!validatenull(columnValue)) {
          customerFilter.push(
            new CustomerFilter(
              sColumnName,
              CustomerFilter.prototype.SqlOperation.Equal,
              '',
              columnValue,
            ),
          );
        }
      });
      if (this.rules) {
        this.$refs.form.validate(vaild => {
          if (vaild) {
            this.$emit('search', this.formData, customerFilter);
          } else {
            return this.$message.error('请输入合理的查询条件');
          }
        });
      } else {
        this.$emit('search', this.formData, customerFilter);
      }
    },
    clearQuery () {
      clearObj(this.formData);
      this.search();
    },
  },
  computed: {
    columnConfig () {
      return this.initFormConfig(this.option ? this.option : {});
    },
  },
};
</script>

<style scoped lang="scss">
.toolbtn {
  margin-left: 8px;
  outline: none;
}
</style>
