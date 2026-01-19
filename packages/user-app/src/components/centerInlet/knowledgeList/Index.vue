<!--
  @description:知识列表组件，展示知识库中的文档列表并提供各种操作功能
 -->
<template>
  <div class="knowledgeList">
    <!-- 面包屑导航 -->
    <div>
      <el-breadcrumb separator="/">
        <el-breadcrumb-item :to="{ path: '/knowledgeBase' }"
          >知识库</el-breadcrumb-item
        >
        <el-breadcrumb-item :title="$route.query.display_name">{{
          $route.query.display_name
        }}</el-breadcrumb-item>
      </el-breadcrumb>
    </div>
    
    <!-- 知识列表头部操作区域 -->
    <div class="knowledgeList-head">
      <!-- 搜索组件 -->
      <knowledge-list-search ref="search"></knowledge-list-search>
      
      <!-- 模式切换开关 -->
      <el-switch
        @change="changeMode"
        v-model="mode"
        active-value="1"
        inactive-value="0"
        active-text="管理模式"
        inactive-text="查看模式"
      >
      </el-switch>
      
      <!-- 聊天按钮 -->
      <knowledge-list-chat></knowledge-list-chat>

      <!-- 添加知识按钮 -->
      <knowledge-list-add :origin="origin"></knowledge-list-add>

      <!-- 检索测试按钮 -->
      <div class="knowledgeListRetrievalTest">
        <el-button @click="openRetrievalTest" type="primary" plain>
          <i class="el-icon-search"></i>
          <span>检索测试</span>
        </el-button>
      </div>

      <!-- 一键重试按钮 -->
      <div class="knowledgeListRefresh">
        <el-button @click="retry">
          <i class="el-icon-refresh"></i>
          <span>一键重试</span>
        </el-button>
      </div>
      
      <!-- 权限设置按钮 -->
      <div class="knowledgeListPower">
        <el-button :disabled="!doc_id.length" @click="changeAreaAll">
          <i class="el-icon-setting"></i>
          <span>权限设置</span>
        </el-button>
      </div>
      
      <!-- 批量删除按钮 -->
      <div class="knowledgeListDelete">
        <el-button @click="open" :disabled="!doc_id.length" type="danger"
          >批量删除</el-button
        >
      </div>
      
      <!-- 批量重试按钮 -->
      <div class="knowledgeListOnce">
        <el-button
          @click="sendOnceBatch"
          :disabled="!doc_id.length"
          v-loading="sendOnceBatchLoading"
          >批量重试</el-button
        >
      </div>
      
      <!-- 刷新列表按钮 -->
      <div class="knowledgeListRefresh" @click="refresh" title="刷新列表">
        <div class="el-icon-refresh-left"></div>
      </div>
    </div>
    
    <!-- 知识列表表格 -->
    <div style="margin-top: 20px">
      <!-- <empty v-if="!$store.state.baselist.tableContext.length" :empty="'knowledgeList'"></empty> -->
      <el-table
        ref="multipleTable"
        max-height="500px"
        :header-cell-style="{
          'text-align': 'center',
          background: '#FAFAFA',
        }"
        :key="tableRandom"
        :row-style="{ height: '0' }"
        :cell-style="{ padding: '3px' }"
        :data="$store.state.baselist.tableContext"
        border
        stripe
        @selection-change="selectionChange"
      >
        <!-- 多选列（管理模式下显示） -->
        <template v-if="mode !== '0'">
          <el-table-column type="selection" align="center"> </el-table-column>
        </template>
        
        <!-- 数据列 -->
        <template v-for="(item, index) in tableHead">
          <el-table-column
            :key="index"
            :label="item.label"
            :prop="item.prop"
            :min-width="item.width"
            :width="item.widthValue"
            :sortable="item.sortable"
            :align="item.align"
            :type="item.type"
          >
          </el-table-column>
        </template>
        
        <!-- 状态列 -->
        <el-table-column
          label="状态"
          prop="status"
          :align="'center'"
          min-width="140"
        >
          <template slot-scope="scope">
            <div :class="`knowledge-state-${scope.row.status}`">
              {{ status[scope.row.status] }}
            </div>
          </template>
        </el-table-column>
        
        <!-- 操作列（管理模式下显示） -->
        <el-table-column
          label="操作"
          prop="operation"
          :align="'center'"
          min-width="200"
          v-if="mode === '1'"
        >
          <template slot-scope="scope">
            <el-tooltip content="删除" placement="top">
              <el-link
                v-show="mode === '1'"
                :underline="false"
                type="primary"
                @click="handleDelete(scope.$index, scope.row)"
              >
                <i class="el-icon-delete"></i>
              </el-link>
            </el-tooltip>
            <el-tooltip content="权限设置" placement="top">
              <el-link
                v-show="mode === '1'"
                :underline="false"
                type="primary"
                @click="handleRole(scope.$index, scope.row)"
              >
                <i class="el-icon-set-up"></i>
              </el-link>
            </el-tooltip>
            <el-tooltip content="重试" placement="top">
              <el-link
                v-show="mode === '1'"
                :disabled="scope.row.sendOnceDisabled"
                :underline="false"
                type="primary"
                @click="sendOnce(scope.row, scope.$index)"
              >
                <i class="el-icon-refresh"></i>
              </el-link>
            </el-tooltip>
            <el-tooltip content="下载" placement="top">
              <el-link
                :disabled="scope.row.sendOnceDisabled"
                :underline="false"
                type="primary"
                @click="downloadFile(scope.row.file_id, scope.row.doc_name)"
              >
                <i class="el-icon-download"></i>
              </el-link>
            </el-tooltip>
            <el-tooltip content="向量维护" placement="top">
              <el-link
                v-show="mode === '1'"
                :underline="false"
                type="primary"
                @click="handleVectorMaintenance(scope.row)"
              >
                <i class="el-icon-s-tools"></i>
              </el-link>
            </el-tooltip>
            <el-tooltip content="关键词与摘要" placement="top">
              <el-link
                :underline="false"
                type="primary"
                @click="handleShowAbstract(scope.row)"
              >
                <i class="el-icon-document"></i>
              </el-link>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>
    </div>
    
    <!-- 分页组件 -->
    <div>
      <knowledge-list-paging></knowledge-list-paging>
    </div>
    
    <!-- 权限设置对话框 -->
    <el-dialog
      class="view-area"
      :visible.sync="dialogVisibleSelect"
      width="60%"
      :before-close="selectRoleClose"
    >
      <div slot="title" class="dialog-title">
        <i class="el-icon-monitor"></i>
        <span class="title"> 权限设置 </span>
      </div>
      <div>
        <knowledge-list-area
          :roleSelectValue="roleSelectValue"
          :roleList="roleList"
          :dialogVisibleSelect="dialogVisibleSelect"
          @roleValue="roleValue"
        ></knowledge-list-area>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="selectRoleClose">取 消</el-button>
        <el-button type="primary" @click="changeRoleView">确 定</el-button>
      </span>
    </el-dialog>

    <!-- 向量维护弹窗 -->
    <vector-maintenance-dialog
      :visible.sync="vectorMaintenanceDialogVisible"
      :doc-info="selectedDocForVector || {}"
      :vector-name="$route.query.name"
    />

    <!-- 检索测试弹窗 -->
    <knowledge-retrieval-test
      :visible.sync="retrievalTestDialogVisible"
      :knowledge-space-name="$route.query.name"
    />

    <!-- 关键词和摘要弹窗 -->
    <el-dialog
      class="abstract-dialog"
      :visible.sync="abstractDialogVisible"
      width="60%"
      :before-close="closeAbstractDialog"
    >
      <div slot="title" class="dialog-title">
        <i class="el-icon-document"></i>
        <span class="title"> 关键词与摘要 </span>
      </div>
      <div v-loading="abstractLoading" class="abstract-content">
        <div v-if="abstractData">
          <div class="abstract-section">
            <h3>文档名称</h3>
            <p>{{ currentDocName }}</p>
          </div>
          <div class="abstract-section">
            <h3>摘要</h3>
            <p class="summary-text">{{ abstractData.summary || '暂无摘要' }}</p>
          </div>
          <div class="abstract-section">
            <h3>关键词</h3>
            <div class="keywords-container">
              <el-tag
                v-for="(keyword, index) in abstractData.keywords"
                :key="index"
                type="info"
                class="keyword-tag"
              >
                {{ keyword }}
              </el-tag>
              <span v-if="!abstractData.keywords || abstractData.keywords.length === 0">
                暂无关键词
              </span>
            </div>
          </div>
          <div class="abstract-section" v-if="abstractData.status">
            <h3>状态</h3>
            <el-tag :type="getStatusType(abstractData.status)">
              {{ abstractData.result || abstractData.status }}
            </el-tag>
          </div>
        </div>
        <div v-else-if="!abstractLoading">
          <el-empty description="暂无数据"></el-empty>
        </div>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="closeAbstractDialog">关闭</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { getList } from "@shared/api/System/Role/index";
