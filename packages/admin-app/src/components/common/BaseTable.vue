<!--
 * @description:
 * @author: 王磊
 * @date: 2020-09-25 16:40
 -->
 <template>
  <div class="base-table">
    <!-- 数据列表 -->
    <div class="base-table-wrapper"
         :style="myPosition">
      <div class="grid">
        <div class="table_header"
             ref="header">
          <div class="table_header_title"
               :class="{ hasHeight: tableTitle }">
            <slot name="tableTitleSlot">
              <span class="table-title">{{ tableTitle }}</span>
            </slot>
          </div>
          <div class="toolbar"
               v-if="showToolbar">
            <slot name="tableHead"
                  v-bind="{ ids: ids }">
              <el-button style="margin-left: 8px"
                         icon="el-icon-plus"
                         type="primary"
                         @click="add"
                         v-if="showAdd">新增
              </el-button>
              <el-popconfirm title="确认删除？"
                             @confirm="batchDelete(ids)"
                             v-if="showDelete">
                <el-button slot="reference"
                           icon="el-icon-minus"
                           type="danger">
                  批量删除
                </el-button>
              </el-popconfirm>
            </slot>
            <el-tooltip class="item"
                        effect="dark"
                        content="显隐"
                        placement="top"
                        v-if="showDrawer">
              <el-button style="margin-left: 8px"
                         icon="el-icon-s-operation"
                         type="default"
                         @click="drawer = true"></el-button>
            </el-tooltip>
          </div>
        </div>
        <div class="table-body"
             ref="tableBody"
             :style="{
            height: calcTableBodyHeight,
          }">
          <el-table v-loading="tableLoading"
                    ref="table"
                    v-bind="$attrs"
                    fit
                    border
                    :stripe="stripe"
                    :empty-text="emptyText"
                    highlight-current-row
                    default-expand-all
                    v-on="$listeners"
                    size="medium"
                    :max-height="tableMaxHeight"
                    :row-key="config.rowKey"
                    :header-cell-class-name="handleHeaderClass"
                    @header-click="handleHeaderCLick"
                    @selection-change="handleSelectionChange"
                    @row-click="handleRowClick"
                    @sort-change="tableSortChange"
                    @header-dragend="headerDragend">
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
                             align="right"
                             fixed="left">
              <template slot-scope="{ $index }">{{
                  $index +
                    1 +
                    ((componentPage || page || {}).pageSize || 0) *
                      (((componentPage || page || {}).currentPage || 1) - 1)
                }}
              </template>
            </el-table-column>
            <!--          :width="column.width===undefined||columns.width===''?'100':column.width"-->
            <!--          :render-header="labelHead"-->
            <template v-for="column of computedColumns">
              <el-table-column v-if="!column.hidden"
                               :key="column[config.prop] + column[config.label]"
                               :label="column.alias || column[config.label]"
                               :prop="column[config.prop]"
                               :align="column.align ? column.align : 'left'"
                               :show-overflow-tooltip="true"
                               :sortable="
                  defaultSort.includes(column[config.prop])
                    ? defaultSort.includes(column[config.prop])
                    : column.sortable
                    ? 'custom'
                    : false
                "
                               :width="column.width ? column.width : ''"
                               :minWidth="
                  column.minWidth ||
                    16 * ((column[config.label] || '').length + 2) + 32
                "
                               :fixed="column.fixed || false">
                <template slot="header"
                          slot-scope="scope">
                  <slot :name="`${column[config.prop]}-header`">
                    <render-header :option="{
                        column: column,
                        config: config,
                      }"></render-header>
                  </slot>
                </template>
                <!-- :min-width="column.minWidth === undefined ? 180 : column.minWidth" -->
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
                  <el-button class="mx-1"
                             icon="el-icon-search"
                             type="text"
                             size="small"
                             @click.stop="viewAndEdit('view', scope.row[config.rowKey])">
                    查看
                  </el-button>
                  <el-button class="mx-1"
                             :disabled="scope.row.system === 'true'"
                             icon="el-icon-edit"
                             type="text"
                             size="small"
                             @click.stop="viewAndEdit('edit', scope.row[config.rowKey])">
                    编辑
                  </el-button>
                  <el-button class="mx-1"
                             :disabled="scope.row.system === 'true'"
                             type="text"
                             size="small"
                             icon="el-icon-delete"
                             @click.stop="batchDelete(scope.row[config.rowKey])">
                    删除
                  </el-button>
                </slot>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
      <div :style="{ border: showPagination ? '' : 'none' }"
           class="pagination"
           ref="pagination">
        <el-pagination v-if="bindShowPagination"
                       @size-change="handleSizeChange"
                       @current-change="handleCurrentChange"
                       :current-page.sync="componentPage.currentPage"
                       :page-sizes="pageSizes"
                       :page-size="componentPage.pageSize"
                       small
                       background
                       layout="prev, pager, next, jumper, ->, total, sizes"
                       :total="componentPage.totalSize">
          <!--            <slot>-->
          <!--              <div class="pagination-slot"></div>-->
          <!--            </slot>-->
        </el-pagination>
      </div>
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

