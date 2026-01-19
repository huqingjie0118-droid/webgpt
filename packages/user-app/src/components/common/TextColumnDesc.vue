<!--
 * @Date: 2020-10-28 13:55:59
 * @Author: enjoyjavapan
 * @LastEditors: enjoyjavapan
 * @LastEditTime: 2020-11-02 14:29:20
 * @Description: 描述文件作用
 * @FilePath: \OrientCollabWeb\src\components\pages\Common\Form\Field\TextColumnDesc.vue
-->
<template>
  <el-input v-bind="attrs"
            type="textarea"
            v-on="$listeners"
            v-model="bindValue"
            :style="columnDesc.style ? columnDesc.style : { width: '100%' }" />
</template>
<script>
import CustomerFilter from '@shared/utils/CustomerFilter';
import { validatenull } from '@shared/utils/validate';

export default {
  name: 'TextColumnDesc',
  data () {
    return {
      bindValue: this.value,
    };
  },
  props: {
    value: '',
    columnDesc: {
      type: Object,
      default: () => ({}),
    },
  },
  model: {
    prop: 'value',
    event: 'change',
  },
  computed: {
    attrs () {
      return Object.assign(
        {},
        {
          clearable: true,
          placeholder: '请输入内容',
        },
        this.$attrs,
        this.columnDesc.eloptions,
      );
    },
  },
  watch: {
    value: {
      handler: function (newVal, oldVal) {
        this.bindValue = newVal;
      },
    },
  },
  methods: {
    createCustomerFilter () {
      if (validatenull(this.bindValue)) {
        return null;
      }
      let customerFilter = new CustomerFilter(
        this.columnDesc.sColumnName,
        CustomerFilter.prototype.SqlOperation.Like,
        '',
        this.bindValue,
      );
      return customerFilter;
    },
  },
};
</script>

<style scoped lang="scss"></style>
