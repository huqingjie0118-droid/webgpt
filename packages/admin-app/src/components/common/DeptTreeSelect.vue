<!--
 * @description: 部门树
 * @author: 王磊
 * @date: 2020-09-22 17:42
 -->
<template>
  <div style="width:100%">
    <SelectTree
      v-bind="$attrs"
      :value="value"
      @input="inputChange"
      v-on="$listeners"
      :selectParams="{ clearable, placeholder, multiple }"
      :treeConfig="treeParams"
      ref="treeSelect"
    />
  </div>
</template>

<script>
import SelectTree from '@/components/pages/Common/Tree/SelectTree';
import { validatenull } from '@shared/utils/validate';
import { getDeptList } from '@shared/api/System/Dept';

export default {
  name: 'DeptTreeSelect',
  components: { SelectTree },
  props: {
    setDefault: Boolean,
    value: [String, Number, Array, Object],
    clearable: { type: Boolean, default: true },
    placeholder: { type: String, default: '请选择部门' },
    multiple: { type: Boolean, default: false },
    able: { type: Boolean, default: false },
  },
  watch: {
    setDefault: {
      handler(val) {
        if (this.setDefault && !this.value) {
          this.$refs.treeSelect.updateIds([
            JSON.parse(localStorage.getItem('userInfo')).deptId,
          ]);
        }
      },
    },
    value: {
      handler(val) {
        if (validatenull(val)) {
          if (this.$refs.treeSelect) {
            this.$refs.treeSelect.labels = '';
          }
        }
      },
    },
  },
  data() {
    return {
      treeParams: {
        clickParent: true,
        filterable: false,
        'check-strictly': true,
        'default-expand-all': true,
        'expand-on-click-node': false,
        data: [],
        props: {
          children: 'children',
          label: 'name',
          disabled: 'disabled',
          value: 'id',
        },
      },
    };
  },
  created() {
    this.getDept();
  },
  mounted() {
    this.$nextTick(() => {
      if (this.setDefault && !this.value) {
        this.$refs.treeSelect &&
          this.$refs.treeSelect.updateIds([
            JSON.parse(localStorage.getItem('userInfo')).deptId,
          ]);
      }
    });
  },
  methods: {
    // 获取部门
    getDept() {
      getDeptList().then(res => {
        this.$refs.treeSelect &&
          this.$refs.treeSelect.treeDataUpdateFun(res.data.results);
      });
    },
    inputChange(val) {
      // 直接传递值，SelectTree组件已经处理了多选的数组格式
      this.$emit('input', val);
    },
    clearInput() {
      this.$refs.treeSelect && this.$refs.treeSelect._selectClearFun();
    },
  },
};
</script>

<style></style>
