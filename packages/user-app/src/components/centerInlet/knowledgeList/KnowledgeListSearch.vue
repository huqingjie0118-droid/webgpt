<template>
  <!-- 知识列表搜索组件 -->
  <div class="knowledgeListSearch">
    <!-- 搜索输入框 -->
    <div>
      <el-input
        placeholder="Search"
        suffix-icon="el-icon-search"
        v-model="searchValue"
        class="search"
        @input="changeSearch"
      >
      </el-input>
    </div>
    
    <!-- 密级选择 -->
    <div>密级：</div>
    <el-select
      v-model="classification"
      placeholder="请选择"
      @change="changeSecrecy"
      clearable
    >
      <el-option
        v-for="(item, index) in optionClassification"
        :key="index"
        :label="item.text"
        :value="item.code"
      >
      </el-option>
    </el-select>
    
    <!-- 状态选择 -->
    <div>状态：</div>
    <el-select v-model="status" placeholder="请选择" @change="changeStatus">
      <el-option
        v-for="(item, index) in statusArray"
        :key="index"
        :label="item.name"
        :value="item.value"
      >
      </el-option>
    </el-select>
  </div>
</template>

<script>
export default {
  name: "KnowledgeListSearch",
  data() {
    return {
      searchValue: "",
      classification: "",
      optionClassification: [],
      timer: null,
      status: "",
      statusArray: [
        { name: "全部", value: "" },
        { name: "待处理", value: "TODO" },
        { name: "处理中", value: "RUNNING" },
        { name: "已结束", value: "FINISHED" },
        { name: "失败", value: "FAILED" },
      ],
    };
  },
  created() {
    this.status = "";
    this.$store.commit("baselist/SAVE_STATUS", this.status);
    this.$store.dispatch(
      "baselist/REQUESTBASE_KNOWLEDGE_DOCUMENT_LIST",
      this.p(this.$route, "query_all")
    );
    this.optionClassification = JSON.parse(
      localStorage.getItem("userAllowResourceGrades")
    );
  },
  methods: {
    changeSecrecy() {
      this.$store.commit("baselist/SAVE_SECRECY", this.classification);
      this.$store.dispatch(
        "baselist/REQUESTBASE_KNOWLEDGE_DOCUMENT_LIST",
        this.p(this.$route, "query_all")
      );
    },
    changeStatus() {
      this.$store.commit("baselist/SAVE_STATUS", this.status);
      this.$store.dispatch(
        "baselist/REQUESTBASE_KNOWLEDGE_DOCUMENT_LIST",
        this.p(this.$route, "query_all")
      );
    },
    changeSearch() {
      this.$store.commit("baselist/SAVE_DOC_NAME", this.searchValue);
      clearTimeout(this.timer);
      this.timer = setTimeout(() => {
        this.$store.dispatch(
          "baselist/REQUESTBASE_KNOWLEDGE_DOCUMENT_LIST",
          this.p(this.$route, "query_all")
        );
      }, 500);
    },
    clearSearch() {
      this.classification = "";
      this.searchValue = "";
      this.$store.commit("baselist/SAVE_SECRECY", this.classification);
      this.$store.commit("baselist/SAVE_DOC_NAME", this.searchValue);
    },
  },
  beforeDestroy() {
    clearTimeout(this.timer);
  },
};
</script>
<style lang="scss" scoped>
.knowledgeListSearch {
  display: flex;
  flex-direction: row;
  flex-wrap: nowrap;
  justify-content: flex-start;
  align-items: center;
  padding: 0 20px;
  width: 806px;
  height: 100px;
  line-height: 100%;
  @media screen and (max-width: 780px) {
    width: 380px;
  }
}

.knowledgeListSearch > div:nth-child(1) {
  position: relative;
}

.knowledgeListSearch .search {
  width: 200px;
  @media screen and (max-width: 780px) {
    width: 120px;
  }
}

.knowledgeListSearch .el-select ::v-deep .el-input {
  width: 200px;
  @media screen and (max-width: 780px) {
    width: 120px;
  }
}

.knowledgeListSearch > div:nth-child(2) {
  display: block;
  width: 50px;
  margin-left: 40px;
}
</style>
