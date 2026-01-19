<!--
 * @Description: 
 * @Author: 肖一飞
 * @Date: 2021-06-07 09:10:46
-->
<template>
  <div v-if="!changeSize"
       class="flex-row-center">
    <div :class="myClass"
         :style="styleObj">
      <slot name="left"></slot>
    </div>
    <div v-if="myClosable"
         @click="toggleClick('left')"
         class="toggle-horizontal toggle-left">
      <i :class="myCollapse ? 'el-icon-arrow-right' : 'el-icon-arrow-left'"></i>
    </div>
  </div>
  <!-- 鼠标控制面板大小 -->
  <vdr v-else
       :prevent-deactivation="true"
       :draggable="false"
       classNameHandle="my-handle-class"
       :active="true"
       @activated="onActivated"
       :min-width="200"
       :max-width="500"
       :handles="['mr']"
       style="height: 100%;position: relative;z-index: 999;"
       ref="vdr">
    <div class="flex-row-center">
      <div :class="myClass"
           :style="active ? 'width:100%' : styleObj">
        <slot name="left"></slot>
      </div>
    </div>
  </vdr>
</template>

<script>
import BaseLayout from '@/components/common/BaseLayout';

export default {
  name: 'left',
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
    // 是否可以控制大小
    changeSize: {
      type: Boolean,
      default: () => false,
    },
  },
  data () {
    return {
      myCollapse: this.collapse,
      myClosable: this.closable,
      active: false,
    };
  },
  computed: {
    myClass () {
      let clazz = '';
      // 先判断能否收缩，再判断收缩状态
      if (!this.myClosable) {
        clazz = 'horizontal horizontal-left horizontal-left-notoggle';
      } else {
        clazz = this.myCollapse
          ? 'horizontal horizontal-left horizontal-close'
          : 'horizontal horizontal-left';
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
    if (this.changeSize) {
      this.active = true
    }
  },
  methods: {
    toggleClick (direction) {
      // this[direction + 'Collapse'] = !this[direction + 'Collapse']
      this.myCollapse = !this.myCollapse;
    },
    onActivated () {
      this.active = true
    },
  },
};
</script>

<style lang="scss">
.my-handle-class {
  position: absolute;
  top: 0 !important;
  right: 3px !important;
  height: 100% !important;
  z-index: 999;
  line-height: 50;
  cursor: e-resize;

  &:before {
    content: "\EB22";
    font-family: "iconfont" !important;
    font-size: 16px;
    font-style: normal;
  }
}

.flex-row-center {
  position: relative;
  height: 100%;
}
</style>
