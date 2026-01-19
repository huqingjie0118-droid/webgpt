<template>
  <div class="main"
       :style="{
      height: screenHeight - 40 + 'px',
    }">
    <base-layout width="100%"
                 height="100%"
                 :left-width="300"
                 :layout-config="layoutConfig">
      <template v-slot:left>
        <div class="DeptMgr">
          <base-tree :default-expanded-keys="expandedKeys"
                     node-key="id"
                     ref="tree"
                     expand-on-click-node
                     :props="props"
                     :data="treeData"
                     @node-click="itemClickListener"></base-tree>
        </div>
      </template>
      <template v-slot:center>
        <div style="height: 100%;">
          <base-table-refactor table-title="子部门列表"
                               show-index
                               border
                               :columns="columns"
                               :data="childrenData"
                               @addData="addData"
                               @viewAndEdit="viewAndEdit"
                               @delData="deleteRow"
                               add-btn-name="新增部门"
                               multiple
                               @onLoad="onLoad"
                               show-selection>
          </base-table-refactor>
          <base-dialog ref="dialog"
                       :title="dialogTitle"
                       @close="close"
                       @save="submit"
                       height="500px"
                       :show-footer="showFooter">
            <div class="dialog_content">
              <el-form @submit.native.prevent
                       label-position="top"
                       :model="dept"
                       ref="form"
                       size="medium"
                       label-width="100px"
                       style="margin-top: 10px"
                       :disabled="disabled"
                       :rules="rules">
                <el-row>
                  <el-col :span="24">
                    <el-form-item label="部门名称"
                                  prop="name">
                      <el-input v-model="dept.name"
                                placeholder="部门名称"></el-input>
                    </el-form-item>
                  </el-col>
                  <el-col :span="24">
                    <el-form-item label="职能"
                                  prop="function">
                      <el-input v-model="dept.function"
                                placeholder="职能"></el-input>
                    </el-form-item>
                  </el-col>
                  <el-col :span="24">
                    <el-form-item label="备注"
                                  prop="notes">
                      <el-input v-model="dept.notes"
                                placeholder="备注"></el-input>
                    </el-form-item>
                  </el-col>
                </el-row>
              </el-form>
            </div>
          </base-dialog>
          <!--          </el-card>-->
        </div>
      </template>
    </base-layout>
  </div>
</template>
<script>
// import { clearObj } from '@shared/utils/util';
import { create, deleteDept, edit, existName, flatStructure, getDeptDetail, getDeptList } from '@shared/api/System/Dept';
import BaseLayout from '@/components/common/BaseLayout';
import BaseTableRefactor from '@/components/common/BaseTableRefactor';
import { validatenull, validateSpecialCode } from '@shared/utils/validate';

