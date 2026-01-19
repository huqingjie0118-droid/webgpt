<!--
 * @Date: 2020-10-31 15:23:47
 * @Author: enjoyjavapan
 * @LastEditors: Please set LastEditors
 * @LastEditTime: 2023-11-30 20:29:41
 * @Description: 实现选择tbom功能
 * @FilePath: \demo\src\components\common\TbomTreeSelect.vue
-->
<template>
  <SelectTree v-bind="$attrs"
              v-on="$listeners"
              :selectParams="selectParams"
              :treeConfig="treeParams"
              ref="treeSelect"
              @searchFun="doSearch" />
</template>

<script>
import { getTbomTree } from '@shared/api/System/Func';
import SelectTree from '@/components/pages/Common/Tree/SelectTree';

export default {
  name: 'TbomTreeSelect',
  components: { SelectTree },
  data () {
    return {
      selectParams: {
        clearable: false,
        placeholder: '选择tbom',
        multiple: false,
      },
      treeParams: {
        clickParent: true,
        filterable: true,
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
  mounted () {
    this.$nextTick(() => {
      this.getTboms();
    });
  },
  methods: {
    getTboms (keywords) {
      getTbomTree(keywords).then(res => {
        this.$refs.treeSelect &&
          this.$refs.treeSelect.treeDataUpdateFun(res.data.results);
      });
    },
    doSearch (keywords) {
      this.getTboms(keywords);
    },
  },
};
</script>

<style></style>
