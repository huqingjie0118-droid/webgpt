<template>
  <!-- 知识列表聊天组件，用于跳转到聊天窗口 -->
  <div class="knowledgeListChat">
    <el-button type="text" @click="toChat">
      <i class="el-icon-s-comment"></i>
      <span>对话</span>
    </el-button>
  </div>
</template>

<script>
// import {myMixin} from "@shared/mixins/mixins"
export default {
  // mixins:[myMixin],
  name: "KnowledgeListChat",
  methods: {
    toChat() {
      this.$store.commit("SAVE_SELECTVALUE", this.$route.query.name);
      this.$store.commit("SAVE_CHAT_MODE", "chat_knowledge");
      this.$store.commit("SAVE_ID", "");
      this.$router.push("/chatWindow");
    },
  },
};
</script>
<style lang="scss" scoped>
.knowledgeListChat {
  height: 100%;
  line-height: 100px;
}
.knowledgeListChat > .el-button {
  color: #ffffff;
  font-size: 15px;
  padding: 0 10px;
  height: 34px;
  background-color: #279bfe;
  border-color: #279bfe;
  border-radius: 6px;
}
.knowledgeListChat > .el-button:hover {
  background-color: #2186db;
  border-color: #2186db;
}
</style>
