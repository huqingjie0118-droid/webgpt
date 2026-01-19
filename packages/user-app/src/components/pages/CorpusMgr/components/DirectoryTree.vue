<template>
  <div class="directory-tree">
    <el-tree
      :data="treeData"
      :props="treeProps"
      :highlight-current="true"
      :expand-on-click-node="false"
      :current-node-key="selectedId"
      @node-click="handleNodeClick"
      node-key="id"
      ref="tree"
    >
      <div class="tree-node" slot-scope="{ node, data }" @contextmenu.prevent="showContextMenu($event, node, data)">
        <div class="node-content">
          <i :class="getNodeIcon(data)" />
          <span class="node-label" :title="data.name">{{ data.name }}</span>
        </div>
        
        <div class="node-actions" v-if="!node.isLeaf || data.type === 'project'">
          <el-dropdown @command="handleCommand($event, data)" trigger="click">
            <span class="el-dropdown-link">
              <i class="el-icon-more" />
            </span>
            <el-dropdown-menu slot="dropdown">
              <el-dropdown-item command="createSub" v-if="canCreateSubdirectory(data)">
                <i class="el-icon-plus" /> 新建子目录
              </el-dropdown-item>
              <el-dropdown-item command="edit">
                <i class="el-icon-edit" /> 编辑
              </el-dropdown-item>
              <el-dropdown-item command="permission" v-if="data.type === 'project'">
                <i class="el-icon-lock" /> 权限设置
              </el-dropdown-item>
              <el-dropdown-item command="delete" divided>
                <i class="el-icon-delete" /> 删除
              </el-dropdown-item>
            </el-dropdown-menu>
          </el-dropdown>
        </div>
      </div>
    </el-tree>
  </div>
</template>

<script>
export default {
  name: 'DirectoryTree',
  props: {
    treeData: {
      type: Array,
      default: () => []
    },
    selectedId: {
      type: [String, Number],
      default: null
    }
  },
  
  data() {
    return {
      treeProps: {
        children: 'children',
        label: 'name'
      }
    }
  },
  
  watch: {
    selectedId(newVal) {
      if ((newVal !== null && newVal !== undefined) && this.$refs.tree) {
        // 确保在下一个tick中设置，以防tree组件还未完全渲染
        this.$nextTick(() => {
          this.$refs.tree.setCurrentKey(newVal)
        })
      }
    },

    treeData: {
      handler(newVal) {
        // 当树数据更新时，重新设置选中状态
        if (this.selectedId && this.$refs.tree && newVal && newVal.length > 0) {
          this.$nextTick(() => {
            this.$refs.tree.setCurrentKey(this.selectedId)
          })
        }
      },
      immediate: true
    }
  },
  
  methods: {
    handleNodeClick(data, node) {
      this.$emit('node-click', data)
    },
    
    handleCommand(command, data) {
      switch (command) {
        case 'createSub':
          this.$emit('create-subdirectory', data)
          break
        case 'edit':
          this.$emit('edit-directory', data)
          break
        case 'permission':
          this.$emit('set-permission', data)
          break
        case 'delete':
          this.$emit('delete-directory', data)
          break
      }
    },
    
    getNodeIcon(data) {
      const iconMap = {
        public: 'el-icon-s-grid',
        personal: 'el-icon-user',
        project: 'el-icon-files'
      }
      
      if (data.type && iconMap[data.type]) {
        return iconMap[data.type]
      }
      
      // 如果有子节点，显示文件夹图标
      if (data.children && data.children.length > 0) {
        return 'el-icon-folder-opened'
      }
      
      return 'el-icon-folder'
    },
    
    canCreateSubdirectory(data) {
      // 根据业务规则判断是否可以创建子目录
      return true
    },
    
    showContextMenu(event, node, data) {
      // 可以在这里实现右键菜单功能
      event.preventDefault()
    }
  }
}
</script>

<style lang="scss" scoped>
.directory-tree {
  height: 100%;
  
  ::v-deep .el-tree {
    .el-tree-node__content {
      height: 32px;
      
      .tree-node {
        display: flex;
        align-items: center;
        justify-content: space-between;
        width: 100%;
        padding: 0 5px;
        
        .node-content {
          display: flex;
          align-items: center;
          flex: 1;
          
          i {
            margin-right: 6px;
            color: #606266;
          }
          
          .node-label {
            font-size: 13px;
            color: #303133;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
          }
        }
        
        .node-actions {
          opacity: 0;
          transition: opacity 0.2s;
          
          .el-dropdown-link {
            cursor: pointer;
            color: #909399;
            
            &:hover {
              color: #409EFF;
            }
          }
        }
        
        &:hover .node-actions {
          opacity: 1;
        }
      }
    }
    
    .el-tree-node.is-current > .el-tree-node__content {
      background-color: #f0f9ff;
      color: #409EFF;
      
      .tree-node .node-label {
        color: #409EFF;
        font-weight: 500;
      }
    }
  }
}
</style>