<!--
 * @description:
 * @author: 王磊
 * @date: 2020-10-18 21:22
 -->
 <template>
  <div>
    <el-row type="flex"
            justify="space-between"
            :gutter="20">
      <el-col :span="11">
        <base-table ref="left"
                    :columns="columns"
                    :table-title="leftTitle"
                    :data="leftData"
                    show-selection
                    :height="height"
                    :showRowTool="false"
                    :page="leftPage"
                    @onLoad="onLoadLeft">
          <template slot="tableHead">
            <slot name="tableHead"> </slot>
          </template>
          <template :slot="getSlotName(column)"
                    slot-scope="scope"
                    v-for="column in columns">
            <slot :name="getSlotName(column)"
                  v-bind="{ row: scope.row, $index: scope.$index, column }"></slot>
          </template>
        </base-table>
      </el-col>
      <el-col :span="1">
        <!--        style="float: left;text-align:Center;margin-top: 30px "-->
        <div class="flex">
          <el-button type="text"></el-button>
          <el-button v-if="!backAssign"
                     plain
                     type="primary"
                     size="mini"
                     icon="fa fa-angle-up"
                     @click="upMove"></el-button>
          <el-button v-if="backAssign"
                     plain
                     type="primary"
                     size="mini"
                     icon="fa fa-angle-double-right"
                     @click="allRightMove"
                     style="margin-top: 20px"></el-button>
          <el-button plain
                     type="default"
                     size="mini"
                     icon="fa fa-chevron-right"
                     style="margin-top: 20px"
                     @click="rightMove"></el-button>
          <el-button plain
                     type="default"
                     size="mini"
                     icon="fa fa-chevron-left"
                     style="margin-top: 20px"
                     @click="leftMove"></el-button>
          <el-button v-if="backAssign"
                     plain
                     type="primary"
                     size="mini"
                     icon="fa fa-angle-double-left"
                     style="margin-top: 20px"
                     @click="allLeftMove"></el-button>
          <el-button v-if="!backAssign"
                     plain
                     type="primary"
                     size="mini"
                     icon="fa fa-angle-down"
                     @click="downMove"
                     style="margin-top: 20px"></el-button>
        </div>
      </el-col>
      <el-col :span="11">
        <base-table ref="right"
                    :columns="columns"
                    :table-title="rightTitle"
                    :data="rightData"
                    show-selection
                    :height="height"
                    :showRowTool="false"
                    :page="rightPage"
                    @onLoad="onLoadRight">
          <template slot="tableHead">
            <slot name="rightTableHead"> </slot>
          </template>
          <template :slot="getSlotName(column)"
                    slot-scope="scope"
                    v-for="column in columns">
            <slot :name="getSlotName(column)"
                  v-bind="{ row: scope.row, $index: scope.$index }"></slot>
          </template>
        </base-table>
      </el-col>
    </el-row>
  </div>
</template>

<script>
import BaseTable from '@/components/common/BaseTable';

export default {
  name: 'BaseTransfer',
  components: { BaseTable },
  watch: {
    leftPage: {
      handler (newValue, oldValue) {
        this.leftComponentPage = newValue;
      },
      deep: true,
    },
    rightPage: {
      handler (newValue, oldValue) {
        this.rightComponentPage = newValue;
      },
      deep: true,
    },
  },
  data () {
    return {
      leftComponentPage: {
        pageSize: 25,
        currentPage: 1,
        totalSize: 0,
      },
      rightComponentPage: {
        pageSize: 25,
        currentPage: 1,
        totalSize: 0,
      },
      leftData: [],
      rightData: [],
    };
  },
  props: {
    backAssign: {
      type: Boolean,
      default: true,
    },
    columns: {
      type: Array,
    },
    leftTitle: {
      type: String,
      default: '',
    },
    rightTitle: {
      type: String,
      default: '',
    },
    columnSolt: {
      type: String,
      default: '',
    },
    showToolbar: {
      type: Boolean,
      default: false,
    },
    leftPage: {
      pageSize: 25,
      currentPage: 1,
      totalSize: 0,
    },
    rightPage: {
      pageSize: 25,
      currentPage: 1,
      totalSize: 0,
    },
    height: {
      type: Number,
      default: 200,
    },
  },
  methods: {
    getSlotName (column) {
      if (typeof column.render === 'string') {
        return column.render;
      }
      return `${column.prop}-column`;
    },
    // 点击分配  立马后台请求
    assign (status, data) {
      if (this.backAssign) {
        this.$emit('assign', status, data, res => {
          if (res.success) {
            this.onLoad();
          }
        });
      } else {
        if (status) {
          this.leftData = this.leftData.filter(function (leftData) {
            return !data.includes(leftData);
          });
          this.rightData = data;
        } else {
          this.rightData = this.rightData.filter(function (right) {
            return !data.includes(right);
          });
          this.leftData = this.leftData.concat(data);
        }
      }
    },
    upMove () {
      let data = this.$refs.right.selectionList;
      if (data) {
        let that = this;
        data.forEach(item => {
          let index = that.rightData.indexOf(item);
          if (index !== 0) {
            that.rightData[index] = that.rightData.splice(
              index - 1,
              1,
              that.rightData[index]
            )[0];
          }
        });
      }
    },
    downMove () {
      let data = this.$refs.right.selectionList;
      if (data) {
        let that = this;
        data.forEach(item => {
          let index = that.rightData.indexOf(item);
          if (index !== that.rightData.length - 1) {
            that.rightData[index] = that.rightData.splice(
              index + 1,
              1,
              that.rightData[index]
            )[0];
          }
        });
      }
    },
    allRightMove () {
      if (this.leftData.length === 0) {
        this.$message.info('暂无数据');
      } else {
        this.assign(true, this.leftData);
      }
    },
    rightMove () {
      let data = this.$refs.left.selectionList;
      if (data.length === 0) {
        this.$message.info('请至少选择一条数据');
      } else {
        this.assign(true, data);
      }
    },
    leftMove () {
      let data = this.$refs.right.selectionList;
      if (data.length === 0) {
        this.$message.info('请至少选择一条数据');
      } else {
        this.assign(false, data);
      }
    },
    allLeftMove () {
      if (this.rightData.length === 0) {
        this.$message.info('暂无数据');
      } else {
        this.assign(false, this.rightData);
      }
    },
    onLoad (leftQueryForm, rightQueryForm) {
      this.onLoadLeft(this.leftPage, leftQueryForm);
      this.onLoadRight(this.rightPage, rightQueryForm);
    },
    onLoadLeft (page, queryForm) {
      let that = this;
      this.$emit('onLoad', page, false, queryForm, data => {
        if (that.backAssign) {
          if (data.success) {
            that.leftData = data.results;
          } else {
            that.$message.error(data.msg);
          }
        } else {
          that.leftData = data;
        }
      });
    },
    onLoadRight (page, queryForm) {
      let that = this;
      this.$emit('onLoad', page, true, queryForm, data => {
        if (that.backAssign) {
          if (data.success) {
            that.rightData = data.results;
          } else {
            that.$message.error(data.msg);
          }
        } else {
          that.rightData = data;
        }
      });
    },
  },
};
</script>

<style scoped lang="scss">
.flex {
  /*flex 布局*/
  display: flex;
  flex-direction: column;
  text-align: center;
  align-items: center;
  margin-top: 80px;
  width: 100%;
  /*实现垂直居中*/
  /*align-items: Center;*/
  /*!*实现水平居中*!*/
  /*justify-content: Center;*/
  /*text-align: justify;*/
  /*margin: 0 auto;*/
  /*width: 30px;*/
  /*height: 200px;*/
}
</style>
