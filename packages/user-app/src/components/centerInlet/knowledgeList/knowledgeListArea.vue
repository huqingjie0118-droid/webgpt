<template>
  <!-- 知识列表权限设置区域组件 -->
  <div class="knowledgeListArea">
    <el-form 
      :model="permissionForm" 
      label-width="100px"
      ref="permissionForm"
    >
      <!-- 权限范围选择 -->
      <el-row>
        <el-col :span="24">
          <el-form-item label="可见范围" prop="permissionRange">
            <el-select
              v-model="permissionForm.permissionRange"
              placeholder="请选择可见范围"
              @change="handleRangeChange"
            >
              <el-option label="所有人可见" value="ALL"></el-option>
              <el-option label="按人员" value="RANGE_PEOPLE"></el-option>
              <el-option label="按部门" value="RANGE_DEPT"></el-option>
              <el-option label="按角色" value="RANGE_ROLE"></el-option>
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      
      <!-- 按部门选择 -->
      <el-row v-if="permissionForm.permissionRange === 'RANGE_DEPT'">
        <el-col :span="24">
          <el-form-item label="选择部门" prop="deptIds">
            <DeptTreeSelect
              :multiple="true"
              v-model="permissionForm.deptIds"
              ref="deptTreeSelect"
            />
          </el-form-item>
        </el-col>
      </el-row>
      
      <!-- 按角色选择 -->
      <el-row v-if="permissionForm.permissionRange === 'RANGE_ROLE'">
        <el-col :span="24">
          <el-form-item label="选择角色" prop="roleIds">
            <RoleSelect
              :multiple="true"
              v-model="permissionForm.roleIds"
              ref="roleSelect"
            />
          </el-form-item>
        </el-col>
      </el-row>
      
      <!-- 按人员选择 -->
      <el-row v-if="permissionForm.permissionRange === 'RANGE_PEOPLE'">
        <el-col :span="24">
          <el-form-item label="选择人员" prop="userIds">
            <UserSelect
              v-model="permissionForm.userIds"
              :multi-select="true"
              ref="userSelect"
            />
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
  </div>
</template>

<script>
import DeptTreeSelect from '@/components/common/DeptTreeSelect'
import RoleSelect from '@/components/common/RoleSelect'
import UserSelect from '@/components/common/UserSelect'

export default {
  name: "KnowledgeListArea",
  components: {
    DeptTreeSelect,
    RoleSelect,
    UserSelect
  },
  props: {
    dialogVisibleSelect: {
      type: Boolean,
      default: false,
    },
    disabled: {
      type: Boolean,
      default: true,
    },
    // 初始权限配置
    initialPermission: {
      type: Object,
      default: () => ({
        permissionRange: 'ALL',
        deptIds: [],
        roleIds: [],
        userIds: []
      })
    }
  },
  data() {
    return {
      permissionForm: {
        permissionRange: 'ALL',
        deptIds: [],
        roleIds: [],
        userIds: []
      },
      updating: false // 标记是否正在更新，避免循环触发
    };
  },
  watch: {
    dialogVisibleSelect: {
      handler(val) {
        if (val) {
          // 重置表单为初始值，但不触发事件
          this.updatePermissionFormSilently(this.initialPermission)
        }
      },
      immediate: true,
    },
    initialPermission: {
      handler(newVal) {
        // 静默更新，避免触发循环
        this.updatePermissionFormSilently(newVal)
      },
      deep: true
    },
    permissionForm: {
      handler() {
        // 防抖处理，避免频繁触发
        this.debouncedEmitChange()
      },
      deep: true
    }
  },
  methods: {
    // 防抖函数，避免频繁触发
    debouncedEmitChange() {
      if (this.emitTimer) {
        clearTimeout(this.emitTimer)
      }
      this.emitTimer = setTimeout(() => {
        if (!this.updating) {
          this.emitPermissionChange()
        }
      }, 100)
    },

    // 静默更新表单，不触发 watch
    updatePermissionFormSilently(newData) {
      this.updating = true
      this.permissionForm = { ...newData }
      this.$nextTick(() => {
        this.updating = false
        this.emitPermissionChange()
      })
    },

    handleRangeChange(value) {
      // 使用静默更新，避免多次触发
      this.updating = true

      // 清空其他选择
      this.permissionForm.deptIds = []
      this.permissionForm.roleIds = []
      this.permissionForm.userIds = []

      // 清空组件引用
      if (this.$refs.deptTreeSelect) {
        this.$refs.deptTreeSelect.clearInput()
      }
      if (this.$refs.roleSelect) {
        this.permissionForm.roleIds = []
      }
      if (this.$refs.userSelect) {
        this.permissionForm.userIds = []
      }

      this.$nextTick(() => {
        this.updating = false
        this.emitPermissionChange()
      })
    },
    
    emitPermissionChange() {
      // 清理和格式化数据
      const cleanArray = (arr) => {
        if (!Array.isArray(arr)) return [];
        return arr
          .filter(item =>
            item !== null &&
            item !== undefined &&
            item !== '' &&
            item !== '[]' &&
            item !== '"[]"' &&
            item !== '[""]' &&
            item !== '[\"[]\"]'
          )
          .map(item => String(item).trim())
          .filter(item => item.length > 0);
      };

      // 发出权限配置变更事件
      this.$emit('permissionChange', {
        permissionRange: this.permissionForm.permissionRange,
        deptIds: cleanArray(this.permissionForm.deptIds),
        roleIds: cleanArray(this.permissionForm.roleIds),
        userIds: cleanArray(this.permissionForm.userIds)
      })

      // 为了兼容旧的接口，继续发出 roleValue 事件
      if (this.permissionForm.permissionRange === 'ALL') {
        this.$emit("roleValue", ['-2'])  // -2 表示所有人可见
      } else {
        this.$emit("roleValue", this.getSelectedIds())
      }
    },
    
    getSelectedIds() {
      // 根据当前选择范围返回对应的 ID 数组
      switch (this.permissionForm.permissionRange) {
        case 'RANGE_DEPT':
          return this.permissionForm.deptIds
        case 'RANGE_ROLE':
          return this.permissionForm.roleIds
        case 'RANGE_PEOPLE':
          return this.permissionForm.userIds
        default:
          return ['-2']  // 默认所有人可见
      }
    },
    
    // 外部调用方法，用于获取当前权限配置
    getPermissionConfig() {
      return {
        permissionRange: this.permissionForm.permissionRange,
        deptIds: this.permissionForm.deptIds,
        roleIds: this.permissionForm.roleIds,
        userIds: this.permissionForm.userIds
      }
    },
    
    // 外部调用方法，用于设置权限配置
    setPermissionConfig(config) {
      this.permissionForm = { ...config }
    }
  },
  beforeDestroy() {
    // 清理防抖定时器
    if (this.emitTimer) {
      clearTimeout(this.emitTimer)
    }
  },
};
</script>

<style lang="scss" scoped>
.knowledgeListArea {
  .el-form-item {
    margin-bottom: 20px;
  }
  
  ::v-deep .el-input__inner {
    width: 100%;
  }
  
  ::v-deep .el-select {
    width: 100%;
  }
}
</style>