const RenderHeader = {
  props: {
    option: Object,
  },
  render (h) {
    const { column } = this.option;
    const { config } = this.option;
    return h('span', column[config.label]);
  },
};
export default {
  name: 'BaseTable',
  components: {
    RenderContent,
    RenderHeader,
  },
  props: {
    showDrawer: {
      type: Boolean,
      default: false,
    },
    stripe: {
      type: Boolean,
      default: true,
    },
    rowToolsWidth: {
      type: String,
      default: '200px',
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
    showPagination: {
      type: Boolean,
      default: true,
    },
    defaultSort: {
      type: Array,
      default: () => [],
    },
    isAuto: {
      type: Boolean,
      default: false,
    },
  },
  data () {
    return {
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
      computedColumns: [],
      myPosition: {},
      tableMaxHeight: '100%',
      headerHeight: 0,
      pageHeight: 0,
      modelColumn: [
        {
          label: '名称',
          prop: 'text',
        },
        {
          label: '类型',
          prop: 'type',
        },
      ],
      leftShowData: [],
      rightShowData: [],
      sortableList: [],
    };
  },
  computed: {
    ...mapGetters(['tableLoading', 'RESOURCE_GRADE_LIST']),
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
        text: 'text',
      };
      return Object.assign(config, this.columnConfig);
    },
    trabsferProps () {
      return {
        key: this.config.prop,
        label: this.config.label,
      };
    },
    bindShowPagination: {
      get () {
        let status = true;
        if (this.showPagination) {
          if (validatenull(this.page) || this.page.pageSizes === 0) {
            status = false;
          }
        } else {
          status = false;
        }
        return status;
      },
    },
    calcTableBodyHeight () {
      return `calc(100% - ${this.headerHeight + this.pageHeight}px)`;
    },
  },
  async created () {
    this.myPosition = this.positionStyle;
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
    this.echoGrade(this.columns);
    this.computedColumns = this.columns;
    this.leftShowData = this.computedColumns;
  },
  watch: {
    // showPagination: {
    //   handler(val) {
    //     this.bindShowPagination = val;
    //     if (val) {
    //       if (validatenull(this.page) || this.page.pageSizes === 0) {
    //         this.bindShowPagination = false;
    //       }
    //     }
    //   },
    //   deep: true,
    //   immediate: true,
    // },
    page: {
      handler (newValue, oldValue) {
        this.componentPage = this.initPage(newValue);
      },
      deep: true,
      immediate: true,
    },
    columns: {
      async handler (newValue, oldValue) {
        this.computedColumns = [];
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
        this.echoGrade(this.columns);
        this.computedColumns = newValue;
        console.log('this.computedColumns', this.computedColumns);
      },
      deep: true,
    },
    transferValue: {
      handler (val) {
        this.hideColumn(val);
      },
      deep: true,
    },
    bindShowPagination: {
      handler () {
        this.$nextTick(() => {
          this.rerenderTable();
        });
      },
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
    /**
     * 重新渲染table高度
     */
    rerenderTable () {
      this.headerHeight = this.$refs.header
        ? this.$refs.header.offsetHeight
        : 0;
      this.pageHeight = this.$refs.pagination
        ? this.$refs.pagination.offsetHeight
        : 0;
      this.$nextTick(() => {
        if (this.$refs.tableBody) {
          let tableBodyHeight = this.$refs.tableBody.clientHeight;
          if (this.isAuto) {
            this.tableMaxHeight = '';
          } else {
            // 如果父级没有给高度，默认 max-height 为 100%
            this.tableMaxHeight =
              tableBodyHeight <= 0 ? '100%' : tableBodyHeight + 'px';
          }
          // console.log('tableMaxHeight:', this.tableMaxHeight);
        }
      });
    },
    doLayout () {
      this.$refs.table.doLayout();
    },
    radioClick (id) {
      this.$refs.table.clearSelection();
      this.$refs.table.toggleRowSelection(id, true);
    },
    initPage (value) {
      return Object.assign({}, this.componentPage, value);
    },
    // initPageShow() {
    //   if (
    //     validatenull(this.componentPage) ||
    //     this.componentPage.pageSize === 0
    //   ) {
    //     this.bindShowPagination = false;
    //   }
    // },
    getSlotName (column) {
      if (typeof column.render === 'string') {
        return column.render;
      }
      return `${column[this.config.prop]}-column`;
    },
    toggleRowSelection (row, f) {
      this.$refs.table.toggleRowSelection(row, f);
    },
    handleSizeChange (val) {
      // console.log('页面数为-----' + val);
      this.componentPage.pageSize = val;
      this.$emit('pageChange', this.componentPage);
      this.$emit('onLoad', this.componentPage);
    },
    handleCurrentChange (val) {
      // console.log('当前页数为---' + val);
      this.componentPage.currentPage = val;
      this.$emit('pageChange', this.componentPage);
      this.$emit('onLoad', this.componentPage);
    },
    handleSelectionChange (val) {
      if (!this.multiple) {
        if (val.length > 1) {
          this.$refs.table.clearSelection();
          this.$refs.table.toggleRowSelection(val.pop());
        } else if (val.length === 1 || val.length === 0) {
          this.radioId = val.length ? val[0][this.config.rowKey] : '';
          this.selectionList = val;
          this.$emit('handleSelectionChange', val);
        }
      } else {
        this.selectionList = val;
        this.$emit('handleSelectionChange', val);
      }
    },
    handleRowClick (row, column, event) {
      if (this.selectable instanceof Function && !this.selectable(row)) {
        // 默认开启行点击事件,有些场景下 与基于复选框的操作冲突，比如复选框根据当前行值被禁用 不可选，此时如果可以通过双击行的形式 选择
        return;
      }
      this.row = row;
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
    batchDelete (params) {
      this.$emit('delData', params);
    },
    viewAndEdit (type, id) {
      this.$emit('viewAndEdit', type, id);
    },
    handleHeaderCLick (column) {
      // if (column.sortable !== 'custom') {
      //   return;
      // }
      // if (!column.multiOrder) {
      //   column.multiOrder = 'descending';
      // } else if (column.multiOrder === 'descending') {
      //   column.multiOrder = 'ascending';
      // } else {
      //   column.multiOrder = '';
      // }
      // this.handleOrderChange(column.property, column.multiOrder);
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
      // console.log('column', column);
      // let sorts = [];
      // let direction = 'ASC';
      // if (column.order === 'descending') {
      //   direction = 'DESC';
      // }
      // let sort = {
      //   property: column.prop,
      //   direction: direction,
      // };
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
      // this.$emit('onLoad', this.page, JSON.stringify(sorts));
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
            // console.log('该列数据[0]:', tableData[0][str])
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
      // console.log('该列数据[i]:', columnContent)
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
    refreshLayout () {
      // console.log('布局刷新！！！');
      this.$refs.table.doLayout();
    },
    echoGrade (column) {
      if (!column) return;
      let col = column.filter(i => i.isResourceGrades);
      if (!col.length) return;
      // 先获取密级
      const resourceGrades = this.RESOURCE_GRADE_LIST;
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

    headerDragend () {
      this.$nextTick(() => {
        this.doLayout();
      });
    },
  },
};
</script>

<style scoped lang="scss">
.base-table {
  height: 100%;

  .base-table-wrapper {
    width: 100%;
    height: 100%;
    background-color: #fff;
    position: relative;
  }
}

.filter,
.statistics {
  margin: 8px;
}

.filter {
  margin-top: 8px;
}

.grid {
  padding: 8px 16px;
  height: 100%;
  width: 100%;

  .table_header {
    width: 100%;
    background-color: $color-white;
    display: flex;
    justify-content: space-between;
    align-items: center;

    .table_header_title {
      font-size: 16px;
      font-weight: bold;
      color: $color-black;
      display: inline-block;
      line-height: 0;

      &.hasHeight {
        height: 60px;
        line-height: 60px;
      }

      .table-title {
        font-weight: bold;
        color: $color-text-regular;
        font-size: 16px;
      }
    }

    .toolbar {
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
}

// .table-body {

//   /*height: calc(100% - 40px);*/
//   /*background-color: #f26f50;*/
//   /*overflow: auto;*/
//   /*position: relative;*/
// }

.pagination {
  border-top: 1px solid $color-border;
  border-radius: 0;
  position: absolute;
  bottom: 0;
  right: 0;
  padding: 0 6px;
  width: calc(100% - 32px);
  background: #f3f5f8;
  margin: 0 16px;
  z-index: 1000;

  .el-pagination {
    width: 100%;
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
