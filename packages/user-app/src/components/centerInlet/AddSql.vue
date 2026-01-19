<!-- 
  @description:添加数据库配置步骤组件，用于配置和测试数据库连接
 -->
<template>
  <div>
    <!-- 数据库配置对话框 -->
    <el-dialog
      custom-class="addKnowledge"
      :visible.sync="sqlBaseAddDialogVisible"
      :close-on-click-modal="false"
      title="配置数据库信息"
      @close="close"
    >
      <div id="app" v-loading="loading">
        <!-- 数据库配置表单 -->
        <el-form :model="addSoure" :rules="rules" ref="form">
          <!-- 第一行：数据库名称和类型 -->
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="数据名称" prop="DB_NAME">
                <el-input
                  :disabled="modify"
                  v-model="addSoure.DB_NAME"
                ></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="数据库类型" prop="DB_TYPE">
                <el-select v-model="addSoure.DB_TYPE">
                  <el-option value="oracle" label="oracle"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
          
          <!-- 第二行：IP地址和端口 -->
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="IP地址" prop="DB_HOST">
                <el-input v-model="addSoure.DB_HOST"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="端口" prop="DB_PORT">
                <el-input v-model="addSoure.DB_PORT"></el-input>
              </el-form-item>
            </el-col>
          </el-row>
          
          <!-- 第三行：数据库SID -->
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="数据库SID" prop="DB_SIN">
                <el-input v-model="addSoure.DB_SIN"></el-input>
              </el-form-item>
            </el-col>
          </el-row>
          
          <!-- 第四行：用户名和密码 -->
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="用户名" prop="DB_USER">
                <el-input v-model="addSoure.DB_USER"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="密码" prop="DB_PWD">
                <el-input v-model="addSoure.DB_PWD"></el-input>
              </el-form-item>
            </el-col>
          </el-row>

          <!-- 描述信息 -->
          <el-form-item label="描述" prop="DB_COMMENT">
            <el-input type="textarea" v-model="addSoure.DB_COMMENT"></el-input>
          </el-form-item>
        </el-form>
        
        <!-- 数据库测试按钮 -->
        <el-button type="primary" @click="testForm('form')"
          >数据库测试</el-button
        >
        
        <!-- 测试结果提示信息 -->
        <p class="failed" v-show="showTest && !testResult">
          数据库测试失败，请修改数据信息后重新测试
        </p>
        <p class="success" v-show="showTest && testResult">数据库测试成功</p>
      </div>
      
      <!-- 对话框底部操作按钮 -->
      <span slot="footer" class="dialog-footer">
        <el-button type="primary" @click="submitForm('form')">提交</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { addSql_space, editSql_space, test_sql } from "@shared/request/requestBase";
export default {
  name: "AddKnowledge",
  props: {
    modify: {
      type: Boolean,
      default: false,
    },
    allDb: {
      type: Array,
      default: () => {
        [];
      },
    },
    addSoure: {
      type: Object,
      default: () => {},
    },
  },
  inject: ["requestBase_sql_space_list"],
  data() {
    const validatePass = (rule, value, callback) => {
      if (value) {
        if (!this.modify) {
          if (this.allDb.some((item) => item.DB_NAME === value)) {
            callback(new Error("该数据库名称已被使用，请修改"));
          } else {
            callback();
          }
        } else {
          callback();
        }
      }
    };
    return {
      rules: {
        DB_NAME: [
          { required: true, message: "请输入数据库名称", trigger: "blur" },
          { validator: validatePass, trigger: "blur" },
        ],
        DB_TYPE: [
          { required: true, message: "请输入数据库类型", trigger: "blur" },
        ],
        DB_SIN: [{ required: true, message: "请输入数据库SID", trigger: "blur" }],
        DB_HOST: [{ required: true, message: "请输入IP地址", trigger: "blur" }],
        DB_PORT: [{ required: true, message: "请输入端口", trigger: "blur" }],
        DB_USER: [{ required: true, message: "请输入用户名", trigger: "blur" }],
        DB_PWD: [{ required: true, message: "请输入密码", trigger: "blur" }],
      },
      sqlBaseAddDialogVisible: false,
      content: "",
      active: 0,
      loading: false,
      isPreStep: false,
      showTest: false,
      testResult: false,
    };
  },
  watch: {
    addSoure: {
      handler(newVal, oldVal) {},
    },
  },
  methods: {
    handleClose() {},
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
    // 提交表单
    submitForm(formName) {
      this.$refs[formName].validate(async (valid) => {
        if (valid) {
          if (this.modify) {
            await editSql_space(this.addSoure);
          } else {
            await addSql_space(this.addSoure);
          }

          this.sqlBaseAddDialogVisible = false;
          this.close();
        } else {
          console.log("表单验证失败");
          return false;
        }
      });
    },
    // 数据库测试
    testForm(formName) {
      this.$refs[formName].validate(async (valid) => {
        if (valid) {
          this.loading = true;
          const res = await test_sql(this.addSoure);
          this.loading = false;
          this.showTest = true;
          this.testResult = res.data.success;
        } else {
          console.log("表单验证失败");
          return false;
        }
      });
    },
    close() {
      this.requestBase_sql_space_list();
      this.$refs.form.resetFields();
    },
    open() {
      this.showTest = false;
      this.sqlBaseAddDialogVisible = true;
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

::v-deep .el-select {
  width: 100%;
}
.failed {
  margin-top: 10px;
  color: #e6a23c;
}
.success {
  margin-top: 10px;
  color: #67c23a;
}
</style>
