<!--
 * @description: 子功能点管理 - 功能点管理
 * @author: 汪小龙
 * @date: 2020-09-29
 -->
<template>
  <div class="main FuncMgrBackground"
       :style="{
      height: screenHeight - 40 + 'px',
    }">
    <base-layout :layout-config="layoutConfig"
                 width="100%"
                 height="100%"
                 :left-width="288">
      <template v-slot:left>
        <base-tree :expand-on-click-node="false"
                   :default-expand-all="true"
                   current-node-key="2"
                   node-key="id"
                   :tool-button="toolButton"
                   :data="treeData"
                   :props="defaultProps"
                   @command="command"
                   @node-click="nodeClick" />
      </template>
      <template v-slot:center>
        <!--@tab-click="handleClick(tab, event)"-->
        <el-tabs v-model="activeName"
                 type="border-card"
                 @tab-click="resize">
          <el-tab-pane label="功能点基本信息"
                       name="first">
            <div v-if="editFormVisible"
                 style="padding: 8px"
                 class="text item">
              <base-form ref="editForm"
                         :columns="columns"
                         v-model="editFormData"
                         :disabled="formDisabled" />
              <div class="formoperate">
                <el-button size="small"
                           :disabled="formDisabled"
                           type="primary"
                           :loading="editLoading"
                           @click="onUpdate">保存
                </el-button>
                <el-button size="small"
                           :disabled="!canEdit"
                           type="primary"
                           @click="editFunc">修改
                </el-button>
              </div>
            </div>
          </el-tab-pane>

          <el-tab-pane label="按钮权限"
                       name="second">
            <div class="text item"
                 v-if="resizeStatus"
                 style="height: 100% ">
              <base-table ref="mTable"
                          showSelection
                          showIndex
                          table-title="功能点按钮"
                          :data="tableData"
                          :columns="tableColumns"
                          @onLoad="onLoad"
                          @handleSelectionChange="handleSelectionChange">
                <template slot="tableHead">
                  <el-button class="toolbtn"
                             @click="addBtn()">新增 </el-button>
                  <el-button slot="reference"
                             style="margin-left: 8px"
                             type="danger"
                             :loading="delLoading"
                             :disabled="!selectionList.length"
                             @click="removeBtns(functionId, btnKeys, true)">
                    批量删除
                  </el-button>
                </template>
                <template slot="extendBtns"
                          slot-scope="{ row }">
                  <el-button icon="el-icon-edit"
                             type="text"
                             @click.stop="editBtn({ row })">编辑
                  </el-button>
                  <el-button slot="reference"
                             icon="el-icon-delete"
                             type="text"
                             style="margin-left: 8px"
                             @click.stop="removeBtns(row.functionId, row.btnKey, false)">
                    删除
                  </el-button>
                </template>
              </base-table>
            </div>
          </el-tab-pane>
        </el-tabs>
        <!--<el-card title="功能点基本信息" class="box-card">-->
        <!--  -->
        <!--</el-card>-->
        <!--<el-card title="按钮权限" class="box-card">-->
        <!--  -->
        <!--</el-card>-->
      </template>
    </base-layout>

    <el-dialog width="60%"
               top="50px"
               :visible.sync="dialogVisible"
               v-if="dialogVisible">
      <base-form ref="addForm"
                 :columns="columns"
                 v-model="addFormData" />
      <span slot="footer"
            class="dialog-footer">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button :loading="loading"
                   type="primary"
                   @click="onSave">确 定</el-button>
      </span>
    </el-dialog>

    <base-dialog ref="dialog"
                 :title="dialogTitle"
                 autoHeight
                 @save="saveBtn"
                 @close="close">
      <base-form ref="btnForm"
                 class="form"
                 style="padding: 8px; background: #fff"
                 :columns="btnFormColumns"
                 :form-data="btnFormData">
      </base-form>
    </base-dialog>
  </div>
</template>

<script>
import BaseForm from '@/components/common/BaseForm';
import OrientForm from '@/components/common/OrientForm';
// import TestMgr from '@/components/pages/Common/Collab/TestMgr';
import {
  create,
  createBtn,
  getFunctionTree,
  queryBtns,
  remove,
  removeBtn,
  update,
  updateBtn,
} from '@shared/api/System/Func';
import { getAll } from '@shared/api/System/Permission';
import { validatenull } from '@shared/utils/validate';
import { mapGetters } from 'vuex';

