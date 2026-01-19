<!-- 
  Name：knowledgeListUpload
  Desc：知识文件上传组件，支持拖拽上传和批量操作
  Author:
 -->
<template>
  <div class="knowledgeListUpload">
    <!-- 权限设置区域 -->
    <knowledge-list-area
      :disabled="this.doc_id.length > 0 ? true : false"
      :roleSelectValue="roleSelectValue"
      :roleList="roleList"
      :isclear="true"
      @roleValue="roleValue"
    ></knowledge-list-area>

    <!-- 文件上传区域 -->
    <el-upload
      class="knowledge-file-uploader"
      :headers="headers"
      accept=".markdown, .md, .doc, .docx, .pdf, .txt, .xls, .xlsx, .csv, .ppt, .pptx,"
      :action="uploadUrl"
      :data="actionData"
      :name="uploadId"
      multiple
      drag
      :show-file-list="false"
      :on-change="handleFileChange"
      :auto-upload="false"
      :file-list="fileList"
    >
      <i class="el-icon-upload"></i>
      <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
    </el-upload>
    
    <!-- 上传文件列表表格 -->
    <el-table
      ref="uploadTable"
      v-if="tableData && tableData.length"
      :data="tableData"
      style="width: 100%"
      max-height="250"
      border
      size="mini"
      :header-cell-style="{
        'text-align': 'center',
        background: 'rgb(243 245 248)',
      }"
      :row-style="{ height: '0' }"
      :cell-style="{ padding: '3px' }"
      @selection-change="toUpdataView"
    >
      <!-- 多选列 -->
      <el-table-column type="selection" align="center"> </el-table-column>
      
      <!-- 序号列 -->
      <el-table-column label="序号" width="70" align="center" type="index">
      </el-table-column>
      
      <!-- 文件标题列 -->
      <el-table-column prop="title" label="文件标题" align="left">
      </el-table-column>
      
      <!-- 可见范围列 -->
      <el-table-column prop="review_role" label="可见范围" align="center">
        <template slot-scope="scope">{{
          scope.row.review_role == "" ? "所有人可见" : scope.row.review_role
        }}</template>
      </el-table-column>
      
      <!-- 密级列 -->
      <el-table-column prop="secrecy" label="密级" width="150" align="center">
        <template slot-scope="scope">
          <el-select v-model="scope.row.secrecy" placeholder="请选择">
            <el-option
              v-for="(value, key) in gradeList"
              :key="key"
              :label="value"
              :value="key"
            >
            </el-option>
          </el-select>
        </template>
      </el-table-column>
      
      <!-- 状态列 -->
      <el-table-column prop="status" label="状态" width="100" align="center">
        <template slot-scope="scope">
          <div class="uploadStatus">
            <P :class="`active${scope.row.status}`"></P>
            <i
              class="el-icon-question"
              v-if="scope.row.status == 3"
              :title="scope.row.err_msg"
            ></i>
            <div class="knowledge-state">
              {{
                scope.row.status == 1
                  ? "进行中"
                  : scope.row.status == 2
                  ? "已完成"
                  : scope.row.status == 3
                  ? "失败"
                  : ""
              }}
            </div>
          </div>
        </template>
      </el-table-column>
      
      <!-- 操作列 -->
      <el-table-column prop="operate" label="操作" width="90">
        <template slot slot-scope="scope">
          <el-popconfirm
            title="确定删除吗？"
            @confirm="deleteRow(scope.$index, scope.row)"
          >
            <div class="deleteButton" slot="reference">
              <i class="el-icon-delete"></i>
              <el-link type="primary" :underline="false">删除</el-link>
            </div>
          </el-popconfirm>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script>
