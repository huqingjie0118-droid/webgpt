<template>
  <div style="width:100%">
    <el-select v-model="bindValue"
               v-bind="attrs"
               v-on="$listeners"
               :style="columnDesc.style ? columnDesc.style : { width: '100%' }"
               @change="change">
      <el-option v-for="item in selectOptions"
                 :key="item.value"
                 :label="item.label"
                 :value="item.value"></el-option>
    </el-select>
  </div>
</template>

<script>
import { validatenull } from '@shared/utils/validate';

export default {
  name: 'SingleEnumColumnDesc',
  inject: {
    functionalButton: {
      default: () => ({ modelGrid: { bindSecrecyCode: '' } })
    }
  },
  props: {
    value: [String, Number, Object],
    columnDesc: {
      type: Object,
      default: () => ({}),
    },
  },
  model: {
    prop: 'value',
    event: 'dataChange',
  },

  data () {
    return {
      selectOptions: [],
      bindValue: '',
      options: {
        clearable: true,
        placeholder: '请选择',
      },
      secrecyCode: '',
    };
  },
  watch: {
    value: {
      handler (val) {
        this.intiProps();
        this.bindValue = val;
      },
      deep: true,
      immediate: true,
    },
    columnDesc: {
      handler () {
        this.intiProps();
      },
      deep: true,
      immediate: true,
    },
    'functionalButton.modelGrid.bindSecrecyCode': {
      handler (val) {
        this.secrecyCode = val;
        console.log('val', val);
        if (!validatenull(val)) {
          const status = this.selectOptions.some(j => val === j.value);
          if (status) {
            const options = this._.cloneDeep(this.selectOptions);
            this.selectOptions = this._.dropRightWhile(options, i => {
              return i.value !== val;
            });
          }
        }
      },
      deep: true,
      immediate: true,
    },
  },
  computed: {
    attrs () {
      return Object.assign(
        {},
        this.options,
        this.$attrs,
        this.columnDesc.eloptions,
      );
    },
  },
  create () {
    console.log('functionalButton', this.functionalButton);
  },
  methods: {
    change () {
      this.$emit('dataChange', this.bindValue);
    },
    intiProps: function () {
      let enumData = this.columnDesc.aryOptions;
      let selectOptions = [];
      if (enumData) {
        for (let value in enumData) {
          if (enumData.hasOwnProperty(value)) {
            let displayValue = enumData[value];
            selectOptions.push({
              value: value,
              label: displayValue,
            });
          }
        }
      }
      this.selectOptions = selectOptions;

      if (!validatenull(this.secrecyCode)) {
        const status = this.selectOptions.some(
          j => this.secrecyCode === j.value,
        );
        if (status) {
          const options = this._.cloneDeep(this.selectOptions);
          this.selectOptions = this._.dropRightWhile(options, i => {
            return i.value !== this.secrecyCode;
          });
        }
      }
    },
  },
};
</script>

<style scoped lang="scss">
::v-deep .el-select .el-input {
  width: 100% !important;
}
</style>
