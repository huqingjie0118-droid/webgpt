<template>
  <div style="width: 100%">
    <el-row>
      <el-col :span="unit === '' ? 24 : 20">
        <el-input-number v-model="bindValue"
                         v-bind="attrs"
                         v-on="$listeners"
                         :style="columnDesc.style ? columnDesc.style : { width: '100%' }">
        </el-input-number>
      </el-col>
      <el-col :span="4"
              v-if="unit !== ''">
        <div style="text-align: right;color: #20a0ff">{{ unit }}</div>
      </el-col>
    </el-row>
  </div>
</template>

<script>
import { validatenull } from '@shared/utils/validate';

export default {
  name: 'NumberColumnDesc',
  props: {
    value: [Number, String],
    columnDesc: {
      type: Object,
      default: () => ({}),
    },
  },
  model: {
    prop: 'value',
    event: 'change',
  },
  data () {
    return {
      bindValue: this.value,
      unit: '',
      initAttrs: {
        clearable: true,
        placeholder: '请输入数字',
        'controls-position': 'right',
        controls: true,
        'show-word-limit': true,
        max: Infinity,
        min: -Infinity,
      },
    };
  },
  watch: {
    value: {
      handler: function (newVal, oldVal) {
        this.bindValue = Number(newVal);
        this.initComponent();
      },
      deep: true,
      immediate: true,
    },
  },
  computed: {
    attrs () {
      return Object.assign(
        {},
        this.initAttrs,
        this.$attrs,
        this.columnDesc.eloptions,
      );
    },
  },
  methods: {
    initComponent () {
      let me = this;
      if (validatenull(me.columnDesc)) {
        this.$message.error('未绑定字段描述');
        return;
      }
      // if (!validatenull(me.columnDesc.maxValue)) {
      //   this.initAttrs.max = me.columnDesc.maxValue;
      // }
      // if (!validatenull(me.columnDesc.minValue)) {
      //   this.initAttrs.min = me.columnDesc.minValue;
      // }
      if (
        !validatenull(me.columnDesc.numberPrecision) &&
        me.columnDesc.numberPrecision > 0
      ) {
        this.initAttrs.precision = me.columnDesc.numberPrecision;
      }
      let unit = me.columnDesc.unit;
      if (!validatenull(unit)) {
        let unitDesc = JSON.parse(unit);
        let baseUnitId = unitDesc.baseUnitId;
        let index = unitDesc.selectorIds.findIndex(baseUnitId);
        this.unit = unitDesc.selectorNames[index];
      }
    },
  },
};
</script>

<style scoped lang="scss"></style>
