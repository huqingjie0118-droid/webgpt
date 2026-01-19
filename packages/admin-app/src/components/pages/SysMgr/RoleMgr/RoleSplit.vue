<!--
 * @description:
 * @author: 王磊
 * @date: 2021-03-04 20:08
 -->
<template>
  <div class="main">
    <div class="tab_pane_content_left_right">
      <div class="tab_pane_content_title">
        <div style="float: left; width: 100px; display: inline-block">
          未分配{{ title }}
        </div>
        <div
          style="
            float: right;
            height: 100%;
            width: calc(100% - 100px);
            display: flex;
            align-items: baseline;
          "
          :style="{
            'justify-content': showSearch ? 'space-between' : 'flex-end',
            'align-items': showSearch ? 'baseline' : 'center',
          }"
        >
          <el-form
            class="search-form"
            v-show="showSearch"
            style="
              position: relative;
              top: 16px;
              white-space: nowrap;
              overflow: auto;
            "
            @submit.native.prevent
            :inline="true"
            :model="form"
          >
            <el-form-item>
              <el-input
                v-model="form.unAssignName"
                placeholder="请输入用户名/账号进行搜索"
                prefix-icon="el-icon-search"
              ></el-input>
            </el-form-item>
            <el-form-item>
              <dept-tree-select v-model="form.deptId"></dept-tree-select>
            </el-form-item>
            <el-form-item>
              <el-select
                v-model="form.grade"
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
          </el-form>
          <el-checkbox
            style="width: 60px; float: right"
            label="全选"
            v-model="checkAllUnAssign"
            :indeterminate="isIndeterminate"
            @change="handleUnAssignedCheckAllChange"
          ></el-checkbox>
        </div>
      </div>
      <div class="tab_pane_content_check" v-loading="unAssignedLoading">
        <el-checkbox-group
          size="medium"
          v-model="unAssignedList"
          @change="handleUnAssignedChange"
        >
          <el-row :gutter="20">
            <el-col
              :span="8"
              v-for="(item, index) in bindLeftData"
              :key="index"
            >
              <el-checkbox class="item" border :label="item">
                <div
                  class="overContentWrapper"
                  :title="
                    item.schemaName || item.buttonTypeName || item.fullName
                  "
                >
                  <div class="overContent">
                    <span>{{
                      item.schemaName || item.buttonTypeName || item.fullName
                    }}</span>
                  </div>
                </div>
              </el-checkbox>
            </el-col>
          </el-row>
        </el-checkbox-group>
      </div>
      <!--@size-change="handleSizeChange"-->
      <!--@current-change="handleCurrentChange"-->
      <div class="pagination">
        <el-pagination
          @size-change="handleUnAssignedSizeChange"
          @current-change="handleUnAssignedCurrentChange"
          :current-page.sync="notAssignPage.currentPage"
          :page-sizes="[25, 30, 40, 50]"
          :page-size="notAssignPage.pageSize"
          medium
          background
          layout="prev, next, total, sizes"
          :total="notAssignPage.totalSize"
        >
        </el-pagination>
      </div>
    </div>
    <div class="content_split">
      <div
        style="
          height: calc(50% - 40px);
          width: 2px;
          background-color: #4c94fe;
          display: inline-block;
        "
      ></div>
      <div style="height: 72px; display: inline-block; width: 100%">
        <div class="btn">
          <el-button type="text" @click="assign(false)"
            ><i class="iconfont icon_zuo_quandan" style="font-size: 24px"></i
          ></el-button>
        </div>
        <div class="center">
          <div class="point"></div>
          <div class="point"></div>
          <div class="point"></div>
        </div>
        <div class="btn">
          <el-button type="text" @click="assign(true)"
            ><i class="iconfont icon_you_quandan" style="font-size: 24px"></i
          ></el-button>
        </div>
      </div>
      <div
        style="
          height: calc(50% - 40px);
          width: 2px;
          background-color: #4c94fe;
          display: inline-block;
        "
      ></div>
    </div>
    <div class="tab_pane_content_left_right">
      <div class="tab_pane_content_title">
        <div style="float: left; width: 100px; display: inline-block">
          已分配{{ title }}
        </div>
        <div
          style="
            float: right;
            height: 100%;
            width: calc(100% - 100px);
            display: flex;
            align-items: baseline;
          "
          :style="{
            'justify-content': showSearch ? 'space-between' : 'flex-end',
            'align-items': showSearch ? 'baseline' : 'center',
          }"
        >
          <el-input
            v-show="showSearch"
            style="width: 250px"
            v-model="assignName"
            placeholder="请输入用户名/账号进行搜索"
            prefix-icon="el-icon-search"
          ></el-input>
          <el-checkbox
            style="width: 60px; float: right"
            label="全选"
            v-model="checkAllAssign"
            :indeterminate="isAssignIndeterminate"
            @change="handleAssignedCheckAllChange"
          ></el-checkbox>
        </div>
      </div>
      <div class="tab_pane_content_check" v-loading="assignedLoading">
        <!--<div class="item" v-for="(item, index) in bindRightData" :key="index">-->

        <!--</div>-->
        <el-checkbox-group
          size="medium"
          v-model="assignedList"
          @change="handleAssignedChange"
        >
          <el-row :gutter="20">
            <el-col
              :span="8"
              v-for="(item, index) in bindRightData"
              :key="index"
            >
              <el-checkbox border class="item" :label="item">
                <div
                  class="overContentWrapper"
                  :title="
                    item.schemaName || item.buttonTypeName || item.fullName
                  "
                >
                  <div class="overContent">
                    <span>{{
                      item.schemaName || item.buttonTypeName || item.fullName
                    }}</span>
                  </div>
                </div>
              </el-checkbox>
            </el-col>
          </el-row>
        </el-checkbox-group>
      </div>
      <div class="pagination">
        <el-pagination
          @size-change="handleAssignedSizeChange"
          @current-change="handleAssignedCurrentChange"
          :current-page.sync="assignPage.currentPage"
          :page-sizes="[25, 30, 40, 50]"
          :page-size="assignPage.pageSize"
          medium
          background
          layout="prev, next, total, sizes"
          :total="assignPage.totalSize"
        >
        </el-pagination>
      </div>
    </div>
  </div>
