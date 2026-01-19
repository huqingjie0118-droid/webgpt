<template>
  <div class="knowledgeListAdd">
    <!-- 联网检索按钮 -->
    <el-button
      icon="el-icon-search"
      @click="openDocSearch"
      :disabled="!p($route, 'add_knowledge')"
    >
      联网检索
    </el-button>
    
    <!-- 添加知识按钮 -->
    <el-button
      icon="el-icon-plus"
      @click="addKnowledgeList"
      :disabled="!p($route, 'add_knowledge')"
    >
      添加知识
    </el-button>
    
    <!-- 文档搜索组件 -->
    <doc-search ref="docSearch"></doc-search>
    
    <!-- 添加知识对话框 -->
    <el-dialog
      :visible.sync="addListDialogVisible"
      :fullscreen="active === 6"
      :before-close="uploadClose"
    >
      <div v-loading="loading" class="dialogContent">
        <!-- 对话框头部步骤指示 -->
        <div class="dialog-header">
          <div :class="active == 4 ? 'hightLight' : ''">1.上传知识文件</div>
          <div :class="active == 5 ? 'hightLight' : ''">2.选择数据处理方式</div>
          <div :class="active == 6 ? 'hightLight' : ''">3.文本分段与清洗</div>
        </div>
        
        <!-- 上传步骤内容 -->
        <div class="uploadStep">
          <!-- 文件上传组件 -->
          <knowledge-list-upload
            v-if="active == 4"
            :addListDialogVisible="addListDialogVisible"
            ref="fileUpload"
          ></knowledge-list-upload>
          
          <!-- 数据处理方式选择 -->
          <div v-if="active == 5" class="dataHandingMethod">
            <div
              v-for="(item, index) in disposal"
              :key="index"
              class="dataHanding"
            >
              <img :src="item.pic" alt="" class="picSvg" />
              <div>
                <h4>{{ item.name }}</h4>
                <p>
                  <span>{{ item.howToHandle }}</span>
                  <span>{{ item.range }}</span>
                </p>
              </div>
              <el-checkbox
                v-model="item.checkedValue"
                :disabled="index == 1 || index == 2"
              ></el-checkbox>
            </div>
          </div>

          <!-- 文本分段与清洗 -->
          <div v-if="active == 6" class="segmentation-config">
            <segmentation-config-panel
              ref="segmentationPanel"
              :config.sync="segmentationConfig"
              :doc-ids="docIdArray"
              :space-name="$route.query.name"
              :show-preview="true"
            />
          </div>
        </div>
        
        <!-- 对话框底部操作按钮 -->
        <div
          slot="footer"
          class="dialog-footer"
          style="display: flex; justify-content: flex-end; padding: 20px 10px"
        >
          <el-button v-if="active > 4" @click="preStep">上一步</el-button>
          <el-button v-if="active == 4" type="primary" @click="handleUpload"
            >上传文件</el-button
          >
          <el-button
            type="primary"
            @click="nextStep"
            :disabled="active == 4 && !isAllUploaded"
          >{{
            active == 4 ? "下一步" :
            active == 5 ? getStep5ButtonText() :
            "完 成"
          }}</el-button>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import KnowledgeListUpload from "@/components/centerInlet/knowledgeList/KnowledgeListUpload.vue";
import DocSearch from "@/components/common/DocSearch.vue";
import SegmentationConfigPanel from "@/components/common/SegmentationConfigPanel.vue";
import { myMixin } from "@shared/mixins/mixins";
import { knowledge_task_create } from "@shared/request/requestBase";

