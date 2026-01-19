<!--
 * @Description:
 * @Author: 张潇康
 * @LastEditTime: 2023-12-04 09:07:51
 * @FilePath: \demo\src\views\Home.vue
-->
<!--
  @description:知识库入口
 -->
<template>
  <div class="home">
    <div class="nav">
      <div class="point" :style="{ marginLeft: pointMarginLeft }">
        <i class="iconfont icon_tuichu" title="退出登录" @click="logout"></i>
        <i class="iconfont icon_fanhui" title="返回上一页" @click="goBack"></i>
        <i
          class="iconfont icon_shouye"
          title="返回主页"
          @click="goToTransit"
        ></i>
      </div>
      <div class="nav-right">
        <el-dropdown>
          <span class="nav-el-dropdown-link">
            您好！{{ $store.state.user.userInfo.fullname }}
            <i class="nav-el-icon-arrow-down el-icon--right"></i>
          </span>
          <el-dropdown-menu slot="dropdown">
            <el-dropdown-item @click.native="logout">退出</el-dropdown-item>
          </el-dropdown-menu>
        </el-dropdown>
      </div>
    </div>
    <div 
      class="left" 
      :style="{ 
        width: `${$store.state.leftWidth}px`,
        display: leftchatCollapsed ? 'block' : 'none'
      }"
      v-if="shouldShowLeftChat"
    >
      <left-chat></left-chat>
    </div>
    <div
      class="center"
      :style="{ 
        width: leftchatCollapsed ? `calc(100vw - ${$store.state.leftWidth + 20}px)` : 'calc(100vw - 20px)',
        marginLeft: leftchatCollapsed ? '0' : '10px'
      }"
    >
      <div class="center1">
        <router-view />
      </div>
    </div>
    
    <floating-feedback />
  </div>
</template>

<script>
import { loginOutAndSetLog } from "@shared/api/Login";
import { valiLogin } from "@shared/api/System/User";
import LeftChat from "@/components/LeftChat.vue";
import FloatingFeedback from "@/components/FloatingFeedback.vue";
import { validatenull } from "@shared/utils/validate";
import { Message } from "element-ui";
import { redirectToLogin } from "@shared/utils/util";

export default {
  name: "Home",
  components: {
    LeftChat,
    FloatingFeedback,
  },
  data() {
    return {
      // leftWidth:260
      timer: null,
    };
  },
  computed: {
    pointMarginLeft() {
      // 当 leftChat 隐藏或不应该显示时，point 元素应该紧贴左侧
      if (!this.leftchatCollapsed || !this.shouldShowLeftChat) {
        return '20px';
      }
      // 当 leftChat 显示时，保持原有的计算方式
      return `${this.$store.state.leftWidth + 20}px`;
    },
    shouldShowLeftChat() {
      // 检查当前路由是否为 Dify 工作流页面，如果是则不显示 leftChat
      // 同时检查 store 中的 isShow 状态
      const isWorkflowRoute = this.$route.name === 'difyWorkflow';
      return this.leftchatCollapsed && !isWorkflowRoute;
    }
  },
  created() {
    this.validate();
    // 监听路由变化，还原leftchat状态
    this.$router.afterEach((to, from) => {
      // 如果不是跳转到knowledgeBase或knowledgeList页面，且leftchat被隐藏，则还原
      if (!['/knowledgeBase', '/knowledgeList'].includes(to.path) && !this.leftchatCollapsed) {
        this.$store.commit('SAVE_ISSHOW', true);
        this.$store.commit('SAVE_LEFTWIDTH', 266);
      }
    });
  },
  mounted() {
    this.timer = setInterval(() => {
      this.validate();
    }, 300000);
  },
  beforeDestroy() {
    clearInterval(this.timer);
  },
  methods: {
    /**
     * 登出
     */
    async logout() {
      loginOutAndSetLog(this.$store.state.user.userInfo.username);
      window.localStorage.clear();
      this.$store.commit("SAVE_ID", "");
      redirectToLogin();
    },
    /**
     * 登出
     */
    goToTransit() {
      this.$router.push("/sysMgr");
    },
    /**
     * 登出
     */
    goBack() {
      this.$router.back();
    },
    validate() {
      if (validatenull(JSON.parse(localStorage.getItem("userInfo")))) {
        // debugger
        Message.error("用户信息不存在,请重新登录!");
        window.localStorage.clear();
        redirectToLogin();
        return;
      }
      let userId = JSON.parse(localStorage.getItem("userInfo")).userId;
      valiLogin({ visitorId: userId }).then((response) => {
        console.log(response);
        if (!response.data.success) {
          Message.error("登录信息无效,请重新登录!");
          window.localStorage.clear();
          redirectToLogin();
        }
      });
    },
  },
};
</script>
<style lang="scss" scoped>
.home {
  width: 100%;
  height: 100%;
  background: rgb(241, 246, 251);
  clear: both;
}
.nav {
  position: absolute;
  width: 100%;
  height: 60px;
  display: flex;
  flex-flow: row nowrap;
  justify-content: space-between;
  align-items: center;
  z-index: 1000;
  & .point {
    //position: absolute;
    //right: 20px;
    //top: 20px;
    //cursor: pointer;
    //display: flex;
    //flex-flow: row nowrap;
    //justify-content: center;
    //align-items: center;
    width: 120px;
    cursor: pointer;
    & > i {
      display: inline-block;
      height: 100%;
      font-size: 25px;
    }
    & > .point-icon {
      background: url(../assets/transit/logOut.svg) no-repeat left top/100% 100%;
    }
  }
  & .nav-right {
    margin-right: 10px;
    display: flex;
    flex-flow: row nowrap;
    justify-content: center;
    align-items: center;
    & .nav-el-dropdown-link {
      cursor: pointer;
      color: #2e3a59;
      line-height: 24px;
    }
    //& .nav-sec-el-dropdown-link{
    //  cursor: pointer;
    //  display: inline-block;
    //  color: #2E3A59;
    //  line-height: 24px;
    //}
    & .nav-el-icon-arrow-down {
      background: url(../assets/transit/arrowDown.svg) no-repeat left top/100%
        100%;
      width: 16px;
      height: 16px;
    }
    & .el-icon-arrow-down {
      display: inline-block;
      font-size: 20px;
      vertical-align: top;
    }
  }
}
.left {
  float: left;
  height: 100%;
}

.center {
  overflow: hidden;
  float: left;
  margin: 10px;
  height: 100%;
  height: calc( 100% - 20px);
  background-color: #fff;
  border-radius: 14px;
  border-left: 1px solid #e5e7eb;
  width: calc(100vw - 20px);
  .center1 {
    padding-top: 60px;
    height: 100%;
    // width: 100%;
    min-width: 370px;
  }
}
</style>
