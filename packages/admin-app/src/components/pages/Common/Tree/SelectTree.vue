<!--
 * @Description: 
 * @Author: 张潇康
 * @LastEditTime: 2023-12-04 10:32:19
 * @FilePath: \demo\src\components\pages\Common\Tree\SelectTree.vue
-->
<template>
  <div class="el-tree-select"
       :class="selectClass"
       style="width:100%">
    <!-- 弹出框 -->
    <el-popover :disabled="bindDisabled"
                ref="popover"
                :placement="placement"
                :popper-class="popperClass"
                :width="width"
                v-model="visible"
                trigger="click">
      <!-- 是否显示搜索框 -->
      <el-input v-if="treeParams.filterable"
                v-model="keywords"
                size="mini"
                class="input-with-select mb10"
                @change="_searchFun">
        <el-button slot="append"
                   icon="el-icon-search"></el-button>
      </el-input>
      <el-scrollbar tag="div"
                    wrap-class="el-select-dropdown__wrap"
                    view-class="el-select-dropdown__list"
                    class="is-empty">
        <!-- 树列表 -->
        <el-tree ref="tree"
                 v-show="data.length > 0"
                 v-bind="treeParams"
                 :data="data"
                 :node-key="propsValue"
                 :draggable="false"
                 :current-node-key="ids.length > 0 ? ids[0] : ''"
                 :show-checkbox="selectParams.multiple"
                 :filter-node-method="_filterFun"
                 :render-content="treeRenderFun"
                 @node-click="_treeNodeClickFun"
                 @check="_treeCheckFun"></el-tree>
        <!-- 暂无数据 -->
        <div v-if="data.length === 0"
             class="no-data">暂无数据</div>
      </el-scrollbar>
    </el-popover>
    <!-- 下拉文本 -->
    <el-select :style="styles"
               style="width: 100%"
               class="el-tree-select-input"
               v-model="labels"
               :disabled="bindDisabled"
               popper-class="select-option"
               ref="select"
               v-bind="selectParams"
               :popper-append-to-body="false"
               :filterable="false"
               v-popover="'popover'"
               @remove-tag="_selectRemoveTag"
               :title="labels"
               @clear="_selectClearFun"
               @focus.stop="_popoverShowFun"
               :size="size">
    </el-select>
  </div>
</template>
<style scoped lang="scss">
.selectClass {
  height: 28px;
}

::v-deep .el-tree-select .select-option {
  display: none !important;
}

::v-deep [aria-disabled="true"] > .el-tree-node__content {
  color: inherit !important;
  background: transparent !important;
  cursor: no-drop !important;
}

::v-deep .el-tree-select-popper {
  max-height: 400px;
  overflow: auto;
}

::v-deep .el-tree-select-popper .disabled {
  display: none !important;
}

::v-deep .el-tree-select-popper .el-button--small {
  width: 25px !important;
  min-width: 25px !important;
}

::v-deep .el-tree-select-popper[x-placement^="bottom"] {
  margin-top: 5px;
}

.mb10 {
  margin-bottom: 10px;
}

.no-data {
  height: 28px;
  line-height: 28px;
  font-size: 14px;
  color: #cccccc;
  text-align: center;
}

::v-deep .el-select .el-input {
  width: 100%;
}
</style>
<script>
import { emitter } from '@shared/mixins/emitter';
// import { off, on } from '@shared/utils/dom';
import { each } from '@shared/utils/util';
import { validatenull } from '@shared/utils/validate';