export default {
  name: "KnowledgeListAdd",
  components: {
    KnowledgeListUpload,
    DocSearch,
    SegmentationConfigPanel,
  },
  mixins: [myMixin],
  data() {
    return {
      addListDialogVisible: false,
      tabPosition: "left",
      active: 4,
      checkedArray: [],
      loading: false,
      isAllUploaded: false,
      props: {
        roleList: {
          type: Array,
          default: function () {
            return [];
          },
        },
      },
      disposal: [
        {
          name: "快速处理",
          pic: require("@/assets/knowledgeBase/huojian.svg"),
          howToHandle: "选择文本文件，直接将其按分段进行处理",
          range: "（适合各种包含大量图表的报告，处理速度快）",
          checkedValue: true,
          task_types: "Fast",
        },
        {
          name: "智能处理",
          pic: require("@/assets/knowledgeBase/zhaiyao.svg"),
          howToHandle: "选择文本文件，让大模型自动生成问答对",
          range: "（适合规章制度，设计规范等，处理速度较慢）",
          checkedValue: false,
          task_types: "QA",
        },
        {
          name: "智能摘要",
          pic: require("@/assets/knowledgeBase/zhaiyao.svg"),
          howToHandle: "选择文本文件，让大模型自动生成知识点",
          range: "（适合大多数文档，按段落提炼知识点，处理速度一般）",
          checkedValue: false,
          task_types: "Summary",
        },
        {
          name: "自定义处理",
          pic: require("@/assets/knowledgeBase/zhaiyao.svg"),
          howToHandle: "选择文本文件，自定义分段和清洗规则",
          range: "（适合需要精细控制分段处理的文档）",
          checkedValue: false,
          task_types: "Custom",
        },
      ],
      doc_ids: "",
      // 文本分段与清洗配置
      segmentationConfig: {
        document_mode: 'normal', // normal, hierarchical
        parent_context_mode: 'paragraph', // paragraph, fullText
        segmentation: {
          segment_identifier: '\n\n',
          max_segment_length: 1024,
          segment_overlap: 50
        },
        sub_segmentation: {
          segment_identifier: '\n',
          max_segment_length: 512
        },
        preprocessing_rules: {
          replace_consecutive_whitespace: true,
          remove_urls_and_emails: true
        }
      }
    };
  },
  computed: {
    // 计算文档ID数组（用于预览）
    docIdArray() {
      const tableData = this.$store.state.baselist.tableData;
      if (!tableData || tableData.length === 0) {
        return [];
      }

      const docIds = [];
      for (let i = 0; i < tableData.length; i++) {
        if (tableData[i].fileId) {
          let fileId = tableData[i].fileId;
          // 如果fileId是对象，尝试提取正确的ID字段
          if (typeof fileId === 'object' && fileId !== null) {
            fileId = fileId.id || fileId.file_id || fileId.doc_id || JSON.stringify(fileId);
          }
          // 确保fileId是字符串或数字
          if (fileId && (typeof fileId === 'string' || typeof fileId === 'number')) {
            docIds.push(String(fileId));
          }
        }
      }
      return docIds;
    },
  },
  watch: {
    // 监听处理方式选择变化
    'disposal': {
      handler(newDisposal) {
        // 确保只有一个选项被选中
        const checkedItems = newDisposal.filter(item => item.checkedValue);
        if (checkedItems.length > 1) {
          this.disposal.forEach(item => {
            if (item !== checkedItems[checkedItems.length - 1]) {
              item.checkedValue = false;
            }
          });
        }
      },
      deep: true
    }
  },
  methods: {
    // 获取第5步按钮文字
    getStep5ButtonText() {
      const selectedCustom = this.disposal.find(item => item.task_types === 'Custom' && item.checkedValue);
      return selectedCustom ? "下一步" : "完成";
    },
    addKnowledgeList() {
      console.log(
        'this.p(this.$route, "add_knowledge")',
        this.p(this.$route, "add_knowledge")
      );
      this.doc_ids = "";
      this.$store.commit(
        "baselist/SAVE_IDS",
        this.p(this.$route, "add_knowledge")
      );
      this.addListDialogVisible = true;
    },
    uploadClose() {
      this.getIds();
      this.active = 4;
      this.isAllUploaded = false;
      this.requestBase_knowledge_document_delete(this.$route.query.name, {
        doc_id: this.doc_ids,
      });
      this.$store.commit("baselist/SAVE_TABLEDATA", []);
      this.addListDialogVisible = false;
    },
    preStep() {
      if (this.active > 4) {
        this.active--;
      }
    },
    handleUpload() {
      this.loading = true; // 设置加载中状态
      this.$refs.fileUpload.uploadFilesInQueue().then(() => {
        this.loading = false;
        this.isAllUploaded = true;
      });
    },
    nextStep() {
      if (this.active == 4) {
        this.active = 5;
      } else if (this.active == 5) {
        // 检查是否选择了自定义处理
        const selectedCustom = this.disposal.find(item => item.task_types === 'Custom' && item.checkedValue);
        if (selectedCustom) {
          // 如果选择了自定义处理，直接跳转到第6步显示文本分段与清洗界面
          this.active = 6;
        } else {
          // 其他处理方式直接完成
          this.getIds();
          this.addListDialogVisible = false;
          this.active = 4;
          let that = this;
          this.checkedArray = [];
          this.disposal.map((item) => {
            if (item.checkedValue) {
              that.checkedArray.push(item.task_types);
            }
          });
          if (this.doc_ids && this.checkedArray) {
            this.requestBase_knowledge_task_create({
              doc_ids: this.doc_ids,
              task_types: this.checkedArray.join(","),
              segmentation_config: this.segmentationConfig
            });
          }
          this.$store.dispatch(
            "baselist/REQUESTBASE_KNOWLEDGE_DOCUMENT_LIST",
            this.p(this.$route, "query_all")
          );
        }
      } else if (this.active == 6) {
        this.getIds();
        this.addListDialogVisible = false;
        this.active = 4;
        let that = this;
        this.checkedArray = [];
        this.disposal.map((item) => {
          if (item.checkedValue) {
            that.checkedArray.push(item.task_types);
          }
        });
        if (this.doc_ids && this.checkedArray) {
          this.requestBase_knowledge_task_create({
            doc_ids: this.doc_ids,
            task_types: this.checkedArray.join(","),
            segmentation_config: this.segmentationConfig
          });
        }
        this.$store.dispatch(
          "baselist/REQUESTBASE_KNOWLEDGE_DOCUMENT_LIST",
          this.p(this.$route, "query_all")
        );
      }
    },
    // 打开文档搜索
    openDocSearch() {
      this.$refs.docSearch.open();
    },
    getIds() {
      let tableData = this.$store.state.baselist.tableData;
      let doc_id = [];
      for (let i = 0; i < tableData.length; i++) {
        if (tableData[i].fileId) {
          let fileId = tableData[i].fileId;
          // 如果fileId是对象，尝试提取正确的ID字段
          if (typeof fileId === 'object' && fileId !== null) {
            // 尝试常见的文件ID字段
            fileId = fileId.id || fileId.file_id || fileId.doc_id || JSON.stringify(fileId);
          }
          // 确保fileId是字符串或数字
          if (fileId && (typeof fileId === 'string' || typeof fileId === 'number')) {
            doc_id.push(String(fileId));
          }
        }
      }
      this.doc_ids = doc_id.join(",");
    },
    requestBase_knowledge_task_create(params) {
      knowledge_task_create(params).then((res) => {
        if (res.data.success) {
        }
      });
    }
  },
};
</script>
<style lang="scss" scoped>
.knowledgeListAdd {
  height: 100%;
  line-height: 100px;
  margin: 0 20px;
}
.knowledgeListAdd .el-icon-plus {
  transform: rotate(45deg) scale(0.70711);
  transform-origin: center;
}