export default {
  name: 'DeptMgr',
  components: { BaseTableRefactor, BaseLayout },
  data () {
    const validateName = (rule, value, callback) => {
      if (validatenull(value)) {
        callback();
      } else {
        if (!validatenull(this.name) && this.name === value) {
          callback();
        } else {
          existName(this.currentNodeData.id, value)
            .then(({ data }) => {
              if (data.success) {
                if (!data.results) {
                  callback();
                } else {
                  callback(new Error('名称不能重复'));
                }
              }
            });
        }
      }
    };
    const checkSpecialCode = (rule, value, callback) => {
      if (validatenull(value)) {
        callback();
      } else {
        if (!validateSpecialCode(value)) {
          callback(new Error('不允许输入特殊字符'));
        } else {
          callback();
        }
      }
    };
    return {
      expandedKeys: [],
      rules: {
        name: [
          { required: true, message: '请输入部门名称', trigger: 'blur' },
          {
            required: true,
            trigger: 'change',
            validator: validateName,
          },
          { validator: checkSpecialCode, trigger: 'change' },
          { max: 25, message: '最大长度为25位字符', trigger: 'blur' },
        ],
        function: [
          { max: 25, message: '最大长度为25位字符', trigger: 'blur' },
          { validator: checkSpecialCode, trigger: 'change' },
        ],
        notes: [
          { max: 100, message: '最大长度为100位字符', trigger: 'blur' },
          { validator: checkSpecialCode, trigger: 'change' },
        ],
      },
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
      props: {
        label: 'name',
        value: 'id',
        children: 'children',
      },
      dialogVisible: false,
      tableData: [],
      childrenData: [],
      nameSearch: '',
      listLoading: true,
      queryForm: {
        name: '',
        id: '',
        function: '',
      },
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
      ],
      dept: {
        id: '',
        name: '',
        notes: '',
        pid: '',
        function: '',
      },
      name: '',
      pageSize: 10,
      currentPage: 1,
      totalSize: 0,
      dialogTitle: '新增部门信息',
      disabled: false,
      showFooter: true,
      multipleSelection: [],
      currentNode: {},
      treeData: [],
      btnType: '',
      currentNodeData: {},
      screenHeight: 0,
      reloadPid: '',
    };
  },
  computed: {
    ids () {
      let ids = [];
      this.multipleSelection.forEach(ele => {
        ids.push(ele.id);
      });
      return ids.join(',');
    },
  },
  created () {
    this.getTreeData(true);
  },
  mounted () {
    this.$nextTick(() => {
      this.rerender();
      window.addEventListener('resize', this.rerender);
    });
  },
  beforeDestroy () {
    window.removeEventListener('resize', this.rerender);
  },
  methods: {
    rerender () {
      this.screenHeight = window.innerHeight;
    },
    close () {
      this.$refs.dialog.destroy();
    },
    open () {
      this.$refs.dialog.open();
    },
    /**
     * 树点击事件
     */
    itemClickListener (data, node) {
      this.currentNodeData = data;
      this.currentNode = node;
      flatStructure(data.id).then(res => {
        const { data } = res;
        if (data.success) {
          this.childrenData = data.results;
        }
      });
    },
    afterDelItemClickListener (data, node) {
      this.currentNode = node;
      if (data.id !== -2) {
        this.reloadPid = data.pid;
      } else {
        this.reloadPid = data.id;
      }
      flatStructure(this.reloadPid).then(res => {
        const { data } = res;
        this.currentNodeData = data.results[0];
        console.log(data);
        if (data.success) {
          this.childrenData = data.results;
        }
      });
    },
    onLoad (page, queryForm) {
      console.log('page----', page);
      console.log('queryForm----', queryForm);
      flatStructure(this.currentNodeData.id).then(res => {
        const { data } = res;
        if (data.success) {
          this.childrenData = data.results;
        }
      });
    },
    /**
     * 新增数据
     */
    addData () {
      this.viewAndEdit('add');
    },
    viewAndEdit (type, id) {
      this.btnType = type;
      if (type === 'add') {
        this.disabled = false;
        this.showFooter = true;
        this.dialogTitle = '新增部门信息';
        this.dept = {};
        this.open();
      } else if (type === 'view') {
        this.dialogTitle = '查看部门信息';
        this.disabled = true;
        this.showFooter = false;
        this.view(id);
        this.open();
        this.$nextTick(() => {
          this.$refs.form.clearValidate();
        });
      } else if (type === 'edit') {
        this.dialogTitle = '编辑部门信息';
        this.disabled = false;
        this.showFooter = true;
        this.view(id);
        this.open();
      }
    },
    submit (done) {
      if (this.btnType === 'add') {
        this.$refs.form.validate(valid => {
          if (valid) {
            let dept = this.dept;
            dept.pid = this.currentNodeData.id;
            let that = this;
            that.createApi(dept).then(() => {
              this.getTreeData().then(() => {
                this.itemClickListener(this.currentNodeData);
                this.$refs.tree.$refs.tree.setCurrentKey(
                  this.currentNodeData.id,
                );
                this.expandedKeys = [this.currentNodeData.id];
              });
              done();
              this.close();
            });
          } else {
            done();
            console.log('error submit!!');
            return false;
          }
        });
      } else if (this.btnType === 'edit') {
        this.$refs.form.validate(valid => {
          if (valid) {
            this.editApi(this.dept).then(() => {
              this.getTreeData().then(() => {
                this.itemClickListener(this.currentNodeData);
                this.$refs.tree.$refs.tree.setCurrentKey(
                  this.currentNodeData.id,
                );
                this.expandedKeys = [this.currentNodeData.id];
              });
              done();
              this.close();
            });
          } else {
            done();
            console.log('error submit!!');
            return false;
          }
        });
      }
    },
    view (id) {
      getDeptDetail(id).then(res => {
        const { data } = res;
        if (data.success) {
          this.dept = data.results;
          this.name = this.dept.name;
          this.open();
        }
      });
    },
    deleteRow (id, needConfirm) {
      if (needConfirm) {
        this.$confirm('是否确定删除该记录?', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning',
        }).then(() => {
          this.deleteApi(id).then(() => {
            this.getTreeData().then(() => {
              console.log(this.currentNodeData);
              if (id === this.currentNodeData.id) {
                // 如果删除的是最后的节点择删除后重新加载该删除节点的上一级节点
                this.afterDelItemClickListener(this.currentNodeData);
                this.$refs.tree.$refs.tree.setCurrentKey(
                  this.currentNodeData.pid,
                );
                this.expandedKeys = [this.currentNodeData.pid];
              } else {
                this.itemClickListener(this.currentNodeData);
                this.$refs.tree.$refs.tree.setCurrentKey(
                  this.currentNodeData.id,
                );
                this.expandedKeys = [this.currentNodeData.id];
              }
            });
          });
        });
      } else {
        this.deleteApi(id).then(() => {
          this.getTreeData().then(() => {
            let arr = id.split(',');
            if (
              id === this.currentNodeData.id ||
              arr.indexOf(this.currentNodeData.id + '') !== -1
            ) {
              // 如果删除的是最后的节点择删除后重新加载该删除节点的上一级节点
              this.afterDelItemClickListener(this.currentNodeData);
              this.$refs.tree.$refs.tree.setCurrentKey(
                this.currentNodeData.pid,
              );
              this.expandedKeys = [this.currentNodeData.pid];
            } else {
              this.itemClickListener(this.currentNodeData);
            }
            this.$refs.tree.$refs.tree.setCurrentKey(this.currentNodeData.id);
            this.expandedKeys = [this.currentNodeData.id];
          });
        });
      }
    },
    /**
     * 加载左侧树数据
     */
    async getTreeData (status) {
      await getDeptList().then(res => {
        const { data } = res;
        if (data.success) {
          this.treeData = data.results;
          if (status) {
            this.$nextTick(() => {
              document.querySelector('.DeptMgr .el-tree-node__content') &&
                document
                  .querySelector('.DeptMgr .el-tree-node__content')
                  .click();
            });
          }
        }
      });
    },
    /**
     * 新增
     * @param dept
     * @returns {Promise<void>}
     */
    async createApi (dept) {
      await create(dept).then(res => {
        let { data } = res;
        if (data.success) {
          this.$message({
            type: 'success',
            message: data.msg,
          });
        }
      });
    },
    /**
     * 编辑
     * @param dept
     */
    async editApi (dept) {
      await edit(dept).then(res => {
        let { data } = res;
        if (data.success) {
          this.$message({
            type: 'success',
            message: data.msg,
          });
        }
      });
    },
    /**
     * 删除
     * @param ids
     */
    async deleteApi (ids) {
      if (typeof ids === 'string') {
        let arr = ids.split(',');
        console.log(arr);
        console.log(ids);
        let index = arr.indexOf('-2');
        if (index !== -1) {
          arr.splice(index, 1);
          console.log(arr);
          this.$message.error('不能删除根部门');
          ids = arr.join(',');
        }
        console.log(ids);
        if (!validatenull(ids)) {
          await deleteDept(ids).then(res => {
            let { data } = res;
            if (data.success) {
              this.$message.success(data.msg);
            }
          });
        }
      } else {
        if (ids === -2) {
          this.$message.error('不能删除根部门');
        } else {
          await deleteDept(ids).then(res => {
            let { data } = res;
            if (data.success) {
              this.$message.success(data.msg);
            }
          });
        }
      }
    },
  },
};
</script>
<style scoped lang="scss">
.main {
  padding: 16px;

  ::v-deep .center {
    .table_main {
      .table_content {
        padding-bottom: 0;
      }
    }
  }
}

.pagination {
  float: right;
  margin-top: 8px;
}

::v-deep .el-table .cell {
  line-height: 20px;
}

.el-table__header-wrapper .el-table-column--selection .el-checkbox {
  display: none;
}
</style>
