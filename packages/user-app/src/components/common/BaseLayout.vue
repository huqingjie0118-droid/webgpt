<!--
 * @description: 基础布局组件
 * @author: 汪小龙
 * @date: 2020-09-26
 -->
 <template>
  <!-- 根据配置项动态渲染布局
  注：由于上下左右中布局在结构上最多只有四层嵌套，这里循环嵌套写到第四层就OK了
  -->
  <div :style="{ width: width, height: height }"
       :class="'layout-box flex-' + layoutConfig.layout">
    <template v-for="(item, index) in layoutConfig.items">
      <template v-if="item.value !== 'wrapper'">
        <component :key="index"
                   :width="width"
                   :height="height"
                   :is="item.value"
                   :closable="item.closable"
                   :collapse="getCollapse(item.value)"
                   :style-obj="getStyleObj(item.value)"
                   :changeSize="item.changeSize">
          <template v-slot:[item.value]>
            <slot :name="item.value" />
          </template>
        </component>
      </template>
      <template v-else>
        <div :key="index"
             :class="'flex-wrapper flex-' + item.layout">
          <template v-for="(item1, index1) in item.items">
            <template v-if="item1.value !== 'wrapper'">
              <component :key="index1"
                         :width="width"
                         :height="height"
                         :is="item1.value"
                         :closable="item1.closable"
                         :collapse="getCollapse(item1.value)"
                         :style-obj="getStyleObj(item1.value)"
                         :changeSize="item.changeSize">
                <template v-slot:[item1.value]>
                  <slot :name="item1.value" />
                </template>
              </component>
            </template>
            <template v-else>
              <div :key="index1"
                   :class="'flex-wrapper flex-' + item1.layout">
                <template v-for="(item2, index2) in item1.items">
                  <template v-if="item2.value !== 'wrapper'">
                    <component :key="index2"
                               :width="width"
                               :height="height"
                               :is="item2.value"
                               :closable="item2.closable"
                               :collapse="getCollapse(item2.value)"
                               :style-obj="getStyleObj(item2.value)">
                      <template v-slot:[item2.value]>
                        <slot :name="item2.value" />
                      </template>
                    </component>
                  </template>
                  <template v-else>
                    <div :key="index2"
                         :class="'flex-wrapper flex-' + item2.layout">
                      <template v-for="(item3, index3) in item2.items">
                        <template v-if="item3.value !== 'wrapper'">
                          <component :key="index3"
                                     :width="width"
                                     :height="height"
                                     :is="item3.value"
                                     :closable="item3.closable"
                                     :collapse="getCollapse(item3.value)"
                                     :style-obj="getStyleObj(item3.value)">
                            <template v-slot:[item3.value]>
                              <slot :name="item3.value" />
                            </template>
                          </component>
                        </template>
                        <template v-else>
                          <div :key="index3"
                               :class="'flex-wrapper flex-' + item3.layout">
                            <template v-for="(item4, index4) in item3.items">
                              <template v-if="item4.value !== 'wrapper'">
                                <component :key="index4"
                                           :width="width"
                                           :height="height"
                                           :is="item4.value"
                                           :closable="item4.closable"
                                           :collapse="getCollapse(item4.value)"
                                           :style-obj="getStyleObj(item4.value)">
                                  <template v-slot:[item4.value]>
                                    <slot :name="item4.value" />
                                  </template>
                                </component>
                              </template>
                            </template>
                          </div>
                        </template>
                      </template>
                    </div>
                  </template>
                </template>
              </div>
            </template>
          </template>
        </div>
      </template>
    </template>
  </div>
</template>

<script>

export default {
  name: 'BaseLayout',
  props: {
    layoutConfig: {
      type: Object,
      default: () => {
        return {
          value: 'wrapper',
          layout: 'row',
          items: [
            {
              value: 'center',
            },
          ],
        };
      },
    },
    width: {
      type: String,
      required: true,
    },
    height: {
      type: String,
      required: true,
    },
    topHeight: {
      type: Number,
      default: () => 100,
    },
    bottomHeight: {
      type: Number,
      default: () => 100,
    },
    leftWidth: {
      type: Number,
      default: () => 200,
    },
    rightWidth: {
      type: Number,
      default: () => 200,
    },
    leftCollapse: {
      type: Boolean,
      default: () => false,
    },
    rightCollapse: {
      type: Boolean,
      default: () => false,
    },
    topCollapse: {
      type: Boolean,
      default: () => false,
    },
    bottomCollapse: {
      type: Boolean,
      default: () => false,
    },
  },
  data () {
    return {
      // topCollapse: false,
      // leftCollapse: false,
      // rightCollapse: false,
      // bottomCollapse: false
    };
  },
  created () { },
  methods: {
    // toggleClick (direction) {
    //   this[direction + 'Collapse'] = !this[direction + 'Collapse']
    // },
    getStyleObj (value) {
      switch (value) {
        case 'top':
          return {
            height: this.topHeight + 'px',
          };
        case 'bottom':
          return {
            height: this.bottomHeight + 'px',
          };
        case 'left':
          return {
            width: this.leftWidth + 'px',
          };
        case 'right':
          return {
            width: this.rightWidth + 'px',
          };
        case 'center':
          break;
        default:
          break;
      }
    },
    getCollapse (value) {
      return this[value + 'Collapse'];
    },
  },
};
</script>

