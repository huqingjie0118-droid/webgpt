<!--
 * @Description: 
 * @Author: 张潇康
 * @LastEditTime: 2023-11-29 16:50:49
 * @FilePath: \demo\src\components\pages\SysMgr\SysMgr.vue
-->
<template>
  <div class="main">
    <module-index :routes="routes"
                  :first-tab-title="firstTabTitle"
                  :first-tab-path="firstTabPath" />
  </div>
</template>

<script>
import ModuleIndex from '@/components/ModuleIndex';
import sysMgrMenu from '@/router/sysMgr';
export default {
  name: 'SysMgr',
  components: { ModuleIndex },
  data () {
    return {
      firstTabTitle: '首页',
      firstTabPath: '/sysMgr/index',
      routes: sysMgrMenu.children,
    };
  },
};
</script>

<style scoped lang="scss">
.main {
  width: 100%;
  height: 100%;
  background-color: $color-background-base !important;
}
::-webkit-scrollbar {
  width: 8px;
  height: 8px;
  display: none;
}
</style>
