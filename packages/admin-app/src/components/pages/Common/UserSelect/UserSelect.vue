<!--
 * @description:
 * @author: 王磊
 * @date: 2020-09-25 15:56
 -->
 <template>
  <div class="user-select-form">
    <div class="user-select-form-column">
      <div class="user-select-trigger"
           v-if="!disabled"
           @click="openDialog([])">
        <div class="user-icon">
          <i class="iconfont icon_renyuanxuanze"></i>
        </div>
        <div class="user-text">
          选择用户
        </div>
      </div>
      <div class="user-select-trigger disabled"
           v-if="disabled && cashUserList.length === 0">
        <div class="user-icon">
          <i class="iconfont icon_renyuanxuanze"></i>
        </div>
        <div class="user-text">
          暂无数据
        </div>
      </div>
      <div class="user-select-item-wrapper">
        <div :class="{ disabled: disabled }"
             class="user-select-item"
             v-for="(user, index) in cashUserList.slice(0, 1)"
             :key="user.id">
          <div class="user-icon">
            <div class="icon-circle"></div>
            <div class="icon-squire"></div>
          </div>
          <div class="user-text">
            <span :title="user.fullName">{{ user.fullName }}</span>
          </div>
          <div class="icon-close"
               v-if="!disabled"
               @click="handleClose(user, index)">
            <i class="iconfont icon_cha"></i>
          </div>
        </div>
        <el-dropdown v-if="cashUserList.length > 1"
                     class="user-select-item user-select-more"
                     placement="top"
                     trigger="click">
          <div class="user-select-more-trigger">
            <span class="text">...</span>
          </div>
          <el-dropdown-menu slot="dropdown"
                            style="max-height: 300px;overflow: auto;">
            <div class="user-select-more-title">
              <span>已选人员</span>
            </div>
            <div class="user-select-more-item"
                 v-for="(user, index) in cashUserList"
                 :key="user.id">
              <div class="user-select-more-item-icon">
                <div class="icon-circle"></div>
                <div class="icon-squire"></div>
              </div>
              <div class="user-select-more-item-text">
                {{ user.fullName }}
              </div>
              <div v-if="!disabled"
                   class="user-select-more-item-close"
                   @click="handleClose(user, index)">
                <i class="iconfont icon_cha"></i>
              </div>
            </div>
          </el-dropdown-menu>
        </el-dropdown>
      </div>
    </div>
    <base-dialog ref="dialog"
                 title="选择用户"
                 @close="close"
                 @submit="submit"
                 top="5vh"
                 width="90%">
      <div class="user-select-content">
        <div class="user-select-dept-tree"
             v-if="showTree">
          <base-tree ref="tree"
                     node-key="id"
                     v-if="showTree"
                     :expand-on-click-node="false"
                     :highlight-current="false"
                     :props="props"
                     :data="filterList"
                     :check-strictly="true"
                     :default-expanded-keys="[-2]"
                     @check-change="handleCheckChange"
                     @node-click="itemClickListener"></base-tree>
        </div>
        <div class="user-select-user-table"
             :style="{
            width: showTree ? 'calc(100% - 208px)' : '100%',
          }">
          <el-tabs v-model="activeName"
                   type="border-card">
            <el-tab-pane label="所有用户"
                         name="first">
              <div class="user-search">
                <div class="header">
                  <div class="title">用户列表</div>
                  <div class="toolBtn">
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
                  </div>
                </div>
                <div style="height:90px;width:calc(100% - 150px);display: inline-block;float:left">
                  <search-form-for-table :columns="bindSearchColumns"
                                         :page="page"
                                         @search="search"
                                         v-model="searchForm"
                                         ref="form"></search-form-for-table>
                </div>
              </div>
              <div style="height: calc(100% - 160px)">
                <base-table v-if="activeName === 'first'"
                            ref="table"
                            showIndex
                            showSelection
                            :show-toolbar="false"
                            :showRowTool="false"
                            :columns="columns"
                            @handleSelectionChange="handleSelectionChange"
                            @handleRowClick="handRowClick"
                            @select-all="selectAll"
                            @select="select"
                            @onLoad="onLoadUserPageQuery"
                            :data="userList"
                            :page="page"
                            :multiple="finalMultiSelect"
                            :showPagination="showPagination"
                            rowKey="id">
                  <template slot="grade-column"
                            slot-scope="scope">
                    <span>{{ gradeEcho(scope.row.grade) }}</span>
                  </template>
                </base-table>
              </div>
            </el-tab-pane>
            <el-tab-pane label="最近选择的用户"
                         name="second">
              <div class="user-search">
                <div class="header">
                  <div class="title">用户列表</div>
                  <div class="toolBtn">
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
                  </div>
                </div>
                <div style="height:90px;width:calc(100% - 150px);display: inline-block;float:left">
                  <search-form-for-table :columns="bindSearchColumns"
                                         :page="page"
                                         @search="search"
                                         v-model="searchForm"
                                         ref="form"></search-form-for-table>
                </div>
              </div>
              <div style="height: calc(100% - 160px)">
                <base-table v-if="activeName === 'second'"
                            ref="table"
                            showIndex
                            showSelection
                            :show-toolbar="false"
                            :showRowTool="false"
                            :columns="columns"
                            @handleSelectionChange="handleSelectionChange"
                            @handleRowClick="handRowClick"
                            @select-all="selectAll"
                            @select="select"
                            :data="recentUserList"
                            :page="page"
                            :multiple="finalMultiSelect"
                            rowKey="id"
                            :showPagination="false">
                  <template slot="grade-column"
                            slot-scope="scope">
                    <span>{{ gradeEcho(scope.row.grade) }}</span>
                  </template>
                </base-table>
              </div>
            </el-tab-pane>
            <el-tab-pane label="团队用户"
                         name="third"
                         v-if="showTeam">
              <base-table v-if="activeName === 'third'"
                          :data="teamData"
                          :columns="teamColumns"
                          @onLoad="getTeam"
                          showIndex
                          showSelection
                          :show-toolbar="false"
                          :showRowTool="false"
                          :multiple="false"
                          @handleSelectionChange="handleSelectionChange"
                          @handleRowClick="handRowClick"
                          @select="select"
                          ref="userTable">
              </base-table>
            </el-tab-pane>
            <!-- <el-tab-pane label="专家用户" name="forth">
              <div class="user-search">
                <div class="header">
                  <div class="title">用户列表</div>
                  <div class="toolBtn">
                    <el-tooltip
                      class="item"
                      effect="dark"
                      content="查询"
                      placement="top-start"
                    >
                      <el-button
                        size="medium"
                        type="default"
                        icon="el-icon-search"
                        plain
                        circle
                        @click="expertSearch"
                      ></el-button>
                    </el-tooltip>
                    <el-tooltip
                      class="item"
                      effect="dark"
                      content="刷新"
                      placement="top-start"
                    >
                      <el-button
                        size="medium"
                        icon="el-icon-refresh-left"
                        plain
                        circle
                        @click="exportRefresh()"
                      ></el-button>
                    </el-tooltip>
                  </div>
                </div>
                <div
                  style="height:90px;width:calc(100% - 150px);display: inline-block;float:left"
                >
                  <search-form-for-table
                    :columns="searchColumns"
                    @search="expertSearch"
                    v-model="expertSearchForm"
                    ref="form"
                  ></search-form-for-table>
                </div>
              </div>
              <div style="height: calc(100% - 160px)">
                <base-table
                  v-if="activeName === 'forth'"
                  :data="expertData"
                  :columns="expertColumns"
                  @onLoad="getExpert"
                  showIndex
                  showSelection
                  :show-toolbar="false"
                  :showRowTool="false"
                  :multiple="finalMultiSelect"
                  @handleSelectionChange="handleSelectionChange"
                  @handleRowClick="handRowClick"
                  @select="select"
                  ref="expertTable"
                >
                </base-table>
              </div>
            </el-tab-pane> -->
          </el-tabs>
        </div>
      </div>
      <template slot="footer">
        <div class="custom-footer">
          <div class="label">
            已选择:
          </div>
          <div class="select-user">
            <div class="user-tag"
                 v-for="(user, index) in cashUserList.slice(0, 3)"
                 :key="user.id">
              <div class="user-tag-icon">
                <div class="icon-circle"></div>
                <div class="icon-squire"></div>
              </div>
              <span class="user-tag-text">
                {{ user.fullName || user.userName }}
              </span>
              <span class="user-tag-close"
                    @click="removeUser(user, index)">
                <i class="iconfont icon_cha"></i>
              </span>
            </div>
            <el-dropdown v-if="cashUserList.length > 3"
                         class="user-select-item user-select-more"
                         placement="top"
                         trigger="click">
              <div class="user-more">
                <i class="iconfont icon_shang_shi"></i>
              </div>
              <el-dropdown-menu slot="dropdown">
                <div class="user-select-more-title">
                  <span>已选人员</span>
                </div>
                <div class="user-select-more-item"
                     v-for="(user, index) in cashUserList"
                     :key="user.id">
                  <div class="user-select-more-item-icon">
                    <div class="icon-circle"></div>
                    <div class="icon-squire"></div>
                  </div>
                  <div class="user-select-more-item-text">
                    {{ user.fullName }}
                  </div>
                  <div class="user-select-more-item-close"
                       @click="removeUser(user, index)">
                    <i class="iconfont icon_cha"></i>
                  </div>
                </div>
              </el-dropdown-menu>
            </el-dropdown>
          </div>
          <div class="operate">
            <el-button style="margin-right: 2px"
                       size="small"
                       @click="close">关闭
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
// import { SYS_MGR_MOCK_ROUTE } from '@shared/api/mock';
import SearchFormForTable from '@/components/pages/Common/SearchForm/SearchFormForTable';
import { emitter } from '@shared/mixins/emitter';
import { validatenull } from '@shared/utils/validate';
import { mapGetters } from 'vuex';
export default {
  name: 'UserSelect',
  components: { SearchFormForTable },
  mixins: [emitter],
  inject: {
    functionalButton: {
      default: {},
    },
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
    // 0: 部门
    // 1: 角色
    // 2: 人员区间
    // 9999: 密级
    filterType: { type: String, default: '0' },
    setDefault: Boolean,
    roleIds: [String, Array],
    deptIds: [String, Array],
    userIds: [String, Array],
    /** 资源密级 */
    secondaryCode: String,
    showTeam: {
      type: Boolean,
      default: false,
    },
    projectId: String,
  },
  computed: {
    ...mapGetters(['USER_SECRECY_LIST']),
    ids () {
      let ids = [];
      if (this.activeName === 'third') {
        ids = this.cashUserList.map(i =>
          !validatenull(i.userId) ? i.userId + '' : i.id + '',
        );
      } else {
        ids = this.cashUserList.map(i => i.id + '');
      }
      return ids.join(',');
    },
    finalMultiSelect () {
      let { multiSelect } = this.$attrs.params || this.bindColumnDesc;
      if (validatenull(multiSelect)) {
        return this.bindMultiSelect;
      } else {
        return multiSelect;
      }
    },
    gradeEcho () {
      return function (code) {
        const r = this.USER_SECRECY_LIST.filter(item => code === item.code);
        return validatenull(r) ? '-' : r[0].text;
      };
    },
  },
  data () {
    return {
      dialogVisible: false,
      bindFilterType: '',
      bindSearchColumns: [
        {
          text: '姓名',
          sColumnName: 'searchName',
          className: 'SimpleColumnDesc',
        },
        {
          text: '密级',
          sColumnName: 'grades',
          className: 'DicColumn',
          eloptions: { clearable: true },
          dicConfig: {
            actionUrl: '/api/sysMgr/webapi/data-dict/user-secrecy',
            value: 'text',
            label: 'code',
          },
        },
      ],
      cashUserList: [],
      showTree: false,
      filterList: [],
      activeName: 'first',
      showPagination: true,
      page: {
        pageSize: 25,
        currentPage: 1,
        totalSize: 0,
      },
      props: {
        label: 'name',
        value: 'id',
      },
      searchForm: {},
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
      // 人员列表加载
      userList: [],
      // 上部内容
      userTopList: [],
      expertSearchForm: {},
      searchColumns: [
        {
          text: '姓名',
          sColumnName: 'fullName',
          className: 'SimpleColumnDesc',
        },
      ],
      expertData: [],
      expertDataCopy: [],
      expertColumns: [
        {
          label: '部门名称',
          prop: 'deptName',
        },
        {
          label: '专家姓名',
          prop: 'fullName',
        },
        {
          label: '业务',
          prop: 'business',
        },
      ],
      showUsers: [],
      gradeList: [],
      recentUserList: [],
      teamData: [],
      teamColumns: [
        {
          label: '部门名称',
          prop: 'deptName',
        },
        {
          label: '用户名称',
          prop: 'userName',
        },
        {
          label: '创建时间',
          prop: 'createTime',
        },
        {
          label: '备注',
          prop: 'remark',
        },
      ],
      // 通过资源密级查询到的用户能访问的密级列表
      userResource: [],
      recentUserListCopy: [],
      // 当前部门ID
      deptId: '',
      defaultNode: {
        address: null,
        children: [],
        code: null,
        function: null,
        iconCls: null,
        id: '',
        name: '无部门人员',
        default: true,
        notes: null,
        order: null,
        pid: -1,
        shortName: null,
        syncId: '#',
        type: null,
        updateTime: null,
        filterNoDepartment: false,
      },
    };
  },
  mounted () {
    if (
      this.showTeam &&
      (this.$route.params.projectId || this.projectId) !== undefined
    ) {
      this.getTeam();
    }
    this.$nextTick(() => {
      if ((this.setDefault && !this.value) || this.value) {
        this.initHandle();
      }
      this.getGradeList();
      // this.getExpert();
    });
  },
  model: {
    prop: 'value',
    event: 'valueChange',
  },
  watch: {
    'functionalButton.formData': {
      handler () {
        if (
          this.functionalButton.formData &&
          this.functionalButton.formData.SYS_SECRECY
        ) {
          this.filterType = '2';
          this.secondaryCode = this.functionalButton.formData.SYS_SECRECY;
          this.itemClickListener();
        }
      },
      deep: true,
      immediate: true,
    },
    filterType: {
      handler (val) {
        // if (val === '2') {
        //   this.itemClickListener();
        // }
        console.log('filterType ==== ', val);
        this.bindFilterType = val;
        this.getFilterList();
        // 加载左侧的树节点
      },
      deep: true,
      immediate: true,
    },
    value: {
      handler (newValue) {
        this.initHandle();
      },
      deep: true,
    },
    setDefault: {
      handler (val) {
        if ((val && !this.value) || this.value) {
          this.initHandle();
        }
      },
    },
    multiSelect: {
      handler (val) {
        this.bindMultiSelect = val;
      },
      deep: true,
      immediate: true,
    },
    columnDesc: {
      handler (value) {
        this.bindColumnDesc = value;
      },
      deep: true,
      immediate: true,
    },
    activeName () {
      this.showTree = ['first'].includes(this.activeName);
      this.$nextTick(() => {
        if (this.activeName === 'first') {
          this.echoTableSelect(this.cashUserList, this.userList);
        } else if (this.activeName === 'second') {
          // 最近选择的用户
          this.recentUserList = JSON.parse(
            localStorage.getItem('recentUser') || '[]',
          );

          this.recentUserList.forEach(user => {
            user['fullNamePinYin'] = this.$pinyin
              .getFullChars(user.fullName || '')
              .toLowerCase();
            user['fullNameCamel'] = this.$pinyin
              .getCamelChars(user.fullName || '')
              .toLowerCase();
          });
          this.echoTableSelect(this.cashUserList, this.recentUserList);
          this.recentUserListCopy = this._.cloneDeep(this.recentUserList);
        } else if (this.activeName === 'third') {
          // 团队用户
          this.teamData = this.teamData.map(i => ({
            id: i.userId,
            ...i,
          }));
          this.echoTableSelect(this.cashUserList, this.teamData, 'userTable');
        } else if (this.activeName === 'forth') {
          this.expertData = this.expertData.map(i => ({
            id: i.userId,
            ...i,
          }));
          this.echoTableSelect(
            this.cashUserList,
            this.expertData,
            'expertTable',
          );
        }
      });
    },
  },
  methods: {
    saveLocalStorage () {
      let ls = JSON.parse(localStorage.getItem('recentUser') || '[]');
      localStorage.setItem(
        'recentUser',
        JSON.stringify(this.uniqueArr(this.cashUserList.concat(ls))),
      );
    },
    // 初始化
    async initHandle () {
      let userValueIds = [];
      const value =
        this.setDefault && !this.value
          ? JSON.parse(localStorage.getItem('userInfo')).id
          : this.value;
      if (validatenull(value)) {
        this.$emit('valueChange', '');
        this.dispatch('ElFormItem', 'el.form.change', '');
        this.$emit('input', '');
        return;
      }
      // 1. 判断value的值
      if (typeof value === 'number') {
        userValueIds = [value + ''];
      } else if (typeof value === 'string') {
        userValueIds = value.split(',');
      } else if (value instanceof Array) {
        userValueIds = value.map(i => i + '');
      }
      const data = await this.getUserDetail(userValueIds.join(','));
      if (!validatenull(data)) {
        this.cashUserList = this._.cloneDeep(data);
      }
      this.$emit('valueChange', this.ids);
      this.dispatch('ElFormItem', 'el.form.change', this.ids);
      this.$emit('input', this.ids);
      this.saveLocalStorage();
    },

    async openDialog (users, status = false) {
      this.showUsers = users;
      this.activeName = 'first';
      // 判断过滤条件跟是否有密级来加载查询表单的密级下拉选择项
      if (this.bindFilterType === '2' && !validatenull(this.secondaryCode)) {
        let code = await this.getAllowUserGrades(this.secondaryCode);
        this.userResource = validatenull(code) ? [] : code;
        this.bindSearchColumns.forEach(i => {
          if (i.sColumnName === 'grades') {
            i.dicConfig = {
              value: 'code',
              label: 'text',
              selectOptions: this.userResource,
            };
          }
        });
      }
      if (this.filterType === '9999') {
        this.bindSearchColumns.forEach(i => {
          if (i.sColumnName === 'grades') {
            i.hidden = true;
          }
        });
      }
      this.$refs.dialog.open();
      if (!validatenull(users)) {
        this.cashUserList = users;
      }
      await this.getFilterList();
      let that = this;
      that.$nextTick(() => {
        that.$refs.table && that.$refs.table.$refs.table.clearSelection();
        if (users && users.length) {
          this.echoTableSelect(users, that.userList);
        } else {
          that.showUsers = that.cashUserList;
          this.echoTableSelect(that.cashUserList, that.userList);
        }
      });
    },
    getFilterList () {
      this.showTree = true;
      if (
        validatenull(this.bindFilterType) ||
        this.bindFilterType + '' === '0'
      ) {
        // 加载部门过滤条件
        this.getDeptList();
        this.getUserPageQuery(this.page, {
          deptIdsIncludeChild: '',
        });
      } else if (this.bindFilterType + '' === '1') {
        // 按照角色过滤
        this.getRoleList();
      } else if (this.bindFilterType + '' === '2') {
        // 直接圈定是那几个用户
        if (!validatenull(this.userIds)) {
          // this.showTree = false;
          // this.showPagination = false;
          let userIds = this._.cloneDeep(this.userIds);
          if (typeof this.userIds === 'string') {
            userIds = this.userIds.split(',');
          }
          this.getDeptList();
          this.getUserPageQuery(this.page, {
            userIds: userIds,
          });
        } else if (!validatenull(this.deptIds)) {
          let deptIds = this._.cloneDeep(this.deptIds);
          if (this.deptIds instanceof Array) {
            deptIds = this.deptIds.join(',');
          }
          this.getDeptListAndFilterByDeptIds(deptIds);
          this.getUserPageQuery(this.page);
        } else if (!validatenull(this.roleIds)) {
          let roleIds = this._.cloneDeep(this.roleIds);
          if (typeof this.roleIds === 'string') {
            roleIds = roleIds.split(',');
          }
          this.getDeptList();
          this.getUserPageQuery(this.page, {
            roleIds,
          });
        } else if (!validatenull(this.secondaryCode)) {
          this.getDeptList();
          // 获取用户的资源密级
          let params = {};
          if (!validatenull(this.userResource)) {
            params['grades'] = this.userResource.map(i => i.code);
          }
          this.getUserPageQuery(this.page, params);
        } else {
          this.getDeptList();
          this.getUserPageQuery(this.page);
        }
      } else if (this.bindFilterType == '9999') {
        // 按照密级过滤
        this.getUserSecrecy();
      } else {
        this.getDeptList();
        this.getUserPageQuery(this.page);
      }
    },
    onLoadUserPageQuery (page) {
      let params = this.getParams();
      this.getUserPageQuery(page, params);
    },
    itemClickListener (data = {}, node) {
      this.page = {
        pageSize: 25,
        currentPage: 1,
        totalSize: 0,
      };
      this.dataIdStatus =
        !validatenull(this.currentNode) && this.currentNode.id === data.id;
      let params = {};
      if (data.default === true) {
        params.filterNoDepartment = this.filterNoDepartment = true;
      } else {
        this.filterNoDepartment = false;
      }
      if (
        validatenull(this.filterType) ||
        this.filterType == '0' ||
        this.filterType == '2'
      ) {
        if (this.deptId !== data.id) {
          this.currentNodeData = data;
          this.deptId = data.id;
          this.$refs.tree &&
            this.$refs.tree.$refs.tree &&
            this.$refs.tree.$refs.tree.setCheckedNodes([data]);
        } else if (data.default === true) {
          params.filterNoDepartment = this.filterNoDepartment = true;
        }
        params['deptIdsIncludeChild'] = this.deptId;
        // 默认部门
      } else if (this.filterType == '1') {
        params['roleIds'] = data.id;
      } else if (this.filterType == '9999') {
        params['grades'] = data.id;
      }
      this.currentNode = data;
      params = { ...this.getParams(), ...params };
      if (this.activeName === 'first') {
        this.getUserPageQuery(this.page, params);
      }
    },
    submit () {
      if (this.cashUserList.length > 0) {
        // this.initHandle();
        this.$emit('valueChange', this.ids);
        this.dispatch('ElFormItem', 'el.form.change', this.ids);
        this.$emit('input', this.ids);
        this.$emit('onUserList', this.ids);
        this.saveLocalStorage();
        this.close();
      } else {
        this.$message.error('选择的用户列表为空');
      }
    },
    close () {
      this.cashUserList = [];
      this.allUsers = [];
      this.$refs.dialog.destroy();
    },
    handleClose (tag) {
      let cashList = this._.cloneDeep(this.cashUserList);
      if (this.cashUserList.length > 0) {
        this._.remove(cashList, function (item) {
          return tag.id === item.id;
        });
        this.cashUserList = cashList;
      }
      this.$emit('valueChange', this.ids);
      this.dispatch('ElFormItem', 'el.form.change', this.ids);
      this.$emit('input', this.ids);
      this.$emit('onUserList', this.ids);
      this.saveLocalStorage();
    },
    async handleCheckChange (data, checked, node) {
      let params = {};
      if (checked) {
        this.deptId = data.id;
        this.$refs.tree.$refs.tree.setCheckedNodes([data]);
      } else if (this.deptId === data.id) {
        this.deptId = '';
        this.page = {
          pageSize: 25,
          currentPage: 1,
          totalSize: 0,
        };
        params = this.getParams();
        if (this.activeName === 'first') {
          this.getUserPageQuery(this.page, params);
        }
      }
      if (checked === false) return;
      this.page = {
        pageSize: 25,
        currentPage: 1,
        totalSize: 0,
      };
      params = this.getParams();
      if (this.activeName === 'first') {
        this.getUserPageQuery(this.page, params);
      }
    },
    handleSelectionChange (val) {
      this.multipleSelection = val;
      this.userTopList = val;
      if (this.finalMultiSelect) {
        this.cashUserList = this.uniqueArr(this.cashUserList.concat(val));
        this.selectedUsers = this.uniqueArr(this.cashUserList.concat(val));
      }
    },

    search () {
      if (this.activeName === 'first') {
        this.page = { pageSize: 25, currentPage: 1, totalSize: 0 };
        let params = this.getParams();
        this.getUserPageQuery(this.page, params);
      } else if (this.activeName === 'second') {
        this.recentUserList = this.recentUserListCopy.filter(i => {
          const pinYinfilterResults =
            i.fullName.includes(this.searchForm.searchName) ||
            i.fullNamePinYin.includes(
              (this.searchForm.searchName || '').toLowerCase(),
            ) ||
            i.fullNameCamel.includes(
              (this.searchForm.searchName || '').toLowerCase(),
            );

          const gradesFilterResults = i.grade === this.searchForm.grades;
          if (
            validatenull(this.searchForm.searchName) &&
            validatenull(this.searchForm.grades)
          ) {
            return true;
          }
          if (
            !validatenull(this.searchForm.searchName) &&
            !validatenull(this.searchForm.grades)
          ) {
            return pinYinfilterResults && gradesFilterResults;
          }
          if (
            validatenull(this.searchForm.searchName) &&
            !validatenull(this.searchForm.grades)
          ) {
            return gradesFilterResults;
          }
          if (
            !validatenull(this.searchForm.searchName) &&
            validatenull(this.searchForm.grades)
          ) {
            return pinYinfilterResults;
          }
        });
        this.echoTableSelect(this.cashUserList, this.recentUserList);
      }
    },
    refresh () {
      this.searchForm = {};
      if (this.activeName === 'first') {
        this.page = { pageSize: 25, currentPage: 1, totalSize: 0 };

        let params = { ...this.getParams() };
        this.getUserPageQuery(this.page, params);
      } else if (this.activeName === 'second') {
        this.recentUserList = this.recentUserListCopy;
        this.echoTableSelect(this.cashUserList, this.recentUserList);
      }
    },
    handRowClick (row) {
      if (this.finalMultiSelect) {
        if (!this.userTopList.includes(row)) {
          this.cashUserList = this.cashUserList.filter(item => {
            return item.id !== row.id;
          });
          this.selectedUsers = this.selectedUsers.filter(item => {
            return item.id !== row.id;
          });
        }
      } else {
        this.cashUserList = [row];
        this.selectedUsers = [row];
      }
    },
    selectAll (selection) {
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
    select (select, row) {
      if (this.finalMultiSelect) {
        this.cashUserList = this.cashUserList.filter(item => {
          return item.id !== row.id;
        });
      }
    },
    expertSearch () {
      this.expertData = this.expertDataCopy.filter(
        i =>
          i.fullName.includes(this.expertSearchForm.fullName) ||
          i.fullNamePinYin.includes(
            (this.expertSearchForm.fullName || '').toLowerCase(),
          ) ||
          i.fullNameCamel.includes(
            (this.expertSearchForm.fullName || '').toLowerCase(),
          ),
      );
    },
    exportRefresh () {
      this.expertSearchForm = {};
      this.expertData = this.expertDataCopy;
    },
    getExpert () {
      this.expertData = [];
      this.$api.knowledgeAdminMgr.expertDatabase
        .getAllUsers(2)
        .then(({ data }) => {
          if (data.success && !validatenull(data.results)) {
            this.expertData = data.results;
            this.expertData = this.filterPinYin(this.expertData);
            this.expertDataCopy = this._.cloneDeep(this.expertData);
            const userIds = data.results.map(i => i.userId);
            if (!validatenull(userIds)) {
              this.$api.userMgr
                .getDetailMap(userIds.join(','))
                .then(userDetails => {
                  let arr = [];
                  if (userDetails.data.success) {
                    if (!validatenull(userDetails.data.results)) {
                      const userMap = userDetails.data.results;
                      data.results.forEach(i => {
                        arr.push({ ...i, ...userMap[i.userId] });
                      });
                      this.expertData = arr;
                    }
                    this.expertData = this.filterPinYin(this.expertData);
                    this.expertDataCopy = this._.cloneDeep(this.expertData);
                  }
                });
            }
          }
        });
    },
    removeUser (tag, index) {
      let cashList = this._.cloneDeep(this.cashUserList);
      this._.remove(cashList, function (item) {
        return tag.id === item.id;
      });
      this.cashUserList = cashList;
      this.$refs.table &&
        this.$refs.table.$refs.table.toggleRowSelection(tag, false);
    },
    /**
     * 批量获取用户详情
     * @returns {*}
     */
    getUserDetail (ids) {
      return this.$api.userMgr.getBatchDetail(ids).then(({ data }) => {
        if (data.success) {
          return data.results;
        }
      });
    },
    /**
     * 综合查询条件
     * @param params
     */
    getUserPageQuery (page, params) {
      if (!validatenull(params)) {
        params['filterNoDepartment'] = this.filterNoDepartment;
      } else {
        params = {
          filterNoDepartment: false,
        };
      }
      this.$api.userMgr
        .getUserPageQuery(page.pageSize, page.currentPage, params)
        .then(({ data }) => {
          if (data.success) {
            this.userList = data.results;
            this.page = { ...page, totalSize: data.totalCount };
            this.$nextTick(() => {
              this.echoTableSelect(this.cashUserList, this.userList);
            });
          }
        });
    },
    /**
     * 获取所有的部门
     */
    getDeptList () {
      this.$api.deptMgr.getDeptList().then(({ data }) => {
        if (data.success) {
          this.filterList = validatenull(data.results) ? [] : data.results;
          this.filterList.push(this.defaultNode);
        }
      });
    },
    /**
     * 根绝闯入的 deptIds 来过滤出 左侧的部门树
     */
    getDeptListAndFilterByDeptIds (ids) {
      this.$api.deptMgr.getBatchDeptList(ids).then(({ data }) => {
        if (data.success) {
          this.filterList = validatenull(data.results) ? [] : data.results;
          this.filterList.push(this.defaultNode);
          // this.$nextTick(() => {
          //   const dom = document.querySelector(
          //     '.user-select-dept-tree .el-tree-node__content',
          //   );
          //   dom && dom.click();
          // });
        }
      });
    },
    /**
     * 获取所有角色列表
     */
    getRoleList () {
      this.$api.roleMgr.getList().then(({ data }) => {
        if (data.success && !validatenull(data.results)) {
          this.filterList = data.results;
          this.filterList.push(this.defaultNode);
          this.$nextTick(() => {
            const dom = document.querySelector(
              '.user-select-dept-tree .el-tree-node__content',
            );
            dom && dom.click();
          });
        }
      });
    },
    /**
     * 获取左侧密级树
     */
    getUserSecrecy () {
      let gradeList = this.USER_SECRECY_LIST;
      if (!validatenull(gradeList)) {
        this.filterList = gradeList.map(i => {
          return {
            id: i.code,
            name: i.text,
          };
        });
        this.filterList.push(this.defaultNode);
        this.$nextTick(() => {
          const dom = document.querySelector(
            '.user-select-dept-tree .el-tree-node__content',
          );
          dom && dom.click();
        });
      } else {
        this.$api.secercy.getUserGradeList().then(res => {
          let { data } = res;
          this.filterList = data.results.map(i => {
            return {
              id: i.code,
              name: i.text,
            };
          });
          this.filterList.push(this.defaultNode);
          this.$nextTick(() => {
            const dom = document.querySelector(
              '.user-select-dept-tree .el-tree-node__content',
            );
            dom && dom.click();
          });
        });
      }
    },
    getParams () {
      let params = {};
      if (!validatenull(this.searchForm.searchName)) {
        params['searchName'] = this.searchForm.searchName;
      }
      if (!validatenull(this.searchForm.grades)) {
        params['grades'] = this.searchForm.grades;
      }
      if (validatenull(this.filterType) || this.filterType + '' === '0') {
        if (!validatenull(this.deptId)) {
          params['deptIdsIncludeChild'] = this.deptId;
        }
      } else if (this.filterType + '' === '2') {
        if (!validatenull(this.deptIds) || !validatenull(this.deptId)) {
          params['deptIdsIncludeChild'] = this.deptId;
        } else if (!validatenull(this.userIds)) {
          let userIds = this._.cloneDeep(this.userIds);
          if (typeof this.userIds === 'string') {
            userIds = this.userIds.split(',');
          }
          params['userIds'] = userIds;
        } else if (!validatenull(this.roleIds)) {
          let roleIds = this._.cloneDeep(this.roleIds);
          if (typeof this.roleIds === 'string') {
            roleIds = roleIds.split(',');
          }
          params['roleIds'] = roleIds;
        }
        if (!validatenull(this.secondaryCode)) {
          if (
            !validatenull(this.searchForm) &&
            !validatenull(this.searchForm.grades)
          ) {
            params['grades'] = this.searchForm.grades;
          } else {
            params['grades'] = this.userResource.map(i => i.code);
          }
        } else {
          params['grades'] = this.searchForm.grades;
        }
      } else if (this.filterType == '1') {
        if (!validatenull(this.currentNode)) {
          params['roleIds'] = this.currentNode.id;
        }
      } else if (this.filterType == '9999') {
        if (!validatenull(this.currentNode)) {
          params['grades'] = this.currentNode.id;
        }
      }

      return params;
    },
    /** 根据ID对象去重 */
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
    /** 获取用户密级 */
    getGradeList () {
      let gradeList = this.USER_SECRECY_LIST;
      if (!validatenull(gradeList)) {
        this.gradeList = gradeList;
        return;
      }
      this.$api.secercy.getUserGradeList().then(res => {
        let { data } = res;
        this.gradeList = data.results;
      });
    },
    getTeam () {
      let id =
        (this.$route.params && this.$route.params.projectId) || this.projectId;
      this.$api.projectMgr.team.getTeamUser(id).then(({ data }) => {
        this.teamData = data.results;
      });
    },
    async getAllowUserGrades (params) {
      let results = [];
      if (validatenull(params)) {
        return results;
      }
      // results=this.$store.getters.USER_SECRECY_LIST
      results = await this.$api.secercy
        .allowUserGrades(params)
        .then(({ data }) => {
          if (data.success && !validatenull(data.results)) {
            return data.results;
          }
        });
      return results;
    },
    filterPinYin (data) {
      if (!validatenull(data) && data instanceof Array) {
        data.forEach(user => {
          user['fullNamePinYin'] = this.$pinyin
            .getFullChars(user.fullName || '')
            .toLowerCase();
          user['fullNameCamel'] = this.$pinyin
            .getCamelChars(user.fullName || '')
            .toLowerCase();
        });
      }
      return data;
    },
    /** 表格选中 */
    echoTableSelect (data1, data, ref = 'table') {
      data1.forEach(cash => {
        data.forEach(user => {
          if (cash.id + '' === user.id + '') {
            this.$nextTick(() => {
              this.$refs[ref] && this.$refs[ref].toggleRowSelection(user, true);
            });
          }
        });
      });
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

    ::v-deep .el-tabs__content {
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