<style scoped lang="scss">
@mixin border-radius {
  border-radius: 4px;
}

@mixin box-shadow {
  /*-webkit-box-shadow: rgba(0,0,0,.16) 0 0 8px;*/
  /*-moz-box-shadow: rgba(0,0,0,.16) 0 0 8px;*/
  /*box-shadow:rgba(0,0,0,.16) 0 0 8px;*/
  border: 1px solid #e5e5e5;
}

/*.box {*/
/*}*/

.center {
  position: relative;
  flex: 1;
  width: 100%;
  height: 100%;
  background-color: #fff;
  overflow: hidden;
  flex-wrap: wrap;
  @include box-shadow;
  @include border-radius;
}

.center:hover {
  overflow: auto;
}

.flex-wrapper {
  width: 100%;
  height: 100%;
}

.flex-row {
  display: flex;
  flex-direction: row;
}

.flex-col {
  display: flex;
  flex-direction: column;
}

.flex-center {
  align-items: center;
}

.flex-row-center {
  display: flex;
  align-items: center;
}

.flex-col-center {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.flex-auto {
  flex: 1;
}

.vertical {
  width: 100%;
  background-color: #fff;
  transition: height 0.4s ease;
  overflow: hidden;
  /*overflow-y: hidden;*/
  flex-wrap: wrap;
  @include border-radius;
}

.vertical:hover {
  overflow: auto;
  overflow: overlay;
}

.horizontal {
  height: 100%;
  background-color: #fff;
  transition: width 0.4s ease;
  overflow: hidden;
  flex-wrap: wrap;
  @include border-radius;
}

.horizontal:hover {
  overflow: auto;
  overflow: overlay;
}

.vertical-top {
  border-bottom: 4px solid #fff;
  @include box-shadow;
}

.vertical-bottom {
  border-top: 4px solid #fff;
  @include box-shadow;
}

.horizontal-left {
  border-right: 4px solid #fff;
  @include box-shadow;
}

.horizontal-left-notoggle {
  margin-right: 8px;
}

.horizontal-right-notoggle {
  margin-left: 8px;
}

.vertical-top-notoggle {
  margin-bottom: 8px;
}

.vertical-bottom-notoggle {
  margin-top: 8px;
}

.horizontal-right {
  border-left: 4px solid #fff;
  @include box-shadow;
}

.vertical-close {
  height: 0 !important;
}

.horizontal-close {
  width: 0 !important;
}

.toggle-vertical {
  text-align: center;
  width: 32px;
  height: 0;
  border: 8px solid;
  cursor: pointer;

  i {
    display: block;
    color: #909399;
    font-size: 12px;
    font-weight: bold;
  }
}

.toggle-horizontal {
  text-align: center;
  width: 0;
  height: 32px;
  line-height: 12px;
  border: 8px solid;
  cursor: pointer;

  i {
    color: #909399;
    font-size: 12px;
    font-weight: bold;
  }
}

$--toggle-color: #fff;
$--toggle-icon-size: 16px;

.toggle-left {
  margin-right: 2px;
  border-right: 0;
  border-color: transparent transparent transparent $--toggle-color;

  i {
    font-size: $--toggle-icon-size;
    margin-left: -12px;
  }
}

.toggle-right {
  margin-left: 2px;
  border-left: 0;
  border-color: transparent $--toggle-color transparent transparent;

  i {
    font-size: $--toggle-icon-size;
    margin-left: -4px;
    /*margin-top: 2px;*/
  }
}

.toggle-top {
  margin-bottom: 2px;
  border-bottom: 0;
  border-color: $--toggle-color transparent transparent transparent;

  i {
    font-size: $--toggle-icon-size;
    margin-top: -11px;
  }
}

.toggle-bottom {
  margin-top: 2px;
  border-top: 0;
  border-color: transparent transparent $--toggle-color transparent;

  i {
    font-size: $--toggle-icon-size;
    margin-bottom: -11px;
  }
}
</style>
