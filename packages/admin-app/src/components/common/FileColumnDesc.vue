<!--
 * @description: 附件字段
 * @author: 汪小龙
 * @date: 2020-10-21
 -->
<template>
  <div style="width: 100%">
    <div class="upload">
      <el-upload
        :disabled="disabled"
        :show-file-list="false"
        class="upload"
        :multiple="false"
        :http-request="upload"
        :action="''"
      >
        <el-button
          :style="columnDesc.style ? columnDesc.style : { color: '#2972ff' }"
          title="上传"
          size="small"
          icon="el-icon-plus"
          circle
        ></el-button>
      </el-upload>
    </div>
    <div class="tagarea">
      <el-tag
        class="tag"
        v-for="(file, index) in fileList"
        :key="index"
        size="small"
        :type="disabled ? 'gray' : ''"
        :closable="!disabled"
        @close="AttachRemove(fileList, file)"
      >
        <div
          @click="AttachPreview(file)"
          title="点击下载"
          style="text-decoration: underline; float: left"
        >
          <span>
            {{ file.name }}
          </span>
        </div>
      </el-tag>
    </div>
  </div>
</template>

<script>
import { uploadFile } from "@shared/api/FileService";
import { emitter } from "@shared/mixins/emitter";
import { fileDownload } from "@shared/utils/util";

export default {
  name: "FileColumnDesc",

  mixins: [emitter],
  props: {
    value: {
      type: String,
      default: () => "[]",
    },
    columnDesc: {
      type: Object,
      default: () => ({}),
    },
    disabled: {
      type: Boolean,
      default: false,
    },
    show: {
      type: Boolean,
      default: true,
    },

    handleMethods: { type: String, default: "" },
  },
  model: {
    prop: "value",
    vent: "change",
  },
  data() {
    return {
      src: "",
      numPages: 1,
      totalNumberPages: 1,

      files: [],
      file: {},
      loading: true,
      columns: [
        {
          label: "文件",
          prop: "filename",
        },
        {
          label: "上传人",
          prop: "uploadUserId",
        },
        {
          label: "上传时间",
          prop: "uploadDate",
        },
        {
          label: "备注",
          prop: "fileDescription",
        },
      ],

      fileList: [],
      bindColumnDesc: {},
      multiple: false,
      fileMarks: ["xls", "xlsx"],
      fileId: "",
      allResource: [],
      allColumns: [],
    };
  },

  inject: ["functionalButton"],
  methods: {
    async AttachRemove(fileList, file) {},
    async AttachPreview(file) {
      // ✅ 使用共享的 fileDownload 函数替代硬编码路径
      fileDownload(file.id, file.name);
    },
    upload(params) {
      const formData = new FormData();
      formData.append("file", params.file);
      formData.append("fileType", "file");
      uploadFile(formData).then(({ data }) => {
        this.value = data.results.id + "," + data.results.filename;
        this.$emit("change", data.results.id + "," + data.results.filename);
      });
    },
  },
};
</script>

<style scoped lang="scss">
.upload {
  /*width: 15%;*/
  display: inline-block;
  vertical-align: middle;
  //margin-left: -22px;
}

.tagarea {
  text-align: left;
  display: inline-block;
  vertical-align: middle;
  max-width: calc(100% - 102px);
  height: 100%;
  white-space: nowrap;
  overflow-x: auto;

  ::v-deep .el-tag {
    margin-left: 8px;
    cursor: pointer;
  }

  /*width:80%;*/
}

.tag {
  height: 100%;
  vertical-align: middle;

  &:hover {
    cursor: pointer;
    background-color: #e3ebf5;
  }
}

.excel-preview-wrapper {
  width: 100%;
  height: 100%;
}

.excel {
  width: 100%;
  height: 100%;

  /*margin-left: 32px;*/
  .excel-wrapper {
    width: 100%;
    height: 100%;
    overflow: auto;
  }
}

.file_content {
  width: 100%;
  height: 100%;
  border: 1px solid $color-border;
  border-radius: $border-radius-small;
  box-shadow: $box-shadow-base;
  overflow: auto;
  text-align: center;
}
</style>
