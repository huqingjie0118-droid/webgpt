<!--
 * @Description: 工具库列表组件，展示所有工具库并提供添加、编辑、删除功能
 * @Author: 周梦如
 * @Date: 2024-06-07 09:46:59
-->
<template>
  <div class="knowledgeBase">
    <div>
      <!-- 添加工具库按钮 -->
      <div v-if="baseBtn[2].isShow" class="knowledge-base-add" @click="open()">
        <div>
          <i class="el-icon-plus"></i>
        </div>
        <span>工具库</span>
      </div>
      
      <!-- 工具库列表项 -->
      <div
        v-for="(item, index) in KnowledgeToolsList"
        :key="index"
        class="knowledge-base-hand"
      >
        <div class="knowledge-base-backgroundColor"></div>
        <div
          class="knowledge-base-box"
          @click="knowledgeBaseClick($event, item)"
        >
          <!-- 工具库操作按钮区域 -->
          <div class="knowledge-base-configuration">
            <el-button
              v-if="baseBtn[0].isShow"
              :class="baseBtn[0].icon"
              :configuration="index"
              >{{ baseBtn[0].name }}</el-button
            >
            <!-- 删除确认弹窗 -->
            <el-popconfirm
              confirm-button-text="确定"
              cancel-button-text="取消"
              icon="el-icon-info"
              icon-color="red"
              @confirm="confirm(item)"
              title="确定删除吗？"
            >
              <i
                :class="baseBtn[1].icon"
                v-if="baseBtn[1].isShow"
                slot="reference"
              ></i>
            </el-popconfirm>
          </div>
          
          <!-- 工具库名称 -->
          <div class="knowledge-base-name" :title="item.name">
            <i class="el-icon-document-cheecked"></i>
            <span>{{ item.name }}</span>
          </div>
          
          <!-- 工具数量信息 -->
          <div class="knowledge-base-docNumber">
            <span class="knowledge-base-docMine"
              >工具总数 <span>{{ item.tool_count }}</span></span
            >
          </div>
          
          <!-- 工具库描述 -->
          <div class="knowledge-base-describe">描述：</div>
          <div class="knowledge-base-describeContext" :title="item.desc">
            {{ item.desc }}
          </div>
        </div>
      </div>
      
      <!-- 添加工具库组件 -->
      <add-knowledge-tools
        ref="addTools"
        :addSoure="addSoure"
        @request-tools-space-list="request_tools_space_list"
      ></add-knowledge-tools>
    </div>
  </div>
</template>

<script>
import { tools_space_list, tools_space_delete } from "@shared/request/requestTools";
import AddKnowledgeTools from "@/components/centerInlet/ToolsBase/AddKnowledgeTools.vue";
export default {
  name: "ToolsBase",
  components: {
    AddKnowledgeTools,
  },
  data() {
    return {
      KnowledgeToolsList: [],
      addSoure: {},
      baseBtn: [
        {
          name: "工具库配置",
          icon: "el-icon-s-tools",
          key: "pz_zsk",
          // isShow: this.p(this.$route, "pz_zsk"),
          isShow: false,
        },
        {
          name: "",
          icon: "el-icon-delete",
          key: "Delete",
          // isShow: this.p(this.$route, "Delete"),
          isShow: true,
        },
        {
          name: "工具库",
          // isShow: this.p(this.$route, "Create"),
          isShow: true,
        },
      ],
    };
  },
  created() {
    this.request_tools_space_list();
  },
  methods: {
    open() {
      this.$refs["addTools"].open();
    },
    /**
     * 点击工具库
     * @param e 
     * @param item 
     */
    knowledgeBaseClick(e, item) {
      if (!e.target.className.includes("el-icon-delete")) {
        this.knowledgeBaseBox(item);
      }
    },
    /**
     * 跳转工具列表
     */
    knowledgeBaseBox(val) {
      this.$router.push({
        path: "/toolsList",
        query: {
          name: val.name,
          id: val.id,
        },
      });
    },
    /**
     * 确认删除
     * @param params 
     */
    confirm(params) {
      this.requestBase_knowledge_space_delete({
        id: params.id,
      });
    },
    /**
     * 获取工具库
     */
    request_tools_space_list() {
      tools_space_list({ page: 1, page_size: 9999 }).then((res) => {
        if (res.data.success) {
          this.KnowledgeToolsList = res.data.data.data||[];
        }
      });
    },
    /**
     * 删除工具库接口
     * @param params 
     */
    requestBase_knowledge_space_delete(params) {
      tools_space_delete(params).then((res) => {
        if (res.data.success) {
          this.$message({ message: "删除成功", type: "success" });
          this.request_tools_space_list();
        }
      });
    },
  },
};
</script>
<style lang="scss" scoped>
.knowledgeBase {
  height: 100%;
  width: 100%;
  background-color: #f1f2f6;
}

