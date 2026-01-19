<!--
 * @description:
 * @author: 王磊
 * @date: 2020-09-25 15:56
 -->
<template>
  <div
    class="input-tag-container"
    ref="tagContainer"
    :class="{ isDisabled: disabled }"
  >
    <div
      class="user_tag"
      v-for="(user, index) in displayedTags"
      :key="user.id"
      @click.stop="openDialog([], true)"
    >
      <div class="user-tag-icon">
        <div class="icon-circle"></div>
        <div class="icon-squire"></div>
      </div>
      <div class="tag-content">
        {{ user.fullName }}
      </div>
      <div
        class="icon_close"
        @click.stop="handleClose(user, index)"
        v-if="!disabled"
      >
        <i class="el-icon-close"></i>
      </div>
    </div>
    <el-dropdown
      class="more-tag"
      v-if="hiddenTagsCount > 0"
      placement="bottom-start"
    >
      <div
        v-if="hiddenTagsCount > 0"
        style="height: 100%;display: flex;align-items: center"
      >
        +{{ hiddenTagsCount }}...
      </div>
      <el-dropdown-menu
        slot="dropdown"
        style="max-height: 300px;overflow: auto;"
      >
        <div class="user-select-more-title">
          <span>已选人员</span>
        </div>
        <div
          class="user-select-more-item"
          v-for="(user, index) in cashUserList"
          :key="user.id"
        >
          <div class="user-select-more-item-icon">
            <div class="icon-circle"></div>
            <div class="icon-squire"></div>
          </div>
          <div class="user-select-more-item-text">
            {{ user.fullName }}
          </div>
          <div
            v-if="!disabled"
            class="user-select-more-item-close"
            @click="handleClose(user, index)"
          >
            <i class="iconfont icon_cha"></i>
          </div>
        </div>
      </el-dropdown-menu>
    </el-dropdown>

    <el-input
      v-if="!disabled"
      v-model="inputValue"
      :placeholder="
        !finalMultiSelect
          ? displayedTags.length === 0
            ? '请选择用户'
            : ''
          : '请选择用户'
      "
      @click.native="openDialog([], true)"
    ></el-input>
    <base-dialog
      ref="dialog"
      title="选择用户"
      top="5vh"
      width="90%"
      @close="close"
      @submit="submit"
    >
      <div class="user-select-content">
        <div class="user-select-dept-tree">
          <base-tree
            v-if="showTree"
            ref="tree"
            :check-strictly="true"
            :data="filterList"
            :default-expanded-keys="[-2]"
            :expand-on-click-node="false"
            :highlight-current="false"
            :props="props"
            :show-checkbox="filterType === '0' || filterType === '2'"
            node-key="id"
            @check-change="handleCheckChange"
            @node-click="itemClickListener"
          ></base-tree>
        </div>
        <div class="user-select-user-table" style="width: calc(100% - 208px)">
          <el-tabs v-model="activeName">
            <el-tab-pane
              v-if="this.isExtraScope"
              :label="extraScopeName"
              name="third"
            >
              <div class="user-search">
                <div class="header">
                  <div class="title">用户列表</div>
                  <div class="toolBtn">
                    <el-tooltip
                      class="item"
                      content="查询"
                      effect="dark"
                      placement="top-start"
                    >
                      <el-button
                        circle
                        icon="el-icon-search"
                        plain
                        size="medium"
                        type="default"
                        @click="search"
                      ></el-button>
                    </el-tooltip>
                    <el-tooltip
                      class="item"
                      content="刷新"
                      effect="dark"
                      placement="top-start"
                    >
                      <el-button
                        circle
                        icon="el-icon-refresh-left"
                        plain
                        size="medium"
                        @click="refresh"
                      ></el-button>
                    </el-tooltip>
                  </div>
                </div>
                <div
                  style="height:90px;width:calc(100% - 150px);display: inline-block;float:left"
                >
                  <search-form-for-table
                    ref="form"
                    v-model="searchForm"
                    :columns="bindSearchColumns"
                    :page="page"
                    @search="search"
                  ></search-form-for-table>
                </div>
              </div>
              <div style="height: calc(100% - 160px)">
                <base-table
                  v-if="activeName === 'third'"
                  ref="table"
                  :columns="columns"
                  :data="extraScopeData"
                  :multiple="finalMultiSelect"
                  :page="page"
                  :show-toolbar="false"
                  :showPagination="true"
                  :showRowTool="false"
                  rowKey="id"
                  showIndex
                  showSelection
                  @handleRowClick="handRowClick"
                  @handleSelectionChange="handleSelectionChange"
                  @select="select"
                  @select-all="selectAll"
                >
                  <template slot="grade-column" slot-scope="scope">
                    <span> {{ gradeEcho(scope.row.grade) }}</span>
                  </template>
                </base-table>
              </div>
            </el-tab-pane>
            <el-tab-pane label="所有用户" name="first">
              <div class="user-search">
                <div class="header">
                  <div class="title">用户列表</div>
                  <div class="toolBtn">
                    <el-tooltip
                      class="item"
                      content="查询"
                      effect="dark"
                      placement="top-start"
                    >
                      <el-button
                        circle
                        icon="el-icon-search"
                        plain
                        size="medium"
                        type="default"
                        @click="search"
                      ></el-button>
                    </el-tooltip>
                    <el-tooltip
                      class="item"
                      content="刷新"
                      effect="dark"
                      placement="top-start"
                    >
                      <el-button
                        circle
                        icon="el-icon-refresh-left"
                        plain
                        size="medium"
                        @click="refresh"
                      ></el-button>
                    </el-tooltip>
                  </div>
                </div>
                <div
                  style="height:90px;width:calc(100% - 150px);display: inline-block;float:left"
                >
                  <search-form-for-table
                    ref="form"
                    v-model="searchForm"
                    :columns="bindSearchColumns"
                    :page="page"
                    @search="search"
                  ></search-form-for-table>
                </div>
              </div>
              <div style="height: calc(100% - 160px)">
                <base-table
                  v-if="activeName === 'first'"
                  ref="table"
                  :columns="columns"
                  :data="scopeUserData"
                  :multiple="finalMultiSelect"
                  :page="page"
                  :show-toolbar="false"
                  :showPagination="true"
                  :showRowTool="false"
                  rowKey="id"
                  showIndex
                  @onLoad="getDataUser"
                  showSelection
                  @handleRowClick="handRowClick"
                  @handleSelectionChange="handleSelectionChange"
                  @select="select"
                  @select-all="selectAll"
                >
                  <template slot="grade-column" slot-scope="scope">
                    <span> {{ gradeEcho(scope.row.grade) }}</span>
                  </template>
                </base-table>
              </div>
            </el-tab-pane>
            <el-tab-pane label="最近选择的用户" name="second">
              <div class="user-search">
                <div class="header">
                  <div class="title">用户列表</div>
                  <div class="toolBtn">
                    <el-tooltip
                      class="item"
                      content="查询"
                      effect="dark"
                      placement="top-start"
                    >
                      <el-button
                        circle
                        icon="el-icon-search"
                        plain
                        size="medium"
                        type="default"
                        @click="search"
                      ></el-button>
                    </el-tooltip>
                    <el-tooltip
                      class="item"
                      content="刷新"
                      effect="dark"
                      placement="top-start"
                    >
                      <el-button
                        circle
                        icon="el-icon-refresh-left"
                        plain
                        size="medium"
                        @click="refresh"
                      ></el-button>
                    </el-tooltip>
                  </div>
                </div>
                <div
                  style="height:90px;width:calc(100% - 150px);display: inline-block;float:left"
                >
                  <search-form-for-table
                    ref="form"
                    v-model="searchForm"
                    :columns="bindSearchColumns"
                    :page="page"
                    @search="search"
                  ></search-form-for-table>
                </div>
              </div>
              <div style="height: calc(100% - 160px)">
                <base-table
                  v-if="activeName === 'second'"
                  ref="table"
                  :columns="columns"
                  :data="scopeRecentUserList"
                  :multiple="finalMultiSelect"
                  :page="page"
                  :show-toolbar="false"
                  :showPagination="false"
                  :showRowTool="false"
                  rowKey="id"
                  showIndex
                  showSelection
                  @handleRowClick="handRowClick"
                  @handleSelectionChange="handleSelectionChange"
                  @select="select"
                  @select-all="selectAll"
                >
                  <template slot="grade-column" slot-scope="scope">
                    <span>{{ gradeEcho(scope.row.grade) }}</span>
                  </template>
                </base-table>
              </div>
            </el-tab-pane>
          </el-tabs>
        </div>
      </div>
      <template slot="footer">
        <div class="custom-footer">
          <div class="label">
            已选择:
          </div>
          <div class="select-user">
            <div
              v-for="(user, index) in cashUserList.slice(0, 3)"
              :key="user.id"
              class="user-tag"
            >
              <div class="user-tag-icon">
                <div class="icon-circle"></div>
                <div class="icon-squire"></div>
              </div>
              <span class="user-tag-text">
                {{ user.fullName }}
              </span>
              <span
                class="user-tag-close"
                @click="handleDialogClose(user, index)"
              >
                <i class="iconfont icon_cha"></i>
              </span>
            </div>
            <el-dropdown
              v-if="cashUserList.length > 3"
              class="user-select-item user-select-more"
              placement="top"
              trigger="click"
            >
              <div class="user-more">
                <i class="iconfont icon_shang_shi"></i>
              </div>
              <el-dropdown-menu slot="dropdown">
                <div class="user-select-more-title">
                  <span>已选人员</span>
                </div>
                <div
                  v-for="(user, index) in cashUserList"
                  :key="user.id"
                  class="user-select-more-item"
                >
                  <div class="user-select-more-item-icon">
                    <div class="icon-circle"></div>
                    <div class="icon-squire"></div>
                  </div>
                  <div class="user-select-more-item-text">
                    {{ user.fullName }}
                  </div>
                  <div
                    class="user-select-more-item-close"
                    @click="handleDialogClose(user, index)"
                  >
                    <i class="iconfont icon_cha"></i>
                  </div>
                </div>
              </el-dropdown-menu>
            </el-dropdown>
          </div>
          <div class="operate">
            <el-button size="small" style="margin-right: 2px" @click="close"
              >关闭
            </el-button>
            <el-button size="small" type="primary" @click="submit"
              >确定
            </el-button>
          </div>
        </div>
      </template>
    </base-dialog>
  </div>
