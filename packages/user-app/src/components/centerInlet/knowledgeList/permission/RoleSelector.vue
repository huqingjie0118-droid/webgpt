<template>
  <div class="role-selector">
    <el-select
      v-model="selectedRoleIds"
      multiple
      filterable
      placeholder="选择角色"
      :loading="loading"
      @change="handleChange"
      class="full-width"
    >
      <el-option
        v-for="role in roles"
        :key="role.id"
        :label="role.roleName"
        :value="role.id"
      >
        <div class="option-content">
          <div class="role-name">{{ role.roleName }}</div>
          <div v-if="role.description" class="role-desc">{{ role.description }}</div>
        </div>
      </el-option>
    </el-select>

    <div v-if="selectedRoles.length > 0" class="selected-tags">
      <el-tag
        v-for="role in selectedRoles"
        :key="role.id"
        closable
        type="warning"
        @close="removeRole(role.id)"
      >
        {{ role.roleName }}
      </el-tag>
    </div>
  </div>
</template>

<script>
import { getList as getRoleList, getRoleDetail } from '@shared/api/System/Role';

const normalizeId = (id) => {
  if (id === null || id === undefined) return id;
  const num = Number(id);
  if (!Number.isNaN(num) && String(num) === String(id)) {
    return num;
  }
  return String(id);
};

const normalizeIds = (ids) => (Array.isArray(ids) ? ids.map(normalizeId) : []);

export default {
  name: 'RoleSelector',
  props: {
    value: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      roles: [],
      loading: false,
      selectedRoleIds: normalizeIds(this.value)
    };
  },
  computed: {
    selectedRoles() {
      return this.roles.filter(r => this.selectedRoleIds.includes(r.id));
    }
  },
  watch: {
    value: {
      handler(newVal) {
        const normalized = normalizeIds(newVal);
        if (JSON.stringify(normalized) !== JSON.stringify(this.selectedRoleIds)) {
          this.selectedRoleIds = [...normalized];
          this.ensureSelectedRoles();
        }
      },
      deep: true
    }
  },
  mounted() {
    this.loadRoles();
  },
  methods: {
    async loadRoles() {
      this.loading = true;
      try {
        const res = await getRoleList(1, 200);

        // 适配实际 API 响应结构: { success: true, results: [...] }
        let roleList = [];
        if (res.data && res.data.results) {
          roleList = res.data.results;
        } else if (res.data && res.data.records) {
          roleList = res.data.records;
        } else if (res.data) {
          roleList = Array.isArray(res.data) ? res.data : [];
        }

        // 转换字段名：name -> roleName, notes -> description
        this.roles = roleList.map(role => ({
          ...role,
          id: normalizeId(role.id),
          roleName: role.name || role.roleName,
          description: role.notes || role.description
        }));

        // 数据加载完成后，同步父组件传递的 value
        if (this.value && this.value.length > 0) {
          this.$nextTick(() => {
            this.selectedRoleIds = normalizeIds(this.value);
            // 再次触发以确保组件正确渲染
            this.$nextTick(() => {
              this.selectedRoleIds = normalizeIds(this.value);
            });
          });
        }
        this.ensureSelectedRoles();
      } catch (error) {
        console.error('获取角色列表失败:', error);
        this.roles = [];
      } finally {
        this.loading = false;
      }
    },
    handleChange() {
      this.$emit('input', this.selectedRoleIds);
    },
    removeRole(roleId) {
      this.selectedRoleIds = this.selectedRoleIds.filter(id => id !== roleId);
      this.handleChange();
    },
    async ensureSelectedRoles() {
      const missingIds = this.selectedRoleIds.filter(
        id => !this.roles.some(role => role.id === id)
      );
      if (missingIds.length === 0) return;

      const results = await Promise.all(
        missingIds.map(async (id) => {
          try {
            const res = await getRoleDetail(id);
            const data = res.data || {};
            const role = data.data || data;
            if (!role) return null;
            return {
              ...role,
              id: normalizeId(role.id),
              roleName: role.name || role.roleName,
              description: role.notes || role.description
            };
          } catch (error) {
            return null;
          }
        })
      );

      const extraRoles = results.filter(Boolean);
      if (extraRoles.length > 0) {
        this.roles = [...extraRoles, ...this.roles];
      }
    },
    refresh() {
      return this.loadRoles();
    }
  }
};
</script>

<style scoped>
.role-selector {
  width: 100%;
}

.full-width {
  width: 100%;
}

.full-width >>> .el-input__inner {
  height: 40px;
  line-height: 40px;
}

.full-width >>> .el-select__tags {
  max-height: 120px;
  overflow-y: auto;
}

.option-content {
  display: flex;
  flex-direction: column;
}

.role-name {
  font-weight: 500;
  margin-bottom: 2px;
}

.role-desc {
  color: #8492a6;
  font-size: 12px;
}

.selected-tags {
  margin-top: 12px;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.el-tag {
  max-width: 200px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