import KnowledgeListArea from "@/components/centerInlet/knowledgeList/knowledgeListArea.vue";
import { myMixin } from "@shared/mixins/mixins";
import request from "@shared/request/request";  // ✅ 导入配置好 JWT 的 axios 实例
export default {
  mixins: [myMixin],
  components: {
    KnowledgeListArea,
  },
  props: {
    addListDialogVisible: {
      type: Boolean,
      default: false,
    },
    origin: {
      type: String,
      default: "",
    },
  },
  name: "KnowledgeListUpload",
  data() {
    return {
      headers: {
        "Access-Control-Allow-Origin": 1,
      },
      userAllowResourceGrades: [],
      actionData: {
        doc_name: "",
        doc_file: "",
        doc_type: "DOCUMENT",
        review_role: "",
        secrecy: "",
        // ✅ 安全修复: 移除 owner, user_full_name, userInfo
        // 用户信息现在由后端从 JWT token 自动获取
      },
      // tableData中的status有三种状态，1正在上传,2上传成功，3上传失败
      tableData: [],
      roleList: [],
      doc_id: [],
      dialogVisibleSelect: false,
      roleSelectValue: [],
      // 是否正在上传
      isUploading: false,
      // 上传队列
      uploadQueue: [],
      fileList: [],
      gradeList: "",
      maxConcurrentUploads: 10,
      maxFileLength: 0,
      uploadId: Math.random().toString(36).substr(2).toLocaleUpperCase(),
    };
  },
  watch: {
    addListDialogVisible: {
      handler(newVal, oldVal) {
        if (newVal) {
          this.tableData = this.$store.state.baselist.tableData;
        } else {
          this.doc_id = [];
          this.tableData = [];
          this.$store.commit("baselist/SAVE_TABLEDATA", this.tableData);
        }
      },
      immediate: true,
    },
    uploadQueue: {
      deep: true,
      handler() {
        if (this.uploadQueue.length == 0) {
          this.maxFileLength = 0;
        }
      },
    },
  },
  computed: {
    uploadUrl() {
      return `/knowledge/${this.$route.query.name}/document/upload`;
    },
  },
  created() {
    this.gradeList = JSON.parse(localStorage.getItem("AllResourceGrade"));
    this.tableData = this.$store.state.baselist.tableData;
    this.roleList = JSON.parse(localStorage.getItem("roleList"));
  },
  methods: {
    /**
     * 当选择项发生变化时，获取fileid的数组
     * @param {Array} val - 表格选中项数组
     */
    toUpdataView(val) {
      this.doc_id = [];
      for (let i = 0; i < val.length; i++) {
        if (val[i].fileId) {
          this.doc_id.push(val[i].fileId);
        }
      }
    },
    /**
     * 获取子组件传的可见范围，发送请求修改可见范围
     * @param {string} val 可见范围
     */
    roleValue(val) {
      if (this.doc_id.length > 0) {
        let params = { doc_id: this.doc_id.join(","), review_role: val };
        this.requestBase_knowledge_space_update(this.$route.query.name, params);
        this.$refs.uploadTable.clearSelection();
      }
    },
    /**
     * 删除表格行数据。
     * @param {number} indexs - 需要删除的行的索引。
     * @param {object} rows - 索引对应的row。
     */
    deleteRow(indexs, rows) {
      if (rows.fileId) {
        this.requestBase_knowledge_document_delete(this.$route.query.name, {
          doc_id: rows.fileId,
        });
      }
      this.tableData.splice(indexs, 1);
      this.$store.commit("baselist/SAVE_TABLEDATA", this.tableData);
    },
    /**
     * 处理文件上传成功的逻辑
     * @param {Object} file 上传的文件对象
     */
    successfile(res, file) {
      if (file.response.success) {
        this.$message.success("上传成功");
        this.tableData.map((item) => {
          if (item.title == file.name && item.status == 1) {
            let fileId = file.response.data;
            // 如果返回的data是对象，尝试提取正确的文件ID
            if (typeof fileId === 'object' && fileId !== null) {
              fileId = fileId.id || fileId.file_id || fileId.doc_id || JSON.stringify(fileId);
            }
            Object.assign(item, { status: 2, fileId: String(fileId) });
          }
        });
        this.$store.commit("baselist/SAVE_TABLEDATA", this.tableData);
      } else {
        this.tableData.map((item) => {
          if (item.title == file.name && item.status == 1) {
            Object.assign(item, {
              status: 3,
              err_msg: file.response.err_msg,
            });
          }
        });
        this.$store.commit("baselist/SAVE_TABLEDATA", this.tableData);
      }
    },
    /**
     * 处理文件上传失败的逻辑
     * @param {string} error 文件的错误信息
     * @param {Object} file 上传的文件对象
     */
    errorfile(error, file, fileList) {
      this.tableData.map((item) => {
        if (item.title == file.name && item.status == 1) {
          Object.assign(item, { status: 3, err_msg: error });
        }
      });
    },
    /**
     *获取文件名中的最大密级
     * @param {Object} file - 文件对象。
     * @returns {string} fileName - 文件名中的密级数组。
     */
    getFileName(file) {
      this.tableData = this.$store.state.baselist.tableData;
      this.actionData.doc_name = file.name;
      this.actionData.doc_file = file;
      this.userAllowResourceGrades = JSON.parse(
        localStorage.getItem("userAllowResourceGrades")
      );
      let fileName = file.name.match(
        /\（(.+?)\）|\（(.+?)\)|\((.+?)\）|\((.+?)\)/g
      );
      if (fileName) {
        fileName = fileName.map((item) => {
          return item.replace(/\s+/g, "").replace(/\(|\)|（|）/g, "");
        });
        fileName.sort((a, b) => {
          const aIndex = this.userAllowResourceGrades.findIndex(
            (item) => item.text === a
          );
          const bIndex = this.userAllowResourceGrades.findIndex(
            (item) => item.text === b
          );
          return aIndex - bIndex;
        });
        return fileName[fileName.length - 1];
      } else {
        return "";
      }
    },
    /**
     *给文件添加密级，给table添加数据
     * @param {Object} file - 待上传的文件对象。
     */
    beforeFile(file) {
      let fileName = this.getFileName(file);
      let secrecy = "";

      // 调试日志：显示从文件名提取的密级标识
      console.log(`文件名: ${file.name}`);
      console.log(`提取的密级标识: "${fileName}"`);
      console.log('可用密级列表:', this.userAllowResourceGrades);

      // 修复：使用精确匹配而不是包含匹配
      for (let i = 0; i < this.userAllowResourceGrades.length; i++) {
        if (fileName === this.userAllowResourceGrades[i].text) {
          secrecy = this.userAllowResourceGrades[i].code;
          console.log(`✅ 匹配成功: "${fileName}" -> ${secrecy} (${this.userAllowResourceGrades[i].text})`);
          break;
        }
      }

      if (!secrecy && this.gradeList) {
        // 如果没有密级标识，默认设置为第一个密级选项
        secrecy = Object.keys(this.gradeList)[0];
        console.log(`⚠️ 未匹配到密级，使用默认值: ${secrecy} (${this.gradeList[secrecy]})`);
      }

      let params = {
        title: file.name,
        secrecy: secrecy,
        status: "1",
        review_role: "",
      };

      file.secrecy = secrecy;
      this.tableData.push(params);
      this.$store.commit("baselist/SAVE_TABLEDATA", this.tableData);
    },

    /**
     * 处理文件上传队列的逻辑
     * @param {Object} file - 待上传的文件对象。
     * @param {Object[]} files - 待上传的文件队列。
     */
    handleFileChange(file, files) {
      this.fileList = files;

      let length = this.fileList.length;
      this.maxFileLength = Math.max(length, this.maxFileLength);

      setTimeout(() => {
        // 当上传队列长度不发生变化时，再进行下边的逻辑
        if (length !== this.maxFileLength) {
          return;
        }
        // 遍历上传队列，执行beforeFile和uploadFile方法
        this.fileList.forEach((item) => {
          // 检查 tableData 中是否已存在同名文件
          const isDuplicate = this.tableData.some(
            (dataItem) => dataItem.title === item.name
          );
          if (!isDuplicate) {
            this.beforeFile(item);
            this.uploadQueue.push(item);
          }
        });
      }, 100);
    },
    /**
     * 文件上传队列，不限制超过maxConcurrentUploads个文件同时上传
     */
    async uploadFilesInQueue() {
      const fileCount = Math.min(
        this.maxConcurrentUploads,
        this.uploadQueue.length
      );
      const uploadFileList = this.uploadQueue.splice(0, fileCount);
      const uploadThreads = uploadFileList.map((item) => {
        return this.uploadFile(item);
      });

      await Promise.all(uploadThreads);

      if (this.uploadQueue.length > 0) {
        this.uploadFilesInQueue();
      }
    },
    /**
     * 上传文件
     * @param {object} file 文件对象
     */
    async uploadFile(file) {
      return new Promise((resolve, reject) => {
        const formData = new FormData();
        formData.append("file", file.raw);
        formData.append("doc_file", file.raw);
        formData.append("doc_name", file.name);
        let secrecyValue = "";
        for (let item of this.tableData) {
          if (item.title === file.name) {
            secrecyValue = item.secrecy;
            break;
          }
        }
        formData.append("secrecy", secrecyValue);

        formData.append("doc_type", this.actionData.doc_type);
        formData.append("review_role", this.actionData.review_role || "-2");  // ✅ 添加 review_role 参数

        // ✅ 安全修复: 不再传递 owner, user_full_name, userInfo
        // JWT token 会在 axios 拦截器中自动添加到请求头
        // 后端从 JWT token 中提取真实用户信息，防止身份伪造

        // ✅ 对于 FormData，让浏览器自动设置 Content-Type
        // 不要手动设置 headers，否则会干扰 multipart/form-data 的边界
        // ✅ 使用配置好 JWT 拦截器的 request 实例
        request
          .post(this.uploadUrl, formData)
          .then(({ data }) => {
            file.response = data;
            if (data.success === true) {
              this.successfile(null, file);
            } else {
              this.errorfile(data.err_msg, file);
            }
            resolve();
          })
          .catch((e) => {
            // console.log("e", e);
            this.errorfile(e, file);
            resolve();
          })
          .finally(() => {
            const index = this.fileList.findIndex(
              (item) => (item.uid = file.uid)
            );
            if (index > -1) {
              this.fileList.splice(index, 1);
              // console.log("上传了.......");
            }
          });
      });
    },
  },
};
</script>
<style lang="scss" scoped>
// 文件上传拖拽区域 - 响应式设计
// 关键：必须同时设置 .el-upload 和 .el-upload-dragger 的宽度
::v-deep .el-upload {
  width: 100%;

  // 平板设备（小于 1024px）
  @media screen and (max-width: 1024px) {
    max-width: 560px;
  }

  // 手机设备（小于 768px）
  @media screen and (max-width: 768px) {
    max-width: 100%;
  }
}