export default {
  name: 'SelectTree',
  mixins: [emitter],
  props: {
    value: {
      type: [String, Array, Number],
    },
    // el-select样式
    styles: {
      type: Object,
      default () {
        return {};
      },
    },
    // 下拉框 挂类
    selectClass: {
      type: String,
      default () {
        return '';
      },
    },
    // popover 挂类
    popoverClass: {
      type: String,
      default () {
        return '';
      },
    },
    // 是否禁用文本框
    disabled: {
      type: Boolean,
      // false
      default () {
        return false;
      },
    },
    // 弹出框位置
    placement: {
      type: String,
      //  bottom
      default () {
        return 'bottom';
      },
    },
    // 树渲染方法，具体参考el-tree Function(h, { node, data, store }) {}
    treeRenderFun: Function,
    selectParams: {
      type: Object,
      default () {
        return {
          multiple: false,
          clearable: true,
          disabled: false,
          placeholder: '请选择',
        };
      },
    },
    treeConfig: {
      type: Object,
      default: () => ({}),
    },
    treeData: {
      type: Array,
    },
    size: {
      type: String,
      default: 'medium',
    },
  },
  data () {
    return {
      propsValue: 'flowId',
      propsLabel: 'name',
      propsCode: null, // 可能有空的情况
      propsDisabled: 'disabled',
      propsChildren: 'children',
      propsCustom: false,
      data: [],
      keywords: '',
      labels: '', // 存储名称，用于下拉框显示内容
      ids: [], // 存储id
      selectNodes: [], // 选中数据
      visible: false, // popover v-model
      width: 150,
      bindDisabled: false,
    };
  },
  watch: {
    disabled: {
      handler (val) {
        this.bindDisabled = val;
      },
      deep: true,
      immediate: true,
    },
    ids: function (val) {
      if (val !== undefined) {
        this._setSelectNodeFun(val);
      }
    },
    value: function (val) {
      if (this.ids !== val) {
        if (typeof val === 'string') {
          if (this.selectParams.multiple) {
            if (!validatenull(val)) {
              let splitIds = this._.split(val, ',');
              let cashIds = [];
              splitIds.map(item => {
                if (!validatenull(item)) {
                  cashIds.push(item);
                }
              });
              this.ids = cashIds;
            }
          } else if (!validatenull(val)) {
            this.ids = val;
          }
        } else if (typeof val === 'number') {
          if (this.selectParams.multiple) {
            this.ids = [val];
          } else {
            this.ids = val;
          }
        } else if (val instanceof Array) {
          this.ids = val;
        }
        // if (this.selectParams.multiple) {
        //   this.ids = [...val];
        // } else {
        //   this.ids = val === '' ? [] : [val];
        // }
      }
    },
    treeData: function (val) {
      this.data = val.length > 0 ? [...val] : [];
    },
    treeParams: {
      handler (newValue, oldValue) {
        if (!validatenull(newValue.props)) {
          const { props } = newValue;
          this.propsValue = props.value;
          this.propsLabel = props.label;
          this.propsCode = props.code || null; // 可能为空
          this.propsCustom = props.custom || false;
          this.propsDisabled = props.disabled;
          this.propsChildren = props.children;
          if (this.selectParams.multiple) {
            this.labels = [];
            this.ids = this.value instanceof Array ? this.value : [this.value];
          } else {
            this.labels = '';
            this.ids = this.value instanceof Array ? this.value : [this.value];
          }
        }
        if (!validatenull(newValue.data)) {
          this.data = newValue.data;
        }
      },
      deep: true,
      immediate: true,
    },
  },
  computed: {
    popperClass () {
      let _c = 'el-tree-select-popper ' + this.popoverClass;
      return this.disabled ? _c + ' disabled ' : _c;
    },
    treeParams () {
      let config = {
        clickParent: false,
        filterable: false,
        props: {
          children: 'children',
          label: 'name',
          code: 'code',
          value: 'flowId',
          disabled: 'disabled',
        },
      };
      return Object.assign({}, config, this.treeConfig);
    },
  },
  created () {
    const { props } = this.treeParams;
    this.propsValue = props.value;
    this.propsLabel = props.label;
    this.propsCode = props.code || null; // 可能为空
    this.propsCustom = props.custom || false;
    this.propsDisabled = props.disabled;
    this.propsChildren = props.children;
    if (this.selectParams.multiple) {
      this.labels = [];
    } else {
      this.labels = '';
    }
    if (typeof this.value === 'string') {
      if (this.selectParams.multiple) {
        if (!validatenull(this.value)) {
          let splitIds = this._.split(this.value, ',');
          let cashIds = [];
          splitIds.map(item => {
            if (!validatenull(item)) {
              cashIds.push(item);
            }
          });
          this.ids = cashIds;
        }
      } else if (!validatenull(this.value)) {
        this.ids = this.value;
      }
    } else if (typeof this.value === 'number') {
      if (this.selectParams.multiple) {
        this.ids = [this.value];
      } else {
        this.ids = this.value;
      }
    } else if (this.value instanceof Array) {
      this.ids = this.value;
    }
  },
  mounted () {
    this._updateH();
    // this.$nextTick(() => {
    //   on(document, 'mouseup', this._popoverHideFun);
    // });
  },
  methods: {
    updateIds (ids) {
      this.ids = ids;
      this._emitFun();
    },
    // 根据类型判断单选，多选
    _setMultipleFun () {
      this.$set(
        this.selectParams,
        'multiple',
        this.selectParams.multiple || false,
      );
    },
    // 输入文本框输入内容抛出
    _searchFun () {
      /*
            对外抛出搜索方法，自行判断是走后台查询，还是前端过滤<br>
            前端过滤：this.$refs.treeSelect.$refs.tree.filter(value);<br>
            后台查询：this.$refs.treeSelect.treeDataUpdateFun(data);
            */
      this.$emit('searchFun', this.keywords);
    },
    //  根据id筛选当前树名称，以及选中树列表
    _setSelectNodeFun (ids) {
      let converIds = [];
      if (typeof ids === 'string') {
        converIds = ids.split(',');
      } else if (typeof ids === 'number') {
        converIds = [ids];
      } else if (ids instanceof Array) {
        converIds = ids;
      }
      const el = this.$refs.tree;
      if (!el) {
        console.error('找不到tree dom');
        return;
      }
      const { multiple } = this.selectParams;
      // 长度为0，清空选择
      if (converIds.length === 0 || this.data.length === 0) {
        this.labels = multiple ? [] : '';
        if (multiple) {
          el.setCheckedKeys([]);
        } else {
          el.setCurrentKey(null);
        }
        return;
      }

      if (multiple) {
        el.setCheckedKeys(converIds);
        if (this.propsCode) {
          // 如果有code   labels=code(name)
          this.labels =
            el
              .getCheckedNodes()
              .map(item =>
                item[this.propsCode]
                  ? item[this.propsLabel] + '(' + item[this.propsCode] + ')'
                  : item[this.propsLabel],
              ) || [];
        } else {
          this.labels =
            el.getCheckedNodes().map(item => item[this.propsLabel]) || [];
        }
      } else {
        el.setCurrentKey(converIds[0]);
        if (el.getCurrentNode()) {
          if (this.propsCode) {
            // 如果有code
            this.labels = el.getCurrentNode()[this.propsCode]
              ? el.getCurrentNode()[this.propsLabel] +
              '(' +
              el.getCurrentNode()[this.propsCode] +
              ')'
              : el.getCurrentNode()[this.propsLabel];
          } else {
            this.labels = el.getCurrentNode()[this.propsLabel];
          }
        } else {
          this.labels = '';
        }
      }
      let showLabel = null;
      this.$emit('setSelectNodeFun', ids, el, val => {
        showLabel = val;
      });
      if (showLabel !== null) {
        this.labels = showLabel;
      }
      this._updatePopoverLocationFun();
    },
    // 更新popover位置
    _updatePopoverLocationFun () {
      // dom高度还没有更新，做一个延迟
      setTimeout(() => {
        this.$refs.popover && this.$refs.popover.updatePopper();
      }, 50);
    },
    // 获取MouseEvent.path 针对浏览器兼容性兼容ie11,edge,chrome,firefox,safari
    _getEventPath (evt) {
      const path = (evt.composedPath && evt.composedPath()) || evt.path;
      const target = evt.target;
      if (path != null) {
        return path.indexOf(window) < 0 ? path.concat(window) : path;
      }
      if (target === window) {
        return [window];
      }

      function getParents (node, memo) {
        memo = memo || [];
        const parentNode = node.parentNode;
        if (!parentNode) {
          return memo;
        } else {
          return getParents(parentNode, memo.concat(parentNode));
        }
      }

      return [target].concat(getParents(target), window);
    },
    // 树过滤
    _filterFun (value, data, node) {
      if (!value) return true;
      return data[this.propsLabel].indexOf(value) !== -1;
    },
    // 树点击
    _treeNodeClickFun (data, node, vm) {
      const { multiple } = this.selectParams;
      const { clickParent } = this.treeParams;
      const { propsValue, propsChildren, propsDisabled } = this;
      if (data[propsDisabled]) {
        return;
      }
      if (node.checked) {
        const value = data[this.propsValue];
        this.ids = this.ids.filter(id => id !== value);
      } else {
        if (!multiple) {
          // 多选，不关闭，单选，判断是否允许点击父级关闭弹出框
          if (!clickParent) {
            const children = data[propsChildren];
            // 如果不允许点击父级,自身为末级，允许点击之后关闭
            if (!children || children.length === 0) {
              this.ids = [data[propsValue]];
              this.visible = false;
            } else {
              // 不允许父级，阻止继续派发
              return false;
            }
          } else {
            this.ids = [data[propsValue]];
            this.visible = false;
          }
        } else {
          this.ids.push(data[propsValue]);
        }
      }
      this._emitFun();
      /*
            点击节点，对外抛出   `data, node, vm`<br>
            `data:` 当前点击的节点数据<br>
            `node:` 当前点击的node<br>
            `vm:` 当前组件的vm
            */
      this.$emit('node-click', data, node, vm);
    },
    // 树勾选
    _treeCheckFun (data, node, vm) {
      this.ids = [];
      const { propsValue } = this;
      node.checkedNodes.forEach(item => {
        this.ids.push(item[propsValue]);
      });
      /*
            点击复选框，对外抛出   `data, node, vm`<br>
            `data:` 当前点击的节点数据<br>
            `node:` 当前点击的node<br>
            `vm:` 当前组件的vm
            */
      this.$emit('check', data, node, vm);
      this._emitFun();
    },
    // 下拉框移除tag时触发
    _selectRemoveTag (tag) {
      const { data, propsValue, propsCode, propsLabel, propsChildren } = this;
      each(
        data,
        item => {
          if (propsCode) {
            let name = '(' + item[propsCode] + ')' + item[propsLabel];
            if (name === tag) {
              const value = item[propsValue];
              this.ids = this.ids.filter(id => id !== value);
            }
          } else {
            if (item[propsLabel] === tag) {
              const value = item[propsValue];
              this.ids = this.ids.filter(id => id !== value);
            }
          }
        },
        propsChildren,
      );
      this.$refs.tree.setCheckedKeys(this.ids);
      this.$emit('removeTag', this.ids, tag);
      this._emitFun();
    },
    // 下拉框清空数据
    _selectClearFun () {
      this.ids = [];
      // 下拉框清空，对外抛出``this.$emit('input', multiple ? [] : '');`
      this.$emit('input', '');
      // 下拉框清空，对外抛出``this.$emit('select-clear');`
      this.$emit('select-clear');
      this._updatePopoverLocationFun();
    },
    // 判断类型，抛出当前选中id
    _emitFun () {
      let emitValue;
      if (this.selectParams.multiple) {
        // 多选时保持数组格式
        emitValue = this.ids instanceof Array ? this.ids : [this.ids];
      } else {
        // 单选时使用单个值
        emitValue = this.ids instanceof Array ? this.ids.join(',') : this.ids;
      }

      this.$emit('input', emitValue);
      this._updatePopoverLocationFun();
      this.dispatch('ElFormItem', 'el.form.change', emitValue);
    },
    // 更新宽度
    _updateH () {
      this.$nextTick(() => {
        this.width = this.$refs.select.$el.getBoundingClientRect().width;
      });
    },
    // 显示弹出框的时候容错，查看是否和el宽度一致
    _popoverShowFun (val) {
      this._updateH();
      this.$refs.select.blur();
      // 防止出现底部无数据的下拉框
    },
    // 判断是否隐藏弹出框
    _popoverHideFun (e) {
      const path = this._getEventPath(e);
      let isInside = path.some(list => {
        // 鼠标在弹出框内部，阻止隐藏弹出框
        return (
          list.className &&
          typeof list.className === 'string' &&
          list.className.indexOf('el-tree-select') !== -1
        );
      });
      if (!isInside) {
        this.visible = false;
      }
    },
    /**
     * @vuese
     * 树列表更新数据
     * @arg Array
     */
    treeDataUpdateFun (data) {
      this.data = data;
      // 数据更新完成之后，判断是否回显内容
      if (data.length > 0) {
        setTimeout(() => {
          this._setSelectNodeFun(this.ids);
        }, 300);
      }
    },

    /**
     * @vuese
     * 本地过滤方法
     * @arg String
     */
    filterFun (val) {
      this.$refs.tree.filter(val);
    },
  },
  components: {},
  beforeDestroy () {
    // off(document, 'mouseup', this._popoverHideFun);
  },
};
</script>
