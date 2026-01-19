<template>
  <el-dialog
    :visible.sync="visible"
    title="文档可见范围设置"
    width="700px"
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <div v-loading="loading">
      <!-- 文档信息 -->
      <div class="document-info">
        <strong>文档:</strong> {{ documentName }}
      </div>

      <!-- 访问范围选择 -->
      <el-card class="section-card">
        <div slot="header">访问范围</div>
        <el-radio-group v-model="accessMode">
          <el-radio :label="false">
            <div class="radio-content">
              <i class="el-icon-unlock radio-icon"></i>
              <div class="radio-text">
                <div class="radio-title">继承知识库权限</div>
                <div class="radio-desc">所有能访问知识库的用户都可以访问此文档</div>
              </div>
            </div>
          </el-radio>
          <el-radio :label="true">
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

      <!-- 授权对象选择（仅在指定权限模式下显示） -->
      <el-card v-if="accessMode" class="section-card">
        <div slot="header">
          <div class="header-with-action">
            <span>授权对象</span>
            <el-button
              type="text"
              size="small"
              @click="handleClearAll"
            >
              清除所有
            </el-button>
          </div>
        </div>

        <div class="form-item">
          <label>授权用户:</label>
          <user-selector v-model="selectedUserIds" />
          <div v-if="selectedUserIds.length > 0" class="selected-tags">
            <el-tag
              v-for="userId in selectedUserIds"
              :key="`user-${userId}`"
              closable
              size="small"
              @close="removeUser(userId)"
            >
              {{ getUserName(userId) }}
            </el-tag>
          </div>
        </div>

        <div class="form-item">
          <label>授权角色:</label>
          <role-selector v-model="selectedRoleIds" />
          <div v-if="selectedRoleIds.length > 0" class="selected-tags">
            <el-tag
              v-for="roleId in selectedRoleIds"
              :key="`role-${roleId}`"
              closable
              size="small"
              @close="removeRole(roleId)"
            >
              {{ getRoleName(roleId) }}
            </el-tag>
          </div>
        </div>

        <div class="form-item">
          <label>授权部门:</label>
          <dept-selector v-model="selectedDeptIds" />
          <div v-if="selectedDeptIds.length > 0" class="selected-tags">
            <el-tag
              v-for="deptId in selectedDeptIds"
              :key="`dept-${deptId}`"
              closable
              size="small"
              @close="removeDept(deptId)"
            >
              {{ getDeptName(deptId) }}
            </el-tag>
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
import UserSelector from './UserSelector.vue';
import RoleSelector from './RoleSelector.vue';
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
      accessMode: false, // false = 继承知识库权限, true = 指定权限
      selectedUserIds: [],
      selectedRoleIds: [],
      selectedDeptIds: [],
      // 缓存用于显示名称
      userMap: {},
      roleMap: {},
      deptMap: {}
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
    async loadVisibility() {
      this.loading = true;
      try {
        console.log('[文档权限] 开始加载文档可见范围, document_id:', this.documentId);

        const res = await this.$axios.get(
          `/api/v1/spaces/${this.spaceName}/documents/${this.documentId}/visibility`
        );

        console.log('[文档权限] 接口返回数据:', res.data);

        const visibilityData = res.data.data || [];

        // 清空旧数据
        this.selectedUserIds = [];
        this.selectedRoleIds = [];
        this.selectedDeptIds = [];

        // 解析可见范围规则
        if (Array.isArray(visibilityData) && visibilityData.length > 0) {
          this.accessMode = true; // 有规则 = 指定权限模式

          visibilityData.forEach(rule => {
            switch (rule.visibility_type) {
              case 'USER':
                this.selectedUserIds.push(rule.target_id);
                break;
              case 'ROLE':
                this.selectedRoleIds.push(rule.target_id);
                break;
              case 'DEPT':
                this.selectedDeptIds.push(rule.target_id);
                break;
            }
          });

          console.log('[文档权限] 已加载的权限数据:', {
            selectedUserIds: this.selectedUserIds,
            selectedRoleIds: this.selectedRoleIds,
            selectedDeptIds: this.selectedDeptIds
          });
        } else {
          this.accessMode = false; // 无规则 = 继承知识库权限
        }
      } catch (error) {
        console.error('加载文档可见范围失败:', error);
        this.$message.error('加载文档可见范围失败');
      } finally {
        this.loading = false;
      }
    },
    async handleSave() {
      // 验证：指定权限模式必须至少授权一个对象
      if (this.accessMode && !this.hasAnyPermission) {
        this.$message.warning('指定权限模式必须至少授权一个用户、角色或部门');
        return;
      }

      this.saving = true;
      try {
        if (!this.accessMode) {
          // 继承知识库权限 = 清除所有可见范围规则
          await this.$axios.delete(
            `/api/v1/spaces/${this.spaceName}/documents/${this.documentId}/visibility/all`
          );
          this.$message.success('已恢复继承知识库权限');
        } else {
          // 指定权限 = 批量设置可见范围规则
          const rules = [];

          // 添加用户规则
          this.selectedUserIds.forEach(userId => {
            rules.push({
              visibility_type: 'USER',
              target_id: userId
            });
          });

          // 添加角色规则
          this.selectedRoleIds.forEach(roleId => {
            rules.push({
              visibility_type: 'ROLE',
              target_id: roleId
            });
          });

          // 添加部门规则
          this.selectedDeptIds.forEach(deptId => {
            rules.push({
              visibility_type: 'DEPT',
              target_id: deptId
            });
          });

          await this.$axios.put(
            `/api/v1/spaces/${this.spaceName}/documents/${this.documentId}/visibility`,
            { rules }
          );
          this.$message.success('文档可见范围已更新');
        }

        this.visible = false;
        this.$emit('success');
      } catch (error) {
        console.error('保存文档可见范围失败:', error);
        const errorMsg = error.response?.data?.message || '保存文档可见范围失败';
        this.$message.error(errorMsg);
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
      }).catch(() => {
        // 用户取消
      });
    },
    removeUser(userId) {
      const index = this.selectedUserIds.indexOf(userId);
      if (index > -1) {
        this.selectedUserIds.splice(index, 1);
      }
    },
    removeRole(roleId) {
      const index = this.selectedRoleIds.indexOf(roleId);
      if (index > -1) {
        this.selectedRoleIds.splice(index, 1);
      }
    },
    removeDept(deptId) {
      const index = this.selectedDeptIds.indexOf(deptId);
      if (index > -1) {
        this.selectedDeptIds.splice(index, 1);
      }
    },
    getUserName(userId) {
      return this.userMap[userId] || `用户 ${userId}`;
    },
    getRoleName(roleId) {
      return this.roleMap[roleId] || `角色 ${roleId}`;
    },
    getDeptName(deptId) {
      return this.deptMap[deptId] || `部门 ${deptId}`;
    },
    handleClose() {
      this.visible = false;
      this.$emit('close');
    }
  }
};
</script>

<style scoped>
.document-info {
  margin-bottom: 20px;
  padding: 12px;
  background: #f5f7fa;
  border-radius: 4px;
}

.section-card {
  margin-bottom: 16px;
}

.section-card >>> .el-card__header {
  padding: 12px 20px;
  font-weight: 500;
  background-color: #fafafa;
}

.header-with-action {
  display: flex;
  justify-content: space-between;
  align-items: center;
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
  color: #409eff;
}

.radio-text {
  flex: 1;
}

.radio-title {
  font-weight: 500;
  margin-bottom: 4px;
}

.radio-desc {
  font-size: 12px;
  color: #909399;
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
  font-weight: 500;
  color: #606266;
}

.selected-tags {
  margin-top: 8px;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.warning-alert {
  margin-top: 16px;
}

.el-radio-group {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.el-radio {
  color: #666;
  position: relative;
  cursor: pointer;
  display: inline-block;
  line-height: 20px;
  margin-right: 0;
}

/* 修复无障碍访问问题：彻底防止 aria-hidden 元素获得焦点 */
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

/* 确保 radio 通过外层元素交互 */
>>> .el-radio__input {
  pointer-events: auto;
  cursor: pointer;
}
</style>
