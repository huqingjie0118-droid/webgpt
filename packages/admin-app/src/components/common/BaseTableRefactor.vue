<!--
 * @description:
 * @author: 王磊
 * @date: 2020-09-25 16:40
 -->
 <template>
  <div ref="main"
       class="table_main">
    <div ref="header"
         style="width: 100%;border-bottom: 1px solid #d2d7de">
      <div class="table_header"
           v-if="needHeader">
        <div class="table_header_title">
          <slot name="tableTitleSlot">
            {{ tableTitle }}
          </slot>
        </div>
        <div class="table-header-toolbar">
          <template v-if="showToolbar">
            <slot name="tableHead"
                  v-bind="{ ids: ids }">
              <el-button style="margin-left: 8px"
                         type="primary"
                         size="small"
                         @click="add"
                         v-if="showAdd">{{ addBtnName }}
              </el-button>
              <!-- <el-popconfirm title="确认删除？" @confirm="batchDelete(ids, false)" v-if="showDelete"> -->
              <el-button slot="reference"
                         type="danger"
                         size="small"
                         @click="batchDeleteMultiple(ids, false)"
                         v-if="showDelete">
                {{ batchDelBtnName }}
              </el-button>
              <!-- </el-popconfirm> -->
            </slot>
          </template>
          <template v-if="bindSearchColumns.length > 0">
            <el-tooltip class="item"
                        effect="dark"
                        content="查询"
                        placement="top-start">
              <el-button size="medium"
                         type="default"
                         icon="el-icon-search"
                         plain
                         circle
                         @click="search"></el-button>
            </el-tooltip>
          </template>
          <template v-if="showRefresh">
            <el-tooltip class="item"
                        effect="dark"
                        content="刷新"
                        placement="top-start">
              <el-button size="medium"
                         icon="el-icon-refresh-left"
                         plain
                         circle
                         @click="refresh"></el-button>
            </el-tooltip>
          </template>
          <!--<el-tooltip-->
          <!--  class="item"-->
          <!--  effect="dark"-->
          <!--  content="更多查询条件"-->
          <!--  placement="top-start"-->
          <!--&gt;-->
          <!--  <el-button-->
          <!--    size="medium"-->
          <!--    icon="el-icon-s-operation"-->
          <!--    plain-->
          <!--    circle-->
          <!--    @click="moreSearchConditions"-->
          <!--  ></el-button>-->
          <!--</el-tooltip>-->
        </div>
      </div>
      <div class="table-search"
           v-if="bindSearchColumns.length > 0">
        <div style="height: 100%;width: 100%;">
          <slot name="searchForm">
            <search-form-for-table @submit.native.prevent="!isEnterSearch"
                                   :columns="bindSearchColumns"
                                   v-model="form"
                                   ref="form"
                                   @search="isEnterSearch ? search() : ''"
                                   @rerenderTable="rerenderTable"></search-form-for-table>
          </slot>
        </div>
      </div>
    </div>
    <div class="table_content"
         ref="tableBody"
         :style="{
      height: calcTableBodyHeight,
    }">
      <el-table :max-height="tableMaxHeight"
                v-loading="tableLoading"
                ref="table"
                v-bind="$attrs"
                fit
                border
                stripe
                :empty-text="emptyText"
                highlight-current-row
                default-expand-all
                v-on="$listeners"
                size="medium"
                :row-key="config.rowKey"
                @selection-change="handleSelectionChange"
                @row-click="handleRowClick"
                @sort-change="tableSortChange"
                @header-dragend="headerDragend"
                :header-cell-class-name="handleHeaderClass">
        <el-table-column v-if="showSelection && computedColumns.length > 0 && multiple"
                         type="selection"
                         width="55"
                         align="center"
                         fixed="left"
                         :selectable="selectable">
        </el-table-column>
        <el-table-column v-if="showSelection && computedColumns.length > 0 && !multiple"
                         width="46"
                         align="center"
                         fixed="left"
                         style="padding-right: 0 !important;">
          <template slot-scope="scope">
            <el-radio :label="scope.row[config.rowKey]"
                      v-model="radioId"
                      style="margin-bottom: 0"
                      @click.native="radioClick(scope.row)">
              &nbsp;
            </el-radio>
          </template>
        </el-table-column>
        <el-table-column v-if="showIndex && computedColumns.length > 0"
                         label="序号"
                         type="index"
                         width="64"
                         align="left"
                         fixed="left">
          <template slot-scope="{ $index }">{{
            $index +
            1 +
            ((componentPage || page || {}).pageSize || 0) *
            (((componentPage || page || {}).currentPage || 1) - 1)
          }}</template>
        </el-table-column>
        <!--          :width="column.width===undefined||columns.width===''?'100':column.width"-->
        <!--          :render-header="labelHead"-->
        <template v-for="column of computedColumns">
          <el-table-column v-if="!column.hidden"
                           :key="column[config.prop] + column[config.label]"
                           :label="column[config.label]"
                           :prop="column[config.prop]"
                           :align="column.align ? column.align : 'left'"
                           :show-overflow-tooltip="column.noShowTooltip ? false : true"
                           :sortable="column.sortable ? 'custom' : false"
                           :min-width="column.minWidth === undefined ? 180 : column.minWidth"
                           :width="column.width ? column.width : ''">
            <template slot-scope="scope">
              <slot :name="getSlotName(column)"
                    v-bind="{
                row: scope.row,
                $index: scope.$index,
                column,
                value: scope.row[column[config.prop]],
              }">
                <render-content :option="{
                  render: column.render,
                  scope: scope,
                  column: column,
                  config: config,
                  value: scope.row[column[config.prop]],
                }">
                </render-content>
              </slot>
            </template>
          </el-table-column>
        </template>
        <el-table-column label="操作"
                         :width="rowToolsWidth"
                         align="left"
                         fixed="right"
                         v-if="showRowTool && computedColumns.length > 0">
          <template slot-scope="scope">
            <slot name="extendBtns"
                  v-bind="{ row: scope.row, $index: scope.$index }">
              <el-button v-if="showView"
                         icon="el-icon-search"
                         type="text"
                         size="small"
                         @click.stop="viewAndEdit('view', scope.row.id)">
                查看
              </el-button>
              <el-button v-if="showEdit"
                         :disabled="scope.row.system === 'true'"
                         type="text"
                         size="small"
                         @click.stop="viewAndEdit('edit', scope.row.id)">
                <i class="iconfont icon_bianji2"
                   style="font-size: 16px"></i>
                <span style="margin-left: 5px;font-size: 14px">编辑</span>
              </el-button>
              <el-button v-if="showRowDelete"
                         :disabled="scope.row.system === 'true'"
                         type="text"
                         size="small"
                         icon="el-icon-delete"
                         @click.stop="batchDelete(scope.row.id, true)">
                删除
              </el-button>
            </slot>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <div class="pagination"
         ref="pagination">
      <el-pagination v-if="showPagination"
                     @size-change="handleSizeChange"
                     @current-change="handleCurrentChange"
                     :current-page.sync="componentPage.currentPage"
                     :page-sizes="pageSizes"
                     :page-size="componentPage.pageSize"
                     medium
                     background
                     layout="prev, pager, next, jumper, ->, total, sizes"
                     :total="componentPage.totalSize">
        <!--            <slot>-->
        <!--              <div class="pagination-slot"></div>-->
        <!--            </slot>-->
      </el-pagination>
    </div>
    <el-drawer title="列显隐"
               :visible.sync="drawer"
               size="50%"
               :append-to-body="true">
      <el-transfer style="width: 100%;height: 100%"
                   filterable
                   :titles="['显示', '隐藏']"
                   :filter-method="filterMethod"
                   filter-placeholder="请输入列名称"
                   v-model="transferValue"
                   :props="trabsferProps"
                   :data="transferColumn">
      </el-transfer>
    </el-drawer>
  </div>