::v-deep .el-upload-dragger {
  width: 100%;
  height: 100px;

  // 小屏手机（小于 480px）
  @media screen and (max-width: 480px) {
    height: 120px;
  }
}

::v-deep .el-checkbox {
  margin-right: 0px;
}

.el-upload__text {
  margin-top: 10px;
  font-size: 14px;

  // 小屏设备调整字体大小
  @media screen and (max-width: 480px) {
    font-size: 12px;
  }
}

::v-deep .el-upload-dragger .el-icon-upload {
  margin: 13px 0 0 0;
  font-size: 67px;

  // 小屏设备调整图标大小
  @media screen and (max-width: 480px) {
    font-size: 50px;
    margin: 20px 0 0 0;
  }
}

.knowledgeListUpload .uploadStatus {
  display: flex;
  flex-flow: row nowrap;
  justify-content: center;
  align-items: center;
}

.active1,
.active2,
.active3 {
  width: 10px;
  height: 10px;
  border-radius: 50%;
}

.active1 {
  background-color: #f8e51b;
  margin-right: 6px;
}

.active2 {
  background-color: green;
  margin-right: 6px;
}

.active3 {
  background-color: red;
  margin-right: 18px;
}

i.el-icon-question {
  font-size: 10px;
  color: #b3b3b0;
  position: absolute;
  right: 14px;
  top: 12px;
  cursor: pointer;
}

// 优化后的上传区域样式
.knowledge-file-uploader {
  margin: 26px 0;
  width: 100%;

  // 小屏设备调整外边距
  @media screen and (max-width: 768px) {
    margin: 20px 0;
  }

  @media screen and (max-width: 480px) {
    margin: 16px 0;
  }
}

.deleteButton i {
  color: #66b1ff;
  font-size: 14px;
  vertical-align: middle;
  display: inline-block;
  margin-right: 6px;
}

::v-deep .deleteButton .el-link {
  vertical-align: middle;
  font-size: 14px;
}
</style>
