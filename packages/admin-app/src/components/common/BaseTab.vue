<!--
 * @Description: 
 * @Author: 张潇康
 * @LastEditTime: 2024-01-10 15:07:08
 * @FilePath: \demo\src\components\common\BaseTab.vue
-->
<template>
  <div :style="{ height: this.tabHeight + 'px' }">
    <div class="header-tabs">
      <el-tabs type="nav"
               v-model="activeTab"
               class="tab-content"
               @tab-remove="tabRemove"
               @tab-click="tabClick"
               @contextmenu.prevent.native="openContextMenu($event)">
        <el-tab-pane v-for="item in tabList"
                     :key="item.name"
                     :label="item.title"
                     :name="item.name"
                     :closable="item.closable">
          {{ item.content }}
        </el-tab-pane>
      </el-tabs>
      <div class="operate"
           :style="{
          display: 'flex',
          'align-items': 'center',
          'justify-content': 'center',
        }">
        <span v-if="![-1,-2,-3].includes(userInfo.id)"
              @click="bkToTheHomepage"
              style="margin:0 8px">
          <i class="iconfont icon_shouye1"
             style="font-size: 18px;"></i>
        </span>
        <span v-else
              @click="logout"
              style="margin:0 8px">
          <i class="el-icon-switch-button"
             style="font-size: 18px;"></i>
        </span>
        <el-dropdown @command="commandTabs">
          <el-button size="small"
                     type="text">
            <div :style="{ display: 'flex', 'align-items': 'flex-end' }">
              <span :title="userInfo.fullName"
                    :style="{
                  'max-width': '90px',
                  overflow: 'hidden',
                  'text-overflow': 'ellipsis',
                  'white-space': 'nowrap',
                }">{{ userInfo.fullName }}</span>
              <i class="el-icon-arrow-down el-icon--right"></i>
            </div>
          </el-button>
          <el-dropdown-menu slot="dropdown">
            <!--            <el-dropdown-item command="refresh"><i class="el-icon-refresh"></i> 刷新</el-dropdown-item>-->
            <el-dropdown-item command="current"><i class="el-icon-close"></i> 关闭
            </el-dropdown-item>
            <el-dropdown-item command="other"><i class="el-icon-document-delete"></i>
              关闭其他
            </el-dropdown-item>
            <el-dropdown-item command="all"><i class="el-icon-folder-delete"></i> 关闭所有
            </el-dropdown-item>
          </el-dropdown-menu>
        </el-dropdown>
      </div>
    </div>

    <ul v-show="contextMenuVisible"
        :style="{ left: left + 'px', top: top + 'px' }"
        class="contextmenu">
      <!--      <li @click="refreshCurrentTab()"><i class="el-icon-refresh"></i> 刷新</li>-->
      <li @click="bkToTheHomepage()"><i class="el-icon-s-home"></i> 首页</li>
      <li @click="closeCurrentTab('menu')">
        <i class="el-icon-close"></i> 关闭
      </li>
      <li @click="closeOtherTabs('menu')">
        <i class="el-icon-document-delete"></i> 关闭其他
      </li>
      <li @click="closeAllTabs('menu')">
        <i class="el-icon-folder-delete"></i> 关闭所有
      </li>
    </ul>
  </div>
</template>

<script>
import { loginOutAndSetLog } from "@shared/api/Login";
import { mapGetters } from 'vuex';
import { redirectToLogin } from "@shared/utils/util";

