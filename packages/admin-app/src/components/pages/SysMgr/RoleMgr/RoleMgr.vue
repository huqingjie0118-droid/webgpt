<!--
 * @description: 角色管理
 * @author: 王磊
 * @date: 2020-10-16 13:59
 -->
<template>
  <div class="role_main RoleMgr"
       :style="{
    height: screenHeight - headerHeight - tabHeight + 'px',
  }">
    <div class="role_container">
      <div class="role_left">
        <div class="role_tree_title">
          <span>角色管理</span>
          <span style="float: right;display:flex">
            <el-tooltip class="item"
                        effect="dark"
                        content="新增角色"
                        placement="bottom">
              <el-button circle
                         icon="el-icon-plus"
                         type="primary"
                         @click="openDialog(true)"></el-button>
            </el-tooltip>
            <el-tooltip class="item"
                        effect="dark"
                        content="编辑角色"
                        placement="bottom">
              <el-button circle
                         icon="el-icon-edit"
                         type="primary"
                         @click="openDialog(false)"></el-button>
            </el-tooltip>
            <el-tooltip class="item"
                        effect="dark"
                        content="删除角色"
                        placement="bottom">
              <el-button circle
                         icon="el-icon-delete"
                         plain
                         type="danger"
                         @click="remove"></el-button>
            </el-tooltip>
            <el-dropdown split-button
                         type="primary"
                         @click="exportExcel()">
              角色导出
              <el-dropdown-menu slot="dropdown">
                <el-dropdown-item @click.native="exportUserRole()"
                                  v-loading.fullscreen.lock="loading"
                                  element-loading-text="权限清单导出中...">权限清单导出
                </el-dropdown-item>
              </el-dropdown-menu>
            </el-dropdown>
          </span>
        </div>
        <div class="role_tree_content">
          <base-tree ref="tree"
                     show-checkbox
                     :check-on-click-node="false"
                     :highlight-current="true"
                     :props="props"
                     :data="roleList"
                     @node-click="itemClickListener"
                     node-key="id">
          </base-tree>
        </div>
      </div>
      <div class="role_content">
        <el-tabs type="border-card"
                 v-model="activeName"
                 style="height: 100%; width: 100%"
                 @tab-click="tabClick">
          <el-tab-pane label="分配业务模型"
                       name="1"
                       v-if="this.userInfo.id !== -2">
            <div class="tab_pane_content"
                 v-if="name === '1'">
              <role-split name="1"
                          title="模型"
                          :roleId="roleId"></role-split>
            </div>
          </el-tab-pane>
          <el-tab-pane label="分配用户"
                       name="2">
            <div class="tab_pane_content"
                 v-if="name === '2'">
              <role-split name="2"
                          title="用户"
                          :roleId="roleId"></role-split>
            </div>
          </el-tab-pane>
          <el-tab-pane label="分配权限"
                       name="3"
                       v-if="this.userInfo.id !== -2">
            <div class="tab_pane_content"
                 v-if="name === '3'">
              <role-split name="3"
                          title="权限"
                          :roleId="roleId"></role-split>
            </div>
          </el-tab-pane>
          <el-tab-pane label="分配功能点"
                       name="4">
            <div class="funcBox">
              <div class="tab_pane_content">
                <base-tree ref="funcTree"
                           class="funcTree"
                           :height="screenHeight - headerHeight - tabHeight - 180 + 'px'"
                           :expand-on-click-node="false"
                           :default-expand-all="true"
                           current-node-key="2"
                           node-key="id"
                           :data="treeData"
                           :props="defaultProps"
                           show-checkbox
                           @node-click="treeClick"
                           @command="command">
                  <template slot="toolButton">
                    <el-tooltip class="item"
                                effect="dark"
                                content="保存"
                                placement="bottom">
                      <el-button circle
                                 icon="iconfont icon_baocun"
                                 type="primary"
                                 @click="assignFunc"></el-button>
                    </el-tooltip>
                    <el-tooltip class="item"
                                effect="dark"
                                content="刷新"
                                placement="bottom">
                      <el-button circle
                                 icon="el-icon-refresh"
                                 type="primary"
                                 @click="refresh"></el-button>
                    </el-tooltip>
                  </template>
                </base-tree>
              </div>
              <el-card title="按钮权限"
                       class="box-card"
                       :collapsible="false"
                       v-if="showBtnTable">
                <div class="text item">
                  <base-table ref="mTable"
                              showSelection
                              showIndex
                              table-title="功能点按钮"
                              style="height: 500px"
                              :data="allData"
                              :columns="btnColumns"
                              :showRowTool="false"
                              @onLoad="btnOnLoad"
                              @handleSelectionChange="handleSelectionChange">
                    <template slot="tableHead">
                      <el-button slot="reference"
                                 :loading="saveLoading"
                                 @click="saveBtn">
                        批量保存
                      </el-button>
                    </template>
                  </base-table>
                </div>
              </el-card>
            </div>
          </el-tab-pane>
        </el-tabs>
      </div>
    </div>
    <base-dialog ref="dialog"
                 :title="mTitle"
                 @close="close"
                 @save="create"
                 height="600px">
      <div class="dialog_content">
        <div class="dialog_content">
          <el-form @submit.native.prevent
                   label-position="top"
                   :model="form"
                   ref="form"
                   size="medium"
                   label-width="100px"
                   style="margin-top: 10px"
                   :disabled="disabled"
                   :rules="rules">
            <el-row>
              <el-col :span="24">
                <el-form-item label="角色名称"
                              prop="name">
                  <el-input v-model="form.name"
                            placeholder="角色名称"></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item label="备注"
                              prop="notes">
                  <el-input v-model="form.notes"
                            placeholder="备注"></el-input>
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>
        </div>
      </div>
    </base-dialog>
  </div>
