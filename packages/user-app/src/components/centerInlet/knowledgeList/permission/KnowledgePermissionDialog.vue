<template>
  <el-dialog
    :visible.sync="visible"
    title="知识库权限设置"
    width="700px"
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <div v-loading="loading">
      <!-- 知识库信息 -->
      <div class="space-info">
        <strong>知识库:</strong> {{ spaceDisplayName }}
      </div>

      <!-- 访问范围选择 -->
      <el-card class="section-card">
        <div slot="header">访问范围</div>
        <el-radio-group v-model="accessMode">
          <el-radio :label="true">
            <div class="radio-content">
              <i class="el-icon-unlock radio-icon"></i>
              <div class="radio-text">
                <div class="radio-title">公开访问</div>
                <div class="radio-desc">所有用户都可以访问此知识库</div>
              </div>
            </div>
          </el-radio>
          <el-radio :label="false">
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
      <el-card v-if="!accessMode" class="section-card">
        <div slot="header">授权对象</div>

        <div class="form-item">
          <label>授权用户:</label>
          <user-selector v-model="selectedUserIds" />
        </div>

        <div class="form-item">
          <label>授权角色:</label>
          <role-selector v-model="selectedRoleIds" />
        </div>

        <div class="form-item">
          <label>授权部门:</label>
          <dept-selector v-model="selectedDeptIds" />
        </div>
      </el-card>

      <!-- 归属部门 -->
      <el-card class="section-card">
        <div slot="header">知识库归属</div>

        <div class="form-item">
          <label>归属部门:</label>
          <dept-selector
            v-model="ownedDeptId"
            :multiple="false"
            placeholder="选择归属部门（可选）"
          />
          <el-alert
            type="info"
            :closable="false"
            show-icon
            class="info-alert"
          >
            归属部门的知识维护管理员可以上传/删除文档
          </el-alert>
        </div>
      </el-card>
    </div>

    <div slot="footer">
      <el-button @click="handleClose">取消</el-button>
      <el-button
        type="primary"
        :loading="saving"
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
import {
  knowledge_space_permission_list,
  knowledge_space_permission_save
} from '@shared/request/requestBase';

export default {
  name: 'KnowledgePermissionDialog',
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
    }
  },
  data() {
    return {
      visible: false,
      loading: false,
      saving: false,
      accessMode: true, // true = 公开访问, false = 指定权限
      selectedUserIds: [],
      selectedRoleIds: [],
      selectedDeptIds: [],
      ownedDeptId: null
    };
  },
  methods: {
    async open() {
      this.visible = true;
      // 等待 prop 更新完成
      await this.$nextTick();
      // 再加载权限数据
      await this.loadPermission();
    },
    async loadPermission() {
      this.loading = true;
      try {
        console.log('[权限设置] 开始加载权限配置, space_name:', this.spaceName);

        const res = await knowledge_space_permission_list({
          space_name: this.spaceName
        });

        console.log('[权限设置] 接口返回数据:', res.data);

        // 注意：API 返回结构是 { success: true, data: { public: false, ... } }
        const permissionData = res.data.data || res.data;

        if (permissionData) {
          // 直接使用 API 返回的 public 字段（boolean）
          this.accessMode = permissionData.public ?? true;

          console.log('[权限设置] 设置访问模式 (public):', this.accessMode);
          console.log('[权限设置] 原始权限数据:', {
            user_ids: permissionData.user_ids,
            role_ids: permissionData.role_ids,
            dept_ids: permissionData.dept_ids,
            dept_owned: permissionData.dept_owned
          });

          // 先设置数据
          this.selectedUserIds = permissionData.user_ids || [];
          this.selectedRoleIds = permissionData.role_ids || [];
          this.selectedDeptIds = permissionData.dept_ids || [];
          this.ownedDeptId = permissionData.dept_owned;

          // 使用多重 $nextTick 确保子组件完全更新
          await this.$nextTick();
          await this.$nextTick();

          // 再次设置以触发子组件更新
          this.selectedUserIds = [...(permissionData.user_ids || [])];
          this.selectedRoleIds = [...(permissionData.role_ids || [])];
          this.selectedDeptIds = [...(permissionData.dept_ids || [])];

          console.log('[权限设置] 已设置的权限数据:', {
            selectedUserIds: this.selectedUserIds,
            selectedRoleIds: this.selectedRoleIds,
            selectedDeptIds: this.selectedDeptIds,
            ownedDeptId: this.ownedDeptId
          });
        }
      } catch (error) {
        console.error('加载权限配置失败:', error);
        this.$message.error('加载权限配置失败');
      } finally {
        this.loading = false;
      }
    },
    async handleSave() {
      // 验证：非公开知识库必须至少授权一个对象
      if (!this.accessMode) {
        const hasAuth =
          this.selectedUserIds.length > 0 ||
          this.selectedRoleIds.length > 0 ||
          this.selectedDeptIds.length > 0;

        if (!hasAuth) {
          this.$message.warning('非公开知识库必须至少授权一个用户、角色或部门');
          return;
        }
      }

      this.saving = true;
      try {
        await knowledge_space_permission_save({
          space_name: this.spaceName,
          display_name: this.spaceDisplayName,
          space_permission: {
            public: this.accessMode,
            user_ids: this.accessMode ? null : this.selectedUserIds,
            role_ids: this.accessMode ? null : this.selectedRoleIds,
            dept_ids: this.accessMode ? null : this.selectedDeptIds,
            dept_owned: this.ownedDeptId
          }
        });

        this.$message.success('权限设置已保存');
        this.visible = false;
        this.$emit('success');
      } catch (error) {
        console.error('保存权限配置失败:', error);
        this.$message.error('保存权限配置失败');
      } finally {
        this.saving = false;
      }
    },
    handleClose() {
      this.visible = false;
      this.$emit('close');
    }
  }
};
</script>

<style scoped>
.space-info {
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

.info-alert {
  margin-top: 8px;
}

.el-radio-group {
  display: flex;
  flex-direction: row;
  gap: 12px;
}

.el-radio {
    color: #666;
    position: relative;
    cursor: pointer;
    display: inline-block;
    line-height: 20px;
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
