<!--
 * @Description: 个人工具列表组件，展示工具列表并提供搜索、添加、编辑、删除等操作
 * @Author: 周梦如
 * @Date: 2024-06-07 17:02:49
-->
<template>
  <div class="knowledgeList">
    <!-- 工具列表头部操作区域 -->
    <div class="knowledgeList-head">
      <!-- 搜索框 -->
      <div>
        <el-input
          @input="searchTools"
          v-model="search"
          placeholder="请输入"
          prefix-icon="el-icon-search"
        ></el-input>
      </div>
      
      <!-- 添加工具按钮 -->
      <tools-list-add
        ref="addForm"
        :origin="origin"
        @request-tools-list="request_tools_list"
      ></tools-list-add>
      
      <!-- 批量导入工具 -->
      <div class="knowledgeListPower">
        <tools-list-import @to-refresh="request_tools_list"></tools-list-import>
      </div>
      
      <!-- 下载模板链接 -->
      <div>
        <a href="/testUpload.xlsx" download="template.xlsx">下载模板</a>
      </div>
      
      <!-- 批量删除按钮 -->
      <div class="knowledgeListDelete">
        <el-button
          @click="prompt('batch')"
          :disabled="!doc_id.length"
          type="danger"
          >批量删除</el-button
        >
      </div>
      
      <!-- 刷新列表按钮 -->
      <div class="knowledgeListRefresh" @click="refresh" title="刷新列表">
        <div class="el-icon-refresh-left"></div>
      </div>
    </div>
    
    <!-- 工具列表表格 -->
    <div class="table-box">
      <el-table
        ref="multipleTable"
        :header-cell-style="{
          'text-align': 'center',
          background: '#FAFAFA',
        }"
        :row-style="{ height: '0' }"
        :cell-style="{ padding: '3px' }"
        :data="tableData"
        border
        stripe
        @selection-change="selectionChange"
      >
        <!-- 多选列 -->
        <el-table-column type="selection" :align="'center'"> </el-table-column>
        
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
            <template slot-scope="scope">
              <span
                class="table-text"
                :title="scope.row[item.prop]"
                v-if="item.prop !== 'num'"
              >
                {{ scope.row[item.prop] }}
              </span>
              <span v-else>
                {{ scope.$index + 1 }}
              </span>
            </template>
          </el-table-column>
        </template>
        
        <!-- 操作列 -->
        <el-table-column
          label="操作"
          prop="operation"
          :align="'center'"
          min-width="80"
        >
          <template slot-scope="scope">
            <el-link
              :underline="false"
              type="primary"
              @click="handleDelete(scope.$index, scope.row)"
            >
              <i class="el-icon-delete"></i>
              <span>删除</span>
            </el-link>
            <el-link
              :underline="false"
              type="primary"
              @click="openEditDialog(scope.row)"
            >
              <i class="iconfont icon_bianji2 el-icon-"></i>
              <span>编辑</span>
            </el-link>
          </template>
        </el-table-column>
      </el-table>
    </div>
    
    <!-- 分页组件 -->
    <tools-list-paging
      :page="page"
      :size="size"
      :total="total"
      @handle-size-change="handleSizeChange"
      @handle-current-change="handleCurrentChange"
    ></tools-list-paging>
  </div>
</template>

