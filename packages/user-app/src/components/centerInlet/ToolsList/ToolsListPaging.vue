<!--
 * @Description: 工具列表分页组件，用于工具列表的分页功能
 * @Author: 周梦如
 * @Date: 2024-08-08 16:55:37
-->
<template>
  <!-- 分页组件 -->
  <div class="knowledgeListPaging">
    <el-pagination
      background
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
      :current-page="page"
      :page-sizes="[25, 30, 40, 50]"
      :page-size="size"
      layout=" prev, pager, next, jumper,slot, sizes,total"
      :total="total"
    >
      <el-button>确定</el-button>
    </el-pagination>
  </div>
</template>

<script>
export default {
  name: "ToolsListPaging",
  props: {
    page: {
      default: 1,
      type: Number,
    },
    size: {
      default: 25,
      type: Number,
    },
    total: {
      default: 0,
      type: Number,
    }
  },
  data() {
    return {

    };
  },
  created() {

  },
  mounted() {
    let pageText = document.getElementsByClassName("el-pagination__jump")[0];
    pageText.childNodes[0].nodeValue = "到第";
    pageText.childNodes[2].nodeValue = "页";
  },
  methods: {
    handleSizeChange (val) {
      this.$emit('handle-size-change',val)
    },
    handleCurrentChange (val) {
      this.$emit('handle-current-change',val)
    },
  },
};
</script>
<style lang="scss" scoped>
.knowledgeListPaging {
  margin: 0 auto;
  width: 96%;
  height: 50px;
}
.knowledgeListPaging .el-button {
  margin-left: 4px;
  border: 1px solid rgb(220, 223, 230);
}
::v-deep .el-pagination__jump {
  margin-bottom: 20px;
}
::v-deep .el-pagination__total {
  float: right;
}
::v-deep .el-pagination__sizes {
  float: right;
}
</style>