export default {
  name: 'BaseTab',
  props: {
    firstTabTitle: {
      type: String,
      required: true,
    },
    firstTabPath: {
      type: String,
      required: true,
    },
  },
  data () {
    return {
      userInfo: {},
      contextMenuVisible: false,
      left: 0,
      top: 0,
      contextActiveTab: '',
      // firstTabTitle: '用户管理',
      // firstTabPath: '/sysMgr/userMgr',
      activeTab: this.firstTabPath,
      closable: true,
      tabList: [],
    };
  },
  computed: {
    ...mapGetters([
      'headerHeight',
      'sideMenuWidth',
      'tabHeight',
      'sideMenuCollapse',
      'sideMenuCollapseWidth',
      'moduleIndexMapping',
    ]),
  },
  watch: {
    $route (newValue, oldValue) {
      this.tabAdd(newValue);
    },
    contextMenuVisible (value) {
      if (this.contextMenuVisible) {
        document.body.addEventListener('click', this.closeContextMenu);
      } else {
        document.body.removeEventListener('click', this.closeContextMenu);
      }
    },
  },
  created () {
    const that = this;
    that.tabList.push({
      title: that.firstTabTitle,
      path: that.firstTabPath,
      name: that.firstTabPath,
      closable: false,
    });
    that.$router.push(that.firstTabPath);
    this.userInfo = JSON.parse(localStorage.getItem('userInfo'));
  },
  methods: {
    // 设置标签
    tabAdd (route) {
      const that = this;
      // 判断是否为redirect过来的路由，如果是，不作处理
      if (route.fullPath.indexOf('/redirect') > -1) {
        return;
      }
      const filterTab = this.tabList.filter(item => {
        return item.path === route.fullPath;
      });
      if (filterTab.length === 0) {
        that.tabList.push({
          title: route.meta.title,
          path: route.fullPath,
          name: route.fullPath,
          closable: route.fullPath !== that.firstTabPath,
        });
        // 添加的tab页默认为激活状态
        that.activeTab = that.tabList[that.tabList.length - 1].name;
      } else {
        // 如果tab页存在，激活该tab页
        that.activeTab = filterTab[0].name;
      }
    },
    async logout () {
      // 记录日志
      let username = JSON.parse(localStorage.getItem("userInfo")).username;
      loginOutAndSetLog(username);
      window.localStorage.clear();
      this.$store.commit("SAVE_ID", "");
      redirectToLogin();
    },
    tabClick (tab) {
      const that = this;
      console.log('tabClick:', tab);
      // 单机tab需要切换路由
      that.$router.push(tab.name);
    },
    bkToTheHomepage () {
      this.$router.push('/');
      // if (window.configFor611.jumpSubProgram) {
      //   this.$router.push({
      //     path: '/systemEntry/valve',
      //     query: {
      //       name: window.configFor611.subProgramName,
      //     },
      //   });
      // } else {
      //   this.$router.push({
      //     path: '/index',
      //   });
      // }
    },
    tabRemove (targetName) {
      const that = this;
      console.log('remove tab:', targetName);
      let tabs = that.tabList;
      let activeName = that.activeTab;
      if (activeName === targetName) {
        tabs.forEach((tab, index) => {
          if (tab.name === targetName) {
            let nextTab = tabs[index + 1] || tabs[index - 1];
            if (nextTab) {
              activeName = nextTab.name;
            }
          }
        });
      }
      that.activeTab = activeName;
      that.tabList = tabs.filter(
        tab => tab.name !== targetName || tab.name === that.firstTabPath,
      );
      // 删除tab后需要重新切换路由
      that.$router.push(activeName);
    },
    refreshCurrentTab () {
      console.log('activetab:', this.activeTab);
      // 获取模块路由关键字
      const moduleKey = this.activeTab.split('/')[1];
      console.log('模块关键字:', moduleKey);
      // const { path } = item;
      this.$nextTick(() => {
        this.$router.replace({
          path: '/redirect:' + moduleKey + this.activeTab,
        });
      });
    },
    closeCurrentTab (op) {
      const currentTab = op === 'btn' ? this.activeTab : this.contextActiveTab;
      if (this.tabList.length > 1) {
        this.tabRemove(currentTab);
      }
    },
    closeOtherTabs (op) {
      const currentTab = op === 'btn' ? this.activeTab : this.contextActiveTab;
      this.tabList = this.tabList.filter(
        tab => tab.name === currentTab || tab.name === this.firstTabPath,
      );
      this.activeTab = currentTab;
      this.$router.push(currentTab);
    },
    closeAllTabs (op) {
      this.tabList = this.tabList.filter(tab => tab.name === this.firstTabPath);
      this.$router.push(this.firstTabPath);
    },
    commandTabs (command) {
      const that = this;
      switch (command) {
        case 'refresh':
          that.refreshCurrentTab();
          break;
        case 'current':
          that.closeCurrentTab('btn');
          break;
        case 'other':
          that.closeOtherTabs('btn');
          // that.tabList = that.tabList.filter(tab => tab.name === that.activeTab || tab.name === that.firstTabPath);
          break;
        case 'all':
          that.closeAllTabs('btn');
          break;
        case 'bkToTheHomepage':
          that.bkToTheHomepage();
          break;
        default:
          break;
      }
    },
    openContextMenu (e) {
      console.log('打开菜单栏');
      console.log(e);
      if (e.srcElement.id) {
        // 赋值右键菜单时激活的tab
        this.contextActiveTab = e.srcElement.id.split('-')[1];
        console.log('headerHeight:', this.headerHeight);
        console.log('sideMenuWidth:', this.sideMenuWidth);
        this.left =
          e.clientX -
          (this.sideMenuCollapse
            ? this.sideMenuCollapseWidth
            : this.sideMenuWidth);
        this.top = e.clientY - this.headerHeight + 10;
        this.contextMenuVisible = true;
      }
    },
    closeContextMenu () {
      this.contextMenuVisible = false;
    },
  },
};
</script>

