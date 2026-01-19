<template>
  <el-dialog
    :visible.sync="visible"
    title="文档可见范围设置"
    width="720px"
    custom-class="mkb-permission-dialog"
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <div class="permission-dialog" v-loading="loading">
      <div class="dialog-hero">
        <div class="hero-icon">
          <i class="el-icon-document"></i>
        </div>
        <div class="hero-content">
          <div class="hero-title">{{ documentName }}</div>
          <div class="hero-subtitle">控制文档访问范围与继承策略</div>
        </div>
        <div class="hero-tags">
          <el-tag size="small" type="info">文档权限</el-tag>
        </div>
      </div>

      <el-card class="section-card">
        <div slot="header">访问范围</div>
        <el-radio-group v-model="accessMode" class="radio-stack">
          <el-radio :label="false" class="radio-card">
            <div class="radio-content">
              <i class="el-icon-unlock radio-icon"></i>
              <div class="radio-text">
                <div class="radio-title">继承知识库权限</div>
                <div class="radio-desc">所有能访问知识库的用户都可以访问此文档</div>
              </div>
            </div>
          </el-radio>
          <el-radio :label="true" class="radio-card">
            <div class="radio-content">
              <i class="el-icon-lock radio-icon"></i>
              <div class="radio-text">
                <div class="radio-title">指定权限</div>
                <div class="radio-desc">只有被授权的用户/角色/部门可以访问</div>
              </div>
            </div>
          </el-radio>
        </el-radio-group>
      </el-card>

      <el-card v-if="accessMode" class="section-card">
        <div slot="header">
          <div class="header-with-action">
            <span>授权对象</span>
            <el-button type="text" size="small" @click="handleClearAll">清除所有</el-button>
          </div>
        </div>

        <div class="target-grid">
          <div class="target-card">
            <div class="target-header">
              <div class="target-title">
                <span class="target-icon user"></span>
                授权用户
              </div>
              <span class="target-hint">精准到人</span>
            </div>
            <user-selector v-model="selectedUserIds" />
          </div>

          <div class="target-card">
            <div class="target-header">
              <div class="target-title">
                <span class="target-icon role"></span>
                授权角色
              </div>
              <span class="target-hint">按角色授权</span>
            </div>
            <role-selector v-model="selectedRoleIds" />
          </div>

          <div class="target-card">
            <div class="target-header">
              <div class="target-title">
                <span class="target-icon dept"></span>
                授权部门
              </div>
              <span class="target-hint">组织可见</span>
            </div>
            <dept-selector v-model="selectedDeptIds" />
          </div>
        </div>

        <el-alert
          v-if="!hasAnyPermission"
          type="warning"
          :closable="false"
          show-icon
          class="warning-alert"
        >
          请至少授权一个用户、角色或部门
        </el-alert>
      </el-card>
    </div>

    <div slot="footer">
      <el-button @click="handleClose">取消</el-button>
      <el-button
        type="primary"
        class="primary-action"
        :loading="saving"
        :disabled="accessMode && !hasAnyPermission"
        @click="handleSave"
      >
        保存
      </el-button>
    </div>
  </el-dialog>
</template>

<script>
import {
  getDocumentVisibility,
  addDocumentVisibility,
  removeDocumentVisibility
} from '@/api/multimodalKB';
import UserSelector from '@/components/centerInlet/knowledgeList/permission/UserSelector.vue';
import RoleSelector from '@/components/centerInlet/knowledgeList/permission/RoleSelector.vue';
import DeptSelector from './DeptSelector.vue';

