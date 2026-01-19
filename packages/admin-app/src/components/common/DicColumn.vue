<!--
 * @description:
 * @author: 王磊
 * @date: 2020-10-12 21:11
 -->
 <template>
  <div style="width: 100%">
    <el-select v-model="bindValue"
               v-bind="attrs"
               v-on="$listeners"
               :style="columnDesc.style ? columnDesc.style : { width: '100%' }"
               @change="change">
      <el-option v-for="item in selectOptions"
                 :key="item[dicConfig.value]"
                 :label="item[dicConfig.label]"
                 :value="item[dicConfig.value]"></el-option>
    </el-select>
  </div>
</template>

<script>
import { emitter } from '@shared/mixins/emitter';
import axios from '@shared/request/request';
import { validatenull } from '@shared/utils/validate';
// import { DATA_MGR_MOCK_ROUTE, SYS_MGR_MOCK_ROUTE } from '@shared/api/mock';

export default {
  name: 'DicColumn',
  mixins: [emitter],
  props: {
    value: [String, Number, Array],
    columnDesc: {
      type: Object,
      required: true,
      default: () => ({}),
    },
    prop: {},
  },
  // inject: ['refModelData'],
  inject: {
    refModelData: {
      default: {},
    },
  },
  model: {
    prop: 'value',
    event: 'change',
  },
  data () {
    return {
      selectOptions: [],
      bindValue: '',
      bindColumnDesc: {},
      dicConfig: {
        label: 'name',
        value: 'id',
      },
      status: false,
    };
  },
  watch: {
    value: {
      handler: function (newVal, oldVal) {
        this.bindValue = newVal;
        this.$emit('change', newVal, oldVal);
        this.dispatch('ElFormItem', 'el.form.change', newVal);
      },
      deep: true,
      immediate: true,
    },
    columnDesc: {
      handler: function (newVal, oldVal) {
        this.bindColumnDesc = this._.cloneDeep(newVal);
        this.init();
      },
      deep: true,
      immediate: true,
    },
    prop: {
      handler () {
        this.init();
      },
      deep: true,
      immediate: true,
    },
  },
  computed: {
    attrs () {
      return Object.assign({}, this.$attrs, this.columnDesc.eloptions);
    },
  },
  methods: {
    change () {
      this.$emit('change', this.bindValue);
      this.dispatch('ElFormItem', 'el.form.change', this.bindValue);
    },
    init () {
      if (!validatenull(this.bindColumnDesc.dicConfig)) {
        if (this.bindColumnDesc.dicConfig.defaultUrl) {
          this.dicConfig['label'] = 'label';
          this.dicConfig['value'] = 'value';
        } else {
          if (!validatenull(this.bindColumnDesc.dicConfig.label)) {
            this.dicConfig['label'] = this.bindColumnDesc.dicConfig.label;
          }
          if (!validatenull(this.bindColumnDesc.dicConfig.label)) {
            this.dicConfig['value'] = this.bindColumnDesc.dicConfig.value;
          }
        }
      }
      if (
        !validatenull(this.columnDesc.dicConfig) &&
        this.bindColumnDesc.dicConfig.defaultUrl
      ) {
        this.bindColumnDesc.dicConfig.actionUrl =
          // DATA_MGR_MOCK_ROUTE + '/model-desc/static-enum';
          '/api/sysMgr/webapi/model-desc/static-enum';
      }
      if (
        !validatenull(this.columnDesc.dicConfig) &&
        !validatenull(this.bindColumnDesc.dicConfig.actionUrl)
      ) {
        /* eslint-disable */
        let { params } = this.bindColumnDesc.dicConfig.defaultUrl
          ? {
            params: {
              modelId: this.refModelData.form.modelId,
              sColumnName: this.prop,
            },
          }
          : this.bindColumnDesc.dicConfig;
        /* eslint-enable */
        if (this.status) return;
        this.status = true;
        axios
          .get(this.bindColumnDesc.dicConfig.actionUrl, {
            params: { ...params },
          })
          .then(res => {
            this.selectOptions = this.bindColumnDesc.dicConfig.defaultUrl
              ? res.data.results.options
              : res.data.results;
            this.attrs.multiple = this.bindColumnDesc.dicConfig.defaultUrl
              ? res.data.results.multiple
              : this.attrs.multiple;
          });
      } else if (
        !validatenull(this.columnDesc.dicConfig) &&
        this.columnDesc.dicConfig.hasOwnProperty('selectOptions')
      ) {
        this.selectOptions = this.columnDesc.dicConfig.selectOptions;
      } else if (this.bindColumnDesc.hasOwnProperty('dictCode')) {
        // 添加数据字典下拉选项
        this.dicConfig['label'] = 'name';
        this.dicConfig['value'] = 'dictionaryValue';

        axios
          .get(
            `/api/sysMgr/webapi/flat-tree-dict/${this.bindColumnDesc.dictCode}/tree4def`,
            // SYS_MGR_MOCK_ROUTE +
            //   `/flat-tree-dict/${this.bindColumnDesc.dictCode}/tree4def`,
          )
          .then(({ data }) => {
            this.selectOptions = validatenull(data.results)
              ? []
              : validatenull(data.results.children)
                ? []
                : data.results.children;
          });
      }
      if (
        !validatenull(this.columnDesc.dicConfig) &&
        !validatenull(this.columnDesc.dicConfig.defaultValue)
      ) {
        this.bindValue = this.columnDesc.dicConfig.defaultValue;
      }
    },
  },
};
</script>

<style scoped lang="scss">
::v-deep.el-select .el-input {
  width: 100% !important;
}
</style>
