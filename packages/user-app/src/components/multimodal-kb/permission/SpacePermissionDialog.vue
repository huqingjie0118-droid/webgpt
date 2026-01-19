<template>
  <el-dialog
    :visible.sync="visible"
    title="知识库权限设置"
    width="720px"
    custom-class="mkb-permission-dialog"
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <div class="permission-dialog" v-loading="loading">
      <div class="dialog-hero">
        <div class="hero-icon">
          <i class="el-icon-s-custom"></i>
        </div>
        <div class="hero-content">
          <div class="hero-title">{{ spaceDisplayName }}</div>
          <div class="hero-subtitle">配置知识库访问与分享权限</div>
        </div>
        <div class="hero-tags">
          <el-tag size="small" :type="spaceTypeTag">{{ spaceTypeLabel }}</el-tag>
          <el-tag size="small" type="info">{{ secrecyLabel }}</el-tag>
        </div>
      </div>

      <el-alert
        v-if="!supportsShare"
        type="info"
        :closable="false"
        show-icon
        class="info-alert"
      >
        {{ shareTip }}
      </el-alert>

      <el-card v-if="supportsShare" class="section-card">
        <div slot="header">
          <div class="header-with-action">
            <span>分享对象</span>
            <el-button type="text" size="small" @click="handleClearAll">清除所有</el-button>
          </div>
        </div>

        <div class="target-grid">
          <div class="target-card">
            <div class="target-header">
              <div class="target-title">
                <span class="target-icon user"></span>
                分享给用户
              </div>
              <span class="target-hint">指定人员</span>
            </div>
            <user-selector v-model="selectedUserIds" />
          </div>

          <div class="target-card">
            <div class="target-header">
              <div class="target-title">
                <span class="target-icon role"></span>
                分享给角色
              </div>
              <span class="target-hint">按角色授权</span>
            </div>
            <role-selector v-model="selectedRoleIds" />
          </div>

          <div class="target-card">
            <div class="target-header">
              <div class="target-title">
                <span class="target-icon dept"></span>
                分享给部门
              </div>
              <span class="target-hint">组织可见</span>
            </div>
            <dept-selector v-model="selectedDeptIds" />
          </div>
        </div>
      </el-card>
    </div>

    <div slot="footer">
      <el-button @click="handleClose">取消</el-button>
      <el-button
        type="primary"
        class="primary-action"
        :loading="saving"
        :disabled="!supportsShare"
        @click="handleSave"
      >
        保存
      </el-button>
    </div>
  </el-dialog>
</template>

<script>
import { getSpaceShares, addSpaceShare, removeSpaceShare } from '@/api/multimodalKB';
import UserSelector from '@/components/centerInlet/knowledgeList/permission/UserSelector.vue';
import RoleSelector from '@/components/centerInlet/knowledgeList/permission/RoleSelector.vue';
import DeptSelector from './DeptSelector.vue';

const SHARE_TYPES = ['USER', 'ROLE', 'DEPT'];

