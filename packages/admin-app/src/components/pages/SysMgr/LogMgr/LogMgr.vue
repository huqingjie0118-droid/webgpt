<!--
 * @description:
 * @author: 王磊
 * @date: 2020-10-15 14:51
 -->
<template>
  <div class="main"
       :style="{
      height: screenHeight - 40 + 'px',
    }">
    <base-layout width="100%"
                 height="100%"
                 :top-height="topHeight"
                 :layout-config="layoutConfig">
      <!--<template v-slot:top>-->
      <!--  <div class="component-wrapper">-->
      <!--    <search-form :columns="searchColumns" @search="search"></search-form>-->
      <!--  </div>-->
      <!--</template>-->
      <template v-slot:center>
        <div style="width: 100%; height: 100%">
          <base-table-refactor border
                               :show-toolbar="false"
                               table-title="日志列表"
                               ref="table"
                               :data="tableData"
                               showSelection
                               show-index
                               rowToolsWidth="200px"
                               :columns="columns"
                               :search-columns="searchColumns"
                               :page="page"
                               modColumnName="methodName"
                               @onLoad="onLoad"
                               @exportData="exportData"
                               @delData="deleteRow"
                               @handleSelectionChange="handleSelectionChange"
                               :pageSizes="pageSizes"
                               :showToolbar="true">
            <template slot="tableHead">
              <el-progress v-if="!isNaN(thresholdRatio)"
                           :percentage="thresholdRatio"
                           :stroke-width="20"
                           :color="customColors"
                           style="width: 150px; display: flex; margin-right: 10px" />
              阈值:
              <el-input type="text"
                        v-model="threshold"
                        style="width: 100px"
                        @change="changeThreshold" />
              <el-button type="primary"
                         @click.stop="exportLog">
                日志导出
              </el-button>
              <el-button type="primary"
                         @click="statisticsOpen">
                日志统计
              </el-button>
              <!-- <el-button type="primary" @click="exportLogAuditReport">
                日志审计报告
              </el-button> -->
            </template>
            <template slot="extendBtns"
                      slot-scope="scope">
              <el-button class="mx-1"
                         icon="el-icon-search"
                         type="text"
                         size="small"
                         @click.stop="detail(scope.row.id)">
                详情
              </el-button>
              <el-button class="mx-1"
                         icon="el-icon-share"
                         size="small"
                         type="text"
                         @click.stop="optionDetail(scope.row.id)">
                客体详情
              </el-button>
            </template>
            <template slot="action_module-column"
                      slot-scope="scope">
              {{ actionModuleMapping[scope.row.action_module] || scope.row.action_module || "-" }}
            </template>
            <template slot="action_name-column"
                      slot-scope="scope">
              {{ actionNameMapping[scope.row.action_name] || scope.row.action_name || "-" }}
            </template>
            <template slot="log_name-column"
                      slot-scope="scope">
              {{ logTypeMap[scope.row.log_type] || scope.row.log_name || "-" }}
            </template>
            <template slot="resourceGrade-column"
                      slot-scope="scope">
              {{ gradeOptions[scope.row.resourceGrade] || "-" }}
            </template>
            <template slot="action_result-column"
                      slot-scope="scope">
              {{ type[scope.row.action_result] || "-" }}
            </template>
          </base-table-refactor>
        </div>
      </template>
    </base-layout>
    <base-dialog title="日志详情"
                 ref="dialog"
                 @close="close"
                 height="400px"
                 :show-footer="false">
      <div class="dialog_content">
        <BaseForm :columns="formColumns"
                  :disabled="disabled"
                  :form-data="form"
                  ref="form"></BaseForm>
      </div>
    </base-dialog>
    <base-dialog title="近一个月日志统计"
                 ref="statisticsDialog"
                 @close="statisticsClose"
                 width="80%"
                 height="440px"
                 :show-footer="false">
      <div class="dialog_content">
        <div id="myChart"
             ref="myChart"></div>
      </div>
    </base-dialog>
    <base-dialog title="日志导出"
                 ref="logExportDialog"
                 @close="logExportClose"
                 height="90px"
                 @save="exportLog">
      <div class="dialog_content">
        <el-form @submit.native.prevent
                 ref="logExportForm"
                 :rules="rules"
                 :model="logExportForm">
          <el-form-item label="操作时间"
                        prop="time">
            <el-date-picker style="width: calc(100% - 120px)"
                            v-model="logExportForm.time"
                            type="daterange"
                            format="yyyy-MM-dd HH:mm:ss"
                            valueFormat="yyyy-MM-dd HH:mm:ss"
                            range-separator="至"
                            start-placeholder="开始日期"
                            end-placeholder="结束日期">
            </el-date-picker>
          </el-form-item>
        </el-form>
      </div>
    </base-dialog>
    <log-detail-principal-part ref="logDetailPrincipalPart"></log-detail-principal-part>
  </div>
