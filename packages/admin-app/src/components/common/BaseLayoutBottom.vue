<!--
 * @Description: 
 * @Author: 张潇康
 * @LastEditTime: 2023-11-29 19:45:21
 * @FilePath: \demo\src\components\common\BaseLayoutBottom.vue
-->
<template>
  <div class="flex-col-center">
    <div v-if="myClosable"
         @click="toggleClick('bottom')"
         class="toggle-vertical toggle-bottom">
      <i :class="myCollapse ? 'el-icon-arrow-up' : 'el-icon-arrow-down'"></i>
    </div>
    <div :style="styleObj"
         :class="myClass">
      <slot name="bottom"></slot>
    </div>
  </div>
</template>

<script>
import BaseLayout from '@/components/common/BaseLayout';

export default {
  name: 'bottom',
  extends: BaseLayout,
  props: {
    styleObj: Object,
    collapse: {
      type: Boolean,
      default: () => false,
    },
    closable: {
      type: Boolean,
      default: () => true,
    },
  },
  data () {
    return {
      myCollapse: this.collapse,
      myClosable: this.closable,
    };
  },
  computed: {
    myClass () {
      let clazz = '';
      // 先判断能否收缩，再判断收缩状态
      if (!this.myClosable) {
        clazz = 'vertical vertical-bottom vertical-bottom-notoggle';
      } else {
        clazz = this.myCollapse
          ? 'vertical vertical-bottom vertical-close'
          : 'vertical vertical-bottom';
      }
      return clazz;
    },
  },
  watch: {
    collapse: {
      handler (val) {
        this.myCollapse = val;
      },
      deep: true,
      immediate: true,
    },
  },
  created () {
    this.myClosable = this.closable === undefined ? true : this.closable;
  },
  methods: {
    toggleClick (direction) {
      // this[direction + 'Collapse'] = !this[direction + 'Collapse']
      this.myCollapse = !this.myCollapse;
    },
  },
};
</script>

<style lang="scss"></style>
