<!--
  @description:知识库列表组件，展示所有知识库并提供添加、编辑、删除功能
 -->
<template>
  <div class="knowledgeBase">
    <div>
      <!-- 添加知识库按钮 -->
      <div
        v-if="baseBtn[2].isShow"
        class="knowledge-base-add"
        @click="knowledgeBaseAddDialogVisible = !knowledgeBaseAddDialogVisible"
      >
        <div>
          <i class="el-icon-plus"></i>
        </div>
        <span>知识库</span>
      </div>
      
      <!-- 知识库列表项 -->
      <div
        v-for="(item, index) in KnowledgeBaseList"
        :key="index"
        class="knowledge-base-hand"
      >
        <div class="knowledge-base-backgroundColor"></div>
        <div
          class="knowledge-base-box"
          @click="knowledgeBaseClick($event, index)"
        >
          <!-- 知识库操作按钮区域 -->
          <div class="knowledge-base-configuration">
            <el-button
              v-if="baseBtn[0].isShow"
              :class="baseBtn[0].icon"
              :configuration="index"
              >{{ baseBtn[0].name }}</el-button
            >
            <!-- 权限设置按钮 -->
            <el-button
              v-if="baseBtn[3].isShow"
              :class="baseBtn[3].icon"
              @click.stop="openPermissionDialog(item)"
              style="margin-right: 10px;"
              >{{ baseBtn[3].name }}</el-button
            >
            <!-- 删除确认弹窗 -->
            <el-popconfirm
              confirm-button-text="确定"
              cancel-button-text="取消"
              icon="el-icon-info"
              icon-color="red"
              @confirm="confirm(index)"
              title="确定删除吗？"
            >
              <i
                :class="baseBtn[1].icon"
                v-if="baseBtn[1].isShow"
                slot="reference"
              ></i>
              <!-- <i  slot="reference"></i> -->
            </el-popconfirm>
          </div>
          
          <!-- 知识库名称 -->
          <div class="knowledge-base-name" :title="item.display_name">
            <i class="el-icon-document-cheecked"></i>
            <span>{{ item.display_name }}</span>
          </div>
          
          <!-- 文档数量信息 -->
          <div class="knowledge-base-docNumber">
            <span class="knowledge-base-docMine"
              >我的文档 <span>{{ item.doc_count }}</span></span
            >
            <span class="knowledge-base-doc"
              >文档总数 <span>{{ item.total_doc_count }}</span></span
            >
          </div>
          
          <!-- 知识库描述 -->
          <div class="knowledge-base-describe">描述：</div>
          <div class="knowledge-base-describeContext" :title="item.desc">
            {{ item.desc }}
          </div>
        </div>
      </div>
      
      <!-- 添加知识库组件 -->
      <add-knowledge
        ref="addKnowledge"
        @isOpenDialog="isOpenDialog($event)"
        :knowledgeBaseAddDialogVisible="knowledgeBaseAddDialogVisible"
        :addSoure="addSoure"
        :modify="modify"
      ></add-knowledge>

      <!-- 权限设置弹窗 -->
      <knowledge-permission-dialog
        ref="permissionDialog"
        :space-name="currentSpace.name"
        :space-display-name="currentSpace.display_name"
        @success="handlePermissionSuccess"
      ></knowledge-permission-dialog>
    </div>
  </div>
</template>

