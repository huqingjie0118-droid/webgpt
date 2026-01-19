<template>
  <div class="flex-row-center">
    <div v-if="myClosable"
         @click="toggleClick('right')"
         class="toggle-horizontal toggle-right">
      <i :class="myCollapse ? 'el-icon-arrow-left' : 'el-icon-arrow-right'"></i>
    </div>
    <div :class="myClass"
         :style="styleObj">
      <slot name="right"></slot>
    </div>
  </div>
</template>

<script>
import BaseLayout from '@/components/common/BaseLayout';

export default {
  name: 'right',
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
        clazz = 'horizontal horizontal-right horizontal-right-notoggle';
      } else {
        clazz = this.myCollapse
          ? 'horizontal horizontal-right horizontal-close'
          : 'horizontal horizontal-right';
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