export default {
  name: 'FuncMgrBackground',
  components: { OrientForm, BaseForm },
  data () {
    return {
      editLoading: false,
      loading: false,
      dialogVisible: false,
      editFormVisible: false,
      formDisabled: true,
      canEdit: false,
      currentNodeId: '2',
      resizeStatus: false,
      columns: [
        {
          text: '业务功能代号',
          className: 'SimpleColumnDesc',
          sColumnName: 'code',
          isComplex: true,
          isRequired: true,
        },
        {
          text: '业务功能名称',
          className: 'SimpleColumnDesc',
          sColumnName: 'name',
          isComplex: true,
          isRequired: true,
        },
        {
          text: '位置',
          className: 'NumberColumnDesc',
          sColumnName: 'position',
          isComplex: true,
        },
        {
          text: '链接',
          className: 'SimpleColumnDesc',
          sColumnName: 'url',
          isComplex: true,
        },
        {
          text: '组件名称',
          className: 'SimpleColumnDesc',
          sColumnName: 'vueRoute',
          isComplex: true,
          isRequired: true,
        },
        {
          text: '包含Bom',
          className: 'BooleanColumnDesc',
          sColumnName: 'tbomFlag',
          aryOptions: {
            1: '是',
            0: '否',
          },
          isComplex: true,
        },
        {
          text: '图标',
          className: 'IconColumn',
          sColumnName: 'icon',
          isComplex: true,
        },
        {
          text: '备注',
          className: 'SimpleColumnDesc',
          sColumnName: 'notes',
          isComplex: true,
        },
        // {
        //   text: '绑定Tbom',
        //   sColumnName: 'tbomIds',
        //   className: 'TbomTreeSelect',
        //   isRequired: false,
        // },
      ],
      addFormData: {},
      editFormData: {},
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
      defaultProps: {
        label: 'name',
        children: 'children',
      },
      treeData: [
        // {
        //   addFlag: '1',
        //   code: '0',
        //   delFlag: '0',
        //   editFlag: '0',
        //   expanded: true,
        //   hasChildrens: false,
        //   icon: 'app/images/function/研发数据建模.png',
        //   iconCls: 'icon-function',
        //   id: '2',
        //   vueRoute: '',
        //   leaf: false,
        //   name: '根功能点 ',
        //   notes: '根节点',
        //   pid: '1',
        //   position: 1,
        //   tbomFlag: '0',
        //   text: '根功能点 ',
        //   url: '/frame/mainsys.jsp'
        // }
      ],
      toolButton: [
        {
          label: '新增',
          icon: 'el-icon-plus',
          command: 'add',
        },
        {
          label: '删除',
          icon: 'el-icon-delete',
          command: 'delete',
        },
      ],
      screenHeight: 0,
      selectionList: [],
      selectedIds: '',
      btnKeys: '',
      functionId: -1,
      tableData: [],
      tableColumns: [
        {
          label: '按钮名称',
          prop: 'type',
        },
        {
          label: '权限key',
          prop: 'btnKey',
        },
      ],
      dialogTitle: '',
      btnFormData: {},
      btnFormColumns: [
        {
          text: '按钮名称',
          sColumnName: 'type',
          className: 'SimpleColumnDesc',
          isRequired: true,
          span: 12,
        },
        {
          text: '权限key',
          sColumnName: 'btnKey',
          className: 'SimpleColumnDesc',
          isRequired: true,
          span: 12,
        },
      ],
      isCreate: true,
      delLoading: false,
      activeName: 'first',
    };
  },
  computed: {
    ...mapGetters(['tabHeight']),
  },
  created () {
    this.initTreeData();
    // this.$api.funcMgr.getByPid().then(response => {
    //   if (response.data) {
    //     that.data = response.data.data;
    //     that.updateForm = that.data[0];
    //   }
    // });
    // this.formValue = {
    //   addFlag: '1',
    //   code: '0',
    //   delFlag: '0',
    //   editFlag: '0',
    //   expanded: true,
    //   hasChildrens: false,
    //   icon: 'app/images/function/研发数据建模.png',
    //   iconCls: 'icon-function',
    //   id: '2',
    //   leaf: false,
    //   name: '根功能点',
    //   notes: '根节点',
    //   pid: '1',
    //   position: 1,
    //   tbomFlag: '0',
    //   text: '根功能点 ',
    //   url: '/frame/mainsys.jsp',
    //   vueRoute: ''
    // }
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
    open () {
      this.$refs.dialog.open();
    },
    close () {
      this.$refs.dialog.loading = false;
      this.$refs.dialog.destroy();
    },
    saveBtn () {
      this.$refs.btnForm.validate(valid => {
        if (valid) {
          if (this.isCreate) {
            createBtn(this.btnFormData)
              .then(({ data }) => {
                this.close();
                if (data.success) {
                  this.onLoad();
                  this.updateBtnPremission();
                }
              })
              .catch(() => {
                this.$refs.dialog.loading = false;
              });
          } else {
            updateBtn(this.btnFormData)
              .then(({ data }) => {
                this.close();
                if (data.success) {
                  this.onLoad();
                  this.updateBtnPremission();
                }
              })
              .catch(() => {
                this.$refs.dialog.loading = false;
              });
          }
        } else {
          this.$refs.dialog.loading = false;
        }
      });
    },
    handleSelectionChange (val) {
      this.selectionList = val;
      // console.log('val: ', val);
      this.btnKeys = this.selectionList.map(item => item.btnKey).join(',');
      // console.log('btnKeys: ', this.btnKeys);
      // this.selectedIds = this.selectionList.map((item) => item.id).join(',');
      // console.log('selectedIds: ', this.selectedIds);
    },
    onLoad () {
      queryBtns(this.functionId)
        .then(({ data }) => {
          if (data.success) {
            console.log('table data: ', data.results);
            this.tableData = data.results;
          }
        })
        .catch(() => { });
    },
    addBtn () {
      this.isCreate = true;
      this.dialogTitle = '新增按钮';
      this.btnFormData = {};
      this.btnFormData.functionId = this.functionId;
      this.open();
    },
    editBtn (row) {
      console.log('row: ', row);
      this.isCreate = false;
      this.dialogTitle = '编辑按钮';
      this.btnFormData.type = row.row.type;
      this.btnFormData.btnKey = row.row.btnKey;
      this.open();
    },
    removeBtns (functionId, btnKeys, isMultiSelect) {
      let msg = '';
      if (isMultiSelect) {
        const len = this.btnKeys.split(',').length;
        msg = `确定删除选中的${len}条产品？`;
      } else {
        msg = '确定删除么？';
      }
      this.$confirm(msg, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }).then(() => {
        this.delLoading = true;
        removeBtn(functionId, btnKeys)
          .then(({ data }) => {
            this.delLoading = false;
            if (data.success) {
              this.onLoad();
              this.updateBtnPremission();
            }
          })
          .catch(() => {
            this.delLoading = false;
          });
      });
    },
    rerender () {
      this.screenHeight = window.innerHeight;
    },
    resize () {
      this.resizeStatus = false;
      this.resizeStatus = true;
    },
    initTreeData () {
      getFunctionTree('2').then(response => {
        if (response.data) {
          // let dataArr = [];
          // dataArr.push(response.data.results);
          this.treeData = [response.data.results];
          this.treeData[0].tbomFlag = this.treeData[0].tbomFlag + '';
          // 默认选中根节点
          this.editFormData = this.treeData[0];
          this.editFormVisible = true;
          this.$nextTick(() => {
            document.querySelector(
              '.FuncMgrBackground .el-tree-node__content',
            ) &&
              document
                .querySelector('.FuncMgrBackground .el-tree-node__content')
                .click();
          });
        }
      });
    },
    command ({ command, data, node, tree }) {
      console.log(command, data);
      switch (command) {
        case 'add':
          this.addFunc(data);
          break;
        case 'delete':
          this.deleteFunc(data);
          break;
        default:
          break;
      }
    },
    nodeClick (data, node) {
      this.activeName = 'first';
      data.tbomFlag = data.tbomFlag + '';
      // todo 点击节点刷新右侧功能点表单
      this.currentNodeId = data.id;
      this.canEdit = true;
      this.formDisabled = true;
      this.editFormVisible = false;
      this.canEdit = data.editFlag === '1';
      this.$nextTick(() => {
        this.editFormData = data;
        if (validatenull(data.tbomIds)) {
          this.editFormData['tbomIds'] = '';
        }
        console.log('data', data);
        this.editFormVisible = true;
        this.functionId = data.id;
        this.btnFormData.functionId = data.id;
        this.onLoad();
      });
    },
    addFunc (data) {
      console.log('data:', data);
      if (data.addFlag === '0') {
        this.$message({
          message: '系统功能点下禁止新增其他功能点',
          type: 'warning',
          duration: 1000,
        });
        return;
      }
      this.addFormData = {};
      this.dialogVisible = true;
    },
    editFunc () {
      this.formDisabled = false;
      this.canEdit = false;
      this.$refs.editForm.$refs.tbomIds[0].getTboms();
    },
    deleteFunc (data) {
      if (data.delFlag === '0') {
        this.$message({
          message: '系统功能点禁止删除',
          type: 'warning',
          duration: 1000,
        });
        return;
      }
      this.$confirm('确定删除选中功能点?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      })
        .then(() => {
          remove(data.id).then(response => {
            if (response.data && response.data.success) {
              this.$message({
                message: response.data.msg,
                type: 'success',
                duration: 1000,
              });
              // todo 刷新左侧树结构
              this.initTreeData();
            } else {
              this.$message({
                message: response.data.msg,
                type: 'error',
                duration: 1000,
              });
            }
          });
        })
        .catch(() => { });
    },
    onUpdate () {
      this.editLoading = true;
      this.$refs.editForm.$refs.form.validate(valid => {
        if (valid) {
          update(this.$refs.editForm.form)
            .then(({ data }) => {
              if (data.success) {
                this.initTreeData();
              }
              this.editLoading = false;
            });
          this.canEdit = true;
          this.formDisabled = true;
        } else {
          this.editLoading = false;
          return false;
        }
      });
    },
    onSave () {
      this.loading = true;
      this.$refs.addForm.form.pid = this.currentNodeId;
      this.$refs.addForm.form.position = this.$refs.addForm.form.position
        ? this.$refs.addForm.form.position
        : 0;
      this.$refs.addForm.$refs.form.validate(valid => {
        if (valid) {
          create(this.$refs.addForm.form)
            .then(({ data }) => {
              if (data.success) {
                this.dialogVisible = false;
                this.loading = false;
                // 刷新树
                this.initTreeData();
              }
            })
            .catch(({ data }) => {
              this.$message.error(data.msg);
              this.loading = false;
            });
        } else {
          this.loading = false;
          return false;
        }
      });
      // this.$refs['addForm'].$refs.form.validate((valid) => {
      //   if (valid) {
      //
      //     console.log('提交数据：', this.$refs.addForm.form)
      //     this.$refs.addForm.form.pid = this.currentNodeId
      //     this.$api.funcMgr.create(this.$refs.addForm.form).then(response => {
      //       if (response.data && response.data.success) {
      //         this.$message({
      //           message: response.data.msg,
      //           type: 'success',
      //           duration: 1000
      //         })
      //         this.dialogVisible = false
      //         // 刷新树
      //         this.initTreeData()
      //       } else {
      //         this.$message({
      //           message: response.data.msg,
      //           type: 'error',
      //           duration: 1000
      //         })
      //       }
      //     })
      //   } else {
      //     this.$message({
      //       message: '表单校验失败',
      //       type: 'error',
      //       duration: 1000
      //     })
      //     console.log('error submit!!')
      //     return false
      //   }
      // })
    },
    updateBtnPremission () {
      getAll().then(({ data }) => {
        if (data.success) {
          const allBtn = {};
          // eslint-disable-next-line
          (data.results || []).forEach(i => {
            // eslint-disable-next-line
            (i.buttons || []).forEach(btn => {
              allBtn[`${i.vueRoute}#${btn.btnKey}`] = btn.selected;
            });
          });
          window.localStorage.setItem('allBtn', JSON.stringify(allBtn));
        }
      });
    },
  },
};
</script>

<style lang="scss" scoped>
.main {
  width: 100%;
  height: 100%;
  padding: 8px;
  /*background-color: #F5F5F5;*/
  border-radius: 4px;
}

.formoperate {
  float: right;
  margin-bottom: 20px;
  margin-right: 16px;
}

::v-deep .el-tabs__content {
  overflow: hidden;
  position: relative;
  height: calc(100% - 42px);
}

.el-card {
  border: none;
  margin-top: 8px;
  &:first-child {
    margin-top: 0;
  }
  ::v-deep .el-card__header-left::before {
    content: "";
    width: 8px;
    height: 16px;
    background: $color-primary;
    margin-right: 8px;
  }
  ::v-deep .el-card__header {
    color: $color-primary;
    border-bottom: 1px solid $color-border;
  }
  ::v-deep .el-card__body {
    padding-top: 8px;
  }
}

.box-card {
  margin: 4px;
}
</style>