</template>

<script>
// import { customTpl } from '@/components/customTpl';
import SearchFormForTable from '@/components/pages/Common/SearchForm/SearchFormForTable';
import { validatenull } from '@shared/utils/validate';
import { mapGetters } from 'vuex';

const RenderContent = {
  props: {
    option: Object,
  },
  render (h) {
    if (this.option.render) {
      return this.option.render(h, this.option.scope, this.option.value);
    }
    const { row, $index } = this.option.scope;
    const { column } = this.option;
    const { config } = this.option;
    const property = column[config.prop];
    let value = row[property];
    if (column && column.formatter) {
      return h('span', column.formatter(row, column, value, $index));
    }
    if (column.type === 'index') {
      value = $index + 1;
    }
    if (!value && value !== 0) {
      value = '-';
    }
    return h('span', value);
  },
};
export default {
  name: 'BaseTableRefactor',
  components: {
    SearchFormForTable,
    RenderContent,
  },
  props: {
    showDrawer: {
      type: Boolean,
      default: false,
    },
    rowToolsWidth: {
      type: String,
      default: '250px',
    },
    columns: {
      type: Array,
      default: () => [],
    },
    operateColumn: {
      type: Array,
      default: () => [],
    },
    toolButton: {
      type: Array,
      default: () => [],
    },
    showSelection: {
      type: Boolean,
      default: false,
    },
    showIndex: {
      type: Boolean,
      default: false,
    },
    showRowTool: {
      type: Boolean,
      default: true,
    },
    showToolbar: {
      type: Boolean,
      default: true,
    },
    showAdd: {
      type: Boolean,
      default: true,
    },
    showDelete: {
      type: Boolean,
      default: true,
    },
    showRowDelete: {
      type: Boolean,
      default: true,
    },
    showEdit: {
      type: Boolean,
      default: true,
    },
    showView: {
      type: Boolean,
      default: true,
    },
    tableTitle: {
      type: String,
      default: '',
    },
    page: {
      type: Object,
      default: () => ({}),
    },
    pageSizes: {
      type: Array,
      default: () => [25, 30, 40, 50],
    },
    positionStyle: {
      type: Object,
      default: () => ({}),
    },
    columnConfig: {
      type: Object,
      default: () => ({}),
    },
    // 是否支持多选
    multiple: {
      type: Boolean,
      default: true,
    },
    customRefreshGrid: {
      type: Function,
    },
    modelGrid: {
      type: Object,
      default: () => ({}),
    },
    /**
     * 多选时 该选项能否被选中*(return false 不可选)
     */
    selectable: {
      type: Function,
    },
    searchColumns: {
      type: Array,
      default: () => [],
    },
    addBtnName: {
      type: String,
      default: () => {
        return '新增';
      },
    },
    batchDelBtnName: {
      type: String,
      default: () => {
        return '批量删除';
      },
    },
    showRefresh: {
      type: Boolean,
      default: true,
    },
    needHeader: {
      type: Boolean,
      default: true,
    },
    outerHeight: {
      type: String,
      default: '',
    },
    // 是否支持回车查询
    isEnterSearch: {
      type: Boolean,
      default: false,
    },
  },
  data () {
    return {
      form: {},
      showSearchColumns: [],
      bindSearchColumns: [],
      searchValue: [],
      radioId: '',
      loading: false,
      emptyText: '暂无数据',
      row: {},
      transferValue: [],
      drawer: false,
      transferColumn: [],
      json_data: [],
      componentPage: {
        pageSize: 25,
        currentPage: 1,
        totalSize: 0,
      },
      selectionList: [],
      showSearchForm: true,
      showPagination: true,
      computedColumns: [],
      myPosition: {},
      headerHeight: 0,
      pageHeight: 0,
      tableMaxHeight: '100%',
      sortableList: [],
    };
  },
  computed: {
    ...mapGetters(['tableLoading']),
    ids () {
      let ids = [];
      this.selectionList.forEach(ele => {
        ids.push(ele[this.config.rowKey]);
      });
      return ids.join(',');
    },
    config () {
      let config = {
        label: 'label',
        prop: 'prop',
        rowKey: 'id',
      };
      return Object.assign(config, this.columnConfig);
    },
    trabsferProps () {
      return {
        key: this.config.prop,
        label: this.config.label,
      };
    },
    calcTableBodyHeight () {
      return `calc(100% - ${this.headerHeight + this.pageHeight + 16}px)`;
    },
  },
  async created () {
    this.myPosition = this.positionStyle;
    this.initPageShow();
    // this.columns
    //   .filter(i => i.tplGroup)
    //   .forEach(col => {
    //     const tplMap = {};
    //     customTpl[col.tplGroup].forEach(i => (tplMap[i.component] = i.name));
    //     col.render = (h, scope, value) => {
    //       if (!value) return h('span', '-');
    //       return h(
    //         'div',
    //         {
    //           style: {
    //             display: 'flex',
    //             justifyContent: 'space-between',
    //             alignItems: 'center',
    //           },
    //         },
    //         [
    //           h('span', { style: { marginRight: '20px' } }, tplMap[value]),
    //           h(
    //             'el-tag',
    //             { props: { size: 'mini', effect: 'plain', type: 'gray' } },
    //             value,
    //           ),
    //         ],
    //       );
    //     };
    //   });
    await this.echoGrade(this.columns);
    this.transferColumn = this.computedColumns = this.columns;
  },
  watch: {
    page: {
      handler (newValue, oldValue) {
        this.componentPage = this.initPage(newValue);
      },
      deep: true,
    },
    columns: {
      async handler (newValue, oldValue) {
        // this.columns
        //   .filter(i => i.tplGroup)
        //   .forEach(col => {
        //     const tplMap = {};
        //     customTpl[col.tplGroup].forEach(
        //       i => (tplMap[i.component] = i.name),
        //     );
        //     col.render = (h, scope, value) => {
        //       if (!value) return h('span', '-');
        //       return h(
        //         'div',
        //         {
        //           style: {
        //             display: 'flex',
        //             justifyContent: 'space-between',
        //             alignItems: 'center',
        //           },
        //         },
        //         [
        //           h('span', { style: { marginRight: '20px' } }, tplMap[value]),
        //           h(
        //             'el-tag',
        //             { props: { size: 'mini', effect: 'plain', type: 'gray' } },
        //             value,
        //           ),
        //         ],
        //       );
        //     };
        //   });
        await this.echoGrade(this.columns);
        this.computedColumns = newValue;
      },
      deep: true,
    },
    transferValue: {
      handler (val) {
        this.hideColumn(val);
      },
      deep: true,
    },
    searchColumns: {
      handler (val) {
        this.bindSearchColumns = val;
      },
      deep: true,
      immediate: true,
    },
    // '$attrs.data': {
    //   handler (val) {
    //     if (val instanceof Array) {
    //       this.loading = false
    //     } else {
    //       this.loading = false
    //       this.emptyText = 'error: 请求错误'
    //     }
    //     console.log('监听data改变:', val)
    //   },
    //   deep: true,
    // },
  },
  mounted () {
    this.$nextTick(() => {
      this.rerenderTable();
      window.addEventListener('resize', this.rerenderTable);
    });
  },
  beforeDestroy () {
    window.removeEventListener('resize', this.rerenderTable);
  },
  methods: {
    async getResourceGrades () {
      const resourceGrades = await this.$api.secercy.getAllResourceGrade()
        .then(({ data }) => {
          if (data.success) {
            return data.results;
          }
        });
      return resourceGrades;
    },
    async echoGrade (column) {
      if (!column) return;
      let col = column.filter(i => i.isResourceGrades);
      if (!col.length) return;
      // 先获取密级
      const resourceGrades = (await this.getResourceGrades()) || [];
      col.forEach(col => {
        col.render = function (h, scope, value) {
          let retVal = [];
          if (!validatenull(value)) {
            value = value.split(',');
            resourceGrades.forEach(grades => {
              if (value.includes(grades.code)) {
                retVal.push(grades.text);
              }
            });
          }
          return h('span', retVal.join(','));
        };
      });
    },
    /**
     * 重新渲染table高度
     */
    rerenderTable () {
      this.headerHeight = this.$refs.header.offsetHeight;
      this.pageHeight = this.$refs.pagination.offsetHeight;
      this.$nextTick(() => {
        if (this.$refs.tableBody) {
          let tableBodyHeight = this.$refs.tableBody.clientHeight;
          // 如果父级没有给高度，默认 max-height 为 100%
          this.tableMaxHeight =
            tableBodyHeight <= 0 ? '100%' : tableBodyHeight + 'px';
          // console.log('tableMaxHeight:', this.tableMaxHeight);
        }
      });
    },
    radioClick (id) {
      this.$refs.table.clearSelection();
      this.$refs.table.toggleRowSelection(id, true);
    },
    initPage (value) {
      return Object.assign({}, this.componentPage, value);
    },
    initPageShow () {
      if (validatenull(this.page) || this.page.pageSize === 0) {
        this.showPagination = false;
      } else {
        this.componentPage = this.initPage(this.page);
      }
    },
    getSlotName (column) {
      if (typeof column.render === 'string') {
        return column.render;
      }
      return `${column[this.config.prop]}-column`;
    },
    toggleRowSelection (row) {
      this.$refs.table.toggleRowSelection(row);
    },
    handleSizeChange (val) {
      this.componentPage.pageSize = val;
      this.onLoad();
      this.$emit('pageChange', this.componentPage);
    },
    handleCurrentChange (val) {
      this.componentPage.currentPage = val;
      this.onLoad();
      this.$emit('pageChange', this.componentPage);
    },
    handleSelectionChange (val) {
      if (!this.multiple) {
        if (val.length > 1) {
          this.$refs.table.clearSelection();
          this.$refs.table.toggleRowSelection(val.pop());
        } else if (val.length === 1 || val.length === 0) {
          this.radioId = val.length ? val[0][this.config.rowKey] : '';
          this.$emit('handleSelectionChange', val);
        }
      } else {
        this.$emit('handleSelectionChange', val);
      }
      this.selectionList = val;
    },
    handleRowClick (row, column, event) {
      if (this.multiple) {
        this.$refs.table.toggleRowSelection(row);
      } else {
        this.$refs.table.toggleRowSelection(row, true);
      }
      this.$emit('handleRowClick', row, column);
    },
    clearSelection () {
      this.$refs.table.clearSelection();
    },
    exportData () {
      this.$emit('exportData');
      this.$message.info('导出数据成功');
    },
    add () {
      this.$emit('addData');
    },
    // 单个删除
    batchDelete (params, status) {
      if (validatenull(params)) {
        this.$message.error('请至少选择一条数据');
        return;
      }
      this.$emit('delData', params, status);
    },
    // 多个删除
    batchDeleteMultiple (params, status) {
      if (validatenull(params)) {
        this.$message.error('请至少选择一条数据');
        return;
      }
      this.$confirm('此操作将删除选中的记录, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }).then(() => {
        this.$emit('delData', params, status);
      });
    },
    viewAndEdit (type, id) {
      this.$emit('viewAndEdit', type, id);
    },
    handleHeaderClass ({ column }) {
      column.order = column.multiOrder;
    },
    handleOrderChange (orderColumn, orderState) {
      let result = this.sortableList.find(e => e.orderColumn === orderColumn);
      if (result) {
        result.orderState = orderState;
      } else {
        this.sortableList.push({
          orderColumn: orderColumn,
          orderState: orderState,
        });
      }
      // 调接口查询，在传参的时候把ordersList进行处理成后端想要的格式
    },
    tableSortChange ({ column }) {
      if (!column.multiOrder) {
        column.multiOrder = 'descending';
      } else if (column.multiOrder === 'descending') {
        column.multiOrder = 'ascending';
      } else {
        column.multiOrder = '';
      }
      this.handleOrderChange(column.property, column.multiOrder);

      let sorts = this._.cloneDeep(this.sortableList);

      if (!validatenull(sorts)) {
        sorts = sorts
          .filter(i => !validatenull(i.orderState))
          .map(i => {
            let direction = 'ASC';
            if (i.orderState === 'descending') {
              direction = 'DESC';
            }
            return {
              property: i.orderColumn,
              direction,
            };
          });
      }
      this.$emit('sortChange', JSON.stringify(sorts));
    },
    labelHead (h, { column, index }) {
      let l = column.label.length;
      let f = 16;
      column.minWidth = f * (l + 2);
      return h('span', {}, [column.label]);
    },
    filterMethod (query, item) {
      return item[this.config.label].indexOf(query) > -1;
    },
    hideColumn (val) {
      let that = this;
      this.computedColumns = this.transferColumn;
      this.computedColumns = this.computedColumns.filter(function (item) {
        return !val.includes(item[that.config.prop]);
      });
    },
    flexColumnWidth (str, tableData, flag = 'max') {
      str = str + '';
      let columnContent = '';
      if (!tableData || !tableData.length || tableData.length === 0) {
        return;
      }
      if (!str || !str.length || str.length === 0) {
        return;
      }
      if (flag === 'equal') {
        // 获取该列中第一个不为空的数据(内容)
        for (let i = 0; i < tableData.length; i++) {
          if (tableData[i][str].length > 0) {
            columnContent = tableData[i][str];
            break;
          }
        }
      } else {
        // 获取该列中最长的数据(内容)
        let index = 0;
        for (let i = 0; i < tableData.length; i++) {
          if (tableData[i][str] === null) {
            return;
          }
          // eslint-disable-next-line camelcase
          const now_temp = tableData[i][str] + '';
          // eslint-disable-next-line camelcase
          const max_temp = tableData[index][str] + '';
          if (now_temp.length > max_temp.length) {
            index = i;
          }
        }
        columnContent = tableData[index][str];
      }
      // 以下分配的单位长度可根据实际需求进行调整
      let flexWidth = 0;
      for (const char of columnContent) {
        if ((char >= 'A' && char <= 'Z') || (char >= 'a' && char <= 'z')) {
          // 如果是英文字符，为字符分配8个单位宽度
          flexWidth += 8;
        } else if (char >= '\u4e00' && char <= '\u9fa5') {
          // 如果是中文字符，为字符分配15个单位宽度
          flexWidth += 15;
        } else {
          // 其他种类字符，为字符分配8个单位宽度
          flexWidth += 8;
        }
      }
      if (flexWidth < 80) {
        // 设置最小宽度
        flexWidth = 80;
      }
      if (flexWidth > 250) {
        // 设置最大宽度
        flexWidth = 250;
      }
      return flexWidth + 'px';
    },
    moreSearchConditions () {
      // this.$nextTick(() => {
      //  this.headerHeight = this.$refs.header.offsetHeight;
      // });
      // this.showSearchColumns = this.searchColumns;
    },
    search () {
      if (!validatenull(this.page)) {
        this.$emit(
          'onLoad',
          {
            pageSize: 25,
            currentPage: 1,
            totalSize: 0,
          },
          this.form,
        );
      } else {
        this.$emit(
          'onLoad',
          this.form,
        );
      }
    },
    refresh () {
      this.form = {};
      this.$emit(
        'onLoad',
        {
          pageSize: 25,
          currentPage: 1,
          totalSize: 0,
        },
        this.form,
      );
    },
    onLoad () {
      this.$emit('onLoad', this.componentPage, this.form);
    },
    headerDragend () {
      this.$nextTick(() => {
        this.$refs.table.doLayout();
      });
    },
  },
};
</script>