</template>

<script>
import BaseForm from "@/components/common/BaseForm";
import BaseLayout from "@/components/common/BaseLayout";
import BaseTable from "@/components/common/BaseTable";
import BaseTableRefactor from "@/components/common/BaseTableRefactor";
import SearchForm from "@/components/pages/Common/SearchForm/SearchForm";
import LogDetailPrincipalPart from "@/components/pages/SysMgr/LogMgr/LogDetailPrincipalPart";

import {
  deleteIds,
  exportFile,
  exportLogAuditReport,
  getActionName,
  getActionNameMapping,
  getActionModuleMapping,
  getDetail,
  getList,
  getThreshold,
  setThreshold,
  statisticsLogs,
} from "@shared/api/System/LogMgr";
import { allowResourceGrades } from "@shared/api/System/Secrecy";
import { removePropertyOfNull } from "@shared/utils/util";
import { validatenull } from "@shared/utils/validate";

export default {
  name: "LogMgr",
  components: {
    LogDetailPrincipalPart,
    BaseTableRefactor,
    SearchForm,
    BaseForm,
    BaseTable,
    BaseLayout,
  },
  watch: {
    threshold: {
      handler (val) {
        this.thresholdRatio = parseFloat(
          ((Number(this.totalLogsCount) / Number(val)) * 100).toFixed(0)
        );
      },
    },
  },
  data () {
    return {
      rules: {
        time: [{ required: true, message: "请选择日期", trigger: "change" }],
      },
      gradeOptions: {},
      topHeight: 250,
      pageSizes: [25, 50, 75, 100],
      page: {
        pageSize: 25,
        currentPage: 1,
        totalSize: 0,
      },
      tableData: [],
      dialogVisible: false,
      disabled: false,
      multipleSelection: [],
      columns: [
        {
          label: "操作人",
          prop: "creator",
          width: 200,
        },
        {
          label: "操作时间",
          prop: "created_time",
          width: 200,
          formatter: (row, column, cellValue) => {
            return cellValue || "-";
          },
        },
        {
          label: "操作人IP",
          prop: "ip",
          width: 140,
        },
        {
          label: "模块",
          prop: "action_module",
        },
        {
          label: "详细描述",
          prop: "description",
          formatter: (row, column, cellValue) => {
            return cellValue || "-";
          },
        },
        {
          label: "操作类型",
          prop: "action_name",
          width: 100,
        },
        {
          label: "操作级别",
          prop: "log_name",
          width: 100,
        },
        {
          label: "操作结果",
          prop: "action_result",
          width: 100,
        },
      ],
      statisticsColumns: [
        {
          label: "日志条数",
          prop: "logsCount",
        },
        {
          label: "创建时间",
          prop: "createDate",
        },
      ],
      layoutConfig: {
        value: "wrapper",
        layout: "col",
        items: [
          {
            value: "center",
          },
        ],
      },
      searchColumns: [
        {
          text: "操作时间",
          sColumnName: "createdTime",
          className: "DateTimeRange",
          isRequired: true,
          dateFmt: "yyyy-MM-dd HH:mm:ss",
        },
        {
          text: "部门名称",
          sColumnName: "group_id",
          className: "DeptTreeSelect",
          isRequired: true,
        },
        {
          text: "描述",
          sColumnName: "description",
          className: "TextColumnDesc",
        },
        {
          text: "操作人",
          sColumnName: "creator_full_name",
          className: "SimpleColumnDesc",
        },
        {
          text: "操作人IP",
          sColumnName: "ip",
          className: "SimpleColumnDesc",
        },
        {
          text: "操作类型",
          sColumnName: "action_name",
          className: "SingleEnumColumnDesc",
          aryOptions: {},
        },
        {
          text: "日志级别",
          sColumnName: "log_type",
          className: "SingleEnumColumnDesc",
          aryOptions: {
            10: "信息",
            20: "告警",
            30: "重大违规",
          },
        },
        {
          text: "模块",
          sColumnName: "action_module",
          className: "DicColumn",
          dicConfig: {
            label: "label",
            value: "value",
            selectOptions: [],
          },
          eloptions: { clearable: true },
        },
      ],
      form: {},
      formColumns: [
        {
          text: "操作人",
          sColumnName: "creator",
          className: "SimpleColumnDesc",
          isRequired: false,
        },
        {
          text: "最近操作人",
          sColumnName: "last_operator",
          className: "SimpleColumnDesc",
          isRequired: false,
        },
        {
          text: "操作名称",
          sColumnName: "action_name",
          className: "SimpleColumnDesc",
          isRequired: false,
        },
        {
          text: "模块",
          sColumnName: "action_module",
          className: "DicColumn",
          dicConfig: {
            label: "label",
            value: "value",
            selectOptions: [],
          },
          eloptions: { clearable: true },
        },
        {
          text: "操作浏览器",
          sColumnName: "user_agent",  // 修正为 user_agent
          className: "SimpleColumnDesc",
          isRequired: false,
        },
        {
          text: "操作位置",
          sColumnName: "location",
          className: "SimpleColumnDesc",
          isRequired: false,
        },
        {
          text: "详细描述",
          sColumnName: "description",
          className: "TextColumnDesc",
          isRequired: false,
        },
      ],
      queryForm: {},
      screenHeight: 0,
      customColors: [
        { color: "#347efe", percentage: 50 },
        { color: "#ffaf14", percentage: 80 },
        { color: "#f14958", percentage: 100 },
      ],
      threshold: 0,
      thresholdRatio: 0,
      logExportForm: {
        time: "",
      },
      type: {
        1: "成功",
        0: "失败",
      },
      logTypeMap: {
        "10": "信息",
        "20": "告警",
        "30": "重大违规",
      },
      // 动态从后端加载的映射数据
      actionNameMapping: {},
      actionModuleMapping: {},
      totalLogsCount: 0,
      // 类型和数目
      taskType: [],
      taskCount: [],
    };
  },
  mounted () {
    this.$nextTick(() => {
      this.rerender();
      this.statistics();
      window.addEventListener("resize", this.rerender);
    });
  },
  beforeDestroy () {
    window.removeEventListener("resize", this.rerender);
  },
  methods: {
    // 客体操作对象
    async optionDetail (id) {
      const detail = await this.getLogDetail(id);
      this.$refs.logDetailPrincipalPart.openDialog(detail);
    },
    getLogDetail (id) {
      return getDetail(id).then(({ data }) => {
        if (data.success) {
          return data.results;
        }
      });
    },
    rerender () {
      this.screenHeight = window.innerHeight;
    },
    close () {
      this.$refs.dialog.destroy();
    },
    statisticsClose () {
      this.$refs.statisticsDialog.destroy();
    },
    logExportClose () {
      this.logExportForm.time = "";
      this.$refs.logExportDialog.loadingState();
      this.$refs.logExportDialog.destroy();
    },
    open () {
      this.$refs.dialog.open();
    },
    formatter (row, column) {
      console.log("row", row);
      return null;
    },
    detail (id) {
      getDetail(id).then((res) => {
        const { data } = res;
        if (data.success) {
          this.form = data.results;
          this.disabled = true;
          this.open();
        }
      });
    },
    onLoad (page, queryForm) {
      let query = {};
      if (!validatenull(queryForm)) {
        query = removePropertyOfNull(this._.cloneDeep(queryForm));
      }
      if (
        !validatenull(query.createdTime) &&
        query.createdTime instanceof Array
      ) {
        query["start_time"] = query.createdTime[0];
        query["end_time"] = query.createdTime[1];
        delete query.createdTime;
      }
      this.queryForm = query;
      getList(page.currentPage, page.pageSize, query).then((res) => {
        const { data } = res;
        if (data.success) {
          this.page = page;
          // Backend returns LogListResponse object with items array
          this.tableData = data.results.items || [];
          this.page.totalSize = data.results.total || 0;
        }
      });
    },
    exportData () { },
    deleteRow (id) {
      deleteIds(id).then((res) => {
        if (res.data.success) {
          this.$message({
            type: "success",
            message: "删除成功",
          });
        }
        this.onLoad(this.page, this.queryForm);
      });
    },
    handleSelectionChange (val) {
      console.log("val", val);
      this.multipleSelection = val;
    },
    exportLog () {
      let reqForm = removePropertyOfNull(
        this._.cloneDeep(this.$refs.table.$refs.form.formData)
      );
      reqForm.start_time = (reqForm.createdTime || [])[0];
      reqForm.end_time = (reqForm.createdTime || [])[1];
      if (reqForm.createdTime) {
        delete reqForm.createdTime;
      }

      exportFile(reqForm).then((res) => {
        let data = res.data;
        const url = this.genUrl(data, {});
        const a = document.createElement("a");
        a.href = url;
        a.download = "系统操作日志.csv";
        a.click();
        window.URL.revokeObjectURL(url);
      });
    },
    genUrl (encoded, options) {
      const dataBlob = new Blob([`\ufeff${encoded}`], {
        type: "text/plain;charset=utf-8",
      }); // 返回的格式
      return window.URL.createObjectURL(dataBlob);
    },
    statisticsOpen () {
      // 清空之前的数据，避免累积
      this.taskType = [];
      this.taskCount = [];

      this.$refs.statisticsDialog.open();

      // 重新加载统计数据
      statisticsLogs("", "MONTHS").then(({ data }) => {
        console.log("统计数据", data);
        const dayResults = data.results.day_statistic_results || data.results.dayStatisticResults || [];

        dayResults.forEach((item) => {
          this.taskType.push(item.create_date || item.createDate);
          this.taskCount.push(item.logs_count || item.logsCount);
        });

        // 数据加载完成后绘制图表
        this.$nextTick(() => {
          this.drawLine();
        });
      });
    },
    logExportOpen () {
      this.$refs.logExportDialog.open();
    },
    statistics () {
      statisticsLogs("", "MONTHS").then(({ data }) => {
        console.log("data", data);
        // Backend returns snake_case: day_statistic_results and total_logs_count
        const dayResults = data.results.day_statistic_results || data.results.dayStatisticResults || [];
        dayResults.forEach((item) => {
          this.taskType.push(item.create_date || item.createDate);
          this.taskCount.push(item.logs_count || item.logsCount);
        });
        this.totalLogsCount = data.results.total_logs_count || data.results.totalLogsCount || 0;
        this.$nextTick(() => {
          this.getThreshold();
        });
      });
    },
    getThreshold () {
      getThreshold("total_log_limit").then(({ data }) => {
        // Backend returns snake_case: threshold_value and current_count
        this.threshold = data.results.threshold_value || data.results.thresholdValue;

        // ✅ 修复：使用后端返回的 current_count，而不是统计接口的 total_logs_count
        // current_count 是实时统计的日志数量，会自动更新
        const currentCount = data.results.current_count !== undefined
          ? data.results.current_count
          : (data.results.currentCount || 0);

        // 优先使用阈值接口返回的 current_count（更准确）
        // 只有当 current_count 不存在时才保留统计接口的 total_logs_count
        this.totalLogsCount = currentCount;

        this.thresholdRatio = parseFloat(
          (
            (Number(this.totalLogsCount) / Number(this.threshold)) *
            100
          ).toFixed(0)
        );
      });
    },
    changeThreshold () {
      const reqForm = {
        name: "存储空间阈值",
        // Backend expects snake_case: threshold_code, threshold_value
        threshold_code: "total_log_limit",
        threshold_value: this.threshold,
      };
      setThreshold(reqForm).then(({ data }) => {
        if (data.success) {
          return this.$message.success("修改阈值成功");
        }
      });
    },
    drawLine () {
      // 基于准备好的dom，初始化echarts实例
      let myChart = this.$echarts.init(this.$refs.myChart);
      // 绘制图表
      myChart.setOption(
        {
          tooltip: {},
          xAxis: {
            data: this.taskType,
          },
          yAxis: {
            minInterval: 1,
          },
          series: [
            {
              itemStyle: {
                // ✅ ECharts 4.0+ 直接在 itemStyle 下配置，移除 normal 层级
                color: function (params) {
                  let colorList = [
                    "#21bf72",
                    "#ffaf14",
                    "#EE5873",
                    "#f14958",
                  ];
                  let index = params.dataIndex % colorList.length;
                  return colorList[index];
                },
              },
              name: "数量",
              type: "bar",
              data: this.taskCount,
            },
          ],
        },
        // 是否不跟之前设置的 option 进行合并。
        {
          notMerge: true,
        }
      );
      window.addEventListener("resize", () => {
        myChart.resize();
      });
    },
    getActionName () {
      getActionNameMapping().then(({ data }) => {
        if (data.success) {
          // 使用从后端获取的映射数据
          const mapping = data.results || {};
          // 更新搜索条件的操作类型下拉选项
          this.searchColumns.forEach((i) => {
            if (i.sColumnName === "action_name") {
              i.aryOptions = mapping;
            }
          });
        }
      });
    },
    getResourceGrades () {
      allowResourceGrades().then(({ data }) => {
        if (data.success) {
          (data.results || []).forEach((i) => {
            this.gradeOptions[i.code] = i.text;
          });
        }
      });
    },
    exportLogAuditReport () {
      exportLogAuditReport().then((res) => {
        let fileUrl = window.URL.createObjectURL(
          new File([res.data], res.filename)
        );
        const link = document.createElement("a");
        link.href = fileUrl;
        link.setAttribute("download", res.filename);
        document.body.appendChild(link);
        link.click();
        link.remove();
      });
    },
    /**
     * 加载操作名称和模块的映射数据
     * 从后端API动态获取，而非硬编码
     */
    async loadActionMappings() {
      try {
        // 并行加载两个映射
        const [nameResponse, moduleResponse] = await Promise.all([
          getActionNameMapping(),
          getActionModuleMapping()
        ]);

        // 设置操作名称映射
        if (nameResponse.data.success) {
          this.actionNameMapping = nameResponse.data.results || {};
        } else {
          console.warn("加载操作名称映射失败:", nameResponse.data.message);
          this.$message.warning("无法加载操作类型映射，将显示原始值");
        }

        // 设置模块名称映射
        if (moduleResponse.data.success) {
          this.actionModuleMapping = moduleResponse.data.results || {};
        } else {
          console.warn("加载模块名称映射失败:", moduleResponse.data.message);
          this.$message.warning("无法加载模块映射，将显示原始值");
        }

        // 映射数据加载完成后，构建模块下拉选项
        this.$nextTick(() => {
          this.buildModuleOptions();
        });
      } catch (error) {
        console.error("加载映射数据失败:", error);
        this.$message.error("加载映射数据失败，部分字段可能显示为原始值");
      }
    },
    /**
     * 构建模块下拉选项
     * 基于动态加载的 actionModuleMapping
     */
    buildModuleOptions() {
      const options = [];
      Object.keys(this.actionModuleMapping || {}).forEach((key) => {
        options.push({
          label: this.actionModuleMapping[key],
          value: key,
        });
      });

      // 更新搜索条件和表单配置
      if (this.searchColumns[8]) {
        this.searchColumns[8].dicConfig.selectOptions = options;
      }
      if (this.formColumns[3]) {
        this.formColumns[3].dicConfig.selectOptions = options;
      }
    },
  },
  created () {
    // 加载映射数据
    this.loadActionMappings();

    this.getResourceGrades();
    this.getActionName();
    this.onLoad(this.page);
  },
};
</script>

<style scoped lang="scss">
.main {
  padding: 16px;
}

#myChart {
  width: 100%;
  height: 380px;
  text-align: center;
}
</style>
