<template>
  <div class="center">
    <slot name="center"></slot>
  </div>
</template>

<script>
import BaseLayout from '@/components/common/BaseLayout';
export default {
  name: 'center',
  extends: BaseLayout,
  props: {
    styleObj: Object,
  },
  data () {
    return {};
  },
  created () { },
};
</script>

<style lang="scss"></style>
