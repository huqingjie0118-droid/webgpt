<!--
  @description: 多模态知识库 - 知识空间列表页
  现代简约设计，卡片式布局
-->
<template>
  <div class="mkb-list-container">
    <!-- 页面头部 -->
    <div class="mkb-header">
      <div class="header-content">
        <div class="header-title-section">
          <div class="title-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <path d="M4 5a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM14 5a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1V5zM4 15a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1v-4zM14 15a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z"/>
            </svg>
          </div>
          <div class="title-text">
            <h1>多模态知识库</h1>
            <p>统一管理文本、图片、表格、公式等多模态内容</p>
          </div>
        </div>
        <div class="header-actions">
          <el-input
            v-model="searchQuery"
            placeholder="搜索知识空间..."
            prefix-icon="el-icon-search"
            class="search-input"
            clearable
            @input="handleSearch"
          />
          <el-button type="primary" class="create-btn" @click="showCreateDialog">
            <i class="el-icon-plus"></i>
            <span>创建空间</span>
          </el-button>
        </div>
      </div>
    </div>

    <!-- 统计概览 -->
    <div class="mkb-stats">
      <div class="stat-card">
        <div class="stat-icon spaces">
          <i class="el-icon-folder-opened"></i>
        </div>
        <div class="stat-info">
          <span class="stat-value">{{ totalSpaces }}</span>
          <span class="stat-label">知识空间</span>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon docs">
          <i class="el-icon-document"></i>
        </div>
        <div class="stat-info">
          <span class="stat-value">{{ totalDocuments }}</span>
          <span class="stat-label">文档总数</span>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon entities">
          <i class="el-icon-connection"></i>
        </div>
        <div class="stat-info">
          <span class="stat-value">{{ totalEntities }}</span>
          <span class="stat-label">知识实体</span>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon vectors">
          <i class="el-icon-data-analysis"></i>
        </div>
        <div class="stat-info">
          <span class="stat-value">{{ totalVectors }}</span>
          <span class="stat-label">向量块</span>
        </div>
      </div>
    </div>

    <!-- 筛选标签 -->
    <div class="mkb-filters">
      <div class="filter-tabs">
        <div
          v-for="tab in filterTabs"
          :key="tab.value"
          class="filter-tab"
          :class="{ active: activeFilter === tab.value }"
          @click="activeFilter = tab.value"
        >
          <i :class="tab.icon"></i>
          <span>{{ tab.label }}</span>
          <span class="tab-count">{{ tab.count }}</span>
        </div>
      </div>
      <div class="view-toggle">
        <el-button-group>
          <el-button
            :type="viewMode === 'grid' ? 'primary' : 'default'"
            icon="el-icon-menu"
            @click="viewMode = 'grid'"
          />
          <el-button
            :type="viewMode === 'list' ? 'primary' : 'default'"
            icon="el-icon-s-unfold"
            @click="viewMode = 'list'"
          />
        </el-button-group>
      </div>
    </div>

    <!-- 空间卡片列表 -->
    <div class="mkb-spaces" :class="[viewMode]" v-loading="loading">
      <transition-group name="space-card" tag="div" class="spaces-grid">
        <div
          v-for="space in filteredSpaces"
          :key="space.id"
          class="space-card"
          @click="goToSpace(space)"
        >
          <!-- 卡片头部装饰 -->
          <div class="card-header" :style="getCardGradient(space)">
            <div class="space-type-badge">
              <i :class="getSpaceTypeIcon(space.space_type)"></i>
              <span>{{ getSpaceTypeLabel(space.space_type) }}</span>
            </div>
            <el-dropdown trigger="click" @command="handleSpaceAction($event, space)">
              <i class="el-icon-more card-menu" @click.stop></i>
              <el-dropdown-menu slot="dropdown">
                <el-dropdown-item command="edit">
                  <i class="el-icon-edit"></i> 编辑
                </el-dropdown-item>
                <el-dropdown-item command="share">
                  <i class="el-icon-share"></i> 分享
                </el-dropdown-item>
                <el-dropdown-item command="export">
                  <i class="el-icon-download"></i> 导出
                </el-dropdown-item>
                <el-dropdown-item command="delete" divided>
                  <i class="el-icon-delete"></i> 删除
                </el-dropdown-item>
              </el-dropdown-menu>
            </el-dropdown>
          </div>

          <!-- 卡片内容 -->
          <div class="card-body">
            <h3 class="space-name">{{ space.display_name || space.name }}</h3>
            <p class="space-desc">{{ space.description || '暂无描述' }}</p>

            <!-- 多模态内容统计 -->
            <div class="content-stats">
              <div class="content-type" v-if="space.text_count > 0">
                <i class="el-icon-document"></i>
                <span>{{ space.text_count }}</span>
              </div>
              <div class="content-type" v-if="space.image_count > 0">
                <i class="el-icon-picture-outline"></i>
                <span>{{ space.image_count }}</span>
              </div>
              <div class="content-type" v-if="space.table_count > 0">
                <i class="el-icon-s-grid"></i>
                <span>{{ space.table_count }}</span>
              </div>
              <div class="content-type" v-if="space.formula_count > 0">
                <i class="el-icon-bangzhu"></i>
                <span>{{ space.formula_count }}</span>
              </div>
            </div>

            <!-- 进度条 -->
            <div class="processing-progress" v-if="space.processing_count > 0">
              <div class="progress-label">
                <span>处理中</span>
                <span>{{ space.processing_count }} / {{ space.doc_count }}</span>
              </div>
              <el-progress
                :percentage="getProcessingPercentage(space)"
                :show-text="false"
                :stroke-width="4"
              />
            </div>
          </div>

          <!-- 卡片底部 -->
          <div class="card-footer">
            <div class="footer-info">
              <div class="info-item">
                <i class="el-icon-document"></i>
                <span>{{ space.doc_count || 0 }} 文档</span>
              </div>
              <div class="info-item">
                <i class="el-icon-time"></i>
                <span>{{ formatTime(space.updated_at) }}</span>
              </div>
            </div>
            <div class="footer-actions">
              <el-tooltip content="检索测试" placement="top">
                <el-button
                  type="text"
                  icon="el-icon-search"
                  @click.stop="openRetrievalTest(space)"
                />
              </el-tooltip>
              <el-tooltip content="知识图谱" placement="top">
                <el-button
                  type="text"
                  icon="el-icon-share"
                  @click.stop="openKnowledgeGraph(space)"
                />
              </el-tooltip>
            </div>
          </div>

          <!-- 悬浮效果装饰 -->
          <div class="card-glow"></div>
        </div>
      </transition-group>

      <!-- 空状态 -->
      <div v-if="!loading && filteredSpaces.length === 0" class="empty-state">
        <div class="empty-icon">
          <svg viewBox="0 0 120 120" fill="none">
            <circle cx="60" cy="60" r="50" stroke="currentColor" stroke-width="2" stroke-dasharray="8 4"/>
            <path d="M45 55h30M45 65h20" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            <circle cx="60" cy="45" r="8" stroke="currentColor" stroke-width="2"/>
          </svg>
        </div>
        <h3>暂无知识空间</h3>
        <p>创建您的第一个多模态知识空间，开始智能知识管理</p>
        <el-button type="primary" @click="showCreateDialog">
          <i class="el-icon-plus"></i> 创建空间
        </el-button>
      </div>
    </div>

    <!-- 创建空间对话框 -->
    <el-dialog
      :visible.sync="createDialogVisible"
      title=""
      width="560px"
      custom-class="mkb-create-dialog"
      :close-on-click-modal="false"
      @closed="editingSpace = null"
    >
      <div class="dialog-header">
        <div class="dialog-icon">
          <i :class="editingSpace ? 'el-icon-edit' : 'el-icon-folder-add'"></i>
        </div>
        <h2>{{ editingSpace ? '编辑知识空间' : '创建知识空间' }}</h2>
        <p>{{ editingSpace ? '修改知识空间的基本信息' : '创建一个新的多模态知识空间来组织您的内容' }}</p>
      </div>

      <el-form :model="createForm" :rules="createRules" ref="createForm" label-position="top">
        <el-form-item label="空间标识" prop="name">
          <el-input
            v-model="createForm.name"
            placeholder="输入空间唯一标识（英文或拼音）"
            :disabled="!!editingSpace"
          />
          <span v-if="editingSpace" class="form-hint">空间标识创建后不可修改</span>
          <span v-else class="form-hint">用于系统内部标识，建议使用英文或拼音</span>
        </el-form-item>

        <el-form-item label="显示名称" prop="display_name">
          <el-input
            v-model="createForm.display_name"
            placeholder="输入显示名称（可选，不填则使用标识）"
          />
        </el-form-item>

        <el-form-item label="空间描述" prop="description">
          <el-input
            v-model="createForm.description"
            type="textarea"
            :rows="3"
            placeholder="描述此空间的用途（可选）"
          />
        </el-form-item>

        <el-form-item label="空间类型" prop="space_type">
          <div class="type-selector">
            <div
              v-for="type in spaceTypes"
              :key="type.value"
              class="type-option"
              :class="{ selected: createForm.space_type === type.value }"
              @click="createForm.space_type = type.value"
            >
              <i :class="type.icon"></i>
              <span class="type-name">{{ type.label }}</span>
              <span class="type-desc">{{ type.desc }}</span>
            </div>
          </div>
        </el-form-item>

        <el-form-item
          v-if="createForm.space_type === 'DEPARTMENT'"
          label="归属部门"
          prop="dept_id"
        >
          <dept-selector
            v-model="createForm.dept_id"
            :multiple="false"
            placeholder="选择归属部门（可选）"
          />
          <span class="form-hint">归属部门的成员和上级部门成员可以访问此知识库</span>
        </el-form-item>

        <el-form-item label="密级设置" prop="secrecy_level">
          <el-select v-model="createForm.secrecy_level" placeholder="选择密级" style="width: 100%">
            <el-option label="公开" :value="0" />
            <el-option label="内部" :value="1" />
            <el-option label="秘密" :value="2" />
            <el-option label="机密" :value="3" />
          </el-select>
        </el-form-item>
      </el-form>

      <div slot="footer" class="dialog-footer">
        <el-button @click="createDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="creating" @click="handleCreate">
          {{ editingSpace ? '保存修改' : '创建空间' }}
        </el-button>
      </div>
    </el-dialog>

    <space-permission-dialog
      ref="spacePermissionDialog"
      :space-name="permissionSpace ? permissionSpace.name : ''"
      :space-display-name="permissionSpace ? (permissionSpace.display_name || permissionSpace.name) : ''"
      :space-type="permissionSpace ? permissionSpace.space_type : 'PERSONAL'"
      :secrecy-level="permissionSpace ? permissionSpace.secrecy_level : 0"
      @success="handlePermissionSaved"
      @close="handlePermissionClose"
    />
  </div>
