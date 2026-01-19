<!-- 
  @description:空状态组件，用于在不同场景下显示空状态提示
 -->
<template>
  <div class="empty">
    <!-- 聊天窗口空状态 -->
    <div class="chatWindow" v-if="empty == 'chatWindow'">
      <!-- <img src="@/assets/chat/chatEmpty3.svg" alt="" /> -->
      <p style="display: flex; align-items: center; justify-content: center">
        <img class="left-pic" src="@/assets/left_logo.png" alt="" />
        <span class="tips">{{ tips }}</span>
      </p>
      <p class="mode-tips">{{ sceneMessage[chatMode] }}</p>
      <slot></slot>
    </div>
    
    <!-- 知识库列表空状态 -->
    <div class="knowledgeList" v-if="empty == 'knowledgeList'">
      <img src="@/assets/chat/chatEmpty2.svg" alt="" />
      <p class="mode-tips">暂无数据</p>
    </div>
  </div>
</template>

<script>
export default {
  props: {
    empty: {
      default: "",
      type: String,
    },
  },
  name: "Empty",
  data() {
    return {
      tips: `你好，我是${window.project.name}，很高兴见到你！`,
      sceneMessage: {
        chat_normal: `我可以回答各种问题、提供建议、进行创意写作，或者只是和你聊天。请随意向我提问！`,
        chat_knowledge: `我可以基于知识库内容为你提供精准答案。请在左侧选择一个知识库，然后向我提问相关内容。`,
        chat_document: `我可以帮你理解和分析文档内容，回答文档相关问题，提取关键信息，或总结文档要点。请上传 PDF、Word、TXT 等文件开始对话。`,
        chat_translate: `我支持中英日韩法德西俄等多种语言互译，可以翻译文本、文档段落或专业术语。请输入需要翻译的内容，并告诉我目标语言。`,
        chat_with_db_execute: `我可以将你的自然语言问题转换为 SQL 查询，帮助你从数据库中获取所需信息。请在左侧选择一个已配置的数据库开始查询。`,
        chat_excel: `我可以读取和分析 Excel 表格数据，进行数据统计、筛选、计算或生成图表。请上传 .xls 或 .xlsx 文件，然后向我提问。`,
      },
    };
  },
  computed: {
    // 使用计算属性响应 store 的变化
    chatMode() {
      return this.$store.state.chat_mode;
    }
  },
};
</script>
<style lang="scss" scoped>
.empty {
  width: 100%;
  height: 100%;
  // border: 1px solid green;
  display: flex;
  flex-flow: column;
  justify-content: center;
  align-items: center;
  .left-pic {
    width: 42px;
    height: 42px;
  }
  .tips {
    font-size: 28px;
    line-height: 42px;
    margin-left: 10px;
  }
  .mode-tips {
    margin-top: 20px;
    margin-bottom: 40px;
    font-size: 16px;
    text-align: center;
    max-width: 800px;
    line-height: 1.6;
    color: #606266;
    padding: 0 20px;
  }
}
.empty > .chatWindow > img {
  width: 300px;
  height: 300px;
}

.empty > .knowledgeList > p {
  color: #88b6df;
}

.empty > .knowledgeList > p {
  text-align: center;
}
</style>