</template>

<script>
import {
  getAuthority,
  getRoleSchemaList,
  getUserByRole,
  roleAssignSchema,
  setAuthority,
  setUserByRole,
} from "@shared/api/System/Role";
import { mapGetters } from "vuex";
import { validatenull } from "@shared/utils/validate";

export default {
  name: "RoleSplit",
  data() {
    return {
      // BUILD_CODE,
      showSearch: false,
      unAssignName: "",
      assignName: "",
      unAssignedLoading: false,
      assignedLoading: false,
      checkAllAssign: false,
      checkAllUnAssign: false,
      assignedList: [],
      unAssignedList: [],
      isAssignIndeterminate: false,
      isIndeterminate: false,
      notAssignPage: {
        pageSize: 25,
        currentPage: 1,
        totalSize: 0,
      },
      assignPage: {
        pageSize: 25,
        currentPage: 1,
        totalSize: 0,
      },
      gradeList: [],
      form: {
        unAssignName: "",
        deptId: "",
        grade: "",
      },
      bindLeftData: [],
      bindRightData: [],
      bindName: "",
      bindRoleId: "",
    };
  },
  computed: {
    ...mapGetters(["USER_SECRECY_LIST"]),
    ids() {
      let ids = [];
      this.multipleSelection.forEach((ele) => {
        ids.push(ele.id);
      });
      return ids.join(",");
    },
  },
  props: {
    title: {
      type: String,
      default: "",
    },
    name: {
      type: String,
      default: "",
    },
    roleId: {
      type: [String, Number],
    },
  },
  created() {
    this.getGradeList();
  },
  methods: {
    handleUnAssignedSizeChange(val) {
      this.notAssignPage.pageSize = val;
      this.pageChange(this.notAssignPage, false);
    },
    handleUnAssignedCurrentChange(val) {
      this.notAssignPage.currentPage = val;
      this.pageChange(this.notAssignPage, false);
    },
    handleAssignedSizeChange(val) {
      this.assignPage.pageSize = val;
      this.pageChange(this.assignPage, true);
    },
    handleAssignedCurrentChange(val) {
      this.assignPage.currentPage = val;
      this.pageChange(this.assignPage, true);
    },
    handleUnAssignedCheckAllChange(val) {
      this.unAssignedList = val ? this.bindLeftData : [];
      this.isIndeterminate = false;
    },
    handleUnAssignedChange(value) {
      let checkedCount = value.length;
      this.checkAllUnAssign = checkedCount === this.bindLeftData.length;
      this.isIndeterminate =
        checkedCount > 0 && checkedCount < this.bindLeftData.length;
    },
    handleAssignedCheckAllChange(val) {
      this.assignedList = val ? this.bindRightData : [];
      this.isAssignIndeterminate = false;
    },
    handleAssignedChange(value) {
      let checkedCount = value.length;
      this.checkAllAssign = checkedCount === this.bindRightData.length;
      this.isAssignIndeterminate =
        checkedCount > 0 && checkedCount < this.bindRightData.length;
    },
    async getGradeList() {
      this.gradeList = this.USER_SECRECY_LIST;
    },
    async pageChange(page, status) {
      let data = [];
      if (validatenull(this.roleId)) {
        return;
      }
      switch (this.bindName) {
        case "1":
          data = await this.initAssignSchemaData(page, status);
          break;
        case "2":
          data = await this.initAssignUserByRoleData(page, status);
          break;
        case "3":
          data = await this.initAssignAuthorityData(page, status);
          break;
        default:
          break;
      }
      status ? (this.bindRightData = data) : (this.bindLeftData = data);
    },
    assign(status) {
      if (validatenull(this.roleId)) {
        return;
      }
      switch (this.bindName) {
        case "1":
          this.schemaAssign(status);
          break;
        case "2":
          this.userAssign(status);
          break;
        case "3":
          this.authorityAssign(status);
          break;
        default:
          break;
      }
      this.checkAllAssign = false;
      this.checkAllUnAssign = false;
      this.isAssignIndeterminate = false;
      this.isIndeterminate = false;
    },
    schemaAssign(status) {
      let assignedList = !status ? this.assignedList : this.unAssignedList;
      let ids = [];
      if (validatenull(assignedList)) {
        this.$message.error("请至少选择一条数据");
        return;
      }
      assignedList.forEach((item) => {
        ids.push(item.schemaId);
      });
      roleAssignSchema(this.roleId, status, ids.join(",")).then(({ data }) => {
        if (data.success) {
          this.notAssignPage = {
            pageSize: 25,
            currentPage: 1,
            totalSize: 0,
          };
          this.assignPage = {
            pageSize: 25,
            currentPage: 1,
            totalSize: 0,
          };
          this.assignedList = [];
          this.unAssignedList = [];
          this.initSchemaData();
        }
      });
    },
    userAssign(status) {
      let assignedList = !status ? this.assignedList : this.unAssignedList;
      let ids = [];
      if (validatenull(assignedList)) {
        this.$message.error("请至少选择一条数据");
        return;
      }
      assignedList.forEach((item) => {
        ids.push(item.id);
      });
      setUserByRole(this.roleId, status, ids.join(",")).then(({ data }) => {
        if (data.success) {
          this.notAssignPage = {
            pageSize: 25,
            currentPage: 1,
            totalSize: 0,
          };
          this.assignPage = {
            pageSize: 25,
            currentPage: 1,
            totalSize: 0,
          };
          this.assignedList = [];
          this.unAssignedList = [];
          this.initUserByRoleData();
        }
      });
    },
    authorityAssign(status) {
      let assignedList = !status ? this.assignedList : this.unAssignedList;
      let ids = [];
      if (validatenull(assignedList)) {
        this.$message.error("请至少选择一条数据");
        return;
      }
      assignedList.forEach((item) => {
        ids.push(item.buttonTypeId);
      });
      setAuthority(this.roleId, status, ids.join(",")).then(({ data }) => {
        if (data.success) {
          this.notAssignPage = {
            pageSize: 25,
            currentPage: 1,
            totalSize: 0,
          };
          this.assignPage = {
            pageSize: 25,
            currentPage: 1,
            totalSize: 0,
          };
          this.assignedList = [];
          this.unAssignedList = [];
          this.initAuthority();
        }
      });
    },
    initLeftAndRightData() {
      if (validatenull(this.roleId)) {
        return;
      }
      this.showSearch = false;
      switch (this.bindName) {
        case "1":
          this.initSchemaData();
          console.log("分配模型");
          break;
        case "2":
          this.showSearch = true;
          this.initUserByRoleData();
          console.log("分配用户");
          break;
        case "3":
          this.initAuthority();
          console.log("分配权限");
          break;
        default:
          break;
      }
    },
    // 初始化业务模型
    async initSchemaData() {
      this.bindLeftData = await this.initAssignSchemaData(
        this.notAssignPage,
        false
      );
      this.bindRightData = await this.initAssignSchemaData(
        this.assignPage,
        true
      );
    },
    // 初始化角色-用户信息
    async initUserByRoleData() {
      this.bindLeftData = await this.initAssignUserByRoleData(
        this.notAssignPage,
        false
      );
      this.bindRightData = await this.initAssignUserByRoleData(
        this.assignPage,
        true
      );
    },
    // 初始化权限
    async initAuthority() {
      this.bindLeftData = await this.initAssignAuthorityData(
        this.notAssignPage,
        false
      );
      this.bindRightData = await this.initAssignAuthorityData(
        this.assignPage,
        true
      );
    },
    async initAssignSchemaData(page, assigned) {
      assigned ? (this.assignLoading = true) : (this.unAssignedLoading = true);
      let data = await getRoleSchemaList(
        page.pageSize,
        page.currentPage,
        this.bindRoleId,
        assigned
      ).then(({ data }) => {
        if (data.success) {
          assigned
            ? (this.assignPage.totalSize = data.totalCount)
            : (this.notAssignPage.totalSize = data.totalCount);
          assigned
            ? (this.assignLoading = false)
            : (this.unAssignedLoading = false);
          return data.results;
        }
      });
      return data;
    },
    async initAssignUserByRoleData(page, assigned, queryForm) {
      assigned ? (this.assignLoading = true) : (this.unAssignedLoading = true);
      let data = await getUserByRole(
        page.currentPage,
        page.pageSize,
        assigned,
        queryForm,
        this.bindRoleId
      )
        .then(({ data }) => {
          if (data.success) {
            assigned
              ? (this.assignPage.totalSize = data.totalCount)
              : (this.notAssignPage.totalSize = data.totalCount);
            assigned
              ? (this.assignLoading = false)
              : (this.unAssignedLoading = false);
            return data.results;
          }
        })
        .catch(() => {
          assigned
            ? (this.assignLoading = false)
            : (this.unAssignedLoading = false);
          return [];
        });
      return data;
    },
    async initAssignAuthorityData(page, assigned) {
      assigned ? (this.assignLoading = true) : (this.unAssignedLoading = true);
      let data = await getAuthority(
        page.currentPage,
        page.pageSize,
        assigned,
        this.bindRoleId
      ).then(({ data }) => {
        if (data.success) {
          assigned
            ? (this.assignPage.totalSize = data.totalCount)
            : (this.notAssignPage.totalSize = data.totalCount);
          assigned
            ? (this.assignLoading = false)
            : (this.unAssignedLoading = false);
          return data.results;
        }
      });
      return data;
    },
  },
  watch: {
    name: {
      handler(val) {
        this.bindName = val;
      },
      deep: true,
      immediate: true,
    },
    roleId: {
      handler(val) {
        this.bindRoleId = val;
        if (!validatenull(val)) {
          this.initLeftAndRightData();
        }
      },
      deep: true,
      immediate: true,
    },
    form: {
      async handler(val) {
        this.bindLeftData = await this.initAssignUserByRoleData(
          {
            pageSize: 25,
            currentPage: 1,
            totalSize: 0,
          },
          false,
          { name: val.unAssignName,grade:val.grade,deptId:val.deptId }
        );
      },
      deep: true,
    },
    assignName: {
      async handler(val) {
        this.bindRightData = await this.initAssignUserByRoleData(
          {
            pageSize: 25,
            currentPage: 1,
            totalSize: 0,
          },
          true,
          { name: val }
        );
      },
      deep: true,
    },
  },
};
</script>

