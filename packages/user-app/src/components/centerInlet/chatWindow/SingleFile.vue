<!--
 * @Description: 单文件上传组件，用于聊天窗口中的文件上传功能
 * @Author: 周梦如
 * @Date: 2024-05-23 15:55:43
-->
<template>
  <div>
    <!-- 文件上传组件 -->
    <el-upload
      :show-file-list="false"
      class="upload"
      :on-change="handleChange"
      :data="singleData"
      :accept="accept"
      action="/document/chat/file/add"
      :auto-upload="false"
    >
      <el-button
        type="primary"
        :disabled="transferStatus || disabled || uploadDisabled"
        ><i class="el-icon-upload"></i
      ></el-button>
    </el-upload>
  </div>
</template>
<script>
import { new_chat, uploadSingle } from "@shared/request/requestChat";
export default {
  name: "SingleFile",
  props: {
    transferStatus: {
      default: false,
      type: Boolean,
    },
    accept:{
      type:String,
      default:'.doc, .docx, .pdf, .txt, .xls, .xlsx, .csv, .ppt, .pptx'
    },
    uploadDisabled: {
      default: false,
      type: Boolean,
    },
  },
  data() {
    return {
      singleData: {
        conv_id: "",
        sys_code: this.$store.state.custom_mode,
      },
      singleFile: {},
      disabled: false,
      userAllowResourceGrades: [],
    };
  },
  watch: {
    /**
     * 传递singleFile的变化给父组件
     */
    singleFile: {
      handler(val) {
        this.$emit("change-single-file", val);
      },
    },
    deep: true,
  },
  methods: {
    /**
     * 获取上传列表
     * @param {*} file 文件
     * @param {*} fileList 文件列表
     */
    handleChange(file, fileList) {
      // if (!this.checkFileName(file)) {
      //   return false;
      // }
      
      // 检查文件大小
      if (!this.checkFileSize(file)) {
        return false;
      }
      
      if (file.status === "ready") {
        this.singleFile = file;
        this.disabled = true;
        this.preUploadCheck(file);
      }
    },
    /**
     * 新建会话
     * @param {*} file 上传文件
     */
     async preUploadCheck(file) {
      this.$bus.$emit("chatData", []);
      let res = await new_chat({
        chat_mode: this.$store.state.chat_mode,
        sys_code: this.$store.state.custom_mode,
        user_id: JSON.parse(localStorage.getItem("userInfo")).id,
      });
      if (res && res.data.success) {
        this.$store.commit("SAVE_ROLE_ID", res.data.data.role_id);
        this.$store.commit("SAVE_ID", res.data.data.conv_uid);
        // this.$store.commit("SAVE_CHAT_MODE", "chat_document");
      }
      if (!this.$store.state.id) {
        return;
      }
      this.handleUpload(file);
    },
    /**
     *上传文件、修改成功或失败后的文件状态
     * @param {*} file 单个文件
     * @param {*} index 当前file在this.singleList的序列号
     */
    handleUpload(file) {
      // 先问话
      uploadSingle(file, this.$store.state.id, this.$store.state.custom_mode, null, this.$store.state.chat_mode)  // ✅ 传递 chat_mode 用于区分上传接口
        .then((res) => {
          if (res.data && res.data.success) {
            file.status = "uploadSuccess";
            file = { ...file, ...res.data.data };
          } else {
            file.status = "uploadFail";
          }
          this.singleFile = { ...file };
        })
        .catch((error) => {
          file.status = "uploadFail";
          this.singleFile = { ...file };
        })
        .finally(() => {
          this.disabled = false;
        });
    },
    /**
     * 检查文件大小
     * @param {*} file 上传文件
     * @returns {boolean} 是否符合大小限制
     */
    checkFileSize(file) {
      const maxSize = window.project?.fileUpload?.maxSize || (50 * 1024 * 1024); // 默认50MB
      const maxSizeMB = window.project?.fileUpload?.maxSizeMB || 50; // 默认50MB
      
      if (file.size > maxSize) {
        this.$message.error(`文件大小不能超过 ${maxSizeMB}MB，当前文件大小为 ${(file.size / 1024 / 1024).toFixed(2)}MB，建议上传至知识库。`);
        return false;
      }
      return true;
    },
    /**
     *从文件名获取文件密级
     @param file
     @return 文件名多个密级中最高的一项
     */
    getFileName(file) {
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
     *过滤条件（密级）
     @params file 上传文件
     */
    checkFileName(file) {
      let fileName = this.getFileName(file);
      for (let i = 0; i < this.userAllowResourceGrades.length; i++) {
        if (fileName.includes(this.userAllowResourceGrades[i].text)) {
          return true;
        }
      }

      this.$message.error("无密级标识的文件不允许上传");
      return false;
    },
  },
};
</script>
<style lang="scss" scoped>
.el-button {
  width: 100% !important;
  margin: 0 !important;
}
::v-deep .el-upload {
  width: 100%;
}
::v-deep .upload .el-upload .el-button--small {
  background-color: rgb(255, 255, 255);
}
.progress {
  position: absolute;
  top: calc(50% - 1rem);
  border-radius: 0.25rem;
  left: 0;
  z-index: 0;
  display: inline-block;
  height: 62%;
  background: #1779fe;
  color: white;
}
.progress-text {
  position: relative;
  z-index: 99;
  color: rgb(51, 51, 51);
}
.is-disabled {
  color: #d2d7de !important;
  background-color: #f0f2f4 !important;
}
.upload .el-button--small:focus,
.upload .el-button--small:hover {
  background-color: rgb(255, 255, 255) !important;
  border-color: #888 !important;
}
</style>
