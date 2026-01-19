<!--
 * @description: 图标类型字段
 * @author: 汪小龙
 * @date: 2020/10/13
 -->
<template>
  <div class="icon-column">
    <!-- 预览区域 -->
    <div class="icon-preview-wrapper">
      <i :class="iconValue"></i>
    </div>
    <!-- 选择区域 -->
    <el-button circle
               @click="selectIcon"
               size="small"
               icon="iconfont icon_xinzeng"></el-button>
    <!-- 图标弹窗 -->
    <base-dialog :with-padding="false"
                 ref="iconDialog"
                 title="选择图标"
                 top="5vh"
                 width="90%"
                 @close="closeIconDialog"
                 @save="saveIcon"
                 class="icon-dialog">
      <div class="icon-choose-wrapper">
        <div class="icon-choose-header">
          <div class="selected">
            已选择: <i :class="iconValue"></i>
            <span><el-tag type="info">样式</el-tag>:
              {{
                `${cssPrefixText}${currentIcon.font_class ? currentIcon.font_class : ''
                }`
              }}</span>
            <span><el-tag type="info">名称</el-tag>: {{ currentIcon.name }}</span>
            <span></span>
          </div>
          <div class="select-source">
            图标来源:
            <el-select @change="changeSource"
                       size="medium"
                       v-model="iconSource"
                       placeholder="请选择">
              <el-option v-for="item in iconSources"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option>
            </el-select>
          </div>
          <div class="search">
            <el-input clearable
                      size="medium"
                      v-model="keyword"
                      placeholder="搜索"
                      @input="searchByKeyword"></el-input>
          </div>
        </div>
        <div class="icon-content">
          <template v-for="(icon, index) in icons">
            <div :key="index"
                 class="icon-item-wrapper">
              <div :class="`${fontFamily} ${cssPrefixText}${icon.font_class}` === iconValue
                  ? 'icon-item-active'
                  : 'icon-item'
                "
                   @click="chooseIcon(icon)">
                <i :class="`${fontFamily} ${cssPrefixText}${icon.font_class}`"></i>
              </div>
            </div>
          </template>
        </div>
      </div>
    </base-dialog>
  </div>
</template>

<script>
export default {
  name: 'IconColumn',
  props: {
    value: {
      type: String,
      default: () => 'iconfont icon_bangzhu',
    },
  },
  model: {
    prop: 'value',
    event: 'getIcon',
  },
  data () {
    return {
      fontFamily: 'iconfont',
      cssPrefixText: 'icon_',
      allIcons: [],
      currentIcon: {},
      iconValue: this.value ? this.value : 'iconfont icon_bangzhu',
      iconSource: 'iconfont',
      iconSources: [
        {
          label: 'iconfont',
          value: 'iconfont',
        },
        {
          label: 'iconfont2',
          value: 'iconfont2',
        },
      ],
      keyword: '',
      icons: [],
    };
  },
  created () {
    // this.iconValue = this.value?this.value:;
    this.initIcon('iconfont/iconfont.json');
  },
  methods: {
    closeIconDialog () {
      this.$refs.iconDialog.destroy();
    },
    /**
     * 初始化图标文件
     */
    initIcon (url) {
      const iconJson = require(`@/assets/${url}`);
      this.fontFamily = iconJson.font_family;
      this.cssPrefixText = iconJson.css_prefix_text;
      this.allIcons = iconJson.glyphs;
      this.icons = iconJson.glyphs;
      /**
       * font_class: "wenjian_B_kai"
       * icon_id: "19764676"
       * name: "文件_B_开"
       * unicode: "ebd5"
       * unicode_decimal: 60373
       */
    },
    /**
     * 打开选择图标弹窗
     */
    selectIcon () {
      this.$refs.iconDialog.open();
    },
    /**
     * 选择图标
     * @param icon
     */
    chooseIcon (icon) {
      this.currentIcon = icon;
      this.iconValue = `${this.fontFamily} ${this.cssPrefixText}${this.currentIcon.font_class}`;
    },
    /**
     * 保存图标
     * @param done
     */
    saveIcon (done) {
      done();
      this.iconValue = `${this.fontFamily} ${this.cssPrefixText}${this.currentIcon.font_class}`;
      this.$emit('getIcon', this.iconValue);
      this.closeIconDialog();
    },
    /**
     * 改变图标来源
     * @param val
     */
    changeSource (val) {
      this.currentIcon = {};
      this.iconValue = '';
      switch (val) {
        case 'iconfont':
          this.initIcon('iconfont/iconfont.json');
          break;
        case 'iconfont2':
          this.initIcon('iconfont2/iconfont.json');
          break;
        default:
          this.initIcon('iconfont/iconfont.json');
          break;
      }
    },
    /**
     * 根据名称或者样式搜索图标
     * @param val
     */
    searchByKeyword (val) {
      if (!val) {
        this.icons = this.allIcons;
        return;
      }
      this.icons = this.allIcons.filter(icon => {
        return (
          icon.name.toLowerCase().indexOf(val.toLowerCase()) > -1 ||
          icon.font_class.toLowerCase().indexOf(val.toLowerCase()) > -1
        );
      });
    },
  },
};
</script>

<style scoped lang="scss">
.icon-preview-wrapper {
  margin-top: -3px;
  width: 34px;
  height: 34px;
  line-height: 34px;
  border-radius: $border-radius-small;
  display: inline-block;
  vertical-align: middle;
  margin-right: 8px;
  text-align: center;
  background-color: $color-background-hover;

  i {
    font-size: 16px;
  }
}

.icon-choose-wrapper {
  width: 100%;
  height: 100%;
  background-color: #fff;
  overflow: hidden;

  .icon-choose-header {
    width: 100%;
    height: 60px;
    line-height: 60px;
    padding-left: 20px;
    border-bottom: 1px solid $color-border;

    .selected,
    .select-source,
    .search {
      height: 32px;
      line-height: 32px;
      display: inline-block;
      vertical-align: middle;
    }

    .selected {
      margin-left: 32px;
      width: 40%;

      span {
        margin-left: 8px;
      }

      i {
        margin-left: 8px;
        text-align: center;
        height: 28px;
        line-height: 28px;
        width: 28px;
        display: inline-block;
        vertical-align: middle;
        border: 1px solid $color-border;
        border-radius: $border-radius-small;
        font-size: 22px;
      }
    }

    .select-source {
      width: 30%;
    }

    .search {
      width: 20%;
    }
  }

  .icon-content {
    text-align: center;
    overflow: auto;
    width: 100%;
    height: calc(100% - 60px);
    padding: 16px;
    display: flex;
    flex-direction: row;
    flex-wrap: wrap;
    justify-content: flex-start;
    align-items: flex-start;
    align-content: flex-start;

    .icon-item-wrapper {
      width: 50px;
      height: 50px;
      line-height: 42px;
      text-align: center;
      padding: 4px;

      @mixin icon-item {
        width: 100%;
        height: 100%;
        border-radius: $border-radius-small;
        background-color: $color-background-hover;
        cursor: pointer;

        &:hover {
          background-color: $color-background-base;
          transform: scale(2);
        }

        i {
          font-size: 22px;
          color: $color-text-icon;
        }
      }

      .icon-item {
        @include icon-item;
      }

      .icon-item-active {
        @include icon-item;
        background-color: $color-primary-secondary;
      }
    }
  }
}

.icon-dialog {
  ::v-deep .el-dialog__header {
    padding: 0 !important;
  }

  ::v-deep .el-dialog__body {
    padding: 0 !important;
  }
}
</style>
<style lang="scss"></style>