<style scoped lang="scss">

.header-tabs {
  border-left: 1px solid $color-border;
  width: calc(100% - 0px);
  height: 100%;
  background-color: $color-white;
  display: inline-block;
  vertical-align: center;
  user-select: none;
  padding: 0 16px;

  ::v-deep .el-tabs__item {
    color: $color-text-regular;
    background-color: $color-white;
    border-radius: $border-radius-small;
    border: 1px solid #dedfe2;
    padding: 0 10px;
    height: 31px;
    line-height: 31px;
    margin: 0 2px;
    font-size: 12px;
    &:hover {
      color: $color-white;
      background-color: $color-primary-hover;
    }
    &:last-child {
      padding: 0 10px;
    }
    &:nth-child(n + 1) {
      padding-left: 10px;
    }
  }

  .tab-content {
    width: calc(100% - 150px);
    height: 40px;
    display: inline-block;
    border-right: 1px solid $color-border;
    -webkit-box-sizing: border-box;
    box-sizing: border-box;
  }
  ::v-deep .el-tabs__item.is-active {
    color: $color-white;
    background-color: $color-primary !important;
  }
  ::v-deep .el-tabs__nav-scroll {
    height: 35px;
    line-height: 35px;
    margin-top: 2px;
    padding: 0 4px;
  }
  ::v-deep .el-tabs__nav-wrap::after {
    height: 0;
  }
}

.operate {
  color: #fff;
  width: 150px;
  height: 40px;
  // display: inline-block;
  float: right;
  vertical-align: middle;
  line-height: 40px;
  border-radius: $border-radius-small;
  text-align: right;

  span {
    color: $color-primary;
    cursor: pointer;
  }
}

.el-dropdown {
  color: #fff;
}

.contextmenu {
  width: 150px;
  margin: 0;
  /*border: 1px solid #ccc;*/
  background-color: #fff;
  z-index: 999999;
  position: absolute;
  list-style-type: none;
  padding: 5px 0;
  border-radius: 4px;
  font-size: 14px;
  color: #606266;
  box-shadow: 2px 2px 3px 0 rgba(115, 115, 115, 0.2);
}

.contextmenu li {
  margin: 0;
  padding: 5px 15px;
}

.contextmenu li:hover {
  background: #ecf5ff;
  cursor: pointer;
  color: #66b1ff;
}
</style>
