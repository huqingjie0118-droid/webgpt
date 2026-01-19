<!--
 * @Description: 创建工具库组件，用于添加新的工具库
 * @Author: 周梦如
 * @Date: 2024-06-07 10:07:15
-->
<template>
  <!-- 创建工具库对话框 -->
  <el-dialog
    custom-class="addKnowledge"
    :visible.sync="knowledgeToolsAddDialogVisible"
    :before-close="handleClose"
    title="创建工具库"
  >
    <div>
      <!-- 工具库信息表单 -->
      <el-form
        ref="formTools"
        class="addKnowledge-knowledgeConfiguration"
        :rules="ruleTools"
        :model="allSource"
      >
        <el-form-item label="工具库名称" prop="name">
          <el-input v-model="allSource.name" placeholder="请输入"></el-input>
        </el-form-item>
        <el-form-item label="工具描述" prop="desc">
          <el-input
            type="textarea"
            v-model="allSource.desc"
            placeholder="请输入知识库的描述信息、主要用途、常用换气短语及关键词"
          ></el-input>
        </el-form-item>
      </el-form>
    </div>
    
    <!-- 对话框操作按钮 -->
    <div class="operate">
      <el-button @click="handleClose"> 关闭</el-button>
      <el-button type="primary" @click="submit"> 提交</el-button>
    </div>
  </el-dialog>
</template>

<script>
import { tools_space_add } from "@shared/request/requestTools";
export default {
  name: "AddKnowledgeTools",
  props: {
    addSoure: {
      type: Object,
      default: () => {},
    },
  },
  data() {
    return {
      allSource: {
        desc: "",
        name: "",
      },
      ruleTools: {
        name: [
          { required: true, message: "内容不能为空", trigger: "blur" },
          { max: 100, message: "最大长度为100位字符", trigger: "blur" },
        ],
      },
      knowledgeToolsAddDialogVisible: false,
    };
  },
  watch: {
    addSoure: {
      handler(newVal, oldVal) {
        this.allSource = newVal;
      },
      deep: true,
    },
  },
  methods: {
    open() {
      this.knowledgeToolsAddDialogVisible = true;
    },
    handleClose() {
      this.$refs["formTools"]?.resetFields();
      this.knowledgeToolsAddDialogVisible = false;
    },
    submit() {
      this.$refs["formTools"].validate((valid) => {
        if (valid) {
          delete this.allSource.id;
          tools_space_add(this.allSource).then((res) => {
            if (res.status === 200) {
              this.$message.success("添加成功");
              this.handleClose();
              this.$emit("request-tools-space-list");
            }
          });
        }
      });
    },
  },
};
</script>
<style lang="scss" scoped>
.operate {
  display: flex;
  flex-direction: row;
  flex-wrap: nowrap;
  justify-content: flex-end;
  align-items: center;
}
::v-deep textarea {
  resize: none;
}

::v-deep .el-dialog {
  width: 1000px;
  background-color: #ffffff;
  @media screen and (max-width: 1000px) {
    width: 600px;
  }
}

::v-deep .el-dialog__header {
  padding: 10px 24px;
  border-bottom: 4px solid #ebebeb;
}

::v-deep.addKnowledge-knowledgeConfiguration > div:nth-child(3) textarea {
  min-height: 140px !important;
}

/* 步骤二页面 */
.addKnowledge-embeddingConfiguration {
  margin: 20px 0 50px;
  display: grid;
  grid-template-columns: 400px 400px;
  grid-column-gap: 150px;
  grid-row-gap: 30px;
  @media screen and (max-width: 1000px) {
    grid-template-columns: 225px 225px;
    grid-column-gap: 100px;
  }
}

::v-deep .addKnowledge-embeddingConfiguration .el-form-item__content {
  height: 34px;
  margin-top: 30px;
}

.addKnowledge-embeddingConfiguration i,
.addKnowledge-promptConfiguration i {
  display: inline-block;
  margin-left: 4px;
}

// 步骤三页面
::v-deep textarea {
  resize: none;
  font-size: 14px;
}

.addKnowledge-promptConfiguration {
  width: 720px;
  margin: 0 auto;
  @media screen and (max-width: 1000px) {
    width: 560px;
  }
}
</style>
