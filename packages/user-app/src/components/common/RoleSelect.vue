<template>
  <el-select
    v-model="bindValue"
    v-bind="$attrs"
    v-on="$listeners"
    @change="dataChange"
    style="width: 100%"
  >
    <el-option
      v-for="item in selectOptions"
      :key="item.id"
      :label="item.name"
      :value="item.id"
    ></el-option>
  </el-select>
</template>

<script>
import { validatenull } from '@shared/utils/validate';
import { emitter } from '@shared/mixins/emitter';
import { getList } from '@shared/api/System/Role';

export default {
  name: 'RoleSelect',
  mixins: [emitter],
  props: {
    value: [String, Number, Array],
  },
  model: {
    prop: 'value',
    event: 'dataChange',
  },
  data() {
    return {
      selectOptions: [],
      bindValue: '',
    };
  },
  watch: {
    value: {
      async handler(val) {
        await this.initValue();
      },
      deep: true,
      immediate: true,
    },
  },
  methods: {
    async initValue() {
      this.selectOptions = await this.intiProps();
      if (!validatenull(this.value)) {
        if (this.value instanceof Array) {
          this.bindValue = this.value;
        } else if (typeof this.value === 'string') {
          this.bindValue = [...this.value.split(',')];
        } else if (typeof this.value === 'number') {
          this.bindValue = [this.value];
        }
      } else {
        this.bindValue = [];
      }
      if (!this.$attrs.multiple) {
        this.bindValue = this.bindValue.join(',');
      }
    },
    async intiProps() {
      const results = await getList(1, 10000).then(res => {
        const { data } = res;
        if (data.success) {
          return data.results;
        }
      });
      return results;
    },
    dataChange() {
      let retVal = [];
      if (this.bindValue instanceof Array) {
        retVal = this.bindValue;
      } else if (typeof this.bindValue === 'string') {
        retVal = [...this.bindValue.split(',')];
      } else if (typeof this.bindValue === 'number') {
        retVal = [this.bindValue];
      }
      this.$emit(
        'dataChange',
        this.$attrs.multiple ? retVal : retVal.join(','),
      );
      this.dispatch(
        'ElFormItem',
        'el.form.change',
        this.$attrs.multiple ? retVal : retVal.join(','),
      );
    },
  },
};
</script>

<style scoped lang="scss"></style>
