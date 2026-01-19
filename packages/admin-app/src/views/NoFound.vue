<!-- 
  @description:404
 -->
<template>
  <div class="noFound">
    <span>404</span>
    <span>The Page not Found-找不到您要访问的页面</span>
    <a href="/" class="el-icon-d-arrow-left">回首页</a>
  </div>
</template>

<script>
export default {
  name: "Login",
  data() {
    return {};
  },
};
</script>
<style lang="scss" scoped>
.noFound {
  text-align: center;
  height: 100vh;
  display: flex;
  flex-flow: column nowrap;
  align-items: center;
  justify-content: center;
  font-family: "Times New Roman", Times, serif;
  background: #ffffff;
}

.noFound > span:nth-child(1) {
  color: #4764a5;
  font-size: 100px;
}

.noFound > span:nth-child(2) {
  font-size: 20px;
}

.noFound > a {
  margin-top: 40px;
  text-decoration: none;
  color: #4764a5;
  &:hover {
    text-shadow: -3px 3px 3px #6e6e6e;
    transition: 0.3s;
  }
  transition: 0.2s;
}
</style>