<script>
import {
  knowledge_space_add,
  knowledge_space_delete,
  knowledge_space_list,
  knowledge_space_save,
} from "@shared/request/requestBase.js";
import AddKnowledge from "../centerInlet/AddKnowledge.vue";
import KnowledgePermissionDialog from "../centerInlet/knowledgeList/permission/KnowledgePermissionDialog.vue";
export default {
  name: "KnowledgeBase",
  components: {
    AddKnowledge,
    KnowledgePermissionDialog,
  },
  data() {
    return {
      knowledgeBaseAddDialogVisible: false,
      KnowledgeBaseList: [],
      addSoure: {},
      modify: false,
      deleteDetermine: false,
      currentSpace: {
        name: '',
        display_name: ''
      },
      baseBtn: [
        {
          name: "知识库配置",
          icon: "el-icon-s-tools",
          key: "pz_zsk",
          isShow: this.p(this.$route, "pz_zsk"),
        },
        {
          name: "",
          icon: "el-icon-delete",
          key: "Delete",
          isShow: this.p(this.$route, "Delete"),
        },
        {
          name: "知识库",
          isShow: this.p(this.$route, "Create"),
        },
        {
          name: "权限设置",
          icon: "el-icon-lock",
          key: "permission",
          isShow: true, // 默认显示权限设置按钮
        },
      ],
    };
  },
  created() {
    this.requestBase_knowledge_space_list({
      owner: JSON.parse(localStorage.getItem("userInfo")).id,
    });
    localStorage.setItem("modify", false);
  },
  methods: {
    /**
     * 返回问答页
     */
    toBack() {
      this.$store.commit("SAVE_CHAT_MODE", "chat_knowledge");
      this.$router.push({
        path: "/chatWindow",
      });
    },
    /**
     * 打开权限设置弹窗
     */
    openPermissionDialog(space) {
      this.currentSpace = {
        name: space.name,
        display_name: space.display_name
      };
      // 使用 $nextTick 等待 prop 更新完成后再打开对话框
      this.$nextTick(() => {
        this.$refs.permissionDialog.open();
      });
    },
    /**
     * 权限设置保存成功回调
     */
    handlePermissionSuccess() {
      this.$message({ message: "权限设置已保存", type: "success" });
      // 刷新知识库列表
      this.requestBase_knowledge_space_list({
        owner: JSON.parse(localStorage.getItem("userInfo")).id,
      });
    },
    knowledgeBaseClick(e, index) {
      if (
        e.target.innerText == "知识库配置" &&
        !e.target.className.includes("knowledge-base-configuration")
      ) {
        this.modify = true;
        localStorage.setItem("modify", true);
        this.addSoure = {
          formKnowledge: {
            desc: this.KnowledgeBaseList[index].desc,
            name: this.KnowledgeBaseList[index].name,
            display_name: this.KnowledgeBaseList[index].display_name,
            context: JSON.parse(this.KnowledgeBaseList[index].context),
          },
        };
        this.knowledgeBaseAddDialogVisible =
          !this.knowledgeBaseAddDialogVisible;
      } else if (!e.target.className.includes("el-icon-delete")) {
        this.knowledgeBaseBox(index);
      }
    },
    knowledgeBaseBox(val) {
      this.$router.push({
        path: "/knowledgeList",
        query: {
          name: this.KnowledgeBaseList[val].name,
          display_name: this.KnowledgeBaseList[val].display_name,
        },
      });
    },
    isOpenDialog(val) {
      this.knowledgeBaseAddDialogVisible = val.isOpenDialog;
      if (val.active == 3) {
        let params = {
          name: val.formKnowledge.name,
          desc: val.formKnowledge.desc,
          display_name: val.formKnowledge.display_name,
          context: JSON.stringify({
            embedding: val.formEmbedding,
            prompt: val.formPrompt,
          }),
        };
        if (!this.modify) {
          this.requestBase_knowledge_space_add(params);
        } else {
          this.modify = false;
          localStorage.setItem("modify", false);
          this.requestBase_knowledge_space_save(params);
        }
      }
      this.modify = false;
      localStorage.setItem("modify", false);
    },
    confirm(params) {
      this.requestBase_knowledge_space_delete({
        name: this.KnowledgeBaseList[params].name,
      });
    },
    requestBase_knowledge_space_list(params) {
      knowledge_space_list(params).then((res) => {
        if (res.data.success) {
          this.KnowledgeBaseList = res.data.data;
        }
      });
    },
    requestBase_knowledge_space_delete(params) {
      knowledge_space_delete(params).then((res) => {
        if (res.data.success) {
          this.$message({ message: "删除成功", type: "success" });
          this.requestBase_knowledge_space_list({
            owner: JSON.parse(localStorage.getItem("userInfo")).id,
          });
        }
      });
    },
    requestBase_knowledge_space_add(params) {
      knowledge_space_add(params).then((res) => {
        if (res.data.success) {
          this.$message({ message: "添加成功", type: "success" });
          this.requestBase_knowledge_space_list({
            owner: JSON.parse(localStorage.getItem("userInfo")).id,
          });
        }
      });
    },
    requestBase_knowledge_space_save(params) {
      knowledge_space_save(params).then((res) => {
        if (res.data.success) {
          this.$message({ message: "修改成功", type: "success" });
          this.requestBase_knowledge_space_list({
            owner: JSON.parse(localStorage.getItem("userInfo")).id,
          });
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
  overflow: auto;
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
.nav {
  position: relative;
  margin-left: 2%;
  width: 96%;
  height: 80px;
  .point {
    position: absolute;
    right: 20px;
    top: 20px;
    cursor: pointer;
    display: flex;
    flex-flow: row nowrap;
    justify-content: center;
    align-items: center;
  }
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
  -webkit-transform: scale(2);
  transform: scale(2);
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
  margin-bottom: 12px;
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