export default {
  name: 'DocumentVisibilityDialog',
  components: {
    UserSelector,
    RoleSelector,
    DeptSelector
  },
  props: {
    spaceName: {
      type: String,
      required: true
    },
    documentId: {
      type: String,
      required: true
    },
    documentName: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      visible: false,
      loading: false,
      saving: false,
      accessMode: false,
      selectedUserIds: [],
      selectedRoleIds: [],
      selectedDeptIds: [],
      existingRules: []
    };
  },
  computed: {
    hasAnyPermission() {
      return (
        this.selectedUserIds.length > 0 ||
        this.selectedRoleIds.length > 0 ||
        this.selectedDeptIds.length > 0
      );
    }
  },
  methods: {
    async open() {
      this.visible = true;
      await this.$nextTick();
      await this.loadVisibility();
    },
    ruleKey(rule) {
      return `${rule.visibility_type}:${String(rule.target_id)}`;
    },
    normalizeRule(rule) {
      return {
        visibility_type: rule.visibility_type,
        target_id: String(rule.target_id)
      };
    },
    collectRules() {
      return [
        ...this.selectedUserIds.map(id => ({ visibility_type: 'USER', target_id: String(id) })),
        ...this.selectedRoleIds.map(id => ({ visibility_type: 'ROLE', target_id: String(id) })),
        ...this.selectedDeptIds.map(id => ({ visibility_type: 'DEPT', target_id: String(id) }))
      ];
    },
    async loadVisibility() {
      if (!this.spaceName || !this.documentId) return;
      this.loading = true;
      try {
        const res = await getDocumentVisibility(this.spaceName, this.documentId);
        const resData = res.data;
        const visibilityData = resData?.data || resData || [];

        this.selectedUserIds = [];
        this.selectedRoleIds = [];
        this.selectedDeptIds = [];

        const normalized = [];
        if (Array.isArray(visibilityData) && visibilityData.length > 0) {
          this.accessMode = true;
          visibilityData.forEach(rule => {
            const type = rule.visibility_type;
            const targetId = rule.target_id;
            if (type === 'USER') this.selectedUserIds.push(targetId);
            if (type === 'ROLE') this.selectedRoleIds.push(targetId);
            if (type === 'DEPT') this.selectedDeptIds.push(targetId);
            if (type && targetId !== undefined && targetId !== null) {
              normalized.push(this.normalizeRule(rule));
            }
          });
        } else {
          this.accessMode = false;
        }

        this.existingRules = normalized;
      } catch (error) {
        console.error('加载文档可见范围失败:', error);
        this.$message.error('加载文档可见范围失败');
      } finally {
        this.loading = false;
      }
    },
    async handleSave() {
      if (this.accessMode && !this.hasAnyPermission) {
        this.$message.warning('指定权限模式必须至少授权一个用户、角色或部门');
        return;
      }

      this.saving = true;
      try {
        const nextRules = this.accessMode ? this.collectRules() : [];
        const existingKeySet = new Set(this.existingRules.map(this.ruleKey));
        const nextKeySet = new Set(nextRules.map(this.ruleKey));

        const toAdd = nextRules.filter(rule => !existingKeySet.has(this.ruleKey(rule)));
        const toRemove = this.existingRules.filter(rule => !nextKeySet.has(this.ruleKey(rule)));

        const addTasks = toAdd.map(rule =>
          addDocumentVisibility(this.spaceName, this.documentId, rule)
        );
        const removeTasks = toRemove.map(rule =>
          removeDocumentVisibility(this.spaceName, this.documentId, rule.visibility_type, rule.target_id)
        );

        if (addTasks.length > 0 || removeTasks.length > 0) {
          await Promise.all([...addTasks, ...removeTasks]);
        }

        this.$message.success(this.accessMode ? '文档可见范围已更新' : '已恢复继承知识库权限');
        this.visible = false;
        this.$emit('success');
      } catch (error) {
        console.error('保存文档可见范围失败:', error);
        this.$message.error('保存文档可见范围失败');
      } finally {
        this.saving = false;
      }
    },
    handleClearAll() {
      this.$confirm('确认清除所有授权对象？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.selectedUserIds = [];
        this.selectedRoleIds = [];
        this.selectedDeptIds = [];
        this.$message.success('已清除所有授权对象');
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
  --perm-accent: #0ea5e9;
  --perm-accent-soft: rgba(14, 165, 233, 0.12);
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
  background: linear-gradient(135deg, #fef3c7 0%, #e0f2fe 55%, #f8fafc 100%);
  border: 1px solid #fde68a;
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
  box-shadow: 0 8px 20px rgba(14, 165, 233, 0.25);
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

.radio-stack {
  display: grid;
  gap: 12px;
}

.radio-card {
  padding: 12px 14px;
  border-radius: 12px;
  border: 1px solid transparent;
  background: #f8fafc;
  transition: all 0.2s ease;
}

.radio-card.is-checked {
  border-color: var(--perm-accent);
  background: var(--perm-accent-soft);
}

.radio-content {
  display: flex;
  align-items: flex-start;
  margin-left: 8px;
}

.radio-icon {
  font-size: 20px;
  margin-right: 12px;
  margin-top: 2px;
  color: var(--perm-accent);
}

.radio-text {
  flex: 1;
}

.radio-title {
  font-weight: 600;
  margin-bottom: 4px;
}

.radio-desc {
  font-size: 12px;
  color: var(--perm-muted);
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

.warning-alert {
  margin-top: 16px;
  border-radius: 10px;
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
  background: rgba(14, 165, 233, 0.18);
}

.target-icon.role {
  background: rgba(56, 189, 248, 0.18);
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

.el-radio {
  color: #666;
  position: relative;
  cursor: pointer;
  display: inline-block;
  line-height: 20px;
  margin-right: 0;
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

>>> .mkb-permission-dialog .el-dialog {
  border-radius: 16px;
  overflow: hidden;
}

>>> .mkb-permission-dialog .el-button--primary {
  background: var(--perm-accent);
  border-color: var(--perm-accent);
  box-shadow: 0 10px 16px rgba(14, 165, 233, 0.2);
}

>>> .mkb-permission-dialog .el-button--primary:hover {
  filter: brightness(0.96);
}

>>> .el-radio__original {
  pointer-events: none !important;
  position: absolute !important;
  left: -9999px !important;
  top: -9999px !important;
  opacity: 0 !important;
  width: 0 !important;
  height: 0 !important;
  overflow: hidden !important;
  visibility: hidden !important;
  user-select: none !important;
  -webkit-user-select: none !important;
  -moz-user-select: none !important;
}

>>> .el-radio__original:focus,
>>> .el-radio__original:focus-visible,
>>> .el-radio__original:active {
  outline: none !important;
  box-shadow: none !important;
}

>>> .el-radio__input {
  pointer-events: auto;
  cursor: pointer;
}

.primary-action {
  background: #0ea5e9 !important;
  border-color: #0ea5e9 !important;
  color: #ffffff !important;
}

.primary-action.is-disabled,
.primary-action.is-disabled:hover,
.primary-action.is-disabled:focus {
  background: #bae6fd !important;
  border-color: #bae6fd !important;
  color: #ffffff !important;
}
</style>
