<!--
 * @description: 基础弹窗组件
 * @author: 汪小龙
 * @date: 2020/12/15
 -->
 <template>
  <div>
    <el-dialog v-dialog-drag
               v-bind='$attrs'
               v-on='$listeners'
               :visible.sync='dialogVisible'
               v-if='dialogVisible'
               :show-close='false'
               :close-on-click-modal='false'
               :close-on-press-escape='closeOnPressEscape'
               :append-to-body='true'
               :fullscreen='fullScreen'>
      <template slot='title'>
        <div class='header'>
          <span class='title'>
            <span :class='titleIcon'></span>
            {{ title }}
          </span>
          <slot name='toolbar'></slot>
          <i class='iconfont icon_cha'
             @click='close'></i>
          <i v-if='showFullscreen'
             :class="
              !fullScreen
                ? 'iconfont icon_zuidahuachuangkou'
                : 'iconfont icon_suoxiaochuangkou1'
            "
             @click='toggleSize'></i>
        </div>
      </template>
      <div class='content'
           :style="{
          height: myHeight,
          'max-height': maxHeight,
          padding: withPadding ? '8px 20px' : '0',
        }">
        <div class='content-wrapper'>
          <slot></slot>
        </div>
      </div>
      <div class='footer-border'></div>
      <slot name='footer'>
        <div class='base-dialog-footer'
             v-if='showFooter'>
          <el-button size='small'
                     type='primary'
                     :loading='loading'
                     @click='save'>确定
          </el-button>
          <el-button size='small'
                     @click='close'>关闭</el-button>
        </div>
      </slot>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'BaseDialog',
  props: {
    closeOnPressEscape: {
      type: Boolean,
      default: true,
    },
    showFullscreen: {
      type: Boolean,
      default: true,
    },
    showFooter: {
      type: Boolean,
      default: true,
    },
    height: {
      type: String,
      default: () => '',
    },
    maxHeight: {
      type: String,
      default: () => '',
    },
    title: {
      type: String,
      default: () => '查看',
    },
    isFullscreen: {
      type: Boolean,
      default: () => false,
    },
    withPadding: {
      type: Boolean,
      default: () => true,
    },
    autoHeight: {
      type: Boolean,
      default: () => false,
    },
    titleIcon: {
      type: String,
      default: () => 'iconfont icon_diannao-95',
    },
  },
  watch: {
    height () {
      this[this.isFullscreen ? 'toMaxHeight' : 'toMinHeight']();
    },
  },
  data () {
    return {
      loading: false,
      dialogVisible: false,
      fullScreen: this.isFullscreen,
      myHeight: null,
      btnLoading: false,
    };
  },
  mounted () {
    this.$nextTick(() => {
      this.rerender();
      window.addEventListener('resize', this.rerender);
    });
  },
  beforeDestroy () {
    window.removeEventListener('resize', this.rerender);
  },
  methods: {
    rerender () {
      this[this.isFullscreen ? 'toMaxHeight' : 'toMinHeight']();
    },
    toMinHeight () {
      this.myHeight =
        this.height ||
        (!this.autoHeight
          ? window.innerHeight - (this.showFooter ? 200 : 150) + 'px'
          : 'unset');
      this.$emit('heightChange');
    },
    toMaxHeight () {
      this.myHeight = window.innerHeight - (this.showFooter ? 98 : 48) + 'px';
      this.$emit('heightChange');
    },
    open () {
      this.fullScreen = this.isFullscreen;
      this[this.isFullscreen ? 'toMaxHeight' : 'toMinHeight']();
      this.dialogVisible = true;
    },
    close () {
      this.$emit('close');
    },
    destroy () {
      this.dialogVisible = false;
    },
    toggleSize () {
      this.fullScreen = !this.fullScreen;
      // 切换全屏显示的时候改变内容区域的高度
      if (this.fullScreen) {
        this.$emit('rerender');
        this.toMaxHeight();
      } else {
        this.$emit('rerender');
        this.toMinHeight();
      }
    },
    save () {
      let that = this;
      this.loading = true;
      this.$emit('save', () => {
        that.loading = false;
      });
    },
    loadingState () {
      this.loading = false;
    },
  },
};
</script>

<style scoped lang='scss'>
::v-deep .el-dialog__header {
  padding: 0;
}

::v-deep .el-dialog__body {
  padding: 0;
}

.header {
  height: 46px;
  line-height: 46px;
  background-color: #ffffff;
  border-bottom: 1px solid $color-border;
  text-align: center;

  .title {
    /*line-height: 24px;*/
    font-size: 16px;
    color: #333333;
    font-weight: 700;
    margin-left: 20px;
    float: left;
    /*left: 20px;*/
  }

  .icon_cha {
    color: $color-primary;
    margin-right: 20px;
  }

  i:not(.icon_cha) {
    margin: 0 12px;
  }

  i {
    color: #888888;
    font-weight: 300;
    float: right;
    cursor: pointer;
  }
}

.content {
  background-color: $color-background-base;
  padding: 8px 20px;
  /*overflow: hidden;*/
  .content-wrapper {
    width: 100%;
    height: 100%;
    overflow: hidden;

    &:hover {
      overflow: auto;
      overflow: overlay;
    }
  }
}

.footer-border {
  width: 100%;
  height: 1px;
  background-color: $color-border;
}

.footer {
  bottom: 0;
  background-color: #fff;
  width: 100%;
  height: 48px;
  padding: 8px 12px;

  ::v-deep.el-button {
    float: right;
    margin: 0 8px;
  }
}
</style>
