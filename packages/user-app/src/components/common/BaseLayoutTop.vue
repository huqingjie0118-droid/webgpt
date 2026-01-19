<template>
  <div class="flex-col-center">
    <div :style="styleObj"
         :class="myClass">
      <slot name="top"></slot>
    </div>
    <div v-if="myClosable"
         @click="toggleClick('top')"
         class="toggle-vertical toggle-top">
      <i :class="myCollapse ? 'el-icon-arrow-down' : 'el-icon-arrow-up'"></i>
    </div>
  </div>
</template>

<script>
import BaseLayout from '@/components/common/BaseLayout';

export default {
  name: 'top',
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
        clazz = 'vertical vertical-top vertical-top-notoggle';
      } else {
        clazz = this.myCollapse
          ? 'vertical vertical-top vertical-close'
          : 'vertical vertical-top';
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
