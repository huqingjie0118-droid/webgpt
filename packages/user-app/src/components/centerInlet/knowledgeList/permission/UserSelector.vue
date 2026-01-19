<template>
  <div class="user-selector">
    <el-select
      v-model="selectedUserIds"
      multiple
      filterable
      remote
      reserve-keyword
      placeholder="搜索并选择用户"
      :remote-method="searchUsers"
      :loading="loading"
      @change="handleChange"
      class="full-width"
    >
      <el-option
        v-for="user in users"
        :key="user.id"
        :label="`${user.realName || user.username} (${user.deptName || '无部门'})`"
        :value="user.id"
      >
        <span>{{ user.realName || user.username }}</span>
        <span style="color: #8492a6; font-size: 13px; margin-left: 8px">
          {{ user.deptName || '无部门' }}
        </span>
      </el-option>
    </el-select>

    <div v-if="selectedUsers.length > 0" class="selected-tags">
      <el-tag
        v-for="user in selectedUsers"
        :key="user.id"
        closable
        @close="removeUser(user.id)"
      >
        {{ user.realName || user.username }}
      </el-tag>
    </div>
  </div>
</template>

<script>
import { getUserList, getDetail as getUserDetail } from '@shared/api/System/User';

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
  name: 'UserSelector',
  props: {
    value: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      users: [],
      loading: false,
      selectedUserIds: normalizeIds(this.value)
    };
  },
  computed: {
    selectedUsers() {
      return this.users.filter(u => this.selectedUserIds.includes(u.id));
    }
  },
  watch: {
    value: {
      handler(newVal) {
        const normalized = normalizeIds(newVal);
        if (JSON.stringify(normalized) !== JSON.stringify(this.selectedUserIds)) {
          this.selectedUserIds = [...normalized];
          this.ensureSelectedUsers();
        }
      },
      deep: true
    }
  },
  mounted() {
    this.searchUsers('');
  },
  methods: {
    async searchUsers(query) {
      this.loading = true;
      try {
        const res = await getUserList(1, 200, {
          username: query,
          fullName: query
        });

        // 适配实际 API 响应结构: { success: true, results: [...] }
        let userList = [];
        if (res.data && res.data.results) {
          userList = res.data.results;
        } else if (res.data && res.data.records) {
          userList = res.data.records;
        } else if (res.data) {
          userList = Array.isArray(res.data) ? res.data : [];
        }

        // 转换字段名：fullName -> realName, departments[0].name -> deptName
        this.users = userList.map(user => ({
          ...user,
          id: normalizeId(user.id),
          realName: user.fullName || user.username,
          deptName: user.departments && user.departments.length > 0
            ? user.departments[0].name
            : '无部门'
        }));

        // 数据加载完成后，同步父组件传递的 value
        if (this.value && this.value.length > 0) {
          this.$nextTick(() => {
            this.selectedUserIds = normalizeIds(this.value);
            // 再次触发以确保组件正确渲染
            this.$nextTick(() => {
              this.selectedUserIds = normalizeIds(this.value);
            });
          });
        }
        this.ensureSelectedUsers();
      } catch (error) {
        console.error('获取用户列表失败:', error);
        this.users = [];
      } finally {
        this.loading = false;
      }
    },
    handleChange() {
      this.$emit('input', this.selectedUserIds);
    },
    removeUser(userId) {
      this.selectedUserIds = this.selectedUserIds.filter(id => id !== userId);
      this.handleChange();
    },
    async ensureSelectedUsers() {
      const missingIds = this.selectedUserIds.filter(
        id => !this.users.some(user => user.id === id)
      );
      if (missingIds.length === 0) return;

      const results = await Promise.all(
        missingIds.map(async (id) => {
          try {
            const res = await getUserDetail(id);
            const data = res.data || {};
            const user = data.data || data;
            if (!user) return null;
            return {
              ...user,
              id: normalizeId(user.id),
              realName: user.fullName || user.username,
              deptName: user.departments && user.departments.length > 0
                ? user.departments[0].name
                : '无部门'
            };
          } catch (error) {
            return null;
          }
        })
      );

      const extraUsers = results.filter(Boolean);
      if (extraUsers.length > 0) {
        this.users = [...extraUsers, ...this.users];
      }
    },
    refresh() {
      return this.searchUsers('');
    }
  }
};
</script>

<style scoped>
.user-selector {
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