</template>

<script>
import BaseLayout from '@/components/common/BaseLayout';
import BaseTree from '@/components/common/BaseTree';
import SearchFormForTable from '@/components/pages/Common/SearchForm/SearchFormForTable';
import { emitter } from '@shared/mixins/emitter';
import { compare, getAllChildrenColumnValue } from '@shared/utils/util';
import { validatenull } from '@shared/utils/validate';
import { getDeptList, getDeptDetail } from '@shared/api/System/Dept';
import { getUserList, getDetail as getUserDetail } from '@shared/api/System/User';
import { getList as getRoleList, getUserByRole } from '@shared/api/System/Role';
import { getUserGradeList, allowUserGrades } from '@shared/api/System/Secrecy';

export default {
  name: 'UserSelect',
  components: { BaseTree, BaseLayout, SearchFormForTable },
  mixins: [emitter],
  inject: {
    functionalButton: {
      default: {},
    },
  },
  data() {
    return {
      inputValue: '',
      tagIsNull: false,
      dialogStatus: false,
      showTree: true,
      bindSearchColumns: [],
      searchForm: {},
      finallySelect: [],
      dialogVisible: false,
      page: {
        pageSize: 25,
        currentPage: 1,
        totalSize: 0,
      },
      gradeList: {},
      layoutConfig: {
        value: 'wrapper',
        layout: 'col',
        items: [
          {
            value: 'top',
          },
          {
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
        ],
      },
      filterList: [],
      // 人员列表加载
      userList: [],
      // 上部内容
      userTopList: [],
      columns: [
        {
          label: '姓名',
          prop: 'fullName',
        },
        {
          label: '密级',
          prop: 'grade',
        },
      ],
      tableData: [],
      props: {
        label: 'name',
        value: 'id',
      },
      // 获取选中人员
      showList: [],
      // 已选人员
      cashUserList: [],
      multipleSelection: [],
      bindMultiSelect: true,
      bindColumnDesc: {},
      singList: [],
      currentNode: {},
      dataIdStatus: true,
      deptId: '',
      oldSearchParams: {},
      originUserList: [],
      activeName: 'first',
      recentUserList: [],
      showUsers: [],
      bindScope: [],
      selectedUsers: [],
      clickTime: 0,
      userGrade: '',
      containerWidth: 0,
    };
  },

  async created() {
    this.allUsers = await this.getAllUsers();
    // 先获取部门下的所有用户
  },
  async mounted() {
    if (validatenull(this.allUsers)) {
      this.allUsers = await this.getAllUsers();
    }
    // this.allUsers = await this.getAllUsers();
    this.$nextTick(() => {
      if ((this.setDefault && !this.value) || this.value) {
        // 先加载所有用户
        this.initHandle();
      }
      // 获取人员密级
      this.dialogVisible = false;
      this.$nextTick(() => {
        this.dialogVisible = true;
      });
      // 获取人员密级
      const userSecrecyData = JSON.parse(
        localStorage.getItem('userSecrecy') || '[]',
      );

      console.log('mounted - userSecrecy from localStorage:', userSecrecyData);

      // 将 userSecrecy 数组转换为以 code 为键的对象
      if (Array.isArray(userSecrecyData)) {
        this.userSecrecyMap = {};
        this.gradeList = {};
        userSecrecyData.forEach(item => {
          this.userSecrecyMap[item.code] = item;
          this.gradeList[item.code] = item;
        });
      } else {
        this.userSecrecyMap = userSecrecyData;
        this.gradeList = userSecrecyData;
      }

      console.log('mounted - converted userSecrecyMap:', this.userSecrecyMap);
      console.log('mounted - converted gradeList:', this.gradeList);

      if (validatenull(this.userSecrecyMap)) {
        this.getGradeList();
      }
      if (this.filterType === '2') {
        this.itemClickListener();
      }
    });
    this.updateContainerWidth();
    window.addEventListener('resize', this.updateContainerWidth);
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.updateContainerWidth);
  },
  props: {
    value: [String, Number, Array],
    multiSelect: {
      type: Boolean,
      default: true,
    },
    disabled: {
      type: Boolean,
      default: false,
    },
    columnDesc: {
      type: Object,
      default: () => {
        return {};
      },
    },
    filterType: { type: String, default: '0' },
    // 0: 部门
    // 1: 角色
    // 2: 人员区间
    // 9999: 密级
    setDefault: Boolean,
    roleIds: [String, Array],
    deptIds: [String, Array],
    userIds: { type: Array, default: () => [] },
    secondaryCode: [String, Array],
    scope: {
      type: Array,
      default: () => [],
    },
    // 是否将scope数据单独列出，而不是替换全部数据
    isExtraScope: {
      type: Boolean,
      default: false,
    },
    extraScopeName: {
      type: String,
      default: '团队用户',
    },
  },
  model: {
    prop: 'value',
    event: 'valueChange',
  },
  watch: {
    secondaryCode: {
      async handler(val) {
        console.log('userSelect - secondaryCode', val);
        if (!validatenull(val)) {
          let code = await this.getAllowUserGrades(this.secondaryCode);
          if (!validatenull(code)) {
            this.userGrade = code;
          }
        }
      },
      deep: true,
      immediate: true,
    },
    'functionalButton.formData': {
      handler(val) {
        console.log('val', val);
        if (
          this.functionalButton.formData &&
          this.functionalButton.formData.SYS_SECRECY
        ) {
          this.filterType = '2';
          this.secondaryCode = this.functionalButton.formData.SYS_SECRECY;
          console.log(
            ' this.functionalButton.formData.SYS_SECRECY',
            this.functionalButton.formData.SYS_SECRECY,
          );
          this.itemClickListener();
        }
      },
      deep: true,
      immediate: true,
    },
    filterType: {
      handler(val) {
        if (val === '2') {
          this.itemClickListener();
        }
      },
    },
    scope: {
      handler(val) {
        this.bindScope = validatenull(val)
          ? []
          : Array.isArray(val)
          ? val.map(i => i + '')
          : val;
      },
      deep: true,
      immediate: true,
    },
    value: {
      async handler(newValue) {
        if (validatenull(this.allUsers)) {
          this.allUsers = await this.getAllUsers();
        }
        this.initHandle();
      },
      deep: true,
    },
    setDefault: {
      handler(val) {
        if ((val && !this.value) || this.value) {
          this.initHandle();
        }
      },
    },
    multiSelect: {
      handler(val) {
        this.bindMultiSelect = val;
      },
      deep: true,
      immediate: true,
    },
    columnDesc: {
      handler(value) {
        this.bindColumnDesc = value;
      },
      deep: true,
      immediate: true,
    },
    activeName() {
      this.$nextTick(() => {
        this.cashUserList.forEach(cash => {
          if (this.activeName === 'first') {
            this.userList.forEach(user => {
              if (cash.id + '' === user.id + '') {
                this.$refs.table &&
                  this.$refs.table.toggleRowSelection(user, true);
              }
            });
          } else {
            this.recentUserList.forEach(user => {
              if (cash.id + '' === user.id + '') {
                this.$refs.table &&
                  this.$refs.table.toggleRowSelection(user, true);
              }
            });
          }
        });
      });
    },
  },
  methods: {
    /**
     * 重新计算容器的宽度
     */
    updateContainerWidth() {
      this.$nextTick(() => {
        this.containerWidth = this.$refs?.tagContainer
          ? this.$refs.tagContainer.offsetWidth
          : 0;
      });
    },
    /**
     * 获取整个tag区域宽度
     * @param tag
     * @return {number}
     */
    getTagWidth(tag) {
      const el = document.createElement('div');
      el.style.position = 'absolute';
      el.style.visibility = 'hidden';
      el.style.whiteSpace = 'nowrap';
      el.innerText = tag;
      el.classList.add('el-tag');
      document.body.appendChild(el);
      const width = el.offsetWidth + 32; // 32 is the padding and close icon width
      document.body.removeChild(el);
      return width;
    },
    getAllUsers() {
      // Check if cached data exists and is not expired
      const cacheKey = 'allUser';
      const cacheTimeKey = 'allUser_time';
      const cacheExpiry = 1000 * 60 * 60; // 1 hour

      const cachedData = localStorage.getItem(cacheKey);
      const cacheTime = localStorage.getItem(cacheTimeKey);

      if (cachedData && cacheTime) {
        const now = new Date().getTime();
        const timeStored = parseInt(cacheTime);

        if (now - timeStored < cacheExpiry) {
          let cachedUser = JSON.parse(cachedData);
          this.filterPinYin(cachedUser);
          return cachedUser;
        }
      }

      // Cache expired or doesn't exist, fetch new data
      return getUserList(1, 10000)
        .then(({ data }) => {
          this.page.totalSize = data.totalCount;
          if (data.success) {
            // Store data with timestamp
            localStorage.setItem(cacheKey, JSON.stringify(data.results));
            localStorage.setItem(cacheTimeKey, new Date().getTime().toString());
            this.filterPinYin(data.results);
            return data.results;
          } else {
            return [];
          }
        })
        .catch(() => {
          return [];
        });
    },
    saveLocalStorage() {
      let ls = JSON.parse(localStorage.getItem('recentUser') || '[]');
      localStorage.setItem(
        'recentUser',
        JSON.stringify([...new Set([...this.ids.split(','), ...ls])]),
      );
    },
    filterPinYin(data) {
      if (data) {
        data = data.sort(compare('username'));
        this.originUserList = data.map(i => ({
          ...i,
          fullNamePinYin: this.$pinyin && this.$pinyin.getFullChars
            ? this.$pinyin.getFullChars(i.fullName || '').toLowerCase()
            : (i.fullName || '').toLowerCase(),
          fullNameCamel: this.$pinyin && this.$pinyin.getCamelChars
            ? this.$pinyin.getCamelChars(i.fullName || '').toLowerCase()
            : (i.fullName || '').toLowerCase(),
        }));
      }
      const userMap = {};
      this.userList = this.originUserList.filter(
        i =>
          i.fullName.includes(this.searchForm.fullName) ||
          i.fullNamePinYin.includes(
            (this.searchForm.fullName || '').toLowerCase(),
          ) ||
          i.fullNameCamel.includes(
            (this.searchForm.fullName || '').toLowerCase(),
          ),
      );
      this.userList.forEach(user => {
        userMap[user.id] = user;
      });
      const recentUserArr = JSON.parse(
        localStorage.getItem('recentUser') || '[]',
      );
      const recentUserList = [];
      recentUserArr.forEach(id => {
        if (userMap[id]) recentUserList.push(userMap[id]);
      });
      this.recentUserList = recentUserList.filter(
        i => !['-1', '-2', '-3'].includes(i.id + ''),
      );
      this.recentUserList = this.recentUserList.sort(compare('username'));
      this.$nextTick(() => {
        if (this.showUsers && this.showUsers.length) {
          this.showUsers.forEach(i => {
            this.userList.forEach(user => {
              if (i.id + '' === user.id + '') {
                this.$refs.table &&
                  this.$refs.table.toggleRowSelection(user, true);
              }
            });
          });
        } else {
          this.cashUserList.forEach(cash => {
            if (this.activeName === 'first') {
              this.userList.forEach(user => {
                if (cash.id + '' === user.id + '') {
                  this.$refs.table &&
                    this.$refs.table.toggleRowSelection(user, true);
                }
              });
            } else {
              this.recentUserList.forEach(user => {
                if (cash.id + '' === user.id + '') {
                  this.$refs.table &&
                    this.$refs.table.toggleRowSelection(user, true);
                }
              });
            }
          });
        }
      });
    },
    /**
     * 显示密级
     */
    getGradeList() {
      getUserGradeList().then(res => {
        let { data } = res;
        console.log('getGradeList - API response:', data);

        this.gradeList = data.results;
        console.log('getGradeList - set gradeList to:', this.gradeList);

        let userSecrecyMap = {};
        data.results.map(i => {
          userSecrecyMap[i.code] = {
            code: i.code,
            text: i.text,
          };
        });
        console.log('getGradeList - userSecrecyMap:', userSecrecyMap);

        window.localStorage.setItem(
          'userSecrecy',
          JSON.stringify(userSecrecyMap),
        );
        this.userSecrecyMap = userSecrecyMap;
      });
    },
    async getUser({ pageSize, currentPage }) {
      await getUserList(currentPage, pageSize).then(res => {
        const { data } = res;
        if (data.success) {
          this.filterPinYin(data.results);
          this.page.totalSize = data.totalCount;
        }
      });
    },
    getDataUser({ pageSize, currentPage }) {
      this.page.pageSize = pageSize;
      this.page.currentPage = currentPage;
      this.filterPinYin(this.allUsers);
    },
    // 初始化展示
    async initHandle() {
      // await this.getUserByDeptId({}, this.page.pageSize, this.page.page);

      let _this = this;
      let userTopList = [];
      let value = '';
      if (this.setDefault && !_this.value && this.clickTime === 0) {
        value = JSON.parse(localStorage.getItem('userInfo')).id;
      } else {
        value = this.value;
      }
      // const value =
      //   this.setDefault && !_this.value && this.clickTime === 0
      //     ? JSON.parse(localStorage.getItem('userInfo')).id
      //     : _this.value;

      // 处理JSON字符串格式的数组
      if (typeof value === 'string' && value.startsWith('[') && value.endsWith(']')) {
        try {
          value = JSON.parse(value);
        } catch (error) {
          console.warn('Failed to parse JSON array:', value, error);
        }
      }

      if (typeof value === 'number') {
        let user = await this.getUserDetailById(value);
        userTopList.push(user);
      } else if (typeof value === 'string') {
        let valueList = value.split(',');
        for (const item of valueList) {
          if (!validatenull(item)) {
            let user = await this.getUserDetailById(item.trim());
            userTopList.push(user);
          }
        }
      } else if (value instanceof Array) {
        for (const item of value) {
          let user = await this.getUserDetailById(item);
          userTopList.push(user);
        }
      }
      _this.cashUserList = userTopList;
      this.$emit('valueChange', this.ids);
      this.dispatch('ElFormItem', 'el.form.change', this.ids);
      this.$emit('input', this.ids);
      this.saveLocalStorage();
      this.tagIsNull = validatenull(this.ids);
      return [];
    },
    async search() {
      this.page.pageSize = 25;
      this.page.currentPage = 1;
      let queryParams = this._.cloneDeep(this.searchForm);
      if (validatenull(this.filterType) || this.filterType === '0') {
        let checkData = this.$refs.tree.$refs.tree.getCheckedNodes();
        queryParams['deptId'] = getAllChildrenColumnValue(checkData);
      }
      delete queryParams.fullName;
      if (validatenull(queryParams.grade)) {
        delete queryParams.grade;
      }
      if (!this._.isEqual(queryParams, this.oldSearchParams)) {
        this.oldSearchParams = queryParams;
        this.getUserList(queryParams, true);
      } else {
        this.filterPinYin();
      }
    },
    async refresh() {
      let checkData = this.$refs.tree.$refs.tree.getCheckedNodes();
      let params = {};
      if (validatenull(this.filterType) || this.filterType === '0') {
        params['deptId'] = getAllChildrenColumnValue(checkData);
      }
      if (this.filterType === '2' && !validatenull(this.secondaryCode)) {
        let code = await this.getAllowUserGrades(this.secondaryCode);
        params['grade'] = code;
      }
      this.getUserList(params, true);
    },
    async getUserByDeptIdRequiredId(deptId) {
      await getUserList(1, 10000, { deptId })
        .then(({ data }) => {
          if (data.success) {
            this.filterPinYin(data.results);
          }
        });
    },
    async getUserByDeptId(params, limit = 10000, page = 1) {
      await getUserList(page, limit, params).then(({ data }) => {
          if (data.success) {
            this.filterPinYin(data.results);
          }
        });
    },
    async getUsersByRole(id) {
      await getUserByRole(1, 10000, true, {}, id)
        .then(res => {
          const { data } = res;
          if (data.success) {
            this.filterPinYin(data.results);
          }
        });
    },
    async getUserListByGrade(grade) {
      this.getUserList({ grade }, true);
    },
    async getUserByUserId() {
      const userIds = this.userIds.join(',').split(',').filter(id => id.trim());
      Promise.all(userIds.map(id => getUserDetail(id)))
        .then(responses => {
          const userList = responses
            .map(({ data }) => data.success ? data.results : null)
            .filter(result => result);
          this.filterPinYin(userList);
        })
        .catch(() => {
          this.filterPinYin([]);
        });
    },
    async getUserDetailById(id) {
      const detail = await getUserDetail(id).then(({ data }) => {
        if (data.success) {
          return data.results;
        }
      });
      return detail;
    },
    async handleCheckChange(data, checked, node) {
      let params = {};
      let parentAndChildId = [];
      if (checked) {
        this.deptId = data.id;
        this.$refs.tree.$refs.tree.setCheckedNodes([data]);
        if (this.filterType === '2' && !validatenull(this.secondaryCode)) {
          let code = await this.getAllowUserGrades(this.secondaryCode);
          params['grade'] = code;
        }
        parentAndChildId = getAllChildrenColumnValue(data);
      } else if (this.deptId + '' === data.id + '') {
        this.deptId = '';
        parentAndChildId = [];
      }

      params.deptId = parentAndChildId;
      this.getUserList(params, true);
    },
    async itemClickListener(data = {}, node) {
      this.searchForm = {};
      this.dataIdStatus =
        !validatenull(this.currentNode) &&
        this.currentNode.id + '' === data.id + '';
      if (validatenull(this.filterType) || this.filterType === '0') {
        if (this.deptId !== data.id) {
          this.currentNodeData = data;
          this.deptId = data.id;
          this.$refs.tree &&
            this.$refs.tree.$refs.tree &&
            this.$refs.tree.$refs.tree.setCheckedNodes([data]);
        } else {
          this.currentNodeData = {};
          this.deptId = '';
          this.$refs.tree &&
            this.$refs.tree.$refs.tree &&
            this.$refs.tree.$refs.tree.setCheckedNodes([]);
        }
        const parentAndChildId = getAllChildrenColumnValue(
          this.currentNodeData,
        );
        let params = { deptId: parentAndChildId };
        this.getUserList(params);
        // 默认部门
      } else if (this.filterType === '1') {
        await this.getUsersByRole(data.id);
      } else if (this.filterType === '2') {
        if (this.deptId + '' !== data.id + '') {
          this.currentNodeData = data;
          this.deptId = data.id;
          this.$refs.tree &&
            this.$refs.tree.$refs.tree &&
            this.$refs.tree.$refs.tree.setCheckedNodes([data]);
        } else {
          this.currentNodeData = {};
          this.deptId = '';
          this.$refs.tree &&
            this.$refs.tree.$refs.tree &&
            this.$refs.tree.$refs.tree.setCheckedNodes([]);
        }
        const parentAndChildId = getAllChildrenColumnValue(
          this.currentNodeData,
        );
        let params = { deptId: parentAndChildId };
        if (!validatenull(this.userIds)) {
          await this.getUserByUserId();
        } else if (!validatenull(this.deptIds)) {
          let params = {
            deptId: this.deptIds,
          };
          await this.getUserList(params);
        } else if (!validatenull(this.secondaryCode)) {
          let code = await this.getAllowUserGrades(this.secondaryCode);
          this.getUserList({ grade: code, ...params });
        } else if (!validatenull(this.roleIds)) {
          this.getUserListByRoleId(this.roleIds);
        }
      } else if (this.filterType === '9999') {
        await this.getUserListByGrade(data.id);
      }
      this.currentNode = data;
      this.userList.forEach(user => {
        this.cashUserList.forEach(cash => {
          if (cash.id === user.id) {
            this.$refs.table && this.$refs.table.toggleRowSelection(user, true);
          }
        });
      });
    },

    getUserListByRoleId(roleId) {
      getUserByRole(1, 10000, true, {}, roleId).then(res => {
        const { data } = res;
        if (data.success) {
          this.filterPinYin(data.results);
        }
      });
    },
    getUserList(params, nextTick = false) {
      let data = this._.cloneDeep(this.allUsers);
      if (params.hasOwnProperty('deptId') && !validatenull(params.deptId)) {
        data = this.allUsers.filter(i => {
          let departmentsIds = [];
          if (!validatenull(i.departments)) {
            departmentsIds = i.departments.map(i => i.id);
          }
          if (params.deptId instanceof Array) {
            const a = params.deptId.find(i => {
              return departmentsIds.includes(i);
            });
            return params.deptId.find(i => {
              return departmentsIds.includes(i);
            });
          } else {
            return departmentsIds.includes(params.deptId);
          }
        });
      }
      if (params.hasOwnProperty('grade')) {
        if (!validatenull(params.grade)) {
          let arr = [];
          (data || []).forEach(i => {
            if (params.grade.includes(i.grade)) {
              arr.push(i);
            }
          });
          data = arr;
        }
      }
      // if ()
      this.filterPinYin(data);
      if (nextTick) {
        this.$nextTick(() => {
          this.userList.forEach(user => {
            this.cashUserList.forEach(cash => {
              if (cash.id === user.id) {
                this.$refs.table &&
                  this.$refs.table.toggleRowSelection(user, true);
              }
            });
          });
        });
      }
    },
    /**
     * 加载过滤条件
     */

    async getFilterList() {
      if (validatenull(this.filterType) || this.filterType === '0') {
        this.filterList = await this.getDeptList();
        // await this.getUserByDeptId();
        this.filterPinYin(this.allUsers);
      } else if (this.filterType === '1') {
        // 角色过滤
        await this.getRoleList();
        this.$nextTick(() => {
          const dom = document.querySelector(
            '.user-select-dept-tree .el-tree-node__content',
          );
          dom && dom.click();
        });
      } else if (this.filterType === '2') {
        this.filterList = await this.getDeptList();
        let params = { deptId: this.deptId };
        if (!validatenull(this.userIds)) {
          this.$refs.tree.$refs.tree.setCheckedNodes([]);
          await this.getUserByUserId();
        } else if (!validatenull(this.deptIds)) {
          let params = {
            deptId: this.deptIds,
          };
          await this.getUserList(params);
        } else if (!validatenull(this.secondaryCode)) {
          let code = await this.getAllowUserGrades(this.secondaryCode);
          this.getUserList({ grade: code, ...params });
        } else if (!validatenull(this.roleIds)) {
          this.getUserListByRoleId(this.roleIds);
        } else {
          this.$nextTick(() => {
            const dom = document.querySelector(
              '.user-select-dept-tree .el-tree-node__content',
            );
            dom && dom.click();
          });
        }
      } else if (this.filterType === '9999') {
        this.filterList = await this.getUserSecrecy();
        this.$nextTick(() => {
          const dom = document.querySelector(
            '.user-select-dept-tree .el-tree-node__content',
          );
          dom && dom.click();
        });
      }
    },
    async getUserSecrecy() {
      console.log('加载密级');
      let ret = [];
      if (validatenull(this.userSecrecyMap)) {
        ret = await getUserGradeList().then(({ data }) => {
          if (data.success) {
            let converData = [];
            (data.results || []).map(item => {
              let obj = {
                id: item.code,
                name: item.text,
              };
              converData.push(obj);
            });
            return converData;
          }
        });
      } else {
        let converData = [];
        Object.values(this.userSecrecyMap).forEach(item => {
          let obj = {
            id: item.code,
            name: item.text,
          };
          converData.push(obj);
        });

        ret = converData;
      }
      return ret;
    },
    async getDeptList() {
      return new Promise(resolve => {
        if (validatenull(this.deptIds)) {
          getDeptList()
            .then(({ data }) => {
              if (data.success) {
                resolve(data.results);
              } else {
                resolve([]);
              }
            })
            .catch(() => {
              resolve([]);
            });
        } else {
          const deptIds =
            typeof this.deptIds === 'string'
              ? this.deptIds
              : Array.isArray(this.deptIds)
              ? this.deptIds.join(',')
              : '';
          // Since getDetailMap doesn't exist, we'll get individual dept details
          const deptIdArray = deptIds.split(',').filter(id => id.trim());
          Promise.all(deptIdArray.map(id => getDeptDetail(id)))
            .then(responses => {
              const results = responses
                .map(({ data }) => data.success ? data.results : null)
                .filter(result => result);
              resolve(results);
            })
            .catch(() => {
              resolve([]);
            });
        }
      });
    },
    async getRoleList() {
      this.filterList = await getRoleList().then(res => {
        let { data } = res;
        return this.roleIds.length
          ? data.results.filter(
              i => this.roleIds.filter(ii => ii + '' === i.id + '').length, // eslint-disable-line
            ) // eslint-disable-line
          : data.results;
      });
    },
    selectAll(selection) {
      if (selection.length === 0) {
        this.userList.forEach(i => {
          let index = this.cashUserList.indexOf(i);
          if (index !== -1) {
            this.cashUserList.splice(index, 1);
          }
        });
      } else if (this.cashUserList.length === 0) {
        this.cashUserList = selection;
      }
    },
    select(select, row) {
      if (this.finalMultiSelect) {
        this.cashUserList = this.cashUserList.filter(item => {
          return item.id + '' !== row.id + '';
        });
      }
    },
    handleSelectionChange(val) {
      this.multipleSelection = val;
      this.userTopList = val;
      if (this.finalMultiSelect) {
        this.cashUserList = this.uniqueArr(this.cashUserList.concat(val));
        this.selectedUsers = this.uniqueArr(this.cashUserList.concat(val));
      }
    },
    handRowClick(row) {
      if (this.finalMultiSelect) {
        if (!this.userTopList.includes(row)) {
          this.cashUserList = this.cashUserList.filter(item => {
            return item.id + '' !== row.id + '';
          });
          this.selectedUsers = this.selectedUsers.filter(item => {
            return item.id + '' !== row.id + '';
          });
        }
      } else {
        this.cashUserList = [row];
        this.selectedUsers = [row];
      }
    },
    submit() {
      if (this.cashUserList.length > 0) {
        // this.initHandle();
        // this.setInit();
        this.$emit('valueChange', this.ids);
        this.dispatch('ElFormItem', 'el.form.change', this.ids);
        this.$emit('input', this.ids);
        this.$emit('onUserList', this.ids);
        this.tagIsNull = validatenull(this.ids);
        this.saveLocalStorage();
        this.close();
      } else {
        this.$message.error('选择的用户列表为空');
      }
    },

    // 表格回显
    gradeEcho(code) {
      console.log('gradeEcho - input code:', code);
      console.log('gradeEcho - gradeList:', this.gradeList);
      console.log('gradeEcho - gradeList type:', typeof this.gradeList);

      if (this.gradeList && this.gradeList[code]) {
        console.log('gradeEcho - found gradeList[code]:', this.gradeList[code]);
        const result = this.gradeList[code].text || this.gradeList[code];
        console.log('gradeEcho - returning:', result);
        return result;
      }
      console.log('gradeEcho - not found, returning code:', code);
      return code || '';
    },
    async openDialog(users, status = false) {
      this.dialogStatus = false;
      this.showUsers = users;
      if (this.filterType === '2' && !validatenull(this.secondaryCode)) {
        this.bindSearchColumns = [
          {
            text: '姓名',
            sColumnName: 'fullName',
            className: 'SimpleColumnDesc',
            eloptions: { clearable: true },
          },
          {
            text: '密级',
            sColumnName: 'grade',
            className: 'DicColumn',
            eloptions: { clearable: true },
            dicConfig: {
              actionUrl:
                '/api/sysMgr' +
                '/rpc/secrecy/allow-user-grades/' +
                this.secondaryCode,
              value: 'code',
              label: 'text',
            },
          },
        ];
      } else {
        this.bindSearchColumns = [
          {
            text: '姓名',
            sColumnName: 'fullName',
            className: 'SimpleColumnDesc',
            eloptions: { clearable: true },
          },
          {
            text: '密级',
            sColumnName: 'grade',
            className: 'DicColumn',
            eloptions: { clearable: true },
            dicConfig: {
              actionUrl: '/api/sysMgr/webapi/data-dict/user-secrecy',
              value: 'text',
              label: 'code',
            },
          },
        ];
      }
      this.$refs.dialog.open();
      await this.getFilterList();
      let that = this;
      that.$nextTick(() => {
        that.$refs.table.$refs.table.clearSelection();
        if (users && users.length) {
          users.forEach(item => {
            that.userList.forEach(user => {
              if (user.id === item.id) {
                that.$refs.table &&
                  that.$refs.table.toggleRowSelection(user, true);
              }
            });
          });
        } else {
          that.showUsers = that.cashUserList;
          that.cashUserList.forEach(item => {
            that.userList.forEach(user => {
              if (user.id === item.id) {
                that.$refs.table &&
                  that.$refs.table.toggleRowSelection(user, true);
              }
            });
          });
        }
      });
    },
    close() {
      // this.$emit('valueChange', this.ids);
      // this.dispatch('ElFormItem', 'el.form.change', this.ids);
      // this.$emit('input', this.ids);
      // this.$emit('onUserList', this.ids);
      // this.cashUserList = [];
      if (this.showUsers) {
        this.cashUserList = this.showUsers;
      } else {
        this.cashUserList = [];
      }
      this.$refs.dialog.destroy();
    },
    uniqueArr(array) {
      let unique = {};
      array.forEach(function(item) {
        unique[item.id] = item; // 键名不会重复
      });
      array = Object.keys(unique).map(function(u) {
        // Object.keys()返回对象的所有键值组成的数组，map方法是一个遍历方法，返回遍历结果组成的数组.将unique对象还原成对象数组
        return unique[u];
      });
      return array.reverse();
    },
    handleDialogClose(tag, index) {
      let cashList = this._.cloneDeep(this.cashUserList);
      this._.remove(cashList, function(item) {
        return tag.id === item.id;
      });
      this.cashUserList = cashList;
      this.$refs.table &&
        this.$refs.table.$refs.table.toggleRowSelection(tag, false);
    },
    handleClose(tag, index) {
      this.clickTime += 1;
      let cashList = this._.cloneDeep(this.cashUserList);
      if (this.cashUserList.length > 0) {
        this._.remove(cashList, function(item) {
          return tag.id === item.id;
        });
        this.cashUserList = cashList;
      }
      this.$emit('valueChange', this.ids);
      this.dispatch('ElFormItem', 'el.form.change', this.ids);
      this.$emit('input', this.ids);
      this.$emit('onUserList', this.ids);
      this.saveLocalStorage();
      this.tagIsNull = validatenull(this.ids);
      console.log('this.ids', this.ids);
    },
    async getAllowUserGrades(params) {
      let results = '';
      if (validatenull(params)) {
        return results;
      }
      results = await allowUserGrades(params)
        .then(({ data }) => {
          if (data.success) {
            let code = [];
            data.results.forEach(item => {
              code.push(item.code);
            });
            return code.join(',');
          }
        });
      return results;
    },
  },
  computed: {
    /* 输入框需要展示的人员tag */
    displayedTags() {
      let width = 0;
      const maxWidth = this.containerWidth - (this.disabled ? 40 : 140); // 80 is for the input width and padding
      let cashUserList = this._.cloneDeep(this.cashUserList);
      for (let i = 0; i < cashUserList.length; i++) {
        width += this.getTagWidth(cashUserList[i]);
        if (width > maxWidth) {
          return cashUserList.slice(0, i);
        }
      }
      return cashUserList;
    },
    /* 隐藏的数量 */
    hiddenTagsCount() {
      return this.cashUserList.length - this.displayedTags.length;
    },
    ids() {
      let ids = [];
      this.cashUserList.forEach(ele => {
        ids.push(ele.id);
      });
      return ids.join(',');
    },
    finalMultiSelect() {
      let { multiSelect } = this.$attrs.params || this.bindColumnDesc;
      if (validatenull(multiSelect)) {
        return this.bindMultiSelect;
      } else {
        return multiSelect;
      }
    },
    scopeUserData() {
      if (validatenull(this.bindScope) || this.isExtraScope) {
        const user = this.userList.filter(i => {
          let results = !['-1', '-2', '-3'].includes(i.id + '');
          if (!validatenull(this.userGrade)) {
            results = this.userGrade.includes(i.grade);
          }
          return results;
        });
        // eslint-disable-next-line vue/no-side-effects-in-computed-properties
        this.page.totalSize = user.length;
        return user.slice(
          (this.page.currentPage - 1) * this.page.pageSize,
          this.page.currentPage * this.page.pageSize,
        );
      } else {
        const user = this.userList.filter(i => {
          let results =
            this.bindScope.includes(i.id + '') &&
            !['-1', '-2', '-3'].includes(i.id + '');
          if (!validatenull(this.userGrade)) {
            results = this.userGrade.includes(i.grade);
          }
          return results;
        });
        // eslint-disable-next-line vue/no-side-effects-in-computed-properties
        this.page.totalSize = user.length;
        return user.slice(
          (this.page.currentPage - 1) * this.page.pageSize,
          this.page.currentPage * this.page.pageSize,
        );
      }
    },
    extraScopeData() {
      if (!validatenull(this.bindScope) && this.isExtraScope) {
        const user = this.userList.filter(i => {
          let results =
            this.bindScope.includes(i.id + '') && ![-1, -2, -3].includes(i.id);
          if (!validatenull(this.userGrade)) {
            results = this.userGrade.includes(i.grade);
          }
          return results;
        });

        // eslint-disable-next-line vue/no-side-effects-in-computed-properties
        this.page.totalSize = user.length;
        return user.slice(
          (this.page.currentPage - 1) * this.page.pageSize,
          this.page.currentPage * this.page.pageSize,
        );
      }
    },
    scopeRecentUserList() {
      if (validatenull(this.bindScope) || this.isExtraScope) {
        return this.recentUserList.filter(i => {
          let results = !['-1', '-2', '-3'].includes(i.id + '');
          if (!validatenull(this.userGrade)) {
            results = this.userGrade.includes(i.grade);
          }
          return results;
        });
      } else {
        return this.recentUserList.filter(i => {
          let results =
            this.bindScope.map(i => i + '').includes(i.id + '') &&
            !['-1', '-2', '-3'].includes(i.id + '');
          if (!validatenull(this.userGrade)) {
            results = this.userGrade.includes(i.grade);
          }
          return results;
        });
      }
    },
  },
};
</script>

