<template>
  <div id="app">
    <router-view />
  </div>
</template>
<script>
import {validatenull} from "@shared/utils/validate";
import {loginOutAndSetLog} from "@shared/api/Login";

export default {
  name: 'App',
  data(){
    return {
      timer: null,
    }
  },
  created() {
    window.addEventListener(
        'mousemove',
        () => {
          this.handleTime();
        },
        true,
    );
  },
  beforeDestroy() {
    clearInterval(this.timer);
    window.removeEventListener('mousemove', () => {}, true);
  },
  methods:{
    handleTime(){
      // console.log('lastClickTime',JSON.stringify(new Date().getTime()));
        clearInterval(this.timer);
        if (
            this.$route.path === '/login' ||
            this.$route.path === '/subLogin' ||
            this.$route.path === '/clientLogin'
        ) {
          clearInterval(this.timer);
        } else {
          localStorage.setItem(
              'lastClickTime',
              JSON.stringify(new Date().getTime()),
          );
          this.isTimeOut();
        }
    },
    isTimeOut() {
      clearInterval(this.timer);
      this.timer = setInterval(() => {
        let lastClickTime = localStorage.getItem('lastClickTime') * 1;
        const { username } = JSON.parse(localStorage.getItem('userInfo'));
        let nowTime = new Date().getTime();
        // 默认 window.timeDifference=1000*60*60
        if (
            nowTime - lastClickTime >
            (window.timeDifference || 1000 * 60 * 60)
        ) {
          // 提示一下用户
          this.$message({ type: 'warning', message: '超时了，已退出登录' });
          // 这里要清除定时器，结束任务
          clearInterval(this.timer);
          // 最后返回到登录页
          // 判断一下
          if (!validatenull(username)) {
            loginOutAndSetLog(username);
          }

          // 清空所有localStorage
          localStorage.clear();
          this.$router.push("/login");
        }
      }, 1000);
    },
  }
}
</script>
<style lang="scss">
html,
body,
#app {
  margin: 0;
  padding: 0 !important;
  width: 100%;
  height: 100%;
  min-width: 630px !important;
  overflow: hidden;
}
</style>