import Empty from "@/components/centerInlet/Empty.vue";
import { myMixin } from "@shared/mixins/mixins";
import { fileDownload } from "@shared/utils/util";
import KnowledgeListAdd from "@/components/centerInlet/knowledgeList/KnowledgeListAdd.vue";
import KnowledgeListChat from "@/components/centerInlet/knowledgeList/KnowledgeListChat.vue";
import KnowledgeListPaging from "@/components/centerInlet/knowledgeList/KnowledgeListPaging.vue";
import KnowledgeListSearch from "@/components/centerInlet/knowledgeList/KnowledgeListSearch.vue";
import KnowledgeListArea from "@/components/centerInlet/knowledgeList/knowledgeListArea.vue";
import VectorMaintenanceDialog from "@/components/centerInlet/knowledgeList/VectorMaintenanceDialog.vue";
import KnowledgeRetrievalTest from "@/components/centerInlet/knowledgeList/KnowledgeRetrievalTest.vue";
import {
  knowledge_task_create,
  knowledge_task_retry,
  retry_failed,
  knowledge_document_abstract_keywords,
} from "@shared/request/requestBase";

export default {
  name: "KnowledgeList",
  mixins: [myMixin],
  components: {
    KnowledgeListAdd,
    KnowledgeListChat,
    KnowledgeListArea,
    KnowledgeListSearch,
    KnowledgeListPaging,
    VectorMaintenanceDialog,
    KnowledgeRetrievalTest,
    Empty,
  },
  data() {
    return {
      tableRandom: Math.random(),
      tableHead: [
        {
          prop: "num",
          label: "序号",
          widthValue: 60,
          // sortable: "sortable",
          type: "index",
          align: "center",
        },
        {
          prop: "doc_name",
          label: "名称",
          align: "left",
          width: 200,
        },
        {
          prop: "user_full_name",
          label: "作者",
          align: "center",
          width: 100,
        },
        {
          prop: "review_role",
          label: "可见范围",
          align: "center",
          width: 110,
        },
        {
          prop: "last_sync",
          label: "时间",
          align: "center",
          width: 160,
        },
        {
          width: 80,
          prop: "secrecy",
          label: "密级",
          align: "center",
        },
      ],
      mode: "0",
      tableContext: [],
      debounceFun: null,
      doc_id: [],
      dialogVisibleSelect: false,
      review_role: "",
      roleList: [],
      roleSelectValue: null,
      timer: null,
      sendOnceBatchLoading: false,
      status: {
        FAILED: "失败",
        FINISHED: "已结束",
        TODO: "待处理",
        RUNNING: "处理中",
      },
      vectorMaintenanceDialogVisible: false,
      selectedDocForVector: null,
      abstractDialogVisible: false,
      abstractLoading: false,
      abstractData: null,
      currentDocName: '',
      retrievalTestDialogVisible: false,
    };
  },
  computed: {
    origin() {
      if (window.location.hostname == "localhost") {
        return "http://192.168.48.128:5000/";
      } else {
        return window.location.origin;
      }
    },
  },
  created() {
    // 保存当前知识库名称到 localStorage，供其他组件使用
    if (this.$route.query.name) {
      localStorage.setItem("currentKnowledgeBaseName", this.$route.query.name);
      console.log('保存当前知识库名称到 localStorage:', this.$route.query.name);
    }
    
    this.$store.commit("baselist/SAVE_MODE", this.mode);
    this.$store.commit("baselist/SAVA_BASENAME", this.$route.query.name);
    this.$store.commit("baselist/SAVE_DOC_NAME", "");
    this.$store.commit("baselist/SAVE_SECRECY", "");
    this.$store.commit("baselist/SAVE_TABLECONTEXT", []);
    getList().then(({ data }) => {
      if (data.success) {
        this.roleList = data.results;
        this.roleList.unshift({ name: "所有人可见", id: "-2" });
        localStorage.setItem("roleList", JSON.stringify(this.roleList));
        
        // this.$store.dispatch(
        //   "baselist/REQUESTBASE_KNOWLEDGE_DOCUMENT_LIST",
        //   this.p(this.$route, "query_all")
        // );
      }
    });
  },
  methods: {
    /**
     * 重试
     */
    async sendOnce(row, index) {
      this.doc_id = [];
      this.$refs.multipleTable.clearSelection();
      let tableContext = JSON.parse(
        JSON.stringify(this.$store.state.baselist.tableContext)
      );
      tableContext[index].status = "TODO";
      this.$store.commit("baselist/SAVE_TABLECONTEXT", tableContext);
      await this.request_knowledge_task_create(row.id, row.task_types);
      this.refresh();
    },
    async sendOnceBatch() {
      this.sendOnceBatchLoading = true;
      this.tableContext = this.$store.state.baselist.tableContext;
      this.tableContext = this.tableContext.filter((item) =>
        this.doc_id.includes(item.id)
      );
      // const promises = this.tableContext.map(async (item) => {
      //   await this.request_knowledge_task_create(item.id, item.task_types);
      // });
      // await Promise.all(promises);
      await knowledge_task_retry({
        doc_ids: this.doc_id.join(","),
        task_types: "Fast",
      });
      this.sendOnceBatchLoading = false;
      this.doc_id = [];
      this.$refs.multipleTable.clearSelection();
      this.refresh();
    },
    async request_knowledge_task_create(doc_ids, task_types) {
      await knowledge_task_create({
        doc_ids: doc_ids,
        task_types: task_types,
      }).then((res) => {
        if (res.data.success) {
          this.$message({
            type: "success",
            message: "数据处理已重试",
          });
        }
      });
    },
    handleDelete(index, row) {
      this.doc_id = [];
      this.$refs.multipleTable.clearSelection();
      this.doc_id.push(row.id);
      this.open();
    },
    open() {
      this.$confirm("此操作将永久删除该文件, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          this.delectAll();
        })
        .catch(() => {
          this.doc_id = [];
          this.$refs.multipleTable.clearSelection();
          this.$message({
            type: "info",
            message: "已取消删除",
          });
        });
    },
    selectionChange(val) {
      this.doc_id = [];
      val.map((item) => {
        this.doc_id.push(item.id);
      });
      if (this.doc_id.length) {
      }
    },
    delectAll() {
      this.requestBase_knowledge_document_delete(this.$route.query.name, {
        doc_id: this.doc_id.join(","),
      });
      this.doc_id = [];
      this.$refs.multipleTable.clearSelection();
    },
    roleValue(val) {
      this.review_role = val;
    },
    handleRole(index, row) {
      this.doc_id = [];
      this.$refs.multipleTable.clearSelection();
      this.doc_id.push(row.id);
      this.roleSelectValue = [];
      if (row.review_role == "所有人可见") {
        this.roleSelectValue = [];
      } else if (row.review_role) {
        this.roleSelectValue = row.review_role;
        this.roleList.forEach((item, index) => {
          if (row.review_role.includes(item.name)) {
            this.roleSelectValue = this.roleSelectValue.replace(
              item.name,
              item.id
            );
          }
        });
        this.roleSelectValue = this.roleSelectValue.split(",");
      }
      this.dialogVisibleSelect = !this.dialogVisibleSelect;
    },
    changeAreaAll() {
      this.roleSelectValue = [];
      this.dialogVisibleSelect = !this.dialogVisibleSelect;
    },
    changeRoleView() {
      // debugger;
      this.requestBase_knowledge_space_update(
        this.$route.query.name,
        {
          doc_id: this.doc_id.join(","),
          review_role: this.review_role,
        },
        true
      );
      this.selectRoleClose();
    },
    selectRoleClose() {
      this.doc_id = [];
      this.$refs.multipleTable.clearSelection();
      this.dialogVisibleSelect = !this.dialogVisibleSelect;
    },
    refresh() {
      this.$store.commit("baselist/SAVE_ISREFRESH", true);
      this.$refs.search.clearSearch();
      this.$store.dispatch(
        "baselist/REQUESTBASE_KNOWLEDGE_DOCUMENT_LIST",
        this.p(this.$route, "query_all")
      );
    },
    downloadFile(id, name) {
      // ✅ 使用共享的 fileDownload 函数替代硬编码路径
      fileDownload(id, name);
    },
    //一键重试
    retry() {
      retry_failed({ space_name: this.$route.query.name }).then((res) => {
        if (res.data.success) {
          this.refresh();
        }
      });
    },
    changeMode(val) {
      this.$store.commit("baselist/SAVE_MODE", val);
      this.refresh();
      //
      this.tableRandom = Math.random();
      this.doc_id = [];
    },
    toBack() {
      this.$router.push({
        path: "/knowledgeBase",
      });
    },
    handleVectorMaintenance(row) {
      this.selectedDocForVector = row;
      this.vectorMaintenanceDialogVisible = true;
    },
    async handleShowAbstract(row) {
      this.currentDocName = row.doc_name;
      this.abstractDialogVisible = true;
      this.abstractLoading = true;
      this.abstractData = null;

      try {
        const res = await knowledge_document_abstract_keywords(row.id);
        if (res.data.success) {
          this.abstractData = res.data.data;
        } else {
          this.$message.error(res.data.err_msg || '获取关键词和摘要失败');
        }
      } catch (error) {
        console.error('获取关键词和摘要失败:', error);
        this.$message.error('获取关键词和摘要失败，请稍后重试');
      } finally {
        this.abstractLoading = false;
      }
    },
    closeAbstractDialog() {
      this.abstractDialogVisible = false;
      this.abstractData = null;
      this.currentDocName = '';
    },
    getStatusType(status) {
      const statusMap = {
        'FINISHED': 'success',
        'RUNNING': 'warning',
        'FAILED': 'danger',
        'TODO': 'info'
      };
      return statusMap[status] || 'info';
    },
    openRetrievalTest() {
      this.retrievalTestDialogVisible = true;
    },
  },
};
</script>
<style lang="scss" scoped>
.knowledgeList .el-breadcrumb {
  height: 46px;
  line-height: 46px;
  margin-left: 10px;
}
::v-deep .el-breadcrumb__item:nth-child(2) {
  width: 200px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.knowledgeList {
  height: 100%;
}

.knowledgeList > div:nth-child(3) {
  margin-bottom: 10px;
}
.nav {
  position: relative;
  margin-left: 2%;
  width: 96%;
  height: 80px;
  .point {
    position: absolute;
    right: 20px;
    top: 20px;
    cursor: pointer;
    display: flex;
    flex-flow: row nowrap;
    justify-content: center;
    align-items: center;
  }
}
.knowledgeList-head {
  width: 96%;
  margin: 0 auto;
  display: flex;
  /* height: 56px; */
  /* line-height: 56px; */
  flex-direction: row;
  flex-wrap: wrap;
  justify-content: flex-end;
  row-gap: 24px;
  align-content: center;
  align-items: center;

  ::v-deep .knowledgeListChat {
    line-height: unset;
  }

  ::v-deep .knowledgeListAdd {
    line-height: unset;
  }

  ::v-deep .knowledgeListSearch {
    height: 100%;
  }
}

.el-table {
  width: 96%;
  margin: 0 auto;
}
::v-deep .table-box .el-checkbox {
  margin-right: 0;
}
.knowledge-state-TODO,
.knowledge-state-RUNNING,
.knowledge-state-FAILED,
.knowledge-state-FINISHED {
  display: inline-block;
  width: 90px;
  height: 30px;
  color: #ffffff;
  text-align: center;
  line-height: 30px;
  border-radius: 15px;
}
.knowledge-state-TODO {
  background-color: #ffc107;
}
.knowledge-state-RUNNING {
  background-color: #2196f3;
}
.knowledge-state-FAILED {
  background-color: #f44336;
}
.knowledge-state-FINISHED {
  background-color: #8ebe9a;
}
.knowledgeListDelete {
  height: 100%;
  margin: 0 20px;
}

.knowledgeListDelete > .el-button {
  height: 34px;
}
.knowledgeListOnce {
  height: 100%;
  margin-right: 20px;
}

.knowledgeListOnce > .el-button {
  height: 34px;
}

.knowledgeListRefresh {
  height: 100%;
  cursor: pointer;
}

.knowledgeListRefresh:hover > div {
  color: #2972ff;
  border-color: #bfd5ff;
  background-color: #eaf1ff;
}

.knowledgeListRefresh > div {
  height: 34px;
  width: 34px;
  line-height: 32px;
  border-radius: 6px;
  border: 1px solid #dbdbdb;
  background-color: #ffffff;
  color: #818181;
  text-align: center;
  font-size: 18px;
}

.knowledgeListRefresh > .el-button::before {
  text-align: center;
}
.knowledgeListRefresh {
  margin-right: 10px;
  height: 100%;
}
.knowledgeListPower {
  height: 100%;
  // margin: 0 20px;
}
.knowledgeListPower .is-disabled {
  color: #b3bbc5 !important;
}

.knowledgeListPower .el-button {
  height: 36px;
  color: #6588b3;
  border-radius: 6px;
}

.knowledgeListRetrievalTest {
  height: 100%;
  margin-right: 10px;
}

.knowledgeListRetrievalTest .el-button {
  height: 36px;
  border-radius: 6px;
}

::v-deep .view-area .el-dialog__body {
  background-color: #edecec;
  border: #e8e8e8 1px solid;
}
::v-deep .el-switch {
  margin: 0 10px;
  padding: 0;
}
.el-link + .el-link {
  margin-left: 8px;
}

::v-deep .abstract-dialog .el-dialog__body {
  background-color: #f5f5f5;
  padding: 20px;
}

.abstract-content {
  min-height: 200px;
}

.abstract-section {
  background: #ffffff;
  padding: 15px;
  margin-bottom: 15px;
  border-radius: 4px;

  h3 {
    margin: 0 0 10px 0;
    font-size: 16px;
    color: #303133;
    font-weight: 600;
  }

  p {
    margin: 0;
    color: #606266;
    line-height: 1.6;
  }

  .summary-text {
    text-align: justify;
    white-space: pre-wrap;
  }
}

.keywords-container {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;

  .keyword-tag {
    margin: 0;
  }
}
</style>
