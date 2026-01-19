<!-- 
  @description:添加知识库步骤组件，用于创建和配置知识库
 -->
<template>
  <div>
    <!-- 知识库添加对话框 -->
    <el-dialog
      custom-class="addKnowledge"
      :visible.sync="knowledgeBaseAddDialogVisible"
      :before-close="handleClose"
      :close-on-click-modal="false"
    >
      <!-- 步骤条显示 -->
      <div>
        <el-steps :active="active" finish-status="success">
          <el-step title="知识库配置"></el-step>
          <el-step title="参数配置-Embedding"></el-step>
          <el-step title="参数配置-Prompt"></el-step>
        </el-steps>
      </div>
      <div>
        <!-- 步骤1：知识库基本信息配置 -->
        <el-form
          v-if="active == 0"
          ref="formKnowledge"
          class="addKnowledge-knowledgeConfiguration"
          :rules="ruleKnowledge"
          :model="allSource.formKnowledge"
        >
          <el-form-item label="知识库名称(CN)" prop="display_name">
            <el-input
              v-model="allSource.formKnowledge.display_name"
              placeholder="请输入"
            ></el-input>
          </el-form-item>
          <el-form-item label="知识库名称(EN)" prop="name">
            <el-input
              :disabled="this.modify"
              v-model="allSource.formKnowledge.name"
              placeholder="请输入"
            ></el-input>
          </el-form-item>
          <el-form-item label="描述">
            <el-input
              type="textarea"
              v-model="allSource.formKnowledge.desc"
              placeholder="请输入知识库的描述信息、主要用途、常用换气短语及关键词"
            ></el-input>
          </el-form-item>
        </el-form>
        <!-- 步骤2：Embedding参数配置 -->
        <el-form
          ref="formEmbedding"
          class="addKnowledge-embeddingConfiguration"
          v-if="active == 1"
          :rules="ruleEmbedding"
          :model="allSource.formEmbedding"
        >
          <el-form-item
            v-for="(item, index) in labelEmbedding"
            :key="index"
            :prop="item.prop"
          >
            <span slot="label">
              <span>{{ item.label }}</span>
              <el-tooltip
                class="item"
                effect="dark"
                :content="`${item.toolish}提示文字`"
                placement="top"
              >
                <i class="el-icon-warning-outline"></i>
              </el-tooltip>
            </span>
            <el-input
              v-if="allSource.formEmbedding"
              v-model="allSource.formEmbedding[item.value]"
            ></el-input>
            <el-input
              v-else
              v-model="allSource.formEmbedding[item.value]"
            ></el-input>
          </el-form-item>
        </el-form>
        <!-- 步骤3：Prompt参数配置 -->
        <el-form
          ref="formPrompt"
          class="addKnowledge-promptConfiguration"
          v-if="active == 2"
        >
          <el-form-item>
            <div>
              <span>scene</span>
              <i class="el-icon-warning-outline"></i>
            </div>
            <el-input
              type="textarea"
              v-model="allSource.formPrompt.scene"
              :autosize="{ minRows: 3, maxRows: 5 }"
              style="resize: none"
            ></el-input>
          </el-form-item>
          <el-form-item>
            <span slot="label">
              <span>template</span>
              <i class="el-icon-warning-outline"></i>
            </span>
            <el-input
              type="textarea"
              v-model="allSource.formPrompt.template"
              :autosize="{ minRows: 7, maxRows: 12 }"
            ></el-input>
          </el-form-item>
          <el-form-item>
            <span slot="label">
              <span>max_token</span>
              <i class="el-icon-warning-outline"></i>
            </span>
            <el-input
              v-model="allSource.formPrompt.max_token"
              placeholder="请输入"
            ></el-input>
          </el-form-item>
        </el-form>
      </div>
      <!-- 步骤导航按钮 -->
      <el-button v-show="active != 0" @click="preStep">上一步</el-button>
      <el-button @click="nextStep">{{
        active > 1 ? "完成" : "下一步"
      }}</el-button>
    </el-dialog>
  </div>
</template>