<script>
import Empty from "@/components/centerInlet/Empty.vue";
import ToolsListAdd from "@/components/centerInlet/ToolsList/ToolsListAdd.vue";
import ToolsListImport from "@/components/centerInlet/ToolsList/ToolsListImport.vue";
import ToolsListPaging from "@/components/centerInlet/ToolsList/ToolsListPaging.vue";
import {
  tools_list,
  tools_delete,
  tools_batch_delete,
} from "@shared/request/requestTools";
export default {
  name: "ToolsList",

  components: {
    ToolsListAdd,
    ToolsListImport,
    ToolsListPaging,
    Empty,
  },
  data() {
    return {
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
          prop: "name",
          label: "工具名称",
          align: "left",
        },
        {
          prop: "desc",
          label: "工具描述",
          align: "left",
        },
        {
          prop: "system_name",
          label: "系统名称",
          align: "left",
        },
        {
          prop: "url",
          label: "地址",
          align: "left",
        },
        // {
        //   prop: "parameter",
        //   label: "相关参数",
        //   align: "left",
        // },
      ],
      tableData: [],
      doc_id: [],
      page: 1,
      size: 25,
      total: 5,
      search: "",
      timer: null,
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
    this.request_tools_list();
  },
  methods: {
    /**
     * 单个删除
     */
    async handleDelete(index, row) {
      this.doc_id = [];
      this.$refs.multipleTable.clearSelection();
      this.doc_id.push(row.id);
      this.prompt("single");
    },
    /**
     * 删除功能
     */
    prompt(type) {
      this.$confirm("此操作将永久删除该文件, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          this.delectTools(type);
        })
        .catch(() => {
          this.doc_id = [];
          this.$refs.multipleTable.clearSelection();
          this.$message({
            type: "warning",
            message: "已取消删除",
          });
        });
    },
    /**
     * table多选获取id集合
     * @param {*} val
     */
    selectionChange(val) {
      this.doc_id = [];
      val.map((item) => {
        this.doc_id.push(item.id);
      });
      if (this.doc_id.length) {
      }
    },
    /**
     * 删除接口
     */
    async delectTools(type) {
      if (type === "single") {
        await tools_delete({ tool_id: this.doc_id.join(",") }).then((res) => {
          if (res.data.success) {
            this.$message.success("删除成功");
          }
        });
      } else {
        await tools_batch_delete({ tool_ids: this.doc_id }).then((res) => {
          if (res.data.success) {
            this.$message.success("批量删除成功");
          }
        });
      }
      this.request_tools_list();
      this.doc_id = [];
      this.$refs.multipleTable.clearSelection();
    },
    /**
     * 刷新
     */
    async refresh() {
      await this.request_tools_list();
      this.$message.success("刷新成功");
    },
    batchExport(row) {
      console.log(row);
    },
    /**
     * 搜索框
     */
    searchTools() {
      clearTimeout(this.timer);
      this.timer = setTimeout(() => {
        this.request_tools_list();
      }, 500);
    },
    /**
     * 工具列表
     */
    async request_tools_list() {
      let parasm = {
        page: this.page,
        page_size: this.size,
        space_id: this.$route.query.id,
        tool_name: this.search,
      };
      await tools_list(parasm).then((res) => {
        if (res.data.success) {
          this.tableData = res.data.data.data || [];
          this.total = res.data.data.total;
        } else {
          this.$message.error("列表获取出错");
        }
      });
    },
    /**
     * 分页
     */
    handleSizeChange(val) {
      this.size = val;
      this.request_tools_list();
    },
    handleCurrentChange(val) {
      this.page = val;
      this.request_tools_list();
    },
    /**
     * 打开修改弹框
     * @param row
     */
    openEditDialog (row) {
      this.$refs.addForm.edit(row);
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

.knowledgeList-head {
  width: 96%;
  margin: 0 auto;
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  justify-content: flex-end;
  line-height: 100px;
  & > div {
    margin-left: 10px;
  }
}

.el-table {
  width: 96%;
  margin: 0 auto;
}
::v-deep .table-box .el-checkbox {
  margin-right: 0;
}
.table-box .el-table .cell span.table-text {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  // word-break: break-all;
  // line-height: 23px;
}
.knowledgeListDelete {
  height: 100%;
  line-height: 100px;
}

.knowledgeListDelete > .el-button {
  height: 34px;
}

.knowledgeListRefresh {
  height: 100%;
  line-height: 98px;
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

.knowledgeListPower {
  height: 100%;
  line-height: 100px;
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
.el-link + .el-link {
  margin-left: 8px;
}
::v-deep .el-link--inner {
  display: flex;
  flex-flow: row nowrap;
  justify-content: center;
  align-items: center;
}
</style>
