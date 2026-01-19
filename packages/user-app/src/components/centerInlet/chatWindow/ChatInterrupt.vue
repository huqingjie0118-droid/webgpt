<template>
  <!-- 聊天中断组件，用于停止正在进行的聊天 -->
  <div class="chatInterrupt">
    <div>
      <p></p>
    </div>
    <span>停止</span>
  </div>
</template>

<script>
export default {
  name: 'ChatInterrupt',

}
</script>
<style lang="scss" scoped>
.chatInterrupt {
  width: 150px;
  height: 50px;
  border-radius: 10px;
  border: 1px solid rgb(170, 170, 170);
  background-color: #ffffff;
  position: absolute;
  right: calc(50% - 75px);
  top: -60px;
  display: flex;
  flex-flow: row nowrap;
  justify-content: center;
  align-items: center;
  cursor: pointer;
}
.chatInterrupt div {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background-color: black;
  margin-right: 10px;
}
.chatInterrupt p {
  width: 10px;
  height: 10px;
  background-color: red;
  margin: 10px auto 0px auto;
}
.chatInterrupt span {
  // color: red;
  font-weight: 700;
}
</style>