<style scoped lang="scss">
.table_main {
  height: 100%;
  width: 100%;
  position: relative;

  ::v-deep .center {
    .table_main {
      .table_content {
        padding-bottom: 0;
      }
    }
  }

  .table_header {
    width: 100%;
    background-color: $color-white;
    padding: 0 16px;
    display: flex;
    justify-content: space-between;
    align-items: center;

    .table_header_title {
      font-size: 16px;
      font-weight: bold;
      color: $color-black;
      display: inline-block;
      height: 60px;
      line-height: 60px;
    }

    .table-header-toolbar {
      height: 60px;
      padding: 14px 0;
      display: flex;
      align-items: center;

      > * {
        margin-right: 0;
        margin-left: 8px;
      }
    }
  }

  .table-search {
    height: 100%;
    width: 100%;
    padding: 0 16px 16px 0px;
    box-sizing: border-box;
  }

  .table_content {
    width: 100%;
    padding: 8px 16px;
  }
}

.filter,
.statistics,
.grid {
  margin: 8px;
}

.filter {
  margin-top: 8px;
}

.grid {
  /*height: 540px;*/
  padding: 8px;
  margin: 0 8px;
}

.toolbar {
  float: right;
  outline: none;
  margin-bottom: 4px;
  // display: inline-block;
}

.toolbtn {
  margin-left: 8px;
  outline: none;
}

.pagination {
  border-top: 1px solid $color-border;
  border-radius: 0;
  position: absolute;
  bottom: 0;
  right: 0;
  padding: 0 6px;
  width: 100%;
  background: #f3f5f8;
  z-index: 100;

  .el-pagination {
    width: 100%;
    height: 48px;
    margin: 8px auto;
  }
}

.el-tooltip__popper {
  max-width: 20%;
}

.el-tooltip__popper,
.el-tooltip__popper.is-dark {
  background: rgb(48, 65, 86) !important;
  color: #fff !important;
  line-height: 24px;
}

::v-deep .el-transfer-panel {
  margin-left: 20px;
  width: 35% !important;
  height: 100% !important;
}
</style>
