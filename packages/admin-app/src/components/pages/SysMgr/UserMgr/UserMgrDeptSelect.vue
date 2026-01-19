<!--
 * @description:
 * @author: 王磊
 * @date: 2021-08-17 10:21
 -->
 <template>
  <div class="deptSelect-main">
    <el-input v-model="inputValue"
              :disabled="bindDisabled"
              clearable
              @click.native="beforeOpen"
              readOnly></el-input>
    <base-dialog ref="dialog"
                 height="500px"
                 title="请选择部门"
                 @close="closeDialog">
      <div class="dialog_content">
        <base-layout width="100%"
                     height="100%"
                     :left-width="300"
                     :layout-config="layoutConfig">
          <template v-slot:left>
            <div class="DeptMgr">
              <base-tree node-key="id"
                         ref="tree"
                         :props="props"
                         :data="treeData"
                         :default-expanded-keys="[-2]"
                         :expand-on-click-node="false"
                         @node-click="itemClickListener"></base-tree>
            </div>
          </template>
          <template v-slot:center>
            <base-table ref="table"
                        :columns="columns"
                        show-selection
                        :multiple="multiple"
                        :data="childrenData"
                        :show-row-tool="false"
                        :show-toolbar="false"
                        @handleSelectionChange="handleSelectionChange"
                        @handleRowClick="handRowClick"
                        @select-all="selectAll"
                        @select="select">
              <template slot="status-column"
                        slot-scope="scope">
                <div @click.stop="">
                  <el-switch active-value="1"
                             inactive-value="0"
                             v-model="scope.row.status"
                             @change="scopeRowChange($event, scope.row, scope.$index)"></el-switch>
                </div>
              </template>
            </base-table>
          </template>
        </base-layout>
      </div>
      <template slot="footer">
        <div class="custom-footer">
          <div class="label">
            已选择:
          </div>
          <div class="select-user">
            <div class="user-tag"
                 v-for="(dept, index) in (cashDeptList || []).slice(0, 3)"
                 :key="dept.id">
              <div class="user-tag-icon">
                <div class="icon-circle"></div>
                <div class="icon-squire"></div>
              </div>
              <span class="user-tag-text">
                {{ dept.name }}
              </span>
              <span class="user-tag-close"
                    @click="handleDialogClose(dept, index)">
                <i class="iconfont icon_cha"></i>
              </span>
            </div>
            <el-dropdown v-if="cashDeptList.length > 3"
                         class="user-select-item user-select-more"
                         placement="top"
                         trigger="click">
              <div class="user-more">
                <i class="iconfont icon_shang_shi"></i>
              </div>
              <el-dropdown-menu slot="dropdown">
                <div class="user-select-more-title">
                  <span>已选部门</span>
                </div>
                <div class="user-select-more-item"
                     v-for="(dept, index) in cashDeptList"
                     :key="dept.id">
                  <div class="user-select-more-item-icon">
                    <div class="icon-circle"></div>
                    <div class="icon-squire"></div>
                  </div>
                  <div class="user-select-more-item-text">
                    {{ dept.name }}
                  </div>
                  <div class="user-select-more-item-close"
                       @click="handleDialogClose(dept, index)">
                    <i class="iconfont icon_cha"></i>
                  </div>
                </div>
              </el-dropdown-menu>
            </el-dropdown>
          </div>
          <div class="operate">
            <el-button style="margin-right: 2px"
                       size="small"
                       @click="closeDialog">关闭
            </el-button>
            <el-button size="small"
                       type="primary"
                       @click="submit">确定
            </el-button>
          </div>
        </div>
      </template>
    </base-dialog>
  </div>
</template>

<script>
import { flatStructure, getDeptDetail, getDeptList } from '@shared/api/System/Dept';
import { emitter } from '@shared/mixins/emitter';
import { validatenull } from '@shared/utils/validate';

