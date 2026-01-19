<!--
 * @Description: 工具批量导入组件，用于通过Excel文件批量导入工具
 * @Author: 周梦如
 * @Date: 2024-06-07 17:21:24
-->
<template>
  <!-- 批量导入上传组件 -->
  <el-upload
    action="/tool/batch/add"
    :show-file-list="false"
    :data="uploadData"
    accept=".xlsx, .xls"
    :on-success="handleSuccess"
  >
    <el-button>
      <i class="el-icon-setting"></i>
      <span>批量导入</span>
    </el-button>
  </el-upload>
</template>

<script>
export default {
  name: "ToolsListImport",
  data () {
    return {
      uploadData: {
        tool_space_id: this.$route.query.id,
        // ✅ 安全修复：移除 user_info 传递
        // 用户身份由后端从 JWT token 自动获取，防止身份伪造和信息泄露
      },
    };
  },

  methods: {
    handleSuccess(response, file, fileList) {
      this.$emit('to-refresh')
    },
  },
};
</script>
<style lang="scss" scoped></style>
