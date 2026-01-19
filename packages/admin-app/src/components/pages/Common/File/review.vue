<template>
  <div v-loading="loading"
       :element-loading-text="loadingText"
       class="file_content"
       element-loading-background="#fff"
       element-loading-spinner="el-icon-loading">
    <div v-infinite-scroll="showMore"
         style="width: 100%;height: 100%">
      <div v-if="['pdf', 'doc', 'docx', 'ppt', 'pptx'].includes(file.fileMark)"
           style="height:100%">
        <pdf-reader :showFullScree="showPDFFullScree"
                    :file="file"
                    :fileId="fileId"
                    showAll="true"
                    style="width: 100%;height:100%" />
      </div>
      <div v-else-if="['xls', 'xlsx'].includes(file.fileMark)"
           :id="luckySheetPreviewId"
           class="excel"></div>
      <el-image v-else-if="['jpg', 'png', 'jpeg', 'bmp', 'gif'].includes(file.fileMark)"
                id="image"
                :src="fileUrl" />
    </div>
  </div>
</template>

<script>
import { validatenull } from '@shared/utils/validate';
// import LuckyExcel from '@@/libs/luckyexcel/luckyexcel.umd.js';
import { preview } from '@shared/api/FileService';
import LuckyExcel from 'luckyexcel';

export default {
  name: 'review',
  computed: {
    luckySheetPreviewId () {
      return 'luckySheetPreviewId' + new Date().getMilliseconds();
    },
  },
  props: {
    fileDesc: {
      type: Object,
      default: () => {
        return {};
      },
    },
    showPDFFullScree: {
      type: Boolean,
      default: () => true,
    },
  },
  watch: {
    fileDesc: {
      handler (val) {
        this.file = val;
        this.initFileInfo(val);
      },
      deep: true,
      immediate: true,
    },
  },
  data () {
    return {
      bindShowPDFFullScree: true,
      fileUrl: '',
      fileId: '',
      file: '',
      loading: false,
      loadingText: '数据准备中,请稍等...',
      numPages: 1,
      totalNumberPages: 1,
    };
  },
  methods: {
    showMore () {
      if (this.numPages < this.totalNumberPages) {
        this.numPages += 1;
      }
    },
    initFileInfo (file) {
      if (validatenull(file)) {
        this.loading = false;
        return;
      }
      if (['pdf', 'doc', 'docx', 'ppt', 'pptx'].includes(file.fileMark)) {
        if (file.converState === '1') {
          this.fileId = file.id;
          this.loading = false;
        } else if (file.converState === '0') {
          this.$message.error('数据转换中,请稍后再试');
        }
      } else if (['xls', 'xlsx'].includes(file.fileMark)) {
        this.initSheet(file.id, this.luckySheetPreviewId);
      } else if (['jpg', 'png', 'jpeg', 'jpg', 'gif'].includes(file.fileMark)) {
        preview(file.id).then(res => {
          if (res.data.size > 0) {
            this.fileUrl = window.URL.createObjectURL(
              new File([res.data], '文件名称'),
            );
          }
        });
      } else {
        window.openFileByDefaultWay(file.id + '');
      }
    },

    initSheet (fileId, container) {
      if (validatenull(fileId) || validatenull(container)) {
        this.loading = false;
        this.$message.error('数据加载失败');
      }
      // ✅ 修复：使用正确的预览接口路径
      let value = `/api/fileService/download?file_id=${fileId}&preview=true`;
      this.$nextTick(() => {
        LuckyExcel.transformExcelToLuckyByUrl(
          value,
          '',
          (exportJson, luckysheetfile) => {
            if (exportJson.sheets === null || exportJson.sheets.length === 0) {
              this.loadingText = '读取excel文件失败，暂不支持xls类型文件';
              return;
            }
            this.loading = false;
            window.luckysheet.destroy();

            window.luckysheet.create({
              container: container, // luckysheet is the container id
              showinfobar: false,
              showtoolbar: false,
              enableAddRow: false,
              enableAddBackTop: false,
              showsheetbar: true, // 默认就是true，可以不设置
              showsheetbarConfig: {
                add: false,
              },
              lang: 'zh',
              data: exportJson.sheets,
              title: exportJson.info.name,
              userInfo: exportJson.info.name.creator,
            });
          },
        );
      });
    },
  },
};
</script>

<style lang="scss" scoped>
.file_content {
  width: 100%;
  height: 100%;
  border: 1px solid $color-border;
  border-radius: $border-radius-small;
  box-shadow: $box-shadow-base;
  overflow: auto;
  text-align: center;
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

.mask {
  width: 100%;
  height: 35px;
  z-index: 9999;
  filter: alpha(opacity=0);
  //opacity: 0;
  background: #ffffff;
}
</style>
