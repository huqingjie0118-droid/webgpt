<template>
  <base-dialog ref="dialog"
               :showFullscreen="false"
               showScreen
               title="文件详情"
               top="5vh"
               width="80%"
               @close="dialogClose"
               @fullScreen="fullScreen">
    <div id="dialog_content"
         class="dialog_content">
      <div v-if="openStatus"
           style="height: 100%;width: 100%">
        <review :file-desc="file"
                :showPDFFullScree="false"></review>
      </div>
      <div v-else
           style="height: 100%">
        <div :style="{ width: reviewStatus ? '50%' : '100%' }"
             style="height: 100%;float: left">
          <base-table :columns="columns"
                      :data="fileData"
                      :show-toolbar="false"
                      title="文件列表">
            <template slot="extendBtns"
                      slot-scope="scope">
              <!--v-if="bindAllowReview"-->
              <!--:disabled="!scope.row.secrecy"-->
              <!--:disabled="!scope.row.secrecy"-->
              <el-button :disabled="!scope.row.allowReview"
                         icon="el-icon-share"
                         title="文件预览 "
                         type="text"
                         @click="reviewFile(scope.row.id, scope.row.name)">预览
              </el-button>
              <!--v-if="bindAllowDownload"-->
              <!--:title="scope.row.secrecy ? '文件下载' : '暂无下载权限'"-->
              <!--:disabled="!scope.row.secrecy"-->
              <el-button :disabled="!scope.row.allowDownload"
                         :title="scope.row.allowDownload ? '文件下载' : '暂无下载权限'"
                         icon="el-icon-download"
                         type="text"
                         @click="fileDownLoad(scope.row.id, scope.row.name)">下载
              </el-button>
            </template>
          </base-table>
        </div>
        <div v-if="reviewStatus"
             :style="{ width: reviewStatus ? '50%' : '' }"
             style="height: 100%;float: left">
          <review v-if="reviewStatus"
                  ref="review"
                  :file-desc="file"></review>
        </div>
      </div>
    </div>
    <template slot="footer">
      <div class="base-dialog-footer">
        <el-button size="small"
                   @click="dialogClose">关闭</el-button>
      </div>
    </template>
  </base-dialog>
</template>

<script>
import { validatenull } from '@shared/utils/validate';
// import Review from '@/components/pages/KnowledgeMgr/Essential/Common/review';
import { getFileDetailById } from '@shared/api/FileService';
import {
  download,
  getResourceGradeInUserAllowSecrecyStatus,
  openByWindow,
} from '@shared/utils/util';
import Review from './review';

export default {
  name: 'CustomerFileView',
  components: { Review },
  data () {
    return {
      // 文件
      file: {},
      // 打开状态：true 默认打开列表；false：默认直接打开
      openStatus: true,
      // 文件类型
      fileMarks: ['pdf', 'doc', 'docx', 'ppt', 'pptx'],
      reviewStatus: false,
      columns: [
        {
          prop: 'name',
          label: '文件名称',
        },
      ],
      fileData: [],
      fileDescList: [],
    };
  },

  methods: {
    dialogClose () {
      this.$refs.dialog.destroy();
    },
    async open (val) {
      // TODO 权限控制暂时不加
      // let fileDataList = [];
      // for (const valItem of val) {
      //   // const results = await grades(valItem.id).then(data => {
      //   //   return data
      //   // }).catch(() => {
      //   //   return false
      //   // });
      //   // valItem.secrecy = results
      //   // fileDataList.push(valItem)
      // }
      this.fileDescList = val;
      if (!validatenull(this.fileDescList)) {
        if (this.fileDescList.length === 1) {
          this.file = await this.getFileDetailById(this.fileDescList[0].id);
          if (
            !getResourceGradeInUserAllowSecrecyStatus(this.file.filesecrecy)
          ) {
            return this.$message.warning('暂无预览权限');
          }
          if (['doc', 'docx'].includes(this.file.fileMark)) {
            this.openStatus = false;
            openByWindow(this.file);
          } else {
            this.openStatus = true;
            window.open(
              'http://' +
              window.location.host +
              '/#/review/' +
              this.fileDescList[0].id,
            );
            // this.$refs.dialog.open();
          }
        } else if (this.fileDescList.length > 1) {
          this.fileData = this.fileDescList;
          this.openStatus = false;
          this.reviewStatus = false;
          this.$refs.dialog.open();
        }
      } else {
        this.$message.error('暂无可预览的附件信息');
      }
    },
    async getFileDetailById (fileId) {
      let { username } = JSON.parse(localStorage.getItem('userInfo'));
      const results = await getFileDetailById(fileId, username)
        .then(({ data }) => {
          if (data.success) {
            return data.results;
          }
        });
      return results;
    },
    async reviewFile (id, name) {
      const file = await this.getFileDetailById(id);
      // if (['doc', 'docx'].includes(this.file.fileMark)) {
      //   this.reviewStatus = false;
      //   openByWindow(this.file);
      // } else {
      //   this.reviewStatus = true;
      // }
      if (!getResourceGradeInUserAllowSecrecyStatus(file.filesecrecy)) {
        this.$message.warning('暂无预览权限');
        return;
      }
      window.open('http://' + window.location.host + '/review/' + id);
    },
    async fileDownLoad (id, name) {
      const file = await this.getFileDetailById(id);
      if (!getResourceGradeInUserAllowSecrecyStatus(file.filesecrecy)) {
        this.$message.warning('暂无下载权限');
        return;
      }
      download(id, name);
    },
    fullScreen () {
      let element = document.getElementById('dialog_content');
      console.log('element', element);
      if (element.requestFullscreen) {
        element.requestFullscreen();
      } else if (element.mozRequestFullScreen) {
        element.mozRequestFullScreen(); // 火狐
      } else if (element.msRequestFullscreen) {
        element.msRequestFullscreen(); // ie浏览器
        document.getElementById('fullScreen').style.height =
          window.screen.height + 'px';
        document.getElementById('fullScreen').style.width =
          document.documentElement.clientWidth + 'px';
      } else if (element.webkitRequestFullscreen) {
        element.webkitRequestFullScreen(); // 谷歌浏览器
      }
    },
  },
};
</script>

<style lang="scss" scoped>
.main {
  height: 100%;
  width: 100%;
}
</style>