export default {
  mixins: [emitter],
  name: 'UserMgrDeptSelect',
  data () {
    return {
      bindDisabled: false,
      userTopList: [],
      finallySelect: [],
      cashDeptList: [],
      treeData: [],
      currentNodeData: {},
      currentNode: {},
      layoutConfig: {
        value: 'wrapper',
        layout: 'row',
        items: [
          {
            value: 'left',
          },
          {
            value: 'center',
          },
        ],
      },
      childrenData: [],
      props: {
        label: 'name',
        value: 'id',
        children: 'children',
      },
      inputValue: '',
      deptData: [],
      columns: [
        {
          prop: 'name',
          label: '名称',
        },
        {
          prop: 'function',
          label: '职能',
        },
        {
          prop: 'notes',
          label: '备注',
        },
        {
          prop: 'status',
          label: '主部门',
        },
      ],
    };
  },
  props: {
    value: [String, Number, Array],
    multiple: {
      type: Boolean,
      default: () => {
        return true;
      },
    },
    disabled: {
      type: Boolean,
      default: false,
    },
  },
  model: {
    prop: 'value',
    event: 'dataChange',
  },
  computed: {
    retVal () {
      let results = [];
      this.cashDeptList.forEach(item => {
        results.push({
          deptId: item.id,
          status: item.status,
          parentId: item.pid,
        });
      });
      return results;
    },
    inputName () {
      let name = [];
      this.cashDeptList.forEach(item => {
        name.push(item.name);
      });
      return name.join(',');
    },
  },
  watch: {
    value: {
      handler (newValue) {
        if (!validatenull(newValue)) {
          this.initHandle();
        }
      },
      deep: true,
    },
    disabled: {
      handler (val) {
        this.bindDisabled = val;
      },
      deep: true,
      immediate: true,
    },
    inputValue: {
      handler (val) {
        console.log(val);
        this.$emit('inputValChange', val);
      },
      deep: true,
      immediate: true,
    },
  },
  async created () {
    this.treeData = await this.getTreeData();
    if (!validatenull(this.value)) {
      await this.initHandle();
    }
  },
  methods: {
    async initHandle () {
      let deptList = [];
      if (typeof this.value === 'number') {
        let detail = await this.getDeptDetail(this.value);
        if (!validatenull(detail)) {
          detail.status = '0';
          deptList.push(detail);
        }
      } else if (typeof this.value === 'string') {
        let valueList = this.value.split(',');
        for (const string of valueList) {
          let detail = await this.getDeptDetail(string);
          if (!validatenull(detail)) {
            detail.status = '0';
            deptList.push(detail);
          }
        }
      } else if (this.value instanceof Array) {
        for (const item of this.value) {
          let detail = '';
          let status = '0';
          if (item.hasOwnProperty('deptId')) {
            detail = await this.getDeptDetail(item.deptId);
          } else {
            detail = await this.getDeptDetail(item);
          }
          if (item.hasOwnProperty('status')) {
            status = item.status;
          }
          if (!validatenull(detail)) {
            detail.status = status;
            deptList.push(detail);
          }
        }
      }
      this.cashDeptList = deptList;
      this.inputValue = this.inputName;
      console.log('this.cashDeptList', this.cashDeptList);
      // this.$emit('dataChange', this.retVal);
      // this.dispatch('ElFormItem', 'el.form.dataChange', this.retVal);
    },
    submit () {
      let retVal = [];
      let inputShow = [];
      console.log('cashDeptList', this.cashDeptList);
      this.cashDeptList.forEach(item => {
        inputShow.push(item.name);
        retVal.push({
          deptId: item.id,
          status: item.status,
        });
      });
      this.inputValue = this.inputName;
      console.log(' this.retVal', this.retVal);
      this.$emit('dataChange', this.retVal);
      this.dispatch('ElFormItem', 'el.form.dataChange', this.retVal);
      this.closeDialog();
    },
    handleDialogClose (tag) {
      if (this.bindDisabled) {
        return;
      }
      let cashList = this._.cloneDeep(this.cashDeptList);
      this._.remove(cashList, function (item) {
        return tag.id === item.id;
      });
      this.cashDeptList = cashList;
      this.$refs.table.$refs.table.toggleRowSelection(tag, false);
    },
    scopeRowChange (val, row, currentIndex) {
      this.childrenData.forEach((item, index) => {
        if (index !== currentIndex) {
          this.$set(this.childrenData[index], 'status', '0');
        }
      });
    },
    beforeOpen () {
      if (this.bindDisabled) return;
      this.openDialog();
    },
    async getFilterList () {
      this.$nextTick(() => {
        const dom = document.querySelector('.DeptMgr  .el-tree-node__content');
        dom && dom.click();
      });
    },
    async itemClickListener (data) {
      this.currentNodeData = data;
      this.childrenData = await this.flatStructure(data.id);
      this.$nextTick(() => {
        this.childrenData.forEach(user => {
          this.cashDeptList.forEach(cash => {
            if (user.id === cash.id) {
              user.status = cash.status;
              this.$refs.table.$refs.table.toggleRowSelection(user, true);
            }
          });
        });
      });
    },
    async flatStructure (id) {
      const results = await
        flatStructure(id)
          .then(({ data }) => {
            if (data.success) {
              return data.results;
            }
          });
      return results;
    },
    async getTreeData () {
      const ret = await getDeptList().then(res => {
        const { data } = res;
        if (data.success) {
          return data.results;
        }
      });
      return ret;
    },
    async getDeptDetail (id) {
      let st = {}
      if (!validatenull(id)) {
        st = await getDeptDetail(id).then(({ data }) => {
          if (data.success) {
            return data.results;
          }
        });
      }
      return st;
    },
    selectAll (selection) {
      if (this.bindDisabled) {
        return;
      }
      this.cashDeptList = selection;
    },
    select (select, row) {
      if (this.bindDisabled) {
        return;
      }
      if (this.multiple) {
        this.cashDeptList = select;
      } else {
        this.finallySelect = select;
      }
    },
    handRowClick (row) {
      console.log(this.disabled);
      if (this.bindDisabled) {
        return;
      }
      if (this.multiple) {
        if (!this.userTopList.includes(row)) {
          this.cashDeptList = this.cashDeptList.filter(item => {
            return item.id !== row.id;
          });
        }
      } else {
        this.cashDeptList = [row];
      }
    },
    handleSelectionChange (val) {
      if (this.bindDisabled) {
        return;
      }
      this.userTopList = val;
      if (this.multiple) {
        this.cashDeptList = this.uniqueArr(this.cashDeptList.concat(val));
      }
    },
    openDialog () {
      this.$refs.dialog.open();
      this.getFilterList();
      // this.$nextTick(() => {
      //   this.$refs.table.$refs.table.clearSelection();
      //   this.cashDeptList.forEach(user => {
      //     this.$refs.table.toggleRowSelection(user, true);
      //   });
      // });
    },
    closeDialog () {
      this.$refs.dialog.destroy();
    },
    rowSelect (selection, row) {
    },
    uniqueArr (array) {
      let unique = {};
      array.forEach(function (item) {
        unique[item.id] = item; // 键名不会重复
      });
      array = Object.keys(unique).map(function (u) {
        // Object.keys()返回对象的所有键值组成的数组，map方法是一个遍历方法，返回遍历结果组成的数组.将unique对象还原成对象数组
        return unique[u];
      });
      return array.reverse();
    },
  },
};
</script>