export default {
  name: 'SpacePermissionDialog',
  components: {
    UserSelector,
    RoleSelector,
    DeptSelector
  },
  props: {
    spaceName: {
      type: String,
      default: ''
    },
    spaceDisplayName: {
      type: String,
      default: ''
    },
    spaceType: {
      type: String,
      default: 'PERSONAL'
    },
    secrecyLevel: {
      type: Number,
      default: 0
    }
  },
  data() {
    return {
      visible: false,
      loading: false,
      saving: false,
      selectedUserIds: [],
      selectedRoleIds: [],
      selectedDeptIds: [],
      existingShares: []
    };
  },
  computed: {
    supportsShare() {
      return this.spaceType === 'DEPARTMENT' || this.spaceType === 'TEAM';
    },
    shareTip() {
      if (this.spaceType === 'PUBLIC') {
        return '公开空间对所有用户可见，无需额外分享。';
      }
      if (this.spaceType === 'PERSONAL' || this.spaceType === 'PRIVATE') {
        return '个人空间仅自己可见，无法添加分享对象。';
      }
      return '仅部门空间支持分享。';
    },
    spaceTypeLabel() {
      const labels = {
        PERSONAL: '个人空间',
        PRIVATE: '个人空间',
        DEPARTMENT: '部门空间',
        TEAM: '部门空间',
        PUBLIC: '公开空间'
      };
      return labels[this.spaceType] || '未知';
    },
    spaceTypeTag() {
      const types = {
        PERSONAL: '',
        PRIVATE: '',
        DEPARTMENT: 'warning',
        TEAM: 'warning',
        PUBLIC: 'success'
      };
      return types[this.spaceType] || '';
    },
    secrecyLabel() {
      const labels = ['公开', '内部', '秘密', '机密'];
      return labels[this.secrecyLevel] || '公开';
    }
  },
  methods: {
    async open() {
      this.visible = true;
      await this.$nextTick();
      await this.loadShares();
    },
    shareKey(share) {
      return `${share.share_type}:${String(share.target_id)}`;
    },
    normalizeShare(share) {
      return {
        share_type: share.share_type,
        target_id: String(share.target_id)
      };
    },
    async loadShares() {
      if (!this.spaceName) return;
      this.loading = true;
      try {
        const res = await getSpaceShares(this.spaceName);
        const resData = res.data;
        const shares = resData?.data || resData || [];

        this.selectedUserIds = [];
        this.selectedRoleIds = [];
        this.selectedDeptIds = [];

        const managedShares = [];
        if (Array.isArray(shares)) {
          shares.forEach(share => {
            const type = share.share_type;
            const targetId = share.target_id;
            if (!type || targetId === undefined || targetId === null) return;
            if (type === 'USER') this.selectedUserIds.push(targetId);
            if (type === 'ROLE') this.selectedRoleIds.push(targetId);
            if (type === 'DEPT') this.selectedDeptIds.push(targetId);
            if (SHARE_TYPES.includes(type)) {
              managedShares.push(this.normalizeShare(share));
            }
          });
        }

        this.existingShares = managedShares;
      } catch (error) {
        console.error('加载分享列表失败:', error);
        this.$message.error('加载分享列表失败');
      } finally {
        this.loading = false;
      }
    },
    async handleSave() {
      if (!this.supportsShare) {
        this.visible = false;
        return;
      }

      this.saving = true;
      try {
        const nextShares = [
          ...this.selectedUserIds.map(id => ({ share_type: 'USER', target_id: String(id) })),
          ...this.selectedRoleIds.map(id => ({ share_type: 'ROLE', target_id: String(id) })),
          ...this.selectedDeptIds.map(id => ({ share_type: 'DEPT', target_id: String(id) }))
        ];

        const existingKeySet = new Set(this.existingShares.map(this.shareKey));
        const nextKeySet = new Set(nextShares.map(this.shareKey));

        const toAdd = nextShares.filter(share => !existingKeySet.has(this.shareKey(share)));
        const toRemove = this.existingShares.filter(share => !nextKeySet.has(this.shareKey(share)));

        const addTasks = toAdd.map(share => addSpaceShare(this.spaceName, share));
        const removeTasks = toRemove.map(share =>
          removeSpaceShare(this.spaceName, share.share_type, share.target_id)
        );

        if (addTasks.length > 0 || removeTasks.length > 0) {
          await Promise.all([...addTasks, ...removeTasks]);
        }

        this.$message.success('权限设置已保存');
        this.visible = false;
        this.$emit('success');
      } catch (error) {
        console.error('保存权限设置失败:', error);
        this.$message.error('保存权限设置失败');
      } finally {
        this.saving = false;
      }
    },
    handleClearAll() {
      this.$confirm('确认清除所有分享对象？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.selectedUserIds = [];
        this.selectedRoleIds = [];
        this.selectedDeptIds = [];
        this.$message.success('已清除所有分享对象');
      }).catch(() => {});
    },
    handleClose() {
      this.visible = false;
      this.$emit('close');
    }
  }
};
</script>

