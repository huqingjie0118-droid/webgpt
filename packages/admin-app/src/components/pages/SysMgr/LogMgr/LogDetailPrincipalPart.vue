<template>
  <base-dialog ref="dialog"
               :show-footer="false"
               height="800px"
               title="客体详情"
               top="5vh"
               width="1000px"
               @close="$refs.dialog.destroy()">
    <div class="dialog_content">
      <avue-form v-model="detail"
                 :option="{
          ...json,
          disabled: true,
        }"></avue-form>
      <component :is="componentName"
                 v-if="componentName"
                 :fileId="fileId"></component>
    </div>
  </base-dialog>
</template>

<script>
import { validatenull } from '@shared/utils/validate';

export default {
  name: 'LogDetailPrincipalPart',
  data () {
    return {
      json: {
        column: [],
        labelPosition: 'right',
        labelSuffix: ':',
        labelWidth: 116,
        gutter: 0,
        menuBtn: false,
        submitBtn: false,
        submitText: '提交',
        emptyBtn: false,
        emptyText: '清空',
        menuPosition: 'center',
        group: [
          {
            label: '基本信息',
            prop: '',
            arrow: false,
            collapse: true,
            display: true,
            column: [
              {
                type: 'input',
                label: '操作人',
                dataType: 'string',
                span: 12,
                display: true,
                value: null,
                required: false,
                prop: 'creator',
              },
              {
                type: 'date',
                label: '操作时间',
                dataType: 'string',
                span: 12,
                clearable: false,
                display: true,
                format: 'yyyy-MM-dd',
                valueFormat: 'yyyy-MM-dd',
                params: {},
                required: false,
                value: null,
                prop: 'created_time',  // 修正为 snake_case
              },
              {
                type: 'input',
                label: '操作类型',
                dataType: 'string',
                span: 12,
                display: true,
                value: null,
                required: false,
                prop: 'action_name',  // 修正为 snake_case
              },
              {
                type: 'input',
                label: '操作人IP',
                dataType: 'string',
                span: 12,
                display: true,
                value: null,
                required: false,
                prop: 'ip',
              },
              {
                type: 'textarea',
                label: '详细描述',
                dataType: 'string',
                span: 24,
                display: true,
                value: null,
                required: false,
                prop: 'description',
                formslot: false,
              },
            ],
          },
        ],
      },
      detail: {},
      fileId: '',
      componentName: '',
      fileType: ['FileOutController', 'FileController'],
    };
  },
  methods: {
    openDialog (detail) {
      if (validatenull(detail)) {
        return;
      }
      this.detail = detail;
      console.log('detail', detail);
      this.fileId = '';
      const { className, requestData, requestUrl, responseData } = detail;
      const converClassNameList = this._.split(className, '.');
      const converClassName = this._.last(converClassNameList);
      if (this.fileType.includes(converClassName)) {
        let splitResults = this._.split(requestUrl, '/');
        const lastItem = this._.last(splitResults);
        if (lastItem === 'upload' && !validatenull(responseData)) {
          let converResponseData = JSON.parse(responseData);
          if (
            !validatenull(converResponseData) &&
            !validatenull(converResponseData.results) &&
            !validatenull(converResponseData.results.id)
          ) {
            this.fileId = converResponseData.results.id;
          }
        } else {
          let requestConverData = JSON.parse(requestData || '{}');
          if (!validatenull(requestConverData)) {
            if (requestConverData instanceof Array) {
              this.fileId = requestConverData[0];
            } else {
              if (
                !validatenull(requestConverData.id) ||
                !validatenull(requestConverData.fileId) ||
                !validatenull(requestConverData.ids)
              ) {
                this.fileId =
                  requestConverData.id ||
                  requestConverData.fileId ||
                  requestConverData.ids;
              }
            }
          }
        }
        if (!validatenull(this.fileId)) {
          this.componentName = 'FileDetailComponent';
        }
      }
      this.$refs.dialog.open();
    },
  },
};
</script>

<style lang="scss" scoped></style>
