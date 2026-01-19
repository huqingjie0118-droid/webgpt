<!--
 * @Description: 工具添加组件，用于添加或编辑工具信息
 * @Author: 周梦如
 * @Date: 2024-06-07 17:28:39
-->
<template>
  <div class="knowledge-list-add">
    <!-- 添加工具按钮 -->
    <el-button @click="open">
      <i class="el-icon-plus"></i>
      <span>添加工具</span>
    </el-button>
    
    <!-- 添加工具对话框 -->
    <el-dialog
      :visible.sync="addToolsVisible"
      width="30%"
      :before-close="close"
    >
      <!-- 工具信息表单 -->
      <el-form
        :model="addForm"
        :rules="addRules"
        ref="ruleForm"
        label-width="100px"
        class="add"
      >
        <!-- 工具名称和系统名称 -->
        <el-form-item class="add-name">
          <div class="add-name">
            <el-col :span="11">
              <el-form-item label="工具名称" prop="name">
                <el-input v-model="addForm.name"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="11">
              <el-form-item label="系统名称" prop="system_name">
                <el-input v-model="addForm.system_name"></el-input>
              </el-form-item>
            </el-col>
          </div>
        </el-form-item>
        
        <!-- URL地址 -->
        <el-form-item label="URL" prop="url">
          <el-input
            v-model="addForm.url"
            placeholder="格式：https://XXXXX或http://XXXXX"
          ></el-input>
        </el-form-item>
        
        <!-- 相关参数（暂时隐藏） -->
        <el-form-item label="相关参数" prop="parameter" v-if="false">
          <el-input
            v-model="addForm.parameter"
            placeholder='参数格式：{"name":"username", "value": "lq" }，请使用英文标点符号'
          ></el-input>
        </el-form-item>
        
        <!-- 工具描述 -->
        <el-form-item label="工具描述" prop="desc">
          <el-input type="textarea" v-model="addForm.desc"></el-input>
        </el-form-item>
        
        <!-- 对话框操作按钮 -->
        <el-form-item class="add-operate">
          <el-button @click="close">取消</el-button>
          <el-button type="primary" @click="submit">确认</el-button>
        </el-form-item>
      </el-form>
    </el-dialog>
  </div>
</template>

<script>
import { tools_add, tools_edit } from "@shared/request/requestTools";
export default {
  name: "ToolsListAdd",
  data() {
    return {
      addToolsVisible: false,
      addForm: {
        name: "",
        system_name: "",
        url: "",
        parameter: "",
        desc: "",
        post_args: {},
      },
      doc_ids: "",
      fileList: [],
      addRules: {
        name: [
          { required: true, message: "内容不能为空", trigger: "change" },
          { max: 100, message: "最大长度为100位字符", trigger: "change" },
        ],
        desc: [
          { required: true, message: "内容不能为空", trigger: "change" },
        ],
        system_name: [
          { required: true, message: "内容不能为空", trigger: "change" },
          // {
          //   pattern: /^(?!\d|_)[\w]*$/,
          //   message:
          //     "请输入系统名称,可以由字母、数字、下划线构成，但不能以数字和下划线开头",
          //   trigger: "change",
          // },
          { max: 100, message: "最大长度为100位字符", trigger: "change" },
        ],
        url: [
          { required: true, message: "内容不能为空", trigger: "change" },
          {
            pattern: /^https?:\/\/[^\s/$.?#].[^\s]*$/,
            message: "格式不正确",
            trigger: "change",
          },
        ],
        parameter: [{ validator: this.validateParameter, trigger: "change" }],
      },
    };
  },
  methods: {
    validateParameter(rule, value, callback) {
      try {
        if (value) {
          value = value.trim();
        } else {
          callback();
        }
        if (value.startsWith("{") && value.endsWith("}")) {
          let valueObj = value.replaceAll("'", '"');
          valueObj = JSON.parse(valueObj);
          if (Object.prototype.toString.call(valueObj) === "[object Object]") {
            callback();
          } else {
            callback(new Error("格式不正确"));
          }
        } else {
          callback(new Error("格式不正确"));
        }
      } catch (error) {
        callback(new Error("格式不正确"));
      }
    },
    /**
     * 关闭弹框
     */
    close() {
      this.$refs.ruleForm.resetFields();
      this.addForm = {
        name: "",
        system_name: "",
        url: "",
        parameter: "",
        desc: "",
        post_args: {},
      };
      this.addToolsVisible = false;
    },
    /**
     * 打开弹框
     */
    open() {
      this.addToolsVisible = true;
    },
    /**
     * 表单提交
     */
    submit() {
      this.$refs.ruleForm.validate((valid) => {
        if (valid) {
          let addForm = JSON.parse(JSON.stringify(this.addForm));
          addForm.tool_space_id = parseInt(this.$route.query.id);
          if (addForm.parameter) {
            addForm.parameter = [
              JSON.parse(addForm.parameter.replaceAll("'", '"')),
            ];
          } else {
            addForm.parameter = [];
          }
          addForm.post_args = {};
          addForm.id
            ? this.requestBase_tools_edit(addForm)
            : this.requestBase_tools_add(addForm);
        }
      });
    },
    addKnowledgeList() {
      this.doc_ids = "";
      this.addToolsVisible = true;
    },
    getIds() {
      let tableData = this.$store.state.baselist.tableData;
      let doc_id = [];
      for (let i = 0; i < tableData.length; i++) {
        if (tableData[i].fileId) {
          doc_id.push(tableData[i].fileId);
          this.doc_ids = doc_id.join(",");
        }
      }
    },
    requestBase_tools_add(params) {
      tools_add(params).then((res) => {
        if (res.data.success) {
          this.$message.success("添加成功");
          this.close();
          this.$emit("request-tools-list");
        } else {
          this.$message.error("添加失败");
        }
      });
    },
    requestBase_tools_edit(params) {
      tools_edit(params).then((res) => {
        if (res.data.success) {
          this.$message.success("添加成功");
          this.close();
          this.$emit("request-tools-list");
        } else {
          this.$message.error("添加失败");
        }
      });
    },
    /**
     * 修改
     */
    edit(row) {
      this.addForm = Object.assign({}, this.addForm, row);
      this.addForm.parameter = "";
      this.open();
    },
  },
};
</script>
<style lang="scss" scoped>
.knowledge-list-add {
  height: 100%;
  line-height: 100px;
}
.knowledge-list-add .el-icon-plus {
  transform: rotate(45deg) scale(0.70711);
  transform-origin: center;
}

.knowledge-list-add > .el-button {
  height: 36px;
  color: #6588b3;
  border-radius: 6px;
}

::v-deep.knowledge-list-add .el-dialog {
  width: 700px !important;
  line-height: 0px;
  border-radius: 10px;
  @media screen and (max-width: 780px) {
    width: 600px !important;
  }
}

::v-deep.knowledge-list-add .el-dialog__body {
  padding-bottom: 0px;
}
.el-form.add {
  padding-bottom: 20px;
  .add-operate {
    display: flex;
    flex-direction: row;
    flex-wrap: nowrap;
    justify-content: flex-end;
    align-items: center;
  }
}
.add-name {
  width: 660px;
  display: flex;
  flex-direction: row;
  flex-wrap: nowrap;
  align-items: center;
  justify-content: space-between;
}
::v-deep.add-name .el-form-item__content {
  margin-left: 0px !important;
  margin-bottom: -16px;
  display: flex;
  flex-wrap: nowrap;
  flex-direction: column;
  justify-content: space-between;
}
</style>
