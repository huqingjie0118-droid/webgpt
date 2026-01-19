<template>
  <div class="main">
    <avue-form v-model="form"
               :option="{
        ...json,
        disabled: true,
        detail: true,
      }">
      <template slot="filesize"
                slot-scope="{ value }">
        <span>{{ value | formatSize() }}</span>
      </template>
      <template slot="id"
                slot-scope="{ value }">
        <span>
          <el-button size="medium"
                     type="text"
                     @click="download">下载</el-button>
          <el-button size="medium"
                     type="text"
                     @click="review">预览</el-button>
        </span>
      </template>
    </avue-form>
    <CustomerFileView ref="customerFileView"></CustomerFileView>
  </div>
</template>

<script>
import { getFileBase } from '@shared/api/FileService';
import CustomerFileView from '@/components/pages/Common/File/CustomerFileView';
import { fileDownload } from '@shared/utils/util';

export default {
  name: 'FileDetailComponent',
  components: {
    CustomerFileView,
  },
  data () {
    return {
      json: {
        column: [],
        labelPosition: 'right',
        labelSuffix: ':',
        labelWidth: 116,
        gutter: 0,
        menuBtn: false,
        submitBtn: true,
        submitText: '提交',
        emptyBtn: true,
        emptyText: '清空',
        menuPosition: 'center',
        group: [
          {
            label: '附件详情',
            prop: '',
            arrow: false,
            collapse: true,
            display: true,
            column: [
              {
                type: 'input',
                label: '文件名称',
                dataType: 'string',
                span: 12,
                display: true,
                value: null,
                required: false,
                prop: 'filename',
              },
              {
                type: 'input',
                label: '文件类型',
                dataType: 'string',
                span: 12,
                display: true,
                value: null,
                required: false,
                prop: 'fileMark',
              },
              // {
              //   type: 'input',
              //   label: '文件密级',
              //   dataType: 'string',
              //   span: 12,
              //   display: true,
              //   value: null,
              //   required: false,
              //   prop: 'filesecrecy',
              // },
              {
                type: 'input',
                label: '文件大小',
                dataType: 'string',
                span: 12,
                display: true,
                value: null,
                required: false,
                prop: 'filesize',
                formslot: true,
              },
              {
                type: 'datetime',
                label: '上传时间',
                dataType: 'string',
                span: 12,
                clearable: false,
                display: true,
                format: 'yyyy-MM-dd HH:mm:ss',
                valueFormat: 'yyyy-MM-dd HH:mm:ss',
                params: {},
                required: false,
                value: null,
                prop: 'uploadDate',
              },
              // {
              //   type: 'input',
              //   label: '文件下载/预览',
              //   dataType: 'string',
              //   span: 12,
              //   display: true,
              //   value: null,
              //   required: false,
              //   prop: 'id',
              //   formslot: true,
              // },
              {
                type: 'textarea',
                label: '文件描述',
                dataType: 'string',
                span: 24,
                display: true,
                value: null,
                required: false,
                prop: 'filedescription',
              },
            ],
          },
        ],
      },
      form: {},
    };
  },
  props: {
    fileId: {
      type: [String, Number],
    },
  },
  watch: {
    fileId: {
      handler (val) {
        this.getFileDetail(val);
      },
      deep: true,
      immediate: true,
    },
  },
  created () { },
  methods: {
    getFileDetail (id) {
      getFileBase(id).then(({ data }) => {
        if (data.success) {
          this.form = data.results;
          console.log('this.form', this.form);
        }
      });
    },
    download () {
      const { id, filename } = this.form;
      fileDownload(id, filename);
    },
    review () {
      const fileDesc = [this.form];
      this.$refs.customerFileView.open(fileDesc);
    },
  },
};
</script>

<style lang="scss" scoped>
.main {
  width: 100%;
  height: 100%;
}
</style>