<style lang="scss" scoped>
@mixin icon-circle {
  margin: 0 auto 0 auto;
  width: 6px;
  height: 6px;
  background-color: $color-info;
  border-radius: 50%;
}

@mixin icon-squire {
  margin: 2px auto;
  width: 16px;
  height: 8px;
  background-color: $color-primary-secondary;
  border-radius: 4px;
}
.input-tag-container {
  display: flex;
  align-items: center;
  flex-wrap: nowrap;
  border: 1px solid #d2d7de;
  border-radius: 4px;
  padding: 4px 12px;
  height: 32px;
  line-height: 32px;
  gap: 5px;
  overflow: hidden;
  flex: 0 1 auto;

  &:hover {
    border-color: #888;
  }

  & > .user_tag {
    background: #dcdfe6;
    border-radius: 4px;
    padding: 0 4px;
    height: 100%;
    align-content: center;
    align-items: center;
    display: flex;
    cursor: pointer;
    max-width: 150px;
    flex-shrink: 0;

    .user-tag-icon {
      display: inline-block;
      vertical-align: middle;
      margin-right: 4px;
      flex-shrink: 0;
    }
    .icon-circle {
      @include icon-circle;
    }

    .icon-squire {
      @include icon-squire;
    }
    .tag-content {
      height: 100%;
      display: flex;
      align-items: center;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      flex: 1;
      min-width: 0;
    }
    & > div.icon_close {
      border-radius: 50%;
      background: #dcdfe6;
      display: flex;
      padding: 4px;
      align-items: center;
      justify-content: center;
      margin-left: 4px;

      i {
        font-size: 12px;
      }

      &:hover {
        background-color: #9a9fa4;
        cursor: pointer;
        i {
          color: #ffffff;
        }
      }
    }
  }
  ::deep(.el-input.el-input--medium.el-input--suffix) {
    & > .el-input__suffix {
      display: inline-flex;
      height: 100%;
      flex-direction: row;
      align-content: center;
      align-items: center;
    }
  }
  ::deep(.el-input) {
    flex: 1;
    border: none;
    padding: 0;
    min-width: 80px;
    input {
      border: none;
      outline: none;
      padding: 0;
      height: 28px;
      line-height: 28px;
    }
  }

  .more-tag {
    line-height: 28px;
    padding: 0 10px;
    border: 1px solid #dcdfe6;
    color: #606266;
    cursor: pointer;
    white-space: nowrap;
    display: flex;
    align-items: center;
    background: #dcdfe6;
    height: 100%;
    flex-direction: row;
    align-content: center;
  }
}

.isDisabled {
  background-color: #f0f2f4;
  border-color: #d2d7de;
  color: #b3bbc5;
  cursor: not-allowed;
}

.user-select-form {
  width: 100%;
  padding: 12px 0px 8px;

  .user-select-form-column {
    width: 100%;
    height: 70px;
    display: flex;
    /*background-color: #66b1ff;*/
    .user-select-item-wrapper {
      height: 100%;
      white-space: nowrap;
      /*overflow: hidden;*/
      display: inline-block;
      vertical-align: middle;
      max-width: calc(100% - 120px);
      margin-left: 8px;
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

    ::deep(.el-tabs__content) {
      height: calc(100% - 45px);
    }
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
