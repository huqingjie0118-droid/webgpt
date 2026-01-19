<!--
 * @Description: 各模块首页通用动态路由页面 (左侧树+右侧动态标签页)
 * @Author: 张潇康
 * @LastEditTime: 2023-12-29 15:34:46
 * @FilePath: \demo\src\components\pages\ModuleIndex.vue
-->
 <template>
  <div class="main">
    <el-container style="height: 100%">
      <el-aside width="250px"
                style="height: 100%">
        <base-side-menu :items="routesFilter"
                        :init-active-nav="firstTabPath" />
      </el-aside>
      <el-main class="centerShowRegion">
        <div class="tab">
          <base-tab :first-tab-title="firstTabTitle"
                    :first-tab-path="firstTabPath" />
        </div>
        <div class="content">
          <transition name="move"
                      mode="out-in">
            <router-view />
          </transition>
          <el-backtop target=".centerShowRegion" />
        </div>
      </el-main>
    </el-container>
  </div>
</template>

<script>
import BaseSideMenu from '@/components/common/BaseSideMenu';
import BaseTab from '@/components/common/BaseTab';

export default {
  name: 'ModuleIndex',
  props: {
    routes: Array,
    firstTabTitle: {
      type: String,
      required: true,
    },
    firstTabPath: {
      type: String,
      required: true,
    },
  },
  components: { BaseSideMenu, BaseTab },
  data () {
    return {};
  },
  computed: {
    routesFilter () {
      const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
      let logFunc = [-2, -3].includes(userInfo.id) ? '/sysMgr/logMgr' : undefined
      const allFunc = [
        ...JSON.parse(localStorage.getItem('allFunc') || '[]'),
        ...JSON.parse(localStorage.getItem('otherFunc') || '[]'),
        // ['/sysMgr/logMgr']
        logFunc
      ];
      console.log(allFunc)
      const filter = r => {
        let newArr = [];
        r.forEach(i => {
          const children =
            i.children && i.children.length ? filter(i.children) : [];
          if (children.length || allFunc.includes(i.path)) {
            newArr.push({ ...i, children });
          }
        });
        console.log(newArr)
        return newArr;
      };
      console.log(filter(this.routes),'边栏菜单')
      return filter(this.routes);
    },
  },
};
</script>

<style scoped lang="scss">
.main {
  width: 100%;
  height: 100%;
}

.centerShowRegion {
  /*overflow: hidden;*/
  left: 65px;
}

.tab {
  position: sticky;
  position: -webkit-sticky;
  top: 0px;
  z-index: 999;
}

.content {
  /*overflow: auto;*/
  z-index: -1;
  height: calc(100% - 40px);
}

.el-main {
  padding: 0;
}
::-webkit-scrollbar {
  width: 8px;
  height: 8px;
  display: none;
}
</style>
