<template>
  <!-- 深度思考详情组件，用于展示AI的深度思考过程 -->
  <div class="deep-thought-details">
    <details>
      <summary>{{ summary }}</summary>
      <div class="details-content" v-html="content"></div>
    </details>
  </div>
</template>

<script>
export default {
  name: "DeepThoughtDetails",
  props: {
    summary: {
      type: String,
      default: "深度思考过程"
    },
    content: {
      type: String,
      required: true
    }
  }
};
</script>

<style lang="scss" scoped>
.deep-thought-details {
  margin: 10px 0;
  padding: 15px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  background-color: #f5f7fa;
  
  details {
    summary {
      cursor: pointer;
      font-weight: bold;
      color: #409eff;
      outline: none;
      
      &::-webkit-details-marker {
        color: #409eff;
      }
    }
    
    .details-content {
      margin-top: 10px;
      padding: 10px;
      background-color: white;
      border-radius: 4px;
      
      ::v-deep p {
        margin: 0.5em 0;
      }
      
      ::v-deep ul, ::v-deep ol {
        margin: 0.5em 0;
        padding-left: 1.5em;
      }
    }
  }
}
</style>