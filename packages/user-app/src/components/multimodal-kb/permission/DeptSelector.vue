<template>
  <div class="dept-selector">
    <el-cascader
      v-if="multiple"
      v-model="selectedDeptIds"
      :options="deptTree"
      :props="cascaderProps"
      :placeholder="placeholder"
      :show-all-levels="false"
      clearable
      filterable
      @change="handleChange"
      class="full-width"
    ></el-cascader>
    <el-cascader
      v-else
      v-model="selectedDeptId"
      :options="deptTree"
      :props="cascaderPropsSingle"
      :placeholder="placeholder"
      :show-all-levels="false"
      clearable
      filterable
      @change="handleChange"
      class="full-width"
    ></el-cascader>

    <div v-if="multiple && selectedDepts.length > 0" class="selected-tags">
      <el-tag
        v-for="dept in selectedDepts"
        :key="dept.id"
        closable
        type="success"
        @close="removeDept(dept.id)"
      >
        {{ dept.deptName }}
      </el-tag>
    </div>
  </div>
</template>

<script>
import { getDeptList } from '@shared/api/System/Dept';

export default {
  name: 'DeptSelector',
  props: {
    value: {
      type: [Array, Number, String],  // 支持字符串类型的部门ID
      default: () => []
    },
    multiple: {
      type: Boolean,
      default: true
    },
    placeholder: {
      type: String,
      default: '选择部门'
    }
  },
  data() {
    return {
      deptTree: [],
      loading: false,
      selectedDeptIds: this.multiple
        ? (Array.isArray(this.value) ? this.value.map(this.normalizeId) : [])
        : [],
      selectedDeptId: !this.multiple ? this.normalizeId(this.value) : null,
      cascaderProps: {
        label: 'deptName',
        value: 'id',
        children: 'children',
        multiple: true,
        checkStrictly: true,
        emitPath: false
      },
      cascaderPropsSingle: {
        label: 'deptName',
        value: 'id',
        children: 'children',
        checkStrictly: true,
        emitPath: false
      }
    };
  },
  computed: {
    flatDepts() {
      return this.flattenDepts(this.deptTree);
    },
    selectedDepts() {
      if (!this.multiple) return [];
      const ids = Array.isArray(this.selectedDeptIds) ? this.selectedDeptIds : [];
      return this.flatDepts.filter(d => ids.includes(d.id));
    }
  },
  watch: {
    value: {
      handler(newVal) {
        console.log('[DeptSelector] watch value 触发:', newVal);
        if (this.multiple) {
          const newArray = Array.isArray(newVal) ? newVal.map(this.normalizeId) : [];
          if (JSON.stringify(newArray) !== JSON.stringify(this.selectedDeptIds)) {
            console.log('[DeptSelector] 更新 selectedDeptIds:', newArray);
            this.selectedDeptIds = [...newArray];
            // 使用双重 $nextTick 确保 el-cascader 能正确渲染
            this.$nextTick(() => {
              this.$nextTick(() => {
                console.log('[DeptSelector] 渲染完成, selectedDeptIds:', this.selectedDeptIds);
                console.log('[DeptSelector] 已选中的部门:', this.selectedDepts);
              });
            });
          }
        } else {
          const normalized = this.normalizeId(newVal);
          if (normalized !== this.selectedDeptId) {
            console.log('[DeptSelector] 更新 selectedDeptId:', normalized);
            this.selectedDeptId = normalized;
            this.$nextTick(() => {
              this.$nextTick(() => {
                // 双重 $nextTick 确保更新
              });
            });
          }
        }
      },
      deep: true
    },
    // 监听部门树数据加载完成
    deptTree: {
      handler(newTree) {
        if (newTree && newTree.length > 0) {
          console.log('[DeptSelector] deptTree 已加载，数量:', newTree.length);
          // 部门树加载完成后，如果已有选中值，强制刷新一次
          this.$nextTick(() => {
            if (this.multiple && this.value && Array.isArray(this.value) && this.value.length > 0) {
              console.log('[DeptSelector] deptTree 加载完成，重新设置选中值:', this.value);
              this.selectedDeptIds = this.value.map(this.normalizeId);
              this.$nextTick(() => {
                this.selectedDeptIds = this.value.map(this.normalizeId);
              });
            } else if (!this.multiple && this.value) {
              console.log('[DeptSelector] deptTree 加载完成，重新设置单选值:', this.value);
              this.selectedDeptId = this.normalizeId(this.value);
              this.$nextTick(() => {
                this.selectedDeptId = this.normalizeId(this.value);
              });
            }
          });
        }
      },
      deep: true
    }
  },
  mounted() {
    this.loadDeptTree();
  },
  methods: {
    flattenDepts(tree) {
      const result = [];
      const traverse = (nodes) => {
        if (!nodes || !Array.isArray(nodes)) return;
        nodes.forEach(node => {
          result.push(node);
          if (node.children && node.children.length > 0) {
            traverse(node.children);
          }
        });
      };
      traverse(tree);
      return result;
    },
    async loadDeptTree() {
      this.loading = true;
      try {
        const res = await getDeptList();

        // 适配实际 API 响应结构: { success: true, results: [...] }
        let deptList = [];
        if (res.data && res.data.results) {
          deptList = res.data.results;
        } else if (res.data) {
          deptList = Array.isArray(res.data) ? res.data : [];
        }

        // 转换字段名：name -> deptName，递归处理 children
        this.deptTree = this.convertDeptFields(deptList);

        // 数据加载完成后，同步父组件传递的 value
        // 使用 $nextTick 确保 DOM 更新完成后再设置值
        this.$nextTick(() => {
          if (this.multiple) {
            const valueArray = Array.isArray(this.value) ? this.value.map(this.normalizeId) : [];
            if (valueArray.length > 0) {
              // 强制重新赋值，即使值相同也能触发 el-cascader 更新
              this.selectedDeptIds = [...valueArray];
              // 再次触发以确保组件正确渲染
              this.$nextTick(() => {
                this.selectedDeptIds = [...valueArray];
              });
            }
          } else if (this.value) {
            this.selectedDeptId = this.normalizeId(this.value);
            this.$nextTick(() => {
              this.selectedDeptId = this.normalizeId(this.value);
            });
          }
        });
      } catch (error) {
        console.error('获取部门树失败:', error);
        this.deptTree = [];
      } finally {
        this.loading = false;
      }
    },
    convertDeptFields(depts) {
      if (!Array.isArray(depts)) return [];

      return depts.map(dept => ({
        ...dept,
        id: this.normalizeId(dept.id),
        deptName: dept.name || dept.deptName,
        children: dept.children && dept.children.length > 0
          ? this.convertDeptFields(dept.children)
          : []
      }));
    },
    normalizeId(id) {
      if (id === null || id === undefined) return id;
      const num = Number(id);
      if (!Number.isNaN(num) && String(num) === String(id)) {
        return num;
      }
      return String(id);
    },
    handleChange() {
      if (this.multiple) {
        this.$emit('input', this.selectedDeptIds);
      } else {
        this.$emit('input', this.selectedDeptId);
      }
    },
    removeDept(deptId) {
      if (Array.isArray(this.selectedDeptIds)) {
        this.selectedDeptIds = this.selectedDeptIds.filter(id => id !== deptId);
        this.handleChange();
      }
    },
    refresh() {
      return this.loadDeptTree();
    }
  }
};
</script>

<style scoped>
.dept-selector {
  width: 100%;
}

.full-width {
  width: 100%;
}

.full-width >>> .el-input__inner {
  height: 40px;
  line-height: 40px;
}

.full-width >>> .el-cascader__tags {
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