<style scoped>
.permission-dialog {
  --perm-bg: #f4f6fb;
  --perm-card: #ffffff;
  --perm-text: #0f172a;
  --perm-muted: #6b7280;
  --perm-line: #e2e8f0;
  --perm-accent: #2563eb;
  --perm-accent-soft: rgba(37, 99, 235, 0.12);
}

.permission-dialog {
  color: var(--perm-text);
}

.dialog-hero {
  display: grid;
  grid-template-columns: auto 1fr auto;
  gap: 16px;
  align-items: center;
  padding: 16px 18px;
  margin-bottom: 16px;
  border-radius: 12px;
  background: linear-gradient(135deg, #e0f2fe 0%, #eff6ff 55%, #f8fafc 100%);
  border: 1px solid #dbeafe;
}

.hero-icon {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background: var(--perm-accent);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  box-shadow: 0 8px 20px rgba(37, 99, 235, 0.25);
}

.hero-title {
  font-size: 16px;
  font-weight: 600;
  line-height: 1.2;
  margin-bottom: 4px;
}

.hero-subtitle {
  font-size: 12px;
  color: var(--perm-muted);
}

.hero-tags {
  display: flex;
  gap: 8px;
}

.info-alert {
  margin-bottom: 16px;
  border-radius: 10px;
}

.section-card {
  margin-bottom: 16px;
  border-radius: 12px;
  border: 1px solid var(--perm-line);
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.04);
}

.section-card >>> .el-card__header {
  padding: 12px 20px;
  font-weight: 600;
  background-color: var(--perm-bg);
  border-bottom: 1px solid var(--perm-line);
}

.header-with-action {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.form-item {
  margin-bottom: 16px;
}

.form-item:last-child {
  margin-bottom: 0;
}

.form-item label {
  display: block;
  margin-bottom: 8px;
  font-weight: 600;
  color: var(--perm-text);
}

.target-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.target-card {
  padding: 14px;
  border-radius: 14px;
  border: 1px solid var(--perm-line);
  background: #f8fafc;
  box-shadow: 0 10px 24px rgba(15, 23, 42, 0.04);
}

.target-card:last-child {
  grid-column: 1 / -1;
}

.target-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.target-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
}

.target-hint {
  font-size: 12px;
  color: var(--perm-muted);
}

.target-icon {
  width: 18px;
  height: 18px;
  border-radius: 6px;
  display: inline-block;
}

.target-icon.user {
  background: rgba(37, 99, 235, 0.18);
}

.target-icon.role {
  background: rgba(14, 165, 233, 0.18);
}

.target-icon.dept {
  background: rgba(59, 130, 246, 0.18);
}

@media (max-width: 720px) {
  .target-grid {
    grid-template-columns: 1fr;
  }

  .target-card:last-child {
    grid-column: auto;
  }
}

>>> .mkb-permission-dialog .el-dialog__header {
  padding: 18px 20px 6px;
}

>>> .mkb-permission-dialog .el-dialog__body {
  padding: 0 20px 8px;
}

>>> .mkb-permission-dialog .el-dialog__footer {
  padding: 8px 20px 18px;
  border-top: 1px solid var(--perm-line);
}

>>> .mkb-permission-dialog .el-button--primary {
  background: var(--perm-accent);
  border-color: var(--perm-accent);
  box-shadow: 0 10px 16px rgba(37, 99, 235, 0.2);
}

>>> .mkb-permission-dialog .el-button--primary:hover {
  filter: brightness(0.96);
}

>>> .mkb-permission-dialog .el-dialog {
  border-radius: 16px;
  overflow: hidden;
}

.primary-action {
  background: #2563eb !important;
  border-color: #2563eb !important;
  color: #ffffff !important;
}

.primary-action.is-disabled,
.primary-action.is-disabled:hover,
.primary-action.is-disabled:focus {
  background: #cbd5f5 !important;
  border-color: #cbd5f5 !important;
  color: #ffffff !important;
}
</style>