</template>

<script>
import {
  getSpaceList, getOverallStats, createSpace, updateSpace, deleteSpace,
  getSpaceDetail, getGraphStats
} from '@/api/multimodalKB';
import DeptSelector from './permission/DeptSelector.vue';
import SpacePermissionDialog from './permission/SpacePermissionDialog.vue';

export default {
  name: 'MultimodalKBList',

  components: {
    DeptSelector,
    SpacePermissionDialog
  },

  data() {
    return {
      loading: false,
      searchQuery: '',
      activeFilter: 'all',
      viewMode: 'grid',
      spaces: [],
      createDialogVisible: false,
      creating: false,
      editingSpace: null,

      createForm: {
        name: '',
        display_name: '',
        description: '',
        space_type: 'PERSONAL',
        secrecy_level: 0,
        dept_id: null
      },

      createRules: {
        name: [
          { required: true, message: '请输入空间名称', trigger: 'blur' },
          { min: 2, max: 50, message: '名称长度在 2 到 50 个字符', trigger: 'blur' }
        ]
      },

      filterTabs: [
        { value: 'all', label: '全部', icon: 'el-icon-files', count: 0 },
        { value: 'private', label: '个人', icon: 'el-icon-user', count: 0 },
        { value: 'team', label: '团队', icon: 'el-icon-s-custom', count: 0 },
        { value: 'public', label: '公开', icon: 'el-icon-s-promotion', count: 0 }
      ],

      spaceTypes: [
        { value: 'PERSONAL', label: '个人空间', icon: 'el-icon-user', desc: '仅自己可见' },
        { value: 'DEPARTMENT', label: '部门空间', icon: 'el-icon-s-custom', desc: '部门成员共享' },
        { value: 'PUBLIC', label: '公开空间', icon: 'el-icon-s-promotion', desc: '所有人可访问' }
      ],

      permissionSpace: null,

      // 统计数据
      totalSpaces: 0,
      totalDocuments: 0,
      totalEntities: 0,
      totalVectors: 0
    };
  },

  computed: {
    filteredSpaces() {
      let result = this.spaces;

      // 搜索过滤
      if (this.searchQuery) {
        const query = this.searchQuery.toLowerCase();
        result = result.filter(s =>
          s.name.toLowerCase().includes(query) ||
          (s.display_name && s.display_name.toLowerCase().includes(query)) ||
          (s.description && s.description.toLowerCase().includes(query))
        );
      }

      // 类型过滤 - 适配后端值（PERSONAL/DEPARTMENT/PUBLIC）
      if (this.activeFilter !== 'all') {
        const filterMap = {
          'private': ['PERSONAL', 'PRIVATE'],
          'team': ['DEPARTMENT', 'TEAM'],
          'public': ['PUBLIC']
        };
        const allowedTypes = filterMap[this.activeFilter] || [];
        result = result.filter(s => allowedTypes.includes(s.space_type));
      }

      return result;
    }
  },

  created() {
    this.fetchSpaces();
    this.fetchStats();
  },

  methods: {
    async fetchSpaces() {
      this.loading = true;
      try {
        const res = await getSpaceList();
        // 适配后端 Result 响应格式: { code: "S000", message: "...", data: { items: [], total: N } }
        const resData = res.data;
        if (resData && (resData.code === 'S000' || resData.success !== false)) {
          // 提取实际数据，支持分页结构 (items) 或直接数组
          const rawData = resData.data?.items || resData.data || resData.results || [];
          const spaceList = Array.isArray(rawData) ? rawData : [];

          this.spaces = spaceList.map(space => ({
            id: space.id || space.name,
            name: space.name,
            display_name: space.display_name || space.name,
            description: space.description || '',
            space_type: space.space_type || 'PERSONAL',
            secrecy_level: space.secrecy_level || 0,
            owner_id: space.owner_id,
            dept_id: space.dept_id ? parseInt(space.dept_id) : null,  // 转换为数字类型
            doc_count: space.doc_count || 0,
            text_count: space.text_count || 0,
            image_count: space.image_count || 0,
            table_count: space.table_count || 0,
            formula_count: space.formula_count || 0,
            processing_count: space.processing_count || 0,
            created_at: space.created_at,
            updated_at: space.updated_at || space.created_at || new Date()
          }));
        } else {
          this.spaces = [];
          if (resData?.message) {
            this.$message.warning(resData.message);
          }
        }
        this.updateFilterCounts();
      } catch (error) {
        console.error('获取知识空间列表失败:', error);
        this.$message.error('获取知识空间列表失败');
        this.spaces = [];
      } finally {
        this.loading = false;
      }
    },

    async fetchStats() {
      try {
        const res = await getOverallStats();
        // 适配后端 Result 响应格式: { code: "S000", data: { total_spaces, total_documents, ... } }
        const resData = res.data;
        if (resData && (resData.code === 'S000' || resData.success !== false)) {
          const stats = resData.data || resData;
          this.totalSpaces = stats.total_spaces || 0;
          this.totalDocuments = stats.total_documents || 0;
          this.totalEntities = stats.total_entities || 0;
          this.totalVectors = stats.total_embeddings || stats.total_vectors || 0;
        }
      } catch (error) {
        console.error('获取统计数据失败', error);
        // 使用空间列表计算基础统计
        this.totalSpaces = this.spaces.length;
        this.totalDocuments = this.spaces.reduce((sum, s) => sum + (s.doc_count || 0), 0);
      }
    },

    updateFilterCounts() {
      this.filterTabs[0].count = this.spaces.length;
      // 后端使用 PERSONAL 而非 PRIVATE
      this.filterTabs[1].count = this.spaces.filter(s =>
        s.space_type === 'PERSONAL' || s.space_type === 'PRIVATE'
      ).length;
      // 后端使用 DEPARTMENT 而非 TEAM
      this.filterTabs[2].count = this.spaces.filter(s =>
        s.space_type === 'DEPARTMENT' || s.space_type === 'TEAM'
      ).length;
      this.filterTabs[3].count = this.spaces.filter(s => s.space_type === 'PUBLIC').length;
    },

    handleSearch() {
      // 搜索防抖已通过 computed 实现
    },

    showCreateDialog() {
      this.editingSpace = null;
      this.createForm = {
        name: '',
        display_name: '',
        description: '',
        space_type: 'PERSONAL',
        secrecy_level: 0,
        dept_id: null
      };
      this.createDialogVisible = true;
    },

    async handleCreate() {
      try {
        await this.$refs.createForm.validate();
        this.creating = true;

        let res;
        if (this.editingSpace) {
          // 编辑模式 - 使用空间名称作为标识
          res = await updateSpace(this.editingSpace.name, {
            display_name: this.createForm.display_name || this.createForm.name,
            description: this.createForm.description,
            config: {}
          });
        } else {
          // 创建模式
          res = await createSpace({
            name: this.createForm.name,
            display_name: this.createForm.display_name || this.createForm.name,
            description: this.createForm.description,
            space_type: this.createForm.space_type,
            secrecy_level: this.createForm.secrecy_level,
            dept_id: this.createForm.dept_id ? String(this.createForm.dept_id) : null  // 转换为字符串
          });
        }

        const resData = res.data;
        if (resData && (resData.code === 'S000' || resData.success !== false)) {
          this.$message.success(this.editingSpace ? '知识空间更新成功' : '知识空间创建成功');
          this.createDialogVisible = false;
          this.editingSpace = null;
          this.fetchSpaces();
          this.fetchStats();
        } else {
          throw new Error(resData?.message || (this.editingSpace ? '更新失败' : '创建失败'));
        }
      } catch (error) {
        if (error !== false) {
          this.$message.error((this.editingSpace ? '更新失败：' : '创建失败：') + (error.message || '未知错误'));
        }
      } finally {
        this.creating = false;
      }
    },

    goToSpace(space) {
      this.$router.push({
        path: `/multimodalKB/${space.name || space.id}`
      });
    },

    handleSpaceAction(command, space) {
      switch (command) {
        case 'edit':
          this.openEditDialog(space);
          break;
        case 'share':
          this.openPermissionDialog(space);
          break;
        case 'export':
          this.exportSpace(space);
          break;
        case 'delete':
          this.confirmDelete(space);
          break;
      }
    },

    confirmDelete(space) {
      this.$confirm(`确定要删除知识空间「${space.name}」吗？此操作不可恢复。`, '删除确认', {
        confirmButtonText: '删除',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        try {
          await deleteSpace(space.name || space.id);
          this.$message.success('删除成功');
          this.fetchSpaces();
          this.fetchStats();
        } catch (error) {
          this.$message.error('删除失败：' + (error.message || '未知错误'));
        }
      }).catch(() => {});
    },

    openEditDialog(space) {
      this.createForm = {
        name: space.name,
        display_name: space.display_name || space.name,
        description: space.description || '',
        space_type: space.space_type || 'PERSONAL',
        secrecy_level: space.secrecy_level || 0,
        dept_id: space.dept_id ? parseInt(space.dept_id) : null  // 确保转换为数字
      };
      this.editingSpace = space;
      this.createDialogVisible = true;
    },

    openPermissionDialog(space) {
      this.permissionSpace = space;
      this.$nextTick(() => {
        this.$refs.spacePermissionDialog?.open();
      });
    },

    handlePermissionSaved() {
      this.fetchSpaces();
    },

    handlePermissionClose() {
      this.permissionSpace = null;
    },

    openRetrievalTest(space) {
      this.$router.push({
        path: `/multimodalKB/${space.name || space.id}/retrieval`
      });
    },

    async openKnowledgeGraph(space) {
      try {
        const res = await getGraphStats(space.name || space.id);
        const resData = res.data;

        if (resData && (resData.code === 'S000' || resData.success !== false)) {
          const stats = resData.data || resData;
          this.showGraphStatsDialog(stats, space.display_name || space.name);
        } else {
          this.$message.warning(resData?.message || '获取图谱统计失败');
        }
      } catch (error) {
        console.error('获取知识图谱统计失败:', error);
        this.$message.error('获取知识图谱统计失败');
      }
    },

    /**
     * 显示知识图谱统计弹窗
     * @param {Object} stats - 图谱统计数据
     * @param {string} spaceName - 空间显示名称
     */
    showGraphStatsDialog(stats, spaceName) {
      const entityTypes = stats.entity_types || {};
      const typesList = Object.entries(entityTypes)
        .map(([type, count]) => `${type}: ${count}`)
        .join(', ') || '暂无数据';

      this.$alert(`
        <div style="text-align: left; line-height: 2;">
          <p><strong>知识库：</strong>${spaceName}</p>
          <p><strong>实体总数：</strong>${stats.total_entities || 0}</p>
          <p><strong>关系总数：</strong>${stats.total_relations || 0}</p>
          <p><strong>实体类型分布：</strong><br/>${typesList}</p>
        </div>
      `, '知识图谱统计', {
        dangerouslyUseHTMLString: true,
        confirmButtonText: '确定'
      });
    },

    /**
     * 导出空间数据
     * @param {Object} space - 空间对象
     */
    async exportSpace(space) {
      try {
        this.$message({
          message: '正在导出空间数据，请稍候...',
          type: 'info',
          duration: 2000
        });

        // 导入所需的 API
        const { getSpaceDetail, getDocumentList } = await import('@/api/multimodalKB');

        // 获取空间详情
        const spaceRes = await getSpaceDetail(space.name || space.id);
        const spaceData = spaceRes.data?.data || spaceRes.data || {};

        // 获取文档列表（获取全部）
        const docRes = await getDocumentList(space.name || space.id, {
          page: 1,
          page_size: 1000  // 获取前1000个文档
        });
        const docListData = docRes.data?.data || docRes.data || {};
        const documents = docListData.items || docListData.documents || docListData || [];

        // 构造导出数据
        const exportData = {
          export_info: {
            export_time: new Date().toISOString(),
            format_version: '1.0',
            source: '多模态知识库系统'
          },
          space: {
            name: space.name,
            display_name: space.display_name || space.name,
            description: space.description || '',
            space_type: space.space_type,
            secrecy_level: space.secrecy_level,
            created_at: space.created_at,
            updated_at: space.updated_at,
            stats: {
              doc_count: space.doc_count || 0,
              text_count: space.text_count || 0,
              image_count: space.image_count || 0,
              table_count: space.table_count || 0,
              formula_count: space.formula_count || 0
            }
          },
          documents: documents.map(doc => ({
            id: doc.id,
            name: doc.name || doc.doc_name,
            doc_type: doc.doc_type,
            status: doc.status,
            secrecy_level: doc.secrecy_level,
            created_at: doc.created_at,
            metadata: doc.metadata || {},
            stats: {
              text_chunks: doc.text_chunks || doc.metadata?.text_chunks || 0,
              images: doc.images || doc.metadata?.images || 0,
              tables: doc.tables || doc.metadata?.tables || 0,
              formulas: doc.formulas || doc.metadata?.formulas || 0
            }
          }))
        };

        // 生成 JSON 文件
        const jsonStr = JSON.stringify(exportData, null, 2);
        const blob = new Blob([jsonStr], { type: 'application/json' });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;

        // 生成文件名
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
        const fileName = `${space.display_name || space.name}_${timestamp}.json`;
        link.download = fileName;

        // 触发下载
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);

        this.$message.success(`导出成功：${fileName}`);
      } catch (error) {
        console.error('导出空间失败:', error);
        this.$message.error('导出失败：' + (error.message || '未知错误'));
      }
    },

    getCardGradient(space) {
      const gradients = {
        PERSONAL: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        PRIVATE: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        DEPARTMENT: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
        TEAM: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
        PUBLIC: 'linear-gradient(135deg, #06b6d4 0%, #3b82f6 100%)'
      };
      return { background: gradients[space.space_type] || gradients.PERSONAL };
    },

    getSpaceTypeIcon(type) {
      const icons = {
        PERSONAL: 'el-icon-user',
        PRIVATE: 'el-icon-user',
        DEPARTMENT: 'el-icon-s-custom',
        TEAM: 'el-icon-s-custom',
        PUBLIC: 'el-icon-s-promotion'
      };
      return icons[type] || 'el-icon-folder';
    },

    getSpaceTypeLabel(type) {
      const labels = {
        PERSONAL: '个人',
        PRIVATE: '个人',
        DEPARTMENT: '部门',
        TEAM: '团队',
        PUBLIC: '公开'
      };
      return labels[type] || '未知';
    },

    getProcessingPercentage(space) {
      if (!space.doc_count) return 0;
      return Math.round(((space.doc_count - space.processing_count) / space.doc_count) * 100);
    },

    formatTime(date) {
      if (!date) return '-';
      const now = new Date();
      const past = new Date(date);
      const diffMs = now - past;
      const diffSec = Math.floor(diffMs / 1000);
      const diffMin = Math.floor(diffSec / 60);
      const diffHour = Math.floor(diffMin / 60);
      const diffDay = Math.floor(diffHour / 24);

      if (diffSec < 60) return '刚刚';
      if (diffMin < 60) return `${diffMin} 分钟前`;
      if (diffHour < 24) return `${diffHour} 小时前`;
      if (diffDay < 30) return `${diffDay} 天前`;

      // 超过30天显示具体日期
      const year = past.getFullYear();
      const month = String(past.getMonth() + 1).padStart(2, '0');
      const day = String(past.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    }
  }
};
</script>

