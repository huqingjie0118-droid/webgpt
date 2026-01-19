<!--
 * @description: 基础tree组件
 * @author: 汪小龙
 * @date: 2020-09-10
 -->
 <template>
  <div :id="`baseTree${dragTriggerId}`"
       :style="{ height: '100%', width: allowDraggable ? '300px' : '' }">
    <!-- 树节点右键显示操作菜单 -->
    <ul v-show="
        contextMenuVisible && toolButton.length > 0 && showContextMenus === true
      "
        :style="{ left: left + 'px', top: top + 'px' }"
        class="contextmenu">
      <li v-show="item.show"
          @click="commandItems(item.command)"
          v-for="(item, index) in toolButton"
          :key="index">
        <i :class="item.icon ? item.icon : 'el-icon-position'"></i>
        {{ item.label }}
      </li>
    </ul>
    <!-- 头部操作区 -->
    <div id="operate"
         class="operate"
         v-if="showHeader">
      <!-- 查询搜索区 -->
      <slot name="search">
        <el-input :class="
            toolButton.length > 0 || searchClass ? 'search' : 'onlysearch'
          "
                  suffix-icon="iconfont icon_sousuo"
                  size="small"
                  clearable
                  placeholder="Search"
                  v-model="filterText">
        </el-input>
      </slot>
      <!-- 按钮操作区 -->
      <slot name="toolButton">
        <el-dropdown v-if="toolButton.length > 0"
                     @command="commandItems">
          <el-button size="small"
                     type="primary">
            操作<i class="el-icon-arrow-down el-icon--right"></i>
          </el-button>
          <el-dropdown-menu slot="dropdown">
            <el-dropdown-item v-for="(item, index) in toolButton"
                              :key="index"
                              :command="item.command">
              <i :class="item.icon ? item.icon : 'el-icon-position'"></i>
              {{ item.label }}
            </el-dropdown-item>
          </el-dropdown-menu>
        </el-dropdown>
      </slot>
    </div>
    <!-- 树形区域 -->
    <div class="tree-wrapper"
         id="treeWrapper"
         :style="{
        height: showHeader ? 'calc(100% - 60px)' : '100%',
      }">
      <el-tree id="tree"
               ref="tree"
               :style="{
          height: showHeader ? 'calc(100% - 0px)' : '100%',
          width: allowDraggable ? 'calc(100% - 4px)' : '100%',
        }"
               highlight-current
               v-bind="$attrs"
               v-on="$listeners"
               :show-checkbox="showCheckbox"
               :filter-node-method="filterNode"
               @node-click="nodeClick"
               @node-contextmenu="showContextMenu">
        <div :class="data.disabled ? 'treenode treenode-disabled' : 'treenode'"
             slot-scope="{ node, data }"
             :style="{
            overflow: overflowX ? '' : 'hidden',
          }">
          <!-- 节点图标 -->
          <span v-if="showIcon"
                class="treenode-icon">
            <i :class="
                data[iconLabel] ? data[iconLabel] : 'iconfont icon_fanhui1'
              "></i>
          </span>

          <!-- 自定义节点前缀 -->
          <span class="treenode-prefix">
            <slot name="prefix"
                  v-bind="{ node, data }"> </slot>
          </span>
          <el-tooltip v-if="showToolTip"
                      effect="light"
                      popper-class="tool-tip"
                      :content="node.label"
                      :enterable="false"
                      placement="top">
            <span class="treenode-center">{{ node.label }}</span>
          </el-tooltip>
          <span class="treenode-center"
                v-else
                :title="node.label">{{
            node.label
          }}</span>
          <!-- 自定义节点后缀 -->
          <span class="treenode-suffix">
            <slot name="suffix"
                  v-bind="{ node, data }"> </slot>
          </span>
        </div>
      </el-tree>
      <div v-if="allowDraggable"
           :id="`dragTrigger${dragTriggerId}`"
           class="drag-trigger">
        <i class="iconfont icon_gengduo"></i>
      </div>
    </div>
  </div>
</template>

<script>
import { getUUID } from '@shared/utils/util';