<style scoped lang="scss">
@mixin icon-circle {
  margin: 0 auto 0 auto;
  width: 12px;
  height: 12px;
  background-color: $color-info;
  border-radius: 50%;
}

@mixin icon-squire {
  margin: 2px auto;
  width: 22px;
  height: 8px;
  background-color: $color-primary-secondary;
  border-radius: 4px;
}

.deptSelect-main {
  height: 100%;
  width: 100%;
}

.user-select-form {
  width: 100%;
  padding: 12px 0px 8px;

  .user-select-form-column {
    width: 100%;
    height: 70px;
    /*background-color: #66b1ff;*/
    .user-select-item-wrapper {
      height: 100%;
      white-space: nowrap;
      /*overflow: hidden;*/
      display: inline-block;
      vertical-align: middle;
      width: calc(100% - 120px);
      /*&:hover {*/
      /*  overflow: auto;*/
      /*  overflow: overlay;*/
      /*}*/
      .user-select-more {
        width: 100px;
        /*height: 100%;*/
        display: inline-block;
        vertical-align: middle;
        cursor: pointer;
        border: 1px solid $color-border;

        .user-select-more-trigger {
          width: 100%;
          height: 100%;
          line-height: 100%;
          text-align: center;

          .text {
            display: inline-block;
            vertical-align: middle;
            margin-top: 24px;
            font-size: 16px;
          }
        }
      }
    }

    .user-select-trigger,
    .user-select-item {
      position: relative;
      display: inline-block;
      vertical-align: middle;
      text-align: center;
      height: 100%;
      line-height: 1;
      width: 100px;
      color: $color-text-secondary;
      border-radius: $border-radius-small;

      .user-icon {
        margin-top: 8px;
        height: 24px;
        width: 100%;
      }

      .user-text {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        height: 20px;
        margin-top: 12px;
        cursor: default;
        padding: 0 4px;
      }
    }

    .user-select-trigger {
      border: 1px dashed $color-border;
      cursor: pointer;

      .user-icon i {
        font-size: 24px;
      }
    }

    .user-select-item {
      margin-right: 8px;
      border: 1px solid $color-border;

      .icon-circle {
        @include icon-circle;
      }

      .icon-squire {
        @include icon-squire;
      }

      .icon-close {
        width: 20px;
        height: 20px;
        position: absolute;
        z-index: 99;
        top: -10px;
        right: -10px;
        border-radius: 50%;
        cursor: pointer;
        background-color: $color-danger;
        text-align: center;

        i {
          font-size: 14px;
          z-index: 2;
          display: inline-block;
          vertical-align: middle;
          color: #fff;
          margin-top: 3px;
          margin-left: 1px;
        }
      }
    }
  }
}