<style lang="scss" scoped>
// 设计系统变量
$primary-gradient: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
$bg-primary: #f5f7fa;
$bg-card: #ffffff;
$text-primary: #1f2937;
$text-secondary: #475569;
$text-muted: #64748b;
$border-color: #e2e8f0;
$shadow-sm: 0 1px 3px rgba(0, 0, 0, 0.08);
$shadow-md: 0 4px 12px rgba(0, 0, 0, 0.1);
$shadow-lg: 0 8px 24px rgba(0, 0, 0, 0.12);
$radius-sm: 8px;
$radius-md: 12px;
$radius-lg: 16px;

.mkb-list-container {
  min-height: 100%;
  background: $bg-primary;
  padding: 0 0 32px 0;
}

// 头部区域
.mkb-header {
  background: $bg-card;
  border-bottom: 1px solid $border-color;
  padding: 24px 32px;
  margin-bottom: 24px;

  .header-content {
    max-width: 1400px;
    margin: 0 auto;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 24px;
  }

  .header-title-section {
    display: flex;
    align-items: center;
    gap: 16px;
  }

  .title-icon {
    width: 48px;
    height: 48px;
    border-radius: $radius-md;
    background: $primary-gradient;
    display: flex;
    align-items: center;
    justify-content: center;

    svg {
      width: 24px;
      height: 24px;
      color: white;
    }
  }

  .title-text {
    h1 {
      font-size: 20px;
      font-weight: 600;
      color: $text-primary;
      margin: 0 0 4px 0;
    }

    p {
      font-size: 13px;
      color: $text-muted;
      margin: 0;
    }
  }

  .header-actions {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .search-input {
    width: 280px;

    ::v-deep .el-input__inner {
      border-radius: $radius-sm;
      border-color: $border-color;

      &:focus {
        border-color: #3b82f6;
        box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
      }
    }
  }

  .create-btn {
    background: $primary-gradient;
    border: none;
    border-radius: $radius-sm;
    padding: 10px 20px;
    font-weight: 500;

    i {
      margin-right: 6px;
    }

    &:hover {
      opacity: 0.9;
      transform: translateY(-1px);
    }
  }
}

// 统计卡片
.mkb-stats {
  max-width: 1400px;
  margin: 0 auto 24px;
  padding: 0 32px;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.stat-card {
  background: $bg-card;
  border-radius: $radius-md;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: $shadow-sm;
  transition: all 0.2s ease;

  &:hover {
    box-shadow: $shadow-md;
    transform: translateY(-2px);
  }

  .stat-icon {
    width: 48px;
    height: 48px;
    border-radius: $radius-sm;
    display: flex;
    align-items: center;
    justify-content: center;

    i {
      font-size: 22px;
      color: white;
    }

    &.spaces { background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%); }
    &.docs { background: linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%); }
    &.entities { background: linear-gradient(135deg, #06b6d4 0%, #0891b2 100%); }
    &.vectors { background: linear-gradient(135deg, #10b981 0%, #059669 100%); }
  }

  .stat-info {
    display: flex;
    flex-direction: column;
  }

  .stat-value {
    font-size: 24px;
    font-weight: 700;
    color: $text-primary;
    line-height: 1.2;
  }

  .stat-label {
    font-size: 13px;
    color: $text-muted;
  }
}

// 筛选区域
.mkb-filters {
  max-width: 1400px;
  margin: 0 auto 20px;
  padding: 0 32px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.filter-tabs {
  display: flex;
  gap: 8px;
  background: $bg-card;
  padding: 4px;
  border-radius: $radius-sm;
  box-shadow: $shadow-sm;
}

.filter-tab {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
  font-size: 13px;
  color: $text-secondary;

  i {
    font-size: 14px;
  }

  .tab-count {
    background: #f1f5f9;
    padding: 2px 8px;
    border-radius: 10px;
    font-size: 11px;
    font-weight: 500;
  }

  &:hover {
    background: #f8fafc;
  }

  &.active {
    background: $primary-gradient;
    color: white;

    .tab-count {
      background: rgba(255, 255, 255, 0.2);
      color: white;
    }
  }
}

.view-toggle {
  ::v-deep .el-button {
    padding: 8px 12px;
  }
}

// 空间卡片网格
.mkb-spaces {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 32px;
  min-height: 300px;
}

.spaces-grid {
  display: grid;
  gap: 20px;

  .grid & {
    grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
  }

  .list & {
    grid-template-columns: 1fr;
  }
}

// 空间卡片
.space-card {
  background: $bg-card;
  border-radius: $radius-lg;
  overflow: hidden;
  box-shadow: $shadow-sm;
  cursor: pointer;
  position: relative;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);

  &:hover {
    box-shadow: $shadow-lg;
    transform: translateY(-4px);

    .card-glow {
      opacity: 1;
    }

    .card-header {
      filter: brightness(1.05);
    }
  }

  .card-glow {
    position: absolute;
    inset: -1px;
    background: $primary-gradient;
    border-radius: $radius-lg;
    opacity: 0;
    z-index: -1;
    filter: blur(8px);
    transition: opacity 0.3s ease;
  }
}

.card-header {
  padding: 16px 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  transition: filter 0.3s ease;

  .space-type-badge {
    display: flex;
    align-items: center;
    gap: 6px;
    background: rgba(255, 255, 255, 0.2);
    backdrop-filter: blur(8px);
    padding: 4px 12px;
    border-radius: 20px;
    font-size: 12px;
    color: white;
    font-weight: 500;
  }

  .card-menu {
    color: rgba(255, 255, 255, 0.8);
    cursor: pointer;
    padding: 4px;
    border-radius: 4px;
    transition: background 0.2s ease;

    &:hover {
      background: rgba(255, 255, 255, 0.2);
      color: white;
    }
  }
}

.card-body {
  padding: 20px;

  .space-name {
    font-size: 16px;
    font-weight: 600;
    color: $text-primary;
    margin: 0 0 8px 0;
    line-height: 1.4;
  }

  .space-desc {
    font-size: 13px;
    color: $text-muted;
    margin: 0 0 16px 0;
    line-height: 1.5;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  .content-stats {
    display: flex;
    gap: 12px;
    margin-bottom: 12px;
  }

  .content-type {
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 12px;
    color: $text-secondary;
    background: #f8fafc;
    padding: 4px 10px;
    border-radius: 12px;

    i {
      font-size: 13px;
      color: $text-muted;
    }
  }

  .processing-progress {
    .progress-label {
      display: flex;
      justify-content: space-between;
      font-size: 11px;
      color: $text-muted;
      margin-bottom: 6px;
    }

    ::v-deep .el-progress-bar__outer {
      background: #f1f5f9;
    }

    ::v-deep .el-progress-bar__inner {
      background: $primary-gradient;
    }
  }
}

.card-footer {
  padding: 12px 20px;
  border-top: 1px solid $border-color;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #fafbfc;

  .footer-info {
    display: flex;
    gap: 16px;
  }

  .info-item {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 12px;
    color: $text-muted;

    i {
      font-size: 13px;
    }
  }

  .footer-actions {
    display: flex;
    gap: 4px;

    .el-button {
      padding: 6px 8px;
      color: $text-muted;

      &:hover {
        color: #3b82f6;
        background: rgba(59, 130, 246, 0.1);
      }
    }
  }
}

// 空状态
.empty-state {
  text-align: center;
  padding: 60px 20px;

  .empty-icon {
    width: 120px;
    height: 120px;
    margin: 0 auto 24px;

    svg {
      width: 100%;
      height: 100%;
      color: #cbd5e1;
    }
  }

  h3 {
    font-size: 18px;
    font-weight: 600;
    color: $text-primary;
    margin: 0 0 8px 0;
  }

  p {
    font-size: 14px;
    color: $text-muted;
    margin: 0 0 24px 0;
  }
}

// 卡片动画
.space-card-enter-active,
.space-card-leave-active {
  transition: all 0.3s ease;
}

.space-card-enter,
.space-card-leave-to {
  opacity: 0;
  transform: scale(0.95);
}

// 创建对话框
.mkb-create-dialog {
  ::v-deep .el-dialog__header {
    display: none;
  }

  ::v-deep .el-dialog__body {
    padding: 0;
  }

  .dialog-header {
    text-align: center;
    padding: 32px 32px 24px;
    background: linear-gradient(180deg, #f8fafc 0%, #ffffff 100%);

    .dialog-icon {
      width: 64px;
      height: 64px;
      margin: 0 auto 16px;
      background: $primary-gradient;
      border-radius: $radius-md;
      display: flex;
      align-items: center;
      justify-content: center;

      i {
        font-size: 28px;
        color: white;
      }
    }

    h2 {
      font-size: 20px;
      font-weight: 600;
      color: $text-primary;
      margin: 0 0 8px 0;
    }

    p {
      font-size: 14px;
      color: $text-muted;
      margin: 0;
    }
  }

  ::v-deep .el-form {
    padding: 0 32px 24px;
  }

  ::v-deep .el-form-item__label {
    font-weight: 500;
    color: $text-secondary;
  }
}

.type-selector {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.type-option {
  padding: 16px 12px;
  border: 2px solid $border-color;
  border-radius: $radius-sm;
  text-align: center;
  cursor: pointer;
  transition: all 0.2s ease;

  i {
    font-size: 24px;
    color: $text-muted;
    margin-bottom: 8px;
    display: block;
  }

  .type-name {
    display: block;
    font-size: 13px;
    font-weight: 500;
    color: $text-primary;
    margin-bottom: 4px;
  }

  .type-desc {
    display: block;
    font-size: 11px;
    color: $text-muted;
  }

  &:hover {
    border-color: #94a3b8;
  }

  &.selected {
    border-color: #3b82f6;
    background: rgba(59, 130, 246, 0.05);

    i {
      color: #3b82f6;
    }
  }
}

.dialog-footer {
  padding: 16px 32px 24px;
  display: flex;
  justify-content: flex-end;
  gap: 12px;

  .el-button--primary {
    background: $primary-gradient;
    border: none;
  }
}

.form-hint {
  display: block;
  margin-top: 4px;
  font-size: 12px;
  color: $text-muted;
}

// 响应式
@media (max-width: 1200px) {
  .mkb-stats {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .mkb-header .header-content {
    flex-direction: column;
    align-items: flex-start;
  }

  .mkb-header .header-actions {
    width: 100%;

    .search-input {
      flex: 1;
    }
  }

  .mkb-stats {
    grid-template-columns: 1fr;
  }

  .mkb-filters {
    flex-direction: column;
    gap: 12px;
    align-items: stretch;
  }

  .filter-tabs {
    overflow-x: auto;

    &::-webkit-scrollbar {
      display: none;
    }
  }
}
</style>
