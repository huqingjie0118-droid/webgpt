<!--
 * @description:
 * @author: 王磊
 * @date: 2021-03-03 08:30
 -->
 <template>
  <div class="main">
    <el-form @submit.native.prevent
             :model="form"
             v-bind="$attrs"
             v-on="$listeners"
             size="medium"
             label-width="100px"
             lable-position="right"
             style="height: 100%;">
      <el-row>
        <el-col :span="8"
                v-for="(column, index) in bindColumns"
                :key="index">
          <el-form-item :label="column[columnConfig.title]"
                        style="text-align: right;"
                        v-if="!column.hidden">
            <component @keyup.enter.native="search"
                       :is="column[columnConfig.type]"
                       :columnDesc="column"
                       v-bind="column.eloptions || {}"
                       v-model="form[column[columnConfig.field]]"></component>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
  </div>
</template>

<script>
import { validatenull } from '@shared/utils/validate';

export default {
  name: 'SearchFormForTable',
  model: {
    prop: 'formData',
    event: 'update:form',
  },
  data () {
    return {
      bindColumns: [],
    };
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
  },
  computed: {
    form: {
      get () {
        return this.formData;
      },
      set (newVal, oldVal) {
        this.$emit('update:form', newVal);
      },
    },
    columnConfig () {
      return this.initFormConfig(this.option ? this.option : {});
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
        this.bindColumns = val;
        this.initForm(this.formData);
      },
      deep: true,
      immediate: true,
    },
  },
  mounted () {
    setTimeout(() => {
      this.$emit('rerenderTable');
    }, 1000);
  },
  methods: {
    search () {
      this.$emit('search');
    },
    initForm (params) {
      let obj = {};
      let { field } = this.columnConfig;
      this.bindColumns.forEach(column => {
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
  },
};
</script>

<style scoped lang="scss">
.main {
  height: 100%;
  width: 100%;
  padding: 16px 0;
}
</style>
