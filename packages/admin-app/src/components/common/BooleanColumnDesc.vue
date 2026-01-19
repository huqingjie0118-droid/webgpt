<template>
  <el-select v-bind="attrs"
             v-on="$listeners"
             clearable
             v-model="bindValue"
             :style="columnDesc.style ? columnDesc.style : { width: '100%' }">
    <el-option :label="item.label"
               :key="item.value"
               :value="item.value"
               v-for="item in selectOptions"></el-option>
  </el-select>
</template>

<script>

export default {
  name: 'BooleanColumnDesc',
  props: {
    value: {},
    eloptions: {},
    columnDesc: {
      type: Object,
      default: () => ({}),
    },
  },
  data () {
    return {
      bindValue: this.value,
      selectOptions: [],
    };
  },
  watch: {
    value: {
      handler: function (newVal, oldVal) {
        console.log('newVal', newVal);
        this.bindValue = newVal;
        this.$emit('change', newVal);
      },
      deep: true,
    },
  },
  model: {
    prop: 'value',
    event: 'change',
  },
  created () {
    this.init();
  },
  computed: {
    attrs () {
      return Object.assign({}, this.$attrs, this.columnDesc.eloptions);
    },
  },
  methods: {
    init () {
      let selectOptions = [];
      if (this.columnDesc.aryOptions) {
        let enumData = this.columnDesc.aryOptions;
        if (enumData) {
          for (let value in enumData) {
            if (enumData.hasOwnProperty(value)) {
              let displayValue = enumData[value];
              selectOptions.push({
                value: value,
                label: displayValue,
              });
            }
          }
        }
      }
      this.selectOptions = selectOptions;
    },

  },
};
</script>

<style scoped lang="scss"></style>
