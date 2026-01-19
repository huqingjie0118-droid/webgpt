<template>
  <el-dialog
    title="权限设置"
    :visible.sync="dialogVisible"
    width="700px"
    :close-on-click-modal="false"
  >
    <div v-if="corpusData" class="permission-header">
      <h4>{{ corpusData.name }}</h4>
      <p class="current-permission">
        当前权限：
        <el-tag :type="getPermissionTagType(currentPermission)">
          {{ getPermissionLabel(currentPermission) }}
        </el-tag>
      </p>
    </div>
    
    <knowledge-list-area
      :dialogVisibleSelect="dialogVisible"
      :initialPermission="permissionConfig"
      @permissionChange="handlePermissionChange"
      ref="permissionComponent"
    />
    
    <div slot="footer">
      <el-button @click="handleCancel">取消</el-button>
      <el-button type="primary" @click="handleSubmit" :loading="submitting">确定</el-button>
    </div>
  </el-dialog>
</template>

<script>
import { updateCorpus } from '@shared/api/System/Corpus'
import KnowledgeListArea from '@/components/centerInlet/knowledgeList/knowledgeListArea'

export default {
  name: 'PermissionDialog',
  components: {
    KnowledgeListArea
  },
  props: {
    visible: {
      type: Boolean,
      default: false
    },
    corpusData: {
      type: Object,
      default: null
    }
  },
  
  data() {
    return {
      dialogVisible: false,
      submitting: false,
      currentPermission: 'ALL',
      permissionConfig: {
        permissionRange: 'ALL',
        deptIds: [],
        roleIds: [],
        userIds: []
      },
      updatedPermissionConfig: null
    }
  },
  
  watch: {
    visible(val) {
      this.dialogVisible = val
      if (val) {
        this.initPermissionConfig()
      }
    },
    
    dialogVisible(val) {
      this.$emit('update:visible', val)
    }
  },
  
  methods: {
    initPermissionConfig() {
      if (this.corpusData) {
        // 优先使用新的权限配置字段
        if (this.corpusData.permission_range) {
          this.currentPermission = this.corpusData.permission_range

          // 解析字符串格式的数组
          const parseArrayField = (field) => {
            if (!field) return []
            if (Array.isArray(field)) return field
            if (typeof field === 'string') {
              try {
                const parsed = JSON.parse(field)
                return Array.isArray(parsed) ? parsed : []
              } catch (e) {
                return []
              }
            }
            return []
          }

          this.permissionConfig = {
            permissionRange: this.corpusData.permission_range,
            deptIds: parseArrayField(this.corpusData.dept_ids),
            roleIds: parseArrayField(this.corpusData.role_ids),
            userIds: parseArrayField(this.corpusData.user_ids)
          }
        } else {
          // 兼容旧的 review_role 字段
          this.parsePermissionFromReviewRole(this.corpusData.review_role)
        }
        // 初始化 updatedPermissionConfig 为当前配置
        this.updatedPermissionConfig = { ...this.permissionConfig }
      }
    },
    
    parsePermissionFromReviewRole(reviewRole) {
      if (!reviewRole || reviewRole === '-2') {
        this.currentPermission = 'ALL'
        this.permissionConfig = {
          permissionRange: 'ALL',
          deptIds: [],
          roleIds: [],
          userIds: []
        }
      } else {
        // 这里根据你的实际业务逻辑来解析
        // 假设现在是角色权限
        this.currentPermission = 'RANGE_ROLE'
        this.permissionConfig = {
          permissionRange: 'RANGE_ROLE',
          deptIds: [],
          roleIds: reviewRole.split(',').filter(id => id && id !== '-2'),
          userIds: []
        }
      }
    },
    
    handlePermissionChange(permissionConfig) {
      // 确保所有需要的字段都是数组
      this.updatedPermissionConfig = {
        permissionRange: permissionConfig.permissionRange || 'ALL',
        deptIds: Array.isArray(permissionConfig.deptIds) ? permissionConfig.deptIds : [],
        roleIds: Array.isArray(permissionConfig.roleIds) ? permissionConfig.roleIds : [],
        userIds: Array.isArray(permissionConfig.userIds) ? permissionConfig.userIds : []
      }
      console.log('Updated permission config:', this.updatedPermissionConfig)
    },
    
    async handleSubmit() {
      if (!this.updatedPermissionConfig) {
        this.$message.warning('请先配置权限设置')
        return
      }

      this.submitting = true

      try {
        // 确保数组格式正确
        const ensureArray = (value) => {
          if (!value) return []
          if (Array.isArray(value)) return value
          if (typeof value === 'string') {
            try {
              const parsed = JSON.parse(value)
              return Array.isArray(parsed) ? parsed : []
            } catch (e) {
              return []
            }
          }
          return []
        }

        // 直接使用新的权限配置格式
        const updateData = {
          id: this.corpusData.id,
          permission_range: this.updatedPermissionConfig.permissionRange,
          dept_ids: ensureArray(this.updatedPermissionConfig.deptIds),
          role_ids: ensureArray(this.updatedPermissionConfig.roleIds),
          user_ids: ensureArray(this.updatedPermissionConfig.userIds)
        }

        const res = await updateCorpus(updateData)

        if (res.data.success) {
          this.$message.success('权限设置更新成功')
          this.$emit('saved')
          this.dialogVisible = false
        }

      } catch (error) {
        this.$message.error('权限设置更新失败')
        console.error('Update permission failed:', error)
      } finally {
        this.submitting = false
      }
    },

    getPermissionLabel(permission) {
      const labelMap = {
        'ALL': '所有人可见',
        'RANGE_ROLE': '按角色可见',
        'RANGE_DEPT': '按部门可见',
        'RANGE_PEOPLE': '按人员可见'
      }
      return labelMap[permission] || '未知权限'
    },
    
    getPermissionTagType(permission) {
      const typeMap = {
        'ALL': 'success',
        'RANGE_ROLE': 'primary',
        'RANGE_DEPT': 'warning',
        'RANGE_PEOPLE': 'info'
      }
      return typeMap[permission] || 'info'
    },
    
    handleCancel() {
      this.dialogVisible = false
    }
  }
}
</script>

<style lang="scss" scoped>
.permission-header {
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 1px solid #ebeef5;
  
  h4 {
    margin: 0 0 10px 0;
    color: #303133;
    font-size: 16px;
  }
  
  .current-permission {
    margin: 0;
    color: #606266;
    font-size: 14px;
  }
}
</style>