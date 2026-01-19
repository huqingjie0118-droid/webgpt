<template>
  <!-- 知识列表分页组件 -->
  <div class="knowledgeListPaging">
    <el-pagination
      background
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
      :current-page="$store.state.baselist.page"
      :page-sizes="[25, 30, 40, 50]"
      :page-size="$store.state.baselist.page_size"
      layout=" prev, pager, next, jumper,slot, sizes,total"
      :total="$store.state.baselist.total"
    >
      <el-button>确定</el-button>
    </el-pagination>
  </div>
</template>

<script>
export default {
  name: "KnowledgeListPaging",
  data() {
    return {
      page: 1,
      page_size: 25,
    };
  },
  created() {
    this.$store.commit("baselist/SAVA_PAGE_SIZE", this.page_size);
    this.$store.commit("baselist/SAVA_PAGE", this.page);
  },
  mounted() {
    let pageText = document.getElementsByClassName("el-pagination__jump")[0];
    pageText.childNodes[0].nodeValue = "到第";
    pageText.childNodes[2].nodeValue = "页";
  },
  methods: {
    handleSizeChange(val) {
      this.page_size = val;
      this.$store.commit("baselist/SAVA_PAGE_SIZE", val);
      this.$store.dispatch(
        "baselist/REQUESTBASE_KNOWLEDGE_DOCUMENT_LIST",
        this.p(this.$route, "query_all")
      );
    },
    handleCurrentChange(val) {
      this.page = val;
      this.$store.commit("baselist/SAVA_PAGE", val);
      this.$store.dispatch(
        "baselist/REQUESTBASE_KNOWLEDGE_DOCUMENT_LIST",
        this.p(this.$route, "query_all")
      );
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