.user-select-content {
  width: 100%;
  height: 100%;
  background-color: #fff;

  .user-select-dept-tree {
    border-right: 1px solid $color-border;
    height: 100%;
    width: 202px;
    display: inline-block;
    vertical-align: top;
  }

  .user-select-user-table {
    height: 100%;
    display: inline-block;
  }
}

.user-select-more-title {
  height: 50px;
  line-height: 50px;
  padding-left: 12px;
  border-bottom: 1px solid $color-border;

  span {
    font-size: 16px;
  }
}

.user-select-more-item {
  width: 200px;
  height: 40px;
  line-height: 40px;
  position: relative;
  color: $color-text-regular;
  font-size: $font-size-base;
  padding: 0 12px;

  &:hover {
    background-color: $color-background-hover;
  }

  .user-select-more-item-icon,
  .user-select-more-item-text,
  .user-select-more-item-close {
    display: inline-block;
    vertical-align: middle;
  }

  .user-select-more-item-icon {
    .icon-circle {
      @include icon-circle;
    }

    .icon-squire {
      @include icon-squire;
    }
  }

  .user-select-more-item-text {
    margin-left: 8px;
  }

  .user-select-more-item-close {
    position: absolute;
    cursor: pointer;
    right: 8px;
    width: 20px;
    height: 20px;

    &:hover {
      color: $color-danger;
    }
  }
}

.custom-footer {
  height: 48px;
  line-height: 46px;
  padding: 0 20px;
  position: relative;

  .label,
  .select-user,
  .operate {
    height: 100%;
    display: inline-block;
    vertical-align: middle;
  }

  .label {
    width: 66px;
    font-size: 16px;
    font-weight: 700;
    color: $color-text-primary;
  }

  .select-user {
    width: calc(100% - 260px);

    .user-tag,
    .user-more {
      height: 32px;
      line-height: 30px;
      display: inline-block;
      vertical-align: middle;
      border: 1px solid $color-border;
      border-radius: $border-radius-small;
    }

    .user-tag {
      /*width: 150px;*/
      margin: 0 2px;
      background-color: $color-background-hover;
      padding: 0 12px;

      .user-tag-icon {
        display: inline-block;
        vertical-align: middle;

        .icon-circle {
          margin: 0 auto 0 auto;
          width: 10px;
          height: 10px;
          background-color: $color-info;
          border-radius: 50%;
        }

        .icon-squire {
          margin: 2px auto;
          width: 18px;
          height: 6px;
          background-color: $color-primary-secondary;
          border-radius: 4px;
        }
      }

      .user-tag-close {
        cursor: pointer;
        margin-left: 8px;

        &:hover {
          color: $color-danger;
        }
      }
    }

    .user-more {
      width: 32px;
      margin-left: -3px;
      cursor: pointer;
      text-align: center;

      i {
        font-size: 24px;
      }
    }
  }

  .operate {
    float: right;
    position: absolute;
    right: 20px;
    top: 1px;
  }
}

.disabled {
  background-color: $color-background-disabled !important;

  &:hover {
    cursor: not-allowed !important;
  }
}

.user-search {
  height: 150px;
  width: 100%;
  padding: 0 16px 16px 0px;
}

.header {
  height: 60px;
  width: 100%;
  padding: 0 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.title {
  font-size: 16px;
  font-weight: bold;
  color: #000000;
  display: inline-block;
  height: 60px;
  line-height: 60px;
}

.toolBtn {
  height: 60px;
  padding: 14px 0;
  display: flex;
  align-items: center;
}
</style>
