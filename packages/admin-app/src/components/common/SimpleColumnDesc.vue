<!--
 * @Description:
 * @Author: 肖一飞
 * @Date: 2021-06-07 09:10:46
-->
<template>
  <el-input :show-password="columnDesc.showPassword ? columnDesc.showPassword : false"
            v-if="columnDesc.isClick"
            v-bind="attrs"
            v-on="$listeners"
            v-model="bindValue"
            :maxlength="columnDesc.maxlength ? columnDesc.maxlength : ''"
            :show-word-limit="columnDesc.maxlength ? true : false"
            :style="columnDesc.style ? columnDesc.style : { width: '100%' }" />
  <el-input v-else
            v-bind="attrs"
            v-on="$listeners"
            v-model="bindValue"
            @click.native="click"
            :maxlength="columnDesc.maxlength ? columnDesc.maxlength : ''"
            :show-word-limit="columnDesc.maxlength ? true : false"
            :style="columnDesc.style ? columnDesc.style : { width: '100%' }"
            :clearable="false" />
</template>

<script>
import { validatenull } from '@shared/utils/validate';

export default {
  name: 'SimpleColumnDesc',
  data () {
    return {
      bindValue: '',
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
  created () {
    if (validatenull(this.value)) {
      this.bindValue = this.columnDesc['defaultValue'];
    }
  },
  watch: {
    value: {
      handler: function (newVal, oldVal) {
        this.bindValue = newVal;
        this.$emit('change', newVal);
      },
      deep: true,
      immediate: true,
    },
  },
  methods: {
    click () {
      this.$emit('click');
    },
  },
};
</script>

<style scoped lang="scss"></style>
