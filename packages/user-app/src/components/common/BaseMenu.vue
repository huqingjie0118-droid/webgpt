<!--
 * @description:
 * @author: 王磊
 * @date: 2021-01-13 08:54
 -->
 <template>
  <div style="width: 100%;height: 100%;overflow: auto">
    <el-menu style="height: 100%"
             v-bind="$attrs"
             v-on="$listeners">
      <template v-for="item in bindMenuList">
        <el-submenu v-if="item.children && item.children.length > 0"
                    :key="item.path"
                    v-bind:index="item.path.toString()">
          <div slot="title">
            <div class="icon_class">
              <i :class="item.meta.icon"></i>
            </div>
            <span style="font-size: 14px">{{ $t(item.meta.title) }}</span>
          </div>
          <div style="padding-left: 20px">
            <base-menu :menuList="item.children"></base-menu>
          </div>
        </el-submenu>
        <el-menu-item v-else
                      :key="item.path"
                      v-bind:index="item.path.toString()"
                      @click.native.prevent="clickItem(item)">
          <div slot="title">
            <div class="icon_class">
              <i :class="item.meta.icon"></i>
            </div>
            <span style="font-size: 14px">{{ $t(item.meta.title) }}</span>
          </div>
        </el-menu-item>
      </template>
    </el-menu>
  </div>
</template>

<script>
export default {
  name: 'BaseMenu',
  props: {
    menuList: {
      type: Array,
      default: () => {
        return [];
      },
    },
  },
  data () {
    return {
      bindMenuList: [],
    };
  },
  created () {
    console.log('this.menuList', this.menuList);
  },
  watch: {
    menuList: {
      handler (val) {
        this.bindMenuList = val;
      },
      deep: true,
      immediate: true,
    },
  },
  methods: {
    clickItem (item) {
      this.$emit('itemClick', item);
    },
  },
};
</script>

<style scoped lang="scss">
.icon_class {
  width: 26px;
  height: 26px;
  line-height: 26px;
  text-align: center;
  margin-right: 8px;
  display: inline-block;
  border-radius: $border-radius-small;
  background-color: $color-blue;
  vertical-align: middle;

  i {
    color: $color-white;
  }
}
</style>