</template>

<script>
import { getDeptDetail } from '@shared/api/System/Dept';
import {
  edit,
  existName,
  exportRoles,
  exportUserRole,
  getAllBtn,
  getBtn,
  getFuncList,
  getFunctionTree,
  getList,
  getRoleDetail,
  remove,
  save,
  saveBtn,
  setRoleFunc
} from '@shared/api/System/Role';
import BaseForm from '@/components/common/BaseForm';
import BaseLayout from '@/components/common/BaseLayout';
import BaseTab from '@/components/common/BaseTab';
import BaseTable from '@/components/common/BaseTable';
import BaseTransfer from '@/components/common/BaseTransfer';
import BaseTree from '@/components/common/BaseTree';
import RoleSplit from '@/components/pages/SysMgr/RoleMgr/RoleSplit';
import { clearObj } from '@shared/utils/util';
import { validatenull, validateSpecialCode } from '@shared/utils/validate';
import { mapGetters } from 'vuex';

export default {
  name: 'RoleMgr',
  components: {
    RoleSplit,
    BaseTab,
    BaseTree,
    BaseLayout,
    BaseForm,
    BaseTable,
    BaseTransfer,
  },
  data () {
    return {
      rules: {
        name: [
          { required: true, message: '请输入角色名称', trigger: 'blur' },
          {
            required: true,
            trigger: 'change',
            validator: this.existName,
          },
          { validator: this.checkSpecialCode, trigger: 'change' },
          { max: 25, message: '最大长度为25位字符', trigger: 'blur' },
        ],
        notes: [
          { max: 50, message: '最大长度为50位字符', trigger: 'blur' },
          { validator: this.checkSpecialCode, trigger: 'change' },
        ],
      },
      form: {
        id: '',
        name: '',
        notes: '',
      },
      roleList: [],
      props: {
        label: 'name',
        value: 'id',
      },
      name: '2',
      toolButton: [
        {
          label: '保存',
          icon: 'el-icon-plus',
          command: 'assignFunc',
        },
        {
          label: '刷新',
          icon: 'fa fa-refresh',
          command: 'refresh',
        },
      ],
      tableLayoutConfig: {
        value: 'wrapper',
        layout: 'col',
        items: [
          {
            value: 'top',
          },
          {
            value: 'center',
          },
        ],
      },
      userSearchForm: {},
      userRightSearchForm: {},
      defaultProps: {
        label: 'name',
        children: 'children',
      },
      btnData: [],
      btnColumns: [
        {
          label: '按钮名称',
          prop: 'type',
        },
        {
          label: '权限key',
          prop: 'btnKey',
        },
      ],
      treeData: [],
      expandAll: false,
      rightWidth: 300,
      bottomHeight: 500,
      topHeight: 170,
      schemaLeftPage: {
        pageSize: 25,
        currentPage: 1,
        totalSize: 0,
      },
      schemaRightPage: {
        pageSize: 25,
        currentPage: 1,
        totalSize: 0,
      },
      userLeftPage: {
        pageSize: 25,
        currentPage: 1,
        totalSize: 0,
      },
      userRightPage: {
        pageSize: 25,
        currentPage: 1,
        totalSize: 0,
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
      tableData: [],
      activeName: '2',
      dialogVisible: false,
      disabled: false,
      overHeight: '100%',
      overWidth: '100%',
      rightCollapse: true,
      bottomCollapse: true,
      isAction: false,
      roleId: '',
      position: {
        position: 'absolute',
        width: '100%',
        height: '100%',
      },
      schemaColumns: [
        {
          label: '名称',
          prop: 'schemaName',
        },
      ],
      businessColumns: [
        {
          label: '名称',
          prop: 'name',
        },
      ],
      userColumns: [
        {
          label: '用户名',
          prop: 'username',
        },
        {
          label: '真实姓名',
          prop: 'fullName',
        },
        {
          label: '部门',
          prop: 'deptName',
        },
      ],
      authorityColumns: [
        {
          label: '权限名称',
          prop: 'buttonTypeName',
        },
      ],
      schemaList: [],
      schemaRightList: [],
      userList: [],
      userRightList: [],
      authorityLeftData: [],
      authorityRightData: [],
      businessData: [
        {
          id: '1',
          name: '试验资源管理',
        },
        {
          id: '2',
          name: '协同模型',
        },
        {
          id: '3',
          name: '检验试验数据管理',
        },
      ],
      layoutConfig: {
        value: 'wrapper',
        layout: 'row',
        items: [
          {
            value: 'wrapper',
            layout: 'col',
            items: [
              {
                value: 'center',
              },
              {
                value: 'bottom',
              },
            ],
          },
          {
            value: 'right',
          },
        ],
      },
      searchColumns: [
        {
          text: '角色名称',
          sColumnName: 'name',
          className: 'SimpleColumnDesc',
          isRequired: true,
        },
      ],
      formColumns: [
        {
          text: '角色名称',
          sColumnName: 'name',
          className: 'SimpleColumnDesc',
          isRequired: true,
          // 验证方法规则
          customerRules: [
            {
              required: true,
              trigger: 'blur',
              validator: this.existName,
            },
          ],
        },
        {
          text: '备注',
          sColumnName: 'notes',
          className: 'SimpleColumnDesc',
        },
      ],
      columns: [
        {
          label: '角色名称',
          prop: 'name',
        },
        {
          label: '备注',
          prop: 'notes',
        },
      ],
      screenHeight: 0,
      functionId: '',
      selectionList: [],
      userName: '',
      allData: [],
      showBtnTable: false,
      saveLoading: false,
      btnKeys: [],
      isCreate: true,
      mTitle: '新增角色',
      loading: false,
      userInfo: {},
    };
  },
  computed: {
    ...mapGetters(['headerHeight', 'tabHeight']),
  },
  created () {
    this.initTreeData();
    this.getRoleList();
    this.userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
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
    btnOnLoad (functionId, name, roleId) {
      this.selectionList = [];
      this.btnKeys = [];
      const ids = this.allData.map(i => i.btnKey);
      getBtn(functionId, name, roleId).then(({ data }) => {
        this.btnData = data.results;
        this.$refs.mTable.clearSelection();
        if (data.results.btnKeys.length !== 0) {
          this.btnData.btnKeys.forEach(i => {
            if (
              ids.includes(i) &&
              this.allData.filter(ii => ii.btnKey === i).length
            ) {
              this.$refs.mTable.toggleRowSelection(
                this.allData.filter(ii => ii.btnKey === i)[0],
                true,
              );
            }
          });
        }
      });
    },
    handleSelectionChange (val) {
      this.selectionList = val;
    },
    rerender () {
      this.screenHeight = window.innerHeight;
    },
    close () {
      this.$refs.dialog.destroy();
    },
    open () {
      this.$refs.dialog.open();
    },
    openDialog (isCreate) {
      this.isCreate = isCreate;
      if (isCreate) {
        this.mTitle = '新增角色';
        this.form = {};
        this.open();
      } else {
        this.mTitle = '修改角色';
        const nodes = this.$refs.tree.$refs.tree.getCheckedNodes();
        console.log('seclect nodes: ', nodes);
        if (nodes.length) {
          if (nodes.length > 1) {
            this.$message.error('只能选择一个进行修改');
          } else {
            this.form = {
              id: nodes[0].id,
              name: nodes[0].name,
              notes: nodes[0].notes,
            };
            this.open();
          }
        } else {
          this.$message.error('请先选择一个角色再进行修改操作');
        }
      }
    },
    getRoleList () {
      getList().then(({ data }) => {
        if (data.success) {
          this.roleList = data.results;
          this.$nextTick(() => {
            document.querySelector('.RoleMgr .el-tree-node__content') &&
              document.querySelector('.RoleMgr .el-tree-node__content').click();
          });
        }
      });
    },
    getDetail (id, done) {
      getRoleDetail(id).then(res => {
        const { data } = res;
        this.name = data.results.name;
        done(data);
      });
    },
    // 1
    create (done) {
      this.changeLoading(true);
      this.$refs.form.validate(valid => {
        if (valid) {
          if (this.isCreate) {
            // 创建
            save(this.form)
              .then(({ data }) => {
                if (data.success) {
                  this.getRoleList();
                  this.close();
                  this.changeLoading(false);
                  done();
                }
              })
              .catch(res => {
                this.changeLoading(false);
              });
          } else {
            // 修改
            this.edit(this.form, done);
          }
        } else {
          done();
          return false;
        }
      });
    },
    edit (form, done) {
      edit(form)
        .then(res => {
          const { data } = res;
          this.getRoleList();
          this.close();
          this.changeLoading(false);
          done(data);
        })
        .catch(res => {
          this.changeLoading(false);
          done(res);
        });
    },
    changeLoading (loading) {
      this.$refs.dialog.loading = loading;
      console.log('this.$refs.dialog.loading: ', this.$refs.dialog.loading);
    },
    remove () {
      let keys = this.$refs.tree.$refs.tree.getCheckedKeys();
      if (validatenull(keys)) {
        this.$message.error('请至少勾选一条角色数据进行删除');
        return;
      }
      this.$confirm('此操作将删除该条记录, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }).then(() => {
        remove(keys.join(',')).then(({ data }) => {
          if (data.success) {
            this.userName = ""
            this.getRoleList();
          }
        });
      });
    },
    removeSystemFunc (functions) {
      var _this = this;
      var newData = functions.filter(x => x.id !== 10);
      newData.forEach(
        x => x.children && (x.children = _this.removeSystemFunc(x.children)),
      );
      return newData;
    },
    // 初始化功能树数据
    initTreeData () {
      getFunctionTree().then(response => {
        if (response.data) {
          // let dataArr = [];
          // dataArr.push(response.data.results);
          this.treeData = this.removeSystemFunc([response.data.results]);
          // modify by DuanDuanPan 20210908 隐藏系统管理功能点

          this.treeData[0].tbomFlag = this.treeData[0].tbomFlag + '';
          // 默认选中根节点
          this.editFormValue = this.treeData[0];
          this.editFormVisible = true;
        }
      });
    },
    // 默认被选中功能点
    initFuncList (roleId) {
      let funIds = [];
      getFuncList(true, roleId).then(res => {
        const { data } = res;
        if (data.success) {
          data.results.forEach(ele => {
            funIds.push(ele.id);
          });
          // 确保组件已挂载后再访问 $refs
          this.$nextTick(() => {
            if (this.$refs.funcTree && this.$refs.funcTree.$refs.tree) {
              this.$refs.funcTree.$refs.tree.setCheckedKeys(funIds);
            }
          });
        }
      });
    },
    // 右侧Tree刷新
    refresh () {
      this.initFuncList(this.roleId);
    },
    // 分配功能点
    assignFunc () {
      let optIds = this.$refs.funcTree.$refs.tree.getCheckedKeys();
      setRoleFunc(this.roleId, optIds.join(','), true)
        .then(res => {
          const { data } = res;
          if (data.success) {
            this.initFuncList(this.roleId);
            this.$message.success('分配功能点成功');
          } else {
            this.$message.error(data.msg);
          }
        });
    },
    clearQuery (status) {
      if (!status) {
        this.userSearchForm = clearObj(this.userSearchForm);
        this.$refs.users.onLoad(this.userSearchForm);
      } else {
        this.userRightSearchForm = clearObj(this.userRightSearchForm);
        this.$refs.users.onLoad({}, this.userRightSearchForm);
      }
    },
    search (status) {
      if (!status) {
        this.$refs.users.onLoad(this.userSearchForm);
      } else {
        this.$refs.users.onLoad({}, this.userRightSearchForm);
      }
    },
    deptEcho (id) {
      let result = '';
      if (id) {
        getDeptDetail(id).then(res => {
          const { data } = res;
          if (data.success) {
            result = data.results.name;
          }
        });
      }
      return result;
    },
    tabClick (params) {
      this.name = params.name;
    },
    command ({ command, data, node, tree }) {
      switch (command) {
        case 'assignFunc':
          this.assignFunc();
          break;
        case 'refresh':
          this.refresh();
          break;
        default:
          break;
      }
    },
    existName (rule, value, callback) {
      if (validatenull(value)) {
        callback();
      } else {
        if (!validatenull(this.name) && this.name === value) {
          callback();
        } else {
          existName(value).then(({ data }) => {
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
    },
    checkSpecialCode (rule, value, callback) {
      if (validatenull(value)) {
        callback();
      } else {
        if (!validateSpecialCode(value)) {
          callback(new Error('不允许输入特殊字符'));
        } else {
          callback();
        }
      }
    },
    itemClickListener (data) {
      this.roleId = data.id;
      this.userName = data.name;
      // console.log('roleId -> ', this.roleId);
      // console.log('userName -> ', this.userName);
      this.initFuncList(this.roleId);
    },
    treeClick (data) {
      this.functionId = data.id;
      getAllBtn(data.id).then(({ data }) => {
        this.allData = data.results;
        // 隐藏功能点按钮分配区域
        this.btnOnLoad(this.functionId, this.userName, this.roleId);
        // 隐藏功能点
        this.showBtnTable = true;
      });
    },
    saveBtn () {
      this.$confirm('确定保存选中的按钮权限？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }).then(() => {
        this.selectionList.forEach(item => this.btnKeys.push(item.btnKey));
        let form = {};
        form.functionId = this.functionId;
        form.roleId = this.roleId;
        form.btnKeys = this.btnKeys;
        this.saveLoading = true;
        saveBtn(form)
          .then(({ data }) => {
            this.saveLoading = true;
            if (data.success) {
              this.saveLoading = false;
              this.btnOnLoad(this.functionId, this.userName, this.roleId);
            }
          })
          .catch(() => {
            this.saveLoading = false;
          });
      });
    },
    // 导出角色列表Excel
    exportExcel () {
      exportRoles().then(res => {
        // application/vnd.openxmlformats-officedocument.spreadsheetml.sheet这里表示xlsx类型
        let blob = new Blob([res.data], {
          type:
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=utf-8',
        });
        let downloadElement = document.createElement('a');
        let href = window.URL.createObjectURL(blob); // 创建下载的链接
        downloadElement.href = href;
        downloadElement.download = '角色列表.xlsx'; // 下载后文件名
        document.body.appendChild(downloadElement);
        downloadElement.click(); // 点击下载
        document.body.removeChild(downloadElement); // 下载完成移除元素
        window.URL.revokeObjectURL(href); // 释放掉blob对象
      });
    },
    exportUserRole () {
      this.loading = true;
      exportUserRole()
        .then(res => {
          let blob = new Blob([res.data], {
            type:
              'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=utf-8',
          });
          let downloadElement = document.createElement('a');
          let href = window.URL.createObjectURL(blob); // 创建下载的链接
          downloadElement.href = href;
          downloadElement.download = '权限清单.xlsx'; // 下载后文件名
          document.body.appendChild(downloadElement);
          downloadElement.click(); // 点击下载
          downloadElement.remove(); // 下载完成移除元素
          this.loading = false;
        })
        .catch(() => {
          this.loading = false;
        });
    },
  },
};
</script>

<style scoped lang="scss">
.role_main {
  height: 100%;
  width: 100%;
  padding: 20px 16px 0 16px;
  background-color: $color-background-base;

  .role_container {
    background-color: $color-white;
    width: 100%;
    height: 100%;

    .role_left {
      vertical-align: top;
      display: inline-block;
      height: 100%;
      width: 300px;
      background-color: $color-white;
      border-right: 1px solid $color-border;
      border-radius: $border-radius-small;

      .role_tree_title {
        width: 100%;
        height: 60px;
        line-height: 60px;
        font-size: 18px;
        font-weight: 700;
        padding: 0 16px;
        border-bottom: 0px solid $color-border;

        ::v-deep .el-button--medium.is-circle {
          height: 32px;
        }

        ::v-deep .el-dropdown {
          width: 145px;
          margin-left: 8px;
          height: 32px;
          line-height: 32px;
        }
      }

      .role_tree_content {
        height: calc(100% - 92px);
        overflow: hidden;
        padding: 0 12px 12px 12px;
      }
    }

    .role_content {
      width: calc(100% - 305px);
      height: 100%;
      display: inline-block;
      background-color: $color-white;
      border-radius: $border-radius-small;
    }
  }
}

.tab_pane_content {
  height: 100%;
  width: 100%;
}

::v-deep .el-tabs__content {
  height: calc(100% - 45px);
  padding: 16px !important;
}

::v-deep .el-tab-pane {
  height: 100%;
}

::v-deep .el_button + .el_button {
  float: right;
}

.funcBox {
  width: 100%;
  height: 100%;
  display: flex;

  .tab_pane_content {
    flex: 4;
  }

  .funcTree {
    ::v-deep .operate {
      display: flex;
      padding: 10px 8px;

      .el-input {
        margin-right: 10px;
      }
    }
  }

  .el-card {
    flex: 6;
    border: none;
    margin-top: 8px;
    margin-left: 8px;
    box-shadow: none;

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
}
</style>
