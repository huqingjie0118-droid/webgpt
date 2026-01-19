<!--
 * @Description: 侧边菜单导航
 * @Author: 张潇康
 * @LastEditTime: 2023-11-29 18:40:52
 * @FilePath: \demo\src\components\common\BaseSideMenu.vue
-->
 <template>
  <div class="sidebar"
       :style="{
      width: '250px',
      transition: 'width .15s',
    }">
    <div class="menu"
         :style="{ height: `calc(100vh - ${sideMenuFooterHeight}px)` }">
      <!--<base-menu-->
      <!--  :default-active="activeNav"-->
      <!--  background-color="#ffffff"-->
      <!--  text-color="#666666"-->
      <!--  active-text-color="#2972FF"-->
      <!--  unique-opened-->
      <!--  router-->
      <!--  :menu-list="items"-->
      <!--&gt;</base-menu>-->
      <el-menu :default-active="activeNav"
               :collapse="sideMenuCollapse"
               background-color="#ffffff"
               text-color="#666666"
               active-text-color="#2972FF"
               unique-opened
               router>
        <template v-for="item in items">
          <el-submenu v-if="item.children && item.children.length > 0"
                      :index="item.path"
                      :key="item.path">
            <template slot="title">
              <div>
                <div class="icon_class">
                  <i :class="item.meta.icon"
                     style="color: #FFFFFF"></i>
                </div>
                <span slot="title"
                      style="font-size: 14px">{{
                  item.meta.title
                }}</span>
              </div>
            </template>
            <template v-for="subItem in item.children">
              <el-submenu v-if="subItem.children && subItem.children.length > 0"
                          :index="subItem.path"
                          :key="subItem.path">
                <template slot="title">
                  <div>
                    <div class="icon_class">
                      <i :class="subItem.meta.icon"
                         style="color: #FFFFFF"></i>
                    </div>
                    <span slot="title"
                          style="font-size: 14px">{{
                      subItem.meta.title
                    }}</span>
                  </div>
                </template>

                <template v-for="thirdItem in subItem.children">
                  <el-submenu v-if="thirdItem.children && thirdItem.children.length > 0"
                              :index="thirdItem.path"
                              :key="thirdItem.path">
                    <template slot="title">
                      <div>
                        <div class="icon_class">
                          <i :class="thirdItem.meta.icon"
                             style="color: #FFFFFF"></i>
                        </div>
                        <span slot="title"
                              style="font-size: 14px">{{
                          thirdItem.meta.title
                        }}</span>
                      </div>
                    </template>
                    <template v-for="forthItem in thirdItem.children">
                      <el-submenu v-if="
                          forthItem.children && forthItem.children.length > 0
                        "
                                  :index="forthItem.path"
                                  :key="forthItem.path">
                        <template slot="title">
                          <div>
                            <div class="icon_class">
                              <i :class="forthItem.meta.icon"
                                 style="color: #FFFFFF"></i>
                            </div>
                            <span slot="title"
                                  style="font-size: 14px">{{
                              forthItem.meta.title
                            }}</span>
                          </div>
                        </template>
                      </el-submenu>
                      <el-menu-item v-else
                                    :index="forthItem.path"
                                    :key="forthItem.path">
                        <div>
                          <div class="icon_class">
                            <i :class="forthItem.meta.icon"
                               style="color: #FFFFFF"></i>
                          </div>
                          <span slot="title"
                                style="font-size: 14px">{{
                            forthItem.meta.title
                          }}</span>
                        </div>
                      </el-menu-item>
                    </template>
                  </el-submenu>
                  <el-menu-item v-else
                                :index="thirdItem.path"
                                :key="thirdItem.path">
                    <div>
                      <div class="icon_class">
                        <i :class="thirdItem.meta.icon"
                           style="color: #FFFFFF"></i>
                      </div>
                      <span slot="title"
                            style="font-size: 14px">{{
                        thirdItem.meta.title
                      }}</span>
                    </div>
                  </el-menu-item>
                </template>
              </el-submenu>
              <el-menu-item v-else
                            :index="subItem.path"
                            :key="subItem.path">
                <div>
                  <div class="icon_class">
                    <i :class="subItem.meta.icon"
                       style="color: #FFFFFF"></i>
                  </div>
                  <span slot="title"
                        style="font-size: 14px">{{
                    subItem.meta.title
                  }}</span>
                </div>
              </el-menu-item>
            </template>
          </el-submenu>
          <el-menu-item v-else
                        :index="item.path"
                        :key="item.path">
            <div>
              <div class="icon_class">
                <i :class="item.meta.icon"
                   style="color: #FFFFFF"></i>
              </div>
              <span slot="title"
                    style="font-size: 14px">{{
                item.meta.title
              }}</span>
            </div>
          </el-menu-item>
        </template>
      </el-menu>
    </div>
    <div v-if="sideMenuFooterHeight > 39"
         class="menufooter"
         :style="{ height: sideMenuFooterHeight + 'px' }">
      <el-button class="footerbtn"
                 @click="collapseChange"
                 type="text"
                 :icon="sideMenuCollapse ? 'el-icon-s-unfold' : 'el-icon-s-fold'" />
    </div>
  </div>