.knowledgeListAdd > .el-button {
  height: 36px;
  border-radius: 6px;
}

.knowledgeListAdd .el-dialog {
  width: 700px;
  max-width: 90vw;
  line-height: 0px;
  border-radius: 10px;
}

.knowledgeListAdd .el-dialog.is-fullscreen {
  width: 100%;
  height: 100%;
  margin: 0;
  border-radius: 0;
}

.knowledgeListAdd .el-dialog__body {
  padding-bottom: 0px;
}

.knowledgeListAdd .uploadStep {
  margin: 0 auto;
}

.dialog-header {
  display: flex;
  flex-flow: row nowrap;
  justify-content: space-between;
  margin-bottom: 30px;
}

.dialog-header .hightLight {
  color: #38bdd0;
}

.dialog-header div {
  width: 300px;
  height: 40px;
  line-height: 40px;
  text-align: center;
  background-color: #f7f7f7;
  border-radius: 4px;
  @media screen and (max-width: 780px) {
    width: 250px;
  }
}

.uploadStep .dataHanding {
  display: flex;
  flex-flow: row nowrap;
  align-items: center;
  border: 1px solid #7f7f7f;
  border-radius: 4px;
  padding: 0px 20px 0px 10px;
  margin-bottom: 20px;
}

/* 图片和文字之间的间距 */
.uploadStep .dataHanding .picSvg {
  margin-right: 12px;
}

/* checkbox 推到最右边 */
.uploadStep .dataHanding .el-checkbox {
  margin-left: auto;
}

.dataHandingMethod > .dataHanding > div {
  // width: 570px;
  padding-left: 1px;
  line-height: 16px;
}

.dataHanding p span:nth-child(1) {
  font-size: 12px;
  line-height: 0.8;
  color: #808180;
}

.dataHanding p span:nth-child(2) {
  color: #1bacea;
}

.uploadStep .picSvg {
  width: 20px;
  height: 20px;
}

// 全屏模式样式
.knowledgeListAdd .el-dialog.is-fullscreen {
  .dialog-header div {
    width: 400px;
  }
}
</style>