<script>
import {
  knowledge_space_arguments,
  knowledge_space_check,
} from "@shared/request/requestBase";
export default {
  name: "AddKnowledge",
  props: {
    knowledgeBaseAddDialogVisible: {
      type: Boolean,
      default: false,
    },
    modify: {
      type: Boolean,
      default: false,
    },
    addSoure: {
      type: Object,
      default: () => {},
    },
  },
  data() {
    const validatePass = (rule, value, callback) => {
      if (value) {
        if (localStorage.getItem("modify") == "false") {
          knowledge_space_check({ name: value }).then((res) => {
            if (res.data.success) {
              callback();
            } else {
              callback(res.data.err_msg
              );
            }
          });
        } else {
          callback();
        }
      }
    };
    return {
      allSource: {
        formKnowledge: {
          desc: "",
          name: "",
          display_name: "",
        },
        formEmbedding: {
          topk: "",
          recall_score: "",
          recall_type: "",
          model: "",
          chunk_size: "",
          chunk_overlap: "",
        },
        formPrompt: {
          scene: "",
          template: "",
          max_token: "",
        },
      },
      ruleKnowledge: {
        display_name: [
          { required: true, message: "内容不能为空", trigger: "blur" },
          { max: 100, message: "最大长度为100位字符", trigger: "blur" },
        ],
        name: [
          { required: true, message: "内容不能为空", trigger: "blur" },
          {
            pattern: /^(?!\d|_)[\w]*$/,
            message:
              "请输入英文名称,可以由字母、数字、下划线构成，但不能以数字和下划线开头",
            trigger: "blur",
          },
          { max: 100, message: "最大长度为100位字符", trigger: "blur" },
          { required: true, validator: validatePass, trigger: "blur" },
        ],
      },
      ruleEmbedding: {
        topk: [{ pattern: /^\d+$/, message: "请输入数字", trigger: "blur" }],
        recall_score: [
          { pattern: /^\d+$/, message: "请输入数字", trigger: "blur" },
        ],
        chunk_size: [
          { pattern: /^\d+$/, message: "请输入数字", trigger: "blur" },
        ],
        chunk_overlap: [
          { pattern: /^\d+$/, message: "请输入数字", trigger: "blur" },
        ],
      },
      labelEmbedding: [
        {
          prop: "topk",
          label: "topk",
          value: "topk",
          toolish: "topk",
        },
        {
          prop: "recall_score",
          label: "recall_score",
          value: "recall_score",
          toolish: "recall_score",
        },
        {
          prop: "recall_type",
          label: "recall_type",
          value: "recall_type",
          toolish: "recall_type",
        },
        {
          prop: "model",
          label: "model",
          value: "model",
          toolish: "model",
        },
        {
          prop: "chunk_size",
          label: "chunk_size",
          value: "chunk_size",
          toolish: "chunk_size",
        },
        {
          prop: "chunk_overlap",
          label: "chunk_overlap",
          value: "chunk_overlap",
          toolish: "chunk_overlap",
        },
      ],
      content: "",
      active: 0,
      isPreStep: false,
    };
  },
  watch: {
    addSoure: {
      handler(newVal, oldVal) {
        Object.assign(this.allSource.formKnowledge, newVal.formKnowledge);
        if (
          newVal.formKnowledge.context &&
          newVal.formKnowledge.context.embedding
        ) {
          Object.assign(
            this.allSource.formEmbedding,
            newVal.formKnowledge.context.embedding
          );
        }
        if (
          newVal.formKnowledge.context &&
          newVal.formKnowledge.context.prompt
        ) {
          Object.assign(
            this.allSource.formPrompt,
            newVal.formKnowledge.context.prompt
          );
        }
      },
      deep: true,
    },
  },
  methods: {
    handleClose() {
      this.allSource.isOpenDialog = false;
      this.allSource.active = this.active;
      this.$emit("isOpenDialog", this.allSource);
      this.resetForm();
      this.isPreStep = false;
      this.$refs["formKnowledge"]?.clearValidate();
      this.$refs["formEmbedding"]?.clearValidate();
      this.$refs["formPrompt"]?.clearValidate();
      this.active = 0;
      this.allSource.active = 0;
    },
    resetForm() {
      this.allSource = {
        formKnowledge: {
          desc: "",
          name: "",
          display_name: "",
        },
        formEmbedding: {
          topk: "",
          recall_score: "",
          recall_type: "",
          model: "",
          chunk_size: "",
          chunk_overlap: "",
        },
        formPrompt: {
          scene: "",
          template: "",
          max_token: "",
        },
      };
    },
    preStep() {
      if (this.active == 1) {
        this.active--;
        this.isPreStep = true;
      } else if (this.active == 2) {
        this.active--;
      }
    },
    nextStep() {
      if (this.active == 0) {
        this.$refs["formKnowledge"].validate((valid) => {
          if (valid) {
            if (localStorage.getItem("modify") == "true") {
              this.active++;
            } else if (localStorage.getItem("modify") == "false") {
              if (!this.isPreStep) {
                this.requestBase_knowledge_space_arguments();
              } else {
                this.active++;
                this.isPreStep = false;
              }
            }
          }
        });
      } else if (this.active == 1) {
        this.active++;
      } else if (this.active == 2) {
        this.active++;
        this.handleClose();
      }
    },
    requestBase_knowledge_space_arguments(params) {
      knowledge_space_arguments(params).then((res) => {
        if (res.data.success) {
          this.allSource.formEmbedding = res.data.data.embedding;
          this.allSource.formPrompt = res.data.data.prompt;
          this.active++;
        }
      });
    },
    requestBase_knowledge_space_check(params) {
      knowledge_space_check(params).then((res) => {});
    },
  },
};
</script>
<style lang="scss" scoped>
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
}
// 步骤条样式
::v-deep .el-step__title {
  font-size: 16px;
  line-height: 38px;
  position: absolute;
  left: 24px;
  top: -8px;
  padding: 0 4px;
  background: #ffffff;
}

.addKnowledge .el-step.is-horizontal {
  width: 160px;
  &:nth-child(1) {
    flex-basis: 38% !important;
  }
}

::v-deep .el-step__head.is-success .el-step__icon.is-text {
  background-color: #e4f4ff;
  border-color: #e4f4ff;
  color: #1877ff;
}

::v-deep .el-step__head.is-process .el-step__icon.is-text {
  border: 1px solid #1877ff;
  background-color: #1877ff;
  color: #ffffff;
}

::v-deep .el-step__head.is-wait .el-step__icon.is-text {
  border: 1px solid #f0f0f0;
  background-color: #f0f0f0;
  color: #a2a2a2;
}

::v-deep .el-step__title.is-success {
  color: #262626;
}

::v-deep .el-step__title.is-process {
  font-weight: 400;
}

::v-deep .el-step__title.is-wait {
  color: #a2a2a2;
}

::v-deep .el-step__icon-inner {
  font-weight: 400;
}

::v-deep .el-step__head.is-success {
  color: #b2d2ff;
  border: none;
}

/* 步骤一页面 */
.addKnowledge-knowledgeConfiguration {
  margin-top: 20px;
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