</template>

<script>
import BaseMenu from '@/components/common/BaseMenu';
import { mapGetters } from 'vuex';

export default {
  name: 'BaseSideMenu',
  components: { BaseMenu },
  props: {
    items: {
      type: Array,
      default: () => [],
    },
    initActiveNav: {
      type: String,
      required: true,
    },
  },
  data () {
    return {
      activeNav: this.initActiveNav,
      // logo: require('@/assets/logo.png'),
    };
  },
  watch: {
    $route (newRoute, oldRoute) {
      console.log('监听路由变化:', newRoute.fullPath);
      this.activeNav = newRoute.fullPath;
    },
  },
  computed: {
    ...mapGetters([
      'sideMenuCollapse',
      'sideMenuWidth',
      'sideMenuCollapseWidth',
      'sideMenuFooterHeight',
    ]),
    onRoutes () {
      return this.$route.path.replace('/', '');
    },
  },
  methods: {
    // 侧边栏折叠
    collapseChange () {
      this.$store.commit('toggleSideMenuCollapse');
    },
  },
};
</script>

<style scoped lang="scss">
.sidebar {
  position: absolute;
  user-select: none;
  height: 100%;
}

.el-menu {
  border: none;
  height: 100%;
  overflow: auto;
}

.menu {
  width: 100%;
  overflow-y: auto;
  height: 100%;
  background-color: $color-white;
  padding: 16px 0;
}

.menufooter {
  width: 100%;
  line-height: 40px;
  background-color: #303133;
}

.footerbtn {
  color: #fff;
  font-size: 20px;
  margin-left: 20px;
}

::v-deep .el-menu-item {
  height: 48px;
  font-size: 14px;
  color: #333;
  cursor: pointer;
  -webkit-transition: border-color 0.3s, background-color 0.3s, color 0.3s;
  transition: border-color 0.3s, background-color 0.3s, color 0.3s;
  -webkit-box-sizing: border-box;
  box-sizing: border-box;
  white-space: nowrap;
}

::v-deep .el-menu {
  border-right: 0 !important;
}

::v-deep .el-menu-item,
.el-submenu__title {
  line-height: 48px;
  list-style: none;
}

::v-deep .el-menu-item.is-active {
  background-color: #eaf1ff !important;
}

::v-deep .el-menu-item:focus {
  color: #f3f5f8;
}

::v-deep .el-menu-item:hover {
  outline: 0;
  background-color: #f3f5f8 !important;
  color: #2972ff;
}

::v-deep .el-menu--horizontal > .el-menu-item:not(.is-disabled):hover,
.el-menu--horizontal > .el-submenu .el-submenu__title:hover {
  background-color: #f3f5f8 !important;
  color: #2972ff;
}

::v-deep .el-submenu .el-submenu__title:hover {
  background-color: #f3f5f8 !important;
  color: #2972ff !important;
}

.icon_class {
  width: 26px;
  height: 26px;
  line-height: 26px;
  text-align: center;
  margin-right: 8px;
  display: inline-block;
  border-radius: $border-radius-small;
  background-color: $color-blue;
  vertical-align: middle;

  i {
    color: $color-white;
  }
}
</style>
