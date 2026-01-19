<template>
  <div
    class="main"
    :style="{
      height: screenHeight - headerHeight - tabHeight + 'px',
    }"
  >
    <base-layout
      width="100%"
      :left-width="300"
      :top-height="200"
      height="100%"
      :layout-config="layoutConfig"
    >
      <template v-slot:left>
        <div class="UserMgr">
          <base-tree
            :expand-on-click-node="false"
            :props="props"
            :data="treeData"
            node-key="id"
            ref="baseTree"
            :check-strictly="true"
            :default-expanded-keys="[-2]"
            @check-change="handleCheckChange"
            @node-click="itemClickListener"
          ></base-tree>
        </div>
      </template>
      <template v-slot:top>
        <div
          class="component-wrapper"
          style="text-align: center; width: 100%; height: 100%"
        >
          <el-form
            @submit.native.prevent
            :model="queryForm"
            ref="queryForm"
            size="medium"
            label-width="80px"
            style="margin-top: 8px"
          >
            <el-row :gutter="25">
              <el-col :span="8" style="text-align: right">
                <el-form-item label="账号:">
                  <el-input
                    size="small"
                    v-model="queryForm.username"
                    placeholder="账号"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="8" style="text-align: right">
                <el-form-item label="姓名:">
                  <el-input
                    size="small"
                    v-model="queryForm.fullName"
                    placeholder="姓名"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="8" style="text-align: right">
                <el-form-item label="密级:">
                  <el-select
                    v-model="queryForm.grade"
                    clearable
                    placeholder="请选择人员密级"
                    style="width: 100%"
                  >
                    <el-option
                      v-for="item in gradeList"
                      :key="item.code"
                      :label="item.text"
                      :value="item.code"
                    ></el-option>
                  </el-select>
                </el-form-item>
                <div style="text-align: right">
                  <el-form-item>
                    <el-button
                      icon="el-icon-refresh"
                      @click="clearQuery()"
                      size="mini"
                      >重置
                    </el-button>
                    <el-button
                      icon="el-icon-search"
                      type="primary"
                      @click="search()"
                      size="mini"
                      >查询
                    </el-button>
                    <!--                                      <el-button icon="el-icon-plus" type="primary" @click="openDialog('Add')" size="mini" >新增</el-button>-->
                  </el-form-item>
                </div>
              </el-col>
            </el-row>
          </el-form>
        </div>
      </template>
      <template v-slot:center>
        <div style="width: 100%; height: 100%">
          <base-table-refactor
            table-title="用户列表"
            border
            ref="table"
            :data="list"
            multiple
            show-selection
            :columns="columns"
            :page="page"
            show-index
            :search-columns="searchColumns"
            @handleSelectionChange="handleSelectionChange"
            @addData="openDialog"
            @onLoad="getUser"
            @delData="remove"
            add-btn-name="创建用户"
            @viewAndEdit="viewAndEdit"
            :showAdd="!isSafety"
            :showDelete="!isSafety"
            :rowToolsWidth="isSafety ? '300px' : '240px'"
          >
            <!-- 头部操作按钮插槽 -->
            <template slot="tableHead">
              <el-switch
                v-if="showSwitch"
                v-model="showAll"
                active-text="是否查看子部门"
                @change="changeAll"
              >
              </el-switch>
              <el-button type="primary" v-if="!isSafety" @click="openDialog"
                >创建用户</el-button
              >
              <el-button
                type="primary"
                v-if="!isSafety"
                @click="downloadTemplate"
                >下载模板</el-button
              >

              <el-button type="primary" v-if="!isSafety" @click="openUpload"
                >批量导入</el-button
              >

              <el-button
                type="danger"
                v-if="!isSafety"
                @click="batchRemoveTemplate(ids)"
                >批量删除</el-button
              >
            </template>
            <template slot="grade-column" slot-scope="scope">
              <span>{{ echo(scope.row.grade, gradeList) }}</span>
            </template>
            <template slot="isDisabled-column" slot-scope="scope">
              <el-tooltip class="item" effect="dark" placement="top-start">
                <div slot="content">
                  {{ scope.row.isDisabled ? "已禁用" : "已启用" }}
                </div>
                <el-switch
                  v-model="scope.row.isDisabled"
                  :active-value="false"
                  :inactive-value="true"
                  active-color="#13ce66"
                  inactive-color="#ff4949"
                  @change="able(scope.row)"
                >
                </el-switch>
              </el-tooltip>
            </template>
            <template slot="locked-column" slot-scope="scope">
              <el-tooltip class="item" effect="dark" placement="top-start">
                <div slot="content">
                  {{ scope.row.locked ? "未锁定" : "已锁定" }}
                </div>
                <el-switch
                  :disabled="!scope.row.locked"
                  v-model="scope.row.locked"
                  active-color="#ff4949"
                  inactive-color="#13ce66"
                  @change="locked(scope.row.id, scope.row)"
                >
                </el-switch>
              </el-tooltip>
            </template>
            <template slot="extendBtns" slot-scope="scope">
              <el-button
                icon="el-icon-search"
                type="text"
                @click.stop="viewAndEdit('view', scope.row.id)"
                >查看
              </el-button>
              <el-button
                v-if="isSafety"
                icon="el-icon-edit"
                type="text"
                @click.stop="editGrade(scope.row.id)"
                >修改密级</el-button
              >
              <el-button
                v-if="!isSafety"
                icon="el-icon-edit"
                type="text"
                @click.stop="viewAndEdit('edit', scope.row.id)"
                >编辑
              </el-button>
              <el-button
                v-if="isSafety"
                icon="el-icon-edit"
                type="text"
                @click.stop="resetPassword(scope.row.id)"
                >重置密码
              </el-button>
              <el-button
                v-if="!isSafety"
                slot="reference"
                icon="el-icon-delete"
                type="text"
                @click="remove(scope.row.id, true)"
              >
                删除
              </el-button>
            </template>
          </base-table-refactor>
        </div>
      </template>
    </base-layout>
    <base-dialog
      ref="dialog"
      :title="dialogTitle"
      @close="close"
      :show-footer="showFooter"
      @save="submit"
      height="500px"
    >
      <div class="dialog_content">
        <el-form
          @submit.native.prevent
          :model="form"
          ref="form"
          label-width="100px"
          style="margin-top: 10px"
          :disabled="disabled"
          :rules="rules"
        >
          <!-- tyle="display: flex; flex-wrap: wrap;" 对校验时表单的样式变化进行调整 -->
          <el-row style="display: flex; flex-wrap: wrap">
            <el-col :span="12">
              <el-form-item label="账号" prop="username">
                <el-input
                  v-model="form.username"
                  placeholder="账号"
                  :disabled="usernameDisabled"
                ></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="电话" prop="phone">
                <el-input
                  v-model="form.phone"
                  placeholder="固定电话"
                ></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="姓名" prop="fullName">
                <el-input v-model="form.fullName" placeholder="姓名"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="手机" prop="mobile">
                <el-input v-model="form.mobile" placeholder="手机"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="邮箱" prop="email">
                <el-input v-model="form.email" placeholder="邮箱"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="性别">
                <el-select
                  v-model="form.gender"
                  placeholder="请选择性别"
                  style="width: 100%"
                >
                  <el-option label="男" value="1"></el-option>
                  <el-option label="女" value="0"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="专业">
                <el-select
                  v-model="form.profession"
                  placeholder="请选择人员专业"
                  multiple
                  clearable
                  style="width: 100%"
                >
                  <el-option
                    v-for="item in professionList"
                    :key="item.id"
                    :label="item.name"
                    :value="item.dictionaryValue"
                  ></el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="职务">
                <el-select
                  v-model="form.duty"
                  placeholder="请选择人员职务"
                  multiple
                  clearable
                  style="width: 100%"
                >
                  <el-option
                    v-for="item in dutyList"
                    :key="item.id"
                    :label="item.name"
                    :value="item.dictionaryValue"
                  ></el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="职位" prop="post">
                <el-input v-model="form.post" placeholder="职位"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="生日">
                <el-date-picker
                  v-model="form.birthday"
                  type="date"
                  placeholder="生日"
                  value-format="yyyy-MM-dd"
                  style="width: 100%"
                ></el-date-picker>
              </el-form-item>
            </el-col>
            <el-col :span="12" v-show="isSafety || dialogTitle === '查看'">
              <el-form-item label="人员密级" prop="grade">
                <el-select
                  v-model="form.grade"
                  placeholder="请选择人员密级"
                  style="width: 100%"
                  :disabled="!isSystem"
                >
                  <el-option
                    v-for="item in gradeList"
                    :key="item.code"
                    :label="item.text"
                    :value="item.code"
                  ></el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="部门" prop="userDepartments">
                <UserMgrDeptSelect
                  v-model="form.userDepartments"
                  :disabled="disabled"
                  @inputValChange="getDepartmentData"
                ></UserMgrDeptSelect>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="备注" prop="notes">
                <el-input
                  v-model="form.notes"
                  :rows="2"
                  type="textarea"
                  placeholder="备注"
                ></el-input>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </div>
    </base-dialog>
    <base-dialog
      title="修改密级"
      @close="gradeClose"
      @save="gradeSave"
      autoHeight
      ref="gradeDialog"
    >
      <div class="dialog_content">
        <el-form
          @submit.native.prevent
          :model="form"
          label-width="100px"
          style="margin-top: 10px"
          :rules="gradeRules"
          ref="gradeForm"
        >
          <el-row>
            <el-col :span="12">
              <el-form-item label="人员密级" prop="grade">
                <el-select
                  v-model="form.grade"
                  placeholder="请选择人员密级"
                  style="width: 100%"
                  :disabled="!isSafety"
                >
                  <el-option
                    v-for="item in gradeList"
                    :key="item.code"
                    :label="item.text"
                    :value="item.code"
                  ></el-option>
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </div>
    </base-dialog>
    <base-dialog
      title="导入用户"
      height="270px"
      width="30%"
      @save="uploadUserFile"
      @close="closeUpload"
      ref="uploadUserDialog"
    >
      <div
        style="
          width: 100%;
          height: 100%;
          padding: 1% 20%;
          background-color: #fff;
        "
      >
        <el-upload
          class="upload-box"
          drag
          :auto-upload="false"
          :action="''"
          :on-change="handleTemplateChange"
          :on-remove="handleTemplateChange"
        >
          <i class="el-icon-upload"></i>
          <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
          <div class="el-upload__tip" slot="tip">只能上传xls/xlsx文件</div>
        </el-upload>
      </div>
    </base-dialog>
  </div>