export default {
  name: 'BaseTree',
  props: {
    /**
     * 节点icon所在字段名称
     */
    iconLabel: {
      type: String,
      default: () => 'icon',
    },
    /**
     * 操作按钮
     *
     * 数据结构：
     * @label: 按钮名称
     * @icon: 按钮图标
     * @command: 按钮操作标识
     *
     * @demo {label:'新增',icon:'el-icon-plus',command:'add'}
     */
    toolButton: {
      type: Array,
      default: () => [],
    },
    showHeader: {
      type: Boolean,
      default: () => true,
    },
    overflowX: {
      type: Boolean,
      default: () => false,
    },
    height: {
      type: String,
    },
    showIcon: {
      type: Boolean,
      default: () => true,
    },
    showCheckbox: {
      type: Boolean,
      default: () => false,
    },
    showContextMenus: {
      type: Boolean,
      default: () => true,
    },
    showToolTip: {
      type: Boolean,
      default: () => false,
    },
    searchClass: {
      type: Boolean,
      default: () => false,
    },
    allowDraggable: {
      type: Boolean,
      default: () => false,
    },
  },
  data () {
    return {
      bindHeight: '',
      // 过滤文本
      filterText: '',
      // 右键菜单显示
      contextMenuVisible: false,
      // 右键菜单显示位置
      left: 0,
      top: 0,
      // 当前选中的数据
      selectedData: {},
      // 当前选中的节点对象
      selectedNode: {},
      dragTriggerId: '',
    };
  },
  watch: {
    filterText (val) {
      this.$refs.tree.filter({
        key: 'label',
        value: val,
      });
    },
    contextMenuVisible (value) {
      if (this.contextMenuVisible) {
        document.body.addEventListener('click', this.closeContextMenu);
      } else {
        document.body.removeEventListener('click', this.closeContextMenu);
      }
    },
  },
  created () {
    this.dragTriggerId = getUUID();
  },
  methods: {
    filterNode (obj, data) {
      let value = obj.value;
      switch (obj.key) {
        case 'label':
          if (!value) {
            return true;
          }
          let labelName = 'label';
          if (this.$attrs.props && this.$attrs.props.label) {
            labelName = this.$attrs.props.label;
          }
          return (
            data[labelName].toLowerCase().indexOf(value.toLowerCase()) !== -1
          );
        case 'username':
          if (!value) {
            return true;
          }
          let { id } = JSON.parse(localStorage.getItem('userInfo'));
          return data.principalId + '' === id + '';
        default:
          return true;
      }
    },
    nodeClick (data, node) {
      this.closeContextMenu();
      // 拷贝功能点数据到form表单中，处理与后台数据结构不一致的地方
      this.selectedData = data;
      this.selectedNode = node;
    },
    commandItems (command) {
      this.$emit('command', {
        command: command,
        data: this.selectedData,
        node: this.selectedNode,
        tree: this.$refs.tree,
      });
    },
    showContextMenu (event, data, node) {
      this.$emit('newToolButton', node);
      this.selectedData = data;
      this.selectedNode = node;
      // 考虑页面的滚动因素
      this.left =
        event.clientX + document.body.scrollLeft - document.body.clientLeft;
      this.top =
        event.clientY + document.body.scrollTop - document.body.clientTop;
      this.contextMenuVisible = true;
    },
    closeContextMenu () {
      this.contextMenuVisible = false;
    },
  },
  mounted () {
    const that = this;
    if (!that.allowDraggable) {
      return;
    }
    var resize = document.getElementById(`dragTrigger${that.dragTriggerId}`);
    resize.onmousedown = function (e) {
      var startX = e.clientX;
      resize.left = resize.offsetLeft;

      document.onmousemove = function (e) {
        var endX = e.clientX;

        var moveLen = resize.left + (endX - startX);

        $(`#baseTree${that.dragTriggerId}`).css({ width: moveLen + 'px' });
      };
      document.onmouseup = function (evt) {
        evt.stopPropagation();
        document.onmousemove = null;
        document.onmouseup = null;
        resize.releaseCapture && resize.releaseCapture();
      };
      resize.setCapture && resize.setCapture();
      return false;
    };
  },
};
</script>

<style scoped lang="scss">

.onlysearch {
  width: 100%;
}

.search {
  width: calc(100% - 102px);
}

.operate {
  position: sticky;
  top: 0;
  z-index: 1;
  margin-bottom: 10px;
  border-bottom: 1px solid #dcdfe6;
  padding: 8px;
  background-color: #fff;
}

.contextmenu {
  width: 90px;
  margin: 0;
  /*border: 1px solid #ccc;*/
  background-color: #fff;
  z-index: 1;
  position: absolute;
  list-style-type: none;
  border-radius: 4px;
  font-size: 14px;
  color: $color-text-primary;
  box-shadow: $box-shadow-base;
  position: fixed;
}

.contextmenu li {
  margin: 0;
  line-height: 40px;
  padding: 0 16px;

  &:first-child {
    padding-top: 8px;
  }

  &:last-child {
    padding-bottom: 8px;
  }
}

.contextmenu li:hover {
  background: $color-background-hover;
  cursor: pointer;
}

div.treenode {
  width: auto;
  white-space: unset;
}

.tree-wrapper {
  width: 100%;
  /*height: 100%;*/
  display: flex;
  align-items: center;
  justify-content: space-between;

  .drag-trigger {
    width: 4px;
    height: 100%;
    margin-left: 10px;
    cursor: ew-resize;
    display: flex;
    align-items: center;
    justify-content: center;
  }
}

.treenode {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;

  .treenode-icon {
    margin-right: 4px;
  }

  .treenode-prefix {
    margin-right: 4px;
    margin-top: -4px;
  }

  .treenode-center {
    height: 24px;
    line-height: 24px;
    font-size: 14px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .treenode-suffix {
  }
}

.treenode-disabled {
  cursor: not-allowed;
  color: $color-text-disabled;
}

.tool-tip {
  width: 100%;
}
</style>