.knowledgeBase > div {
  background-color: #f1f2f6;
  display: grid;
  justify-content: space-evenly;
  grid-template-columns: repeat(auto-fill, 326px);
  grid-gap: 30px 50px;

  .item {
    height: 182px;
    background: #f8fafd;
  }

  padding: 30px 0 30px 0;
}

.knowledge-base-add {
  background-color: #eaebef;
  border-radius: 10px;
  height: 188px;
  width: 326px;
  text-align: center;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}

.knowledge-base-add > div {
  width: 50px;
  height: 50px;
  color: #5da3ec;
  border: 2px #5da3ec solid;
  border-radius: 6px;
  line-height: 46px;
  margin-bottom: 10px;
}

.knowledge-base-add .el-icon-plus {
  -webkit-transform: rotate(45deg) scale(2);
  transform: rotate(45deg) scale(2);
}

.knowledge-base-add > span {
  font-weight: 600;
}

.knowledge-base-hand {
  position: relative;
}

.knowledge-base-hand,
.knowledge-base-add {
  cursor: pointer;

  &:hover {
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
    border-radius: 10px;
  }
}

.knowledge-base-backgroundColor {
  width: 326px;
  height: 30px;
  border-radius: 10px;
  background-color: #5da3ec;
  position: absolute;
  top: -6px;
}

.knowledge-base-box {
  height: 188px;
  padding: 10px;
  font-size: 13px;
  background-color: #ffffff;
  border-radius: 10px;
  position: relative;
}

.knowledge-base-box .knowledge-base-configuration {
  height: 20px;
  display: flex;
  flex-direction: row;
  flex-wrap: nowrap;
  justify-content: flex-end;
  align-items: center;
}

.knowledge-base-box .knowledge-base-configuration button {
  margin-right: 10px;
  padding: 2px;
}

.knowledge-base-box .knowledge-base-configuration i {
  font-size: 16px;
  color: #c8615c;

  &:hover {
    font-weight: 900;
  }
}

.knowledge-base-box .knowledge-base-name {
  font-weight: 700;
  font-size: 18px;
  word-break: break-all;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 1;
  overflow: hidden;
}
.knowledge-base-box .knowledge-base-docNumber {
  padding: 10px 0;
}
.knowledge-base-box .knowledge-base-docMine,
.knowledge-base-box .knowledge-base-doc {
  font-weight: 600;
  display: inline-block;
  width: 40%;
  height: auto;
  span {
    color: #5da3ec;
    font-weight: 400;
  }
}

.knowledge-base-box .knowledge-base-describe {
  font-weight: 600;
}

.knowledge-base-box .knowledge-base-describeContext {
  word-break: break-all;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 1;
  overflow: hidden;
}

.knowledge-base-box .knowledge-base-docMine {
  margin: 18px 0 0 0;
}

.knowledge-base-box .knowledge-base-doc {
  line-height: 1.7;
  margin: 0 0 18px 0;
}
</style>