<style scoped lang="scss">
.main {
  height: 100%;
  width: 100%;
}

.tab_pane_content_left_right {
  height: 100%;
  width: calc(50% - 53px);
  display: inline-block;
  float: left;
  position: relative;
}

.content_split {
  width: 106px;
  height: 100%;
  display: inline-block;
  text-align: center;
  padding: 16px 0;
  float: left;

  .btn {
    display: inline-block;
    height: 72px;
    line-height: 72px;
    width: 49px;
    float: left;
  }
}

.center {
  width: 6px;
  height: 72px;
  float: left;
  text-align: center;

  .point {
    width: 6px;
    height: 6px;
    border-radius: 3px;
    background-color: $color-primary;
    display: inline-block;
  }
}

.tab_pane_content_title {
  width: 100%;
  height: 64px;
  line-height: 64px;
  font-size: 16px;
  padding: 0 16px;
  border-bottom: 1px solid $color-border;
}

.tab_pane_content_check {
  padding: 16px;
  width: 100%;
  height: calc(100% - 112px);
  overflow-y: auto;

  .item {
    height: 40px;
    width: 100% !important;
    line-height: 40px;
    text-align: left;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 0.5rem;
  }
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
  height: 48px;
  z-index: 1;
  min-width: 470px;

  .el-pagination {
    width: 100%;
    margin: 8px auto;
  }
}

::v-deep .el-checkbox.is-bordered + .el-checkbox.is-bordered {
  margin-left: 0;
}
::v-deep .el-checkbox.is-bordered.el-checkbox--medium .el-checkbox__label {
  line-height: 40px;
}
::v-deep .el-form-item{
  width: 30%;
}
.overContent {
  height: 100%;
  width: 100%;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

::v-deep {
  .el-checkbox__input {
    width: 14px;
  }

  .el-checkbox__label {
    width: calc(100% - 14px);
    line-height: 40px;
  }
}

.overContentWrapper {
  width: 100%;
  height: 40px;
}

//::v-deep .el-checkbox.is-bordered {
//  padding: 0 12px;
//  border-radius: 4px;
//  border: 1px solid #d2d7de;
//  -webkit-box-sizing: border-box;
//  box-sizing: border-box;
//  height: 40px;
//  /* min-width: 96px; */
//  width: 100%;
//  line-height: 38px;
//}
</style>