</template>

<script>
import { faltTreeDictByDictCode } from "@shared/api/Common/dict";
import { getDeptList } from "@shared/api/System/Dept";
import { recordUserGradeChanged } from "@shared/api/System/LogMgr";
import { getTemplate, impotrUser } from "@shared/api/System/User";
import {
  ableUser,
  create,
  disableUser,
  getDetail,
  getUserList,
  mod,
  remove,
  reset,
  unlockUser,
  valiNameUnique,
} from "@shared/api/System/User";
import BaseTableRefactor from "@/components/common/BaseTableRefactor";
import UserMgrDeptSelect from "@/components/pages/SysMgr/UserMgr/UserMgrDeptSelect";
import { clearObj, removePropertyOfNull } from "@shared/utils/util";
import {
  validateEmail,
  validatePhone,
  validateSpecialCode,
  validateTel,
  validatenull,
} from "@shared/utils/validate";
import { mapGetters } from "vuex";
import UserSelect from "../../Common/UserSelect/UserSelect";
import { download } from "@shared/api/FileService";

export default {
  name: "UserMgr",
  components: {
    BaseTableRefactor,
    UserSelect,
    UserMgrDeptSelect,
  },
  watch: {
    "form.phone": function (curVal, oldVal) {
      if (!curVal) {
        this.form.phone = "";
        return false;
      }
      // 实时把非数字的输入过滤掉
      this.form.phone = curVal.match(/\d/gi)
        ? curVal.match(/\d/gi).join("")
        : "";
    },
  },
  data() {
    const checkPhone = (rule, value, callback) => {
      if (validatenull(value)) {
        callback();
      } else {
        if (!validatePhone(value)) {
          callback(new Error("请输入正确的手机号"));
        } else {
          callback();
        }
      }
    };
    const checkDeparments = (rule, value, callback) => {
      if (validatenull(this.departmentData)) {
        callback(new Error("请输入部门"));
      } else {
        callback();
      }
    };
    const checkTel = (rule, value, callback) => {
      if (validatenull(value)) {
        callback();
      } else {
        if (!validateTel(value)) {
          callback(new Error("请输入正确的电话号码!"));
        } else {
          callback();
        }
      }
    };
    const checkEmail = (rule, value, callback) => {
      if (validatenull(value)) {
        callback();
      } else {
        if (!validateEmail(value)) {
          callback(new Error("请输入正确的邮箱!"));
        } else {
          callback();
        }
      }
    };
    const checkSpecialCode = (rule, value, callback) => {
      if (validatenull(value)) {
        callback();
      } else {
        if (!validateSpecialCode(value)) {
          callback(new Error("不允许输入特殊字符"));
        } else {
          callback();
        }
      }
    };
    return {
      columns: [
        {
          label: "账号",
          prop: "username",
        },
        {
          label: "姓名",
          prop: "fullName",
        },
        {
          label: "是否启用",
          prop: "isDisabled",
          hidden: true,
          noShowTooltip: true,
        },
        {
          label: "是否锁定",
          prop: "locked",
          hidden: true,
          noShowTooltip: true,
        },
        {
          label: "专业",
          prop: "profession",
        },
        {
          label: "职务",
          prop: "duty",
        },
        {
          label: "职位",
          prop: "post",
        },
        {
          label: "人员密级",
          prop: "grade",
        },
      ],
      searchColumns: [
        {
          text: "账号",
          sColumnName: "username",
          className: "SimpleColumnDesc",
          isRequired: true,
        },
        {
          text: "姓名",
          sColumnName: "fullName",
          className: "SimpleColumnDesc",
        },
        {
          text: "密级",
          sColumnName: "grade",
          className: "DicColumn",
          dicConfig: {
            label: "text",
            value: "code",
            actionUrl: "/api/sysMgr/webapi/data-dict/user-secrecy",
          },
        },
      ],
      page: {
        pageSize: 25,
        currentPage: 1,
        totalSize: 0,
      },
      rules: {
        username: [{ validator: checkSpecialCode, trigger: "change" }],
        fullName: [
          { required: true, message: "请输入姓名", trigger: "blur" },
          { max: 25, message: "最大长度为25位字符", trigger: "blur" },
          { validator: checkSpecialCode, trigger: "change" },
        ],
        // password: [
        //   { required: true, message: '请输入密码', trigger: 'blur' },
        //   { max: 25, message: '最大长度为25位字符', trigger: 'blur' },
        // ],
        post: [
          { max: 25, message: "最大长度为25位字符", trigger: "blur" },
          { validator: checkSpecialCode, trigger: "change" },
        ],
        userDepartments: [
          { required: true, message: "请选择部门", trigger: "change" },
          { validator: checkDeparments, trigger: "change" },
        ],
        mobile: [{ validator: checkPhone, trigger: "change" }],
        phone: [{ validator: checkTel, trigger: "change" }],
        email: [
          { validator: checkEmail, trigger: "change" },
          { max: 255, message: "最大长度为255位字符", trigger: "blur" },
        ],
        notes: [
          { max: 1000, message: "最大长度为1000位字符", trigger: "blur" },
        ],
      },
      gradeRules: {
        grade: [{ required: true, message: "请输入人员密级", trigger: "blur" }],
      },
      usernameDisabled: false,
      layoutConfig: {
        value: "wrapper",
        layout: "row",
        items: [
          {
            value: "left",
          },
          {
            value: "center",
          },
        ],
      },
      list: [],
      queryForm: {
        grade: "",
        deptId: "",
        fullName: "",
        username: "",
        userDepartments: "",
      },
      // 用户职务
      dutyList: [],
      professionList: [],
      gradeList: [],
      totalSize: 0,
      form: {
        user: [],
        username: "",
        simpleName: "",
        post: "",
        phone: "",
        password: "",
        notes: "",
        mobile: "",
        id: "",
        grade: "",
        gender: "",
        fullName: "",
        entityName: "",
        email: "",
        userDepartments: [],
        birthday: "",
        profession: "",
        duty: "",
      },
      treeData: [],
      props: {
        label: "name",
        value: "id",
        children: "children",
      },
      deptId: "",
      nonDept: "",
      dialogVisible: false,
      dialogTitle: "新增",
      pwdRequired: true,
      pageSize: 10,
      currentPage: 1,
      disabled: false,
      showFooter: true,
      showSwitch: true,
      crudType: "",
      options: [],
      multipleSelection: [],
      searchForm: {},
      defaultNode: {
        address: null,
        children: [],
        code: null,
        function: null,
        iconCls: null,
        id: "",
        name: "无部门人员",
        default: "true",
        notes: null,
        order: null,
        pid: -1,
        shortName: null,
        syncId: "#",
        type: null,
        updateTime: null,
      },
      screenHeight: 0,
      currentNodeData: {},
      isSafety: false,
      isSystem: false,
      cashGradeCode: [],
      userSecrecy: [],
      showAll: true,
      departmentData: "",
      templateParams: null,
    };
  },
  computed: {
    ...mapGetters([
      "USER_SECRECY_LIST",
      "headerHeight",
      "tabHeight",
      "ALLOW_RESOURCE_GRADES",
    ]),
    ids() {
      let ids = [];
      this.multipleSelection.forEach((ele) => {
        ids.push(ele.id);
      });
      return ids.join(",");
    },
  },
  created() {
    this.userSecrecy = JSON.parse(localStorage.getItem("userSecrecy") || "[]");
    this.fetchData();
  },
  mounted() {
    if (JSON.parse(localStorage.getItem("userInfo")).id === -2) {
      this.isSafety = true;
      this.columns[2].hidden = false;
      this.columns[3].hidden = false;
    }
    if (JSON.parse(localStorage.getItem("userInfo")).id === -1) {
      this.isSystem = true;
    }
    this.$nextTick(() => {
      this.rerender();
      window.addEventListener("resize", this.rerender);
    });
  },
  beforeDestroy() {
    window.removeEventListener("resize", this.rerender);
  },
  methods: {
    rerender() {
      this.screenHeight = window.innerHeight;
    },
    close() {
      this.$refs.dialog.destroy();
    },
    open() {
      if (!this.isSystem) {
        this.isSystem = true;
      }
      this.$refs.dialog.open();
    },
    handleSelectionChange(val) {
      this.multipleSelection = val;
    },
    handleRowClick(row, column, event) {
      this.$refs.table.toggleRowSelection(row);
    },
    getDepartmentData(data) {
      console.log(data);
      this.departmentData = data;
    },
    // 初始化
    async fetchData() {
      await this.getGradeList();
      await this.getDutyList();
      await this.getProfessionList();
      // 查询部门列表  tree
      this.getDept();
      // 查询所有人员
    },
    getDept() {
      getDeptList().then((res) => {
        let { data } = res;
        data.results.push(this.defaultNode);
        this.options = this.treeData = data.results;
        this.$nextTick(() => {
          document.querySelector(".UserMgr .el-tree-node__content") &&
            document.querySelector(".UserMgr .el-tree-node__content").click();
        });
      });
    },
    changeAll(val) {
      let params = { deptId: this.deptId, deptCascade: this.showAll };
      getUserList(this.page.currentPage, this.page.pageSize, params).then(
        (res) => {
          const { data } = res;
          if (data.success) {
            (res.data.results || []).forEach((i) => {
              i.isDisabled = !i.isDisabled;
            });
            this.list = data.results;
            this.page.totalSize = data.totalCount;
          } else {
            this.$message.error(data.msg);
          }
        }
      );
    },
    async getGradeList() {
      // await this.$api.secercy.getUserGradeList().then(res => {
      //   let { data } = res;
      //   this.gradeList = data.results;
      // });
      // 从vuex中获取人员密级
      this.gradeList = this.USER_SECRECY_LIST;
    },
    async getDutyList() {
      await faltTreeDictByDictCode(this.$DictCode.COMMON.DUTY_CODE).then(
        ({ data }) => {
          this.dutyList = validatenull(data.results)
            ? []
            : !validatenull(data.results.children)
            ? data.results.children
            : [];
        }
      );
    },
    async getProfessionList() {
      await faltTreeDictByDictCode(this.$DictCode.COMMON.PROFESSION).then(
        (res) => {
          let { data } = res;
          this.professionList = validatenull(data.results)
            ? []
            : !validatenull(data.results.children)
            ? data.results.children
            : [];
        }
      );
    },
    getUser(page, queryForm) {
      this.page = page;
      queryForm["deptId"] = this.deptId;
      queryForm["nonDept"] = this.nonDept;
      if (this.showSwitch) {
        queryForm["deptCascade"] = this.showAll;
      }
      if (!validatenull(queryForm)) {
        this.searchForm = removePropertyOfNull(queryForm);
      }
      getUserList(page.currentPage, page.pageSize, queryForm).then((res) => {
        const { data } = res;
        if (data.success) {
          (res.data.results || []).forEach((i) => {
            i.isDisabled = !i.isDisabled;
          });
          this.list = res.data.results;
          this.page.totalSize = data.totalCount;
        } else {
          this.$message.error(data.msg);
        }
      });
    },
    handleCheckChange(data, checked, node) {
      if (checked) {
        this.deptId = data.id;
        this.$refs.baseTree.$refs.tree.setCheckedNodes([data]);
        let params = { deptId: this.deptId, deptCascade: this.showAll };
        getUserList(this.page.currentPage, this.page.pageSize, params).then(
          (res) => {
            const { data } = res;
            if (data.success) {
              (res.data.results || []).forEach((i) => {
                i.isDisabled = !i.isDisabled;
              });
              this.list = data.results;
              this.page.totalSize = data.totalCount;
            } else {
              this.$message.error(data.msg);
            }
          }
        );
      } else if (this.deptId === data.id) {
        this.deptId = "";
        let params = { deptId: this.deptId, deptCascade: this.showAll };
        getUserList(this.page.currentPage, this.page.pageSize, params).then(
          (res) => {
            const { data } = res;
            if (data.success) {
              (res.data.results || []).forEach((i) => {
                i.isDisabled = !i.isDisabled;
              });
              this.list = data.results;
              this.page.totalSize = data.totalCount;
            } else {
              this.$message.error(data.msg);
            }
          }
        );
      }
    },
    // 部门树点击事件
    itemClickListener(obj) {
      this.showSwitch = true;
      this.page.currentPage = 1;
      // this.$refs.table.form = {};
      if (this.deptId !== obj.id && obj.default !== "true") {
        this.deptId = "";
        this.nonDept = "false";
        this.currentNodeData = obj;
        this.deptId = this.currentNodeData.id;
        this.$refs.baseTree.$refs.tree.setCheckedNodes([obj]);
        let params = { deptId: this.deptId, deptCascade: this.showAll };
        getUserList(this.page.currentPage, this.page.pageSize, params).then(
          (res) => {
            const { data } = res;
            if (data.success) {
              (res.data.results || []).forEach((i) => {
                i.isDisabled = !i.isDisabled;
              });
              this.list = data.results;
              this.page.totalSize = data.totalCount;
            } else {
              this.$message.error(data.msg);
            }
          }
        );
      } else if (obj.default === "true") {
        this.showSwitch = false;
        // 判断是不是需要查找所有用户中没有部门的数据
        // this.currentNodeData = {};
        // this.deptId = '';
        this.$refs.baseTree.$refs.tree.setCheckedNodes([]);
        this.deptId = "";
        this.nonDept = "true";
        let params = { deptId: this.deptId, nonDept: this.nonDept };
        getUserList(this.page.currentPage, this.page.pageSize, params).then(
          (res) => {
            const { data } = res;
            if (data.success) {
              (res.data.results || []).forEach((i) => {
                i.isDisabled = !i.isDisabled;
              });
              this.list = data.results;
              this.page.totalSize = data.totalCount;
            } else {
              this.$message.error(data.msg);
            }
          }
        );
      }
    },
    /**
     * 批量删除
     */
    batchRemoveTemplate(ids) {
      console.log(this.multipleSelection);
      if (this.multipleSelection.length === 0) {
        this.$message.warning("请至少选择一条数据");
        return;
      }
      this.$confirm("确定删除选中模版?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          remove(ids).then((res) => {
            const { data } = res;
            if (data.success) {
              this.$message.success(data.msg);
              this.getUser(this.page, this.searchForm);
            } else {
              this.$message.error(data.msg);
            }
          });
        })
        .catch(() => {});
    },
    // 删除
    remove(id, needConfirm) {
      if (needConfirm) {
        this.$confirm("此操作将删除该条记录, 是否继续?", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }).then(() => {
          remove(id).then((res) => {
            const { data } = res;
            if (data.success) {
              this.$message.success(data.msg);
              this.getUser(this.page, this.searchForm);
            } else {
              this.$message.error(data.msg);
            }
          });
        });
      } else {
        remove(id).then((res) => {
          const { data } = res;
          if (data.success) {
            this.$message.success(data.msg);
            this.getUser(this.page, this.searchForm);
          } else {
            this.$message.error(data.msg);
          }
        });
      }
    },
    // 重置密码
    resetPassword(userId) {
      console.log(userId);
      reset(userId)
        .then(({ data }) => {
          if (data.success) {
            return this.$message.success(data.msg);
          }
        })
        .catch();
    },
    able(val) {
      console.log(val);
      if (val.isDisabled) {
        disableUser(val.id).then(({ data }) => {
          console.log(data);
        });
      } else {
        ableUser(val.id).then(({ data }) => {
          console.log(data);
        });
      }
    },
    // 解锁用户
    locked(userId, val, e) {
      if (!val.locked) {
        unlockUser({ userId })
          .then(({ data }) => {
            if (data.success) {
              return this.$message.success(data.msg);
            }
          })
          .catch();
      } else {
        return this.$message.error("禁止锁定用户");
      }
    },
    viewAndEdit(status, id) {
      if (status === "view") {
        this.dialogTitle = "查看";
        this.disabled = true;
        this.showFooter = false;
      } else if (status === "edit") {
        this.dialogTitle = "编辑";
        this.disabled = false;
        this.rules.username = [];
        this.usernameDisabled = true;
        this.showFooter = true;
        this.crudType = "edit";
      }
      getDetail(id).then((res) => {
        this.form = res.data.results;
        if (!validatenull(this.form.duty)) {
          this.form.duty = this.form.duty.split(",");
        }
        if (!validatenull(this.form.profession)) {
          this.form.profession = this.form.profession.split(",");
        }
        this.pwdRequired = false;
        this.open();
      });
    },
    submit(done) {
      if (this.crudType === "add") {
        // 新增
        this.$refs.form.validate((valid) => {
          if (valid) {
            let creatForm = this.form;
            creatForm.duty = !validatenull(creatForm.duty)
              ? creatForm.duty.join(",")
              : "";
            creatForm.profession = !validatenull(creatForm.profession)
              ? creatForm.profession.join(",")
              : "";
            console.log("creatForm", creatForm);
            create(creatForm)
              .then((res) => {
                const { data } = res;
                if (data.success) {
                  this.getUser(this.page, this.searchForm);
                  // this.getUser(this.page, this.queryForm.deptId);
                  this.close();
                }
                done();
              })
              .catch(() => {
                done();
              });
          } else {
            done();
            return false;
          }
        });
      } else if (this.crudType === "edit") {
        // 修改
        this.$refs.form.validate((valid) => {
          if (valid) {
            // this.form.duty = this.form.duty.join(',');
            // this.form.profession = this.form.profession.join(',');
            this.form.duty = this.form.duty.toString();
            this.form.profession = this.form.profession.toString();
            mod(this.form)
              .then((res) => {
                const { data } = res;
                // if (this.form.isDisabled) {
                //   disableUser(this.form.id)
                //     .then(({ data }) => {
                //       console.log(data);
                //     });
                // } else {
                //   ableUser(this.form.id).then(({ data }) => {
                //     console.log(data);
                //   });
                // }
                console.log(data);
                this.$nextTick(() => {
                  if (data.success) {
                    console.log(1234556);
                    this.getUser(this.page, this.searchForm);
                    // this.getUser(this.page, this.queryForm.deptId);
                    this.close();
                  }
                  done();
                });
              })
              .catch(() => {
                done();
              });
          } else {
            done();
            return false;
          }
        });
      }
    },
    openDialog() {
      this.crudType = "add";
      this.usernameDisabled = false;
      this.rules.username.push(
        { required: true, message: "请输入账号", trigger: "blur" },
        { max: 25, message: "最大长度为25位字符", trigger: "blur" },
        {
          required: true,
          trigger: "blur",
          validator: (rule, value, callback) => {
            valiNameUnique(value).then(({ data }) => {
              if (data.success) {
                if (data.results) {
                  callback();
                } else {
                  callback(new Error("账号不能重复"));
                }
              }
            });
          },
        }
      );
      // 新增初始化
      this.dialogTitle = "新增";
      this.showFooter = true;
      this.disabled = false;
      this.form = clearObj(this.form);
      this.form.deptId = this.deptId;
      this.pwdRequired = true;
      this.form.userDepartments = [
        {
          deptId: this.deptId,
          status: 1,
        },
      ];
      this.open();
    },
    resetForm() {
      this.$refs.queryForm.resetFields();
    },
    getRowKey(row) {
      return row.index;
    },
    clearQuery() {
      this.queryForm = clearObj(this.queryForm);
      if (this.deptId !== -2) {
        this.queryForm.deptId = this.deptId;
      }
      this.getUser();
    },
    // 表格回显
    echo(code, list) {
      let result = [];
      if (!validatenull(code)) {
        code = code.split(",");
        list.forEach((item) => {
          if (code.includes(item.code)) {
            result.push(item.text);
          }
        });
      }
      return result.join(",");
    },
    editGrade(id) {
      getDetail(id).then((res) => {
        this.form = res.data.results;
        const code = this._.cloneDeep(this.form.grade);
        this.cashGradeCode = (this.userSecrecy || []).filter(
          (i) => i.code === code
        );
        if (!validatenull(this.form.duty)) {
          this.form.duty = this.form.duty.split(",");
        }
        if (!validatenull(this.form.profession)) {
          this.form.profession = this.form.profession.split(",");
        }
        this.pwdRequired = false;
        this.$refs.gradeDialog.open();
      });
    },
    gradeSave(done) {
      this.$refs.gradeForm.validate((valid) => {
        if (valid) {
          if (!validatenull(this.form.duty)) {
            this.form.duty = this.form.duty.join(",");
          }
          if (!validatenull(this.form.profession)) {
            this.form.profession = this.form.profession.join(",");
          }
          mod(this.form)
            .then((res) => {
              const { data } = res;
              this.$nextTick(() => {
                if (data.success) {
                  this.getUser(this.page, this.searchForm);
                  this.gradeClose();
                  done();

                  // 记录密级变更日志(异步,不阻塞界面关闭)
                  if (!validatenull(data.success)) {
                    const grade = this._.cloneDeep(this.form.grade);
                    const newGradeText = (this.userSecrecy || []).filter(
                      (i) => i.code === grade
                    );
                    recordUserGradeChanged({
                      oldGradeText: validatenull(this.cashGradeCode)
                        ? ""
                        : this.cashGradeCode[0].text,
                      newGradeText: validatenull(newGradeText)
                        ? ""
                        : newGradeText[0].text,
                      username: this.form.username,
                    }).catch((err) => {
                      console.error('记录密级变更失败:', err);
                    });
                  }
                } else {
                  done();
                }
              });
            })
            .catch(() => {
              done();
            });
        } else {
          done();
          return false;
        }
      });
    },
    gradeClose() {
      this.$refs.gradeDialog.destroy();
    },
    downloadTemplate() {
      const link = document.createElement("a");
      link.href = "/file/user_template.xlsx";
      link.download = "用户模板.xlsx";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    },
    openUpload() {
      this.$refs.uploadUserDialog.open();
    },
    closeUpload() {
      this.$refs.uploadUserDialog.destroy();
    },
    handleTemplateChange(file, fileList) {
      this.templateParams = fileList;
    },
    async uploadUserFile(done) {
      const formData = new FormData();
      let param = this.templateParams[0].raw;
      formData.append("file", param);
      await impotrUser(formData).catch(done());
      this.getUser(this.page, this.searchForm);
      done();
      this.closeUpload();
    },
  },
};
</script>

<style scoped lang="scss">
.main {
  padding: 16px 16px 4px 16px;
}

::v-deep .el-tree-node:focus > .el-tree-node_content {
  background-color: #fff !important;
  transition: background 1s;
}
.upload-box {
  width: 100%;
}
</style>
