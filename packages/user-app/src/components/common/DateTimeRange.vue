<!--
 * @description:
 * @author: 王磊
 * @date: 2020-10-15 15:57
 -->
<template>
  <el-date-picker v-model="bindValue"
                  v-bind="attrs"
                  v-on="$listeners"
                  :style="columnDesc.style ? columnDesc.style : { width: '100%' }">
  </el-date-picker>
</template>

<script>
export default {
  name: 'DateTimeRange',
  props: {
    value: {},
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
    };
  },
  watch: {
    value: {
      handler: function (newVal, oldVal) {
        this.bindValue = newVal;
        this.$emit('change', newVal);
      },
      deep: true,
    },
  },
  computed: {
    attrs () {
      return Object.assign(
        {},
        {
          startPlaceholder: '开始时间',
          endPlaceholder: '结束日期',
          rangeSeparator: '至',
          format: 'yyyy-MM-dd HH:mm:ss',
          valueFormat: 'yyyy-MM-dd HH:mm:ss',
          type: 'datetimerange',
        },
        this.$attrs,
        this.columnDesc.eloptions,
      );
    },
  },
};
</script>

<style scoped lang="scss"></style>
