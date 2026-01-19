import {
  knowledge_document_delete,
  knowledge_space_update,
} from "@shared/request/requestBase";
export const myMixin = {
  data() {
    return {};
  },
  methods: {
    requestBase_knowledge_document_delete(space_name, params) {
      knowledge_document_delete(space_name, params).then((res) => {
        // console.log(res);
        if (res.data.success) {
          this.$message({
            type: "success",
            message: "删除成功!",
          });
          this.$store.dispatch(
            "baselist/REQUESTBASE_KNOWLEDGE_DOCUMENT_LIST",
            this.p(this.$route, "query_all")
          );
        }
      });
    },
    requestBase_knowledge_space_update(space_name, params, updataBaseList) {
      knowledge_space_update(space_name, params).then((res) => {
        if (res.data.success) {
          let doc_id = params.doc_id.split(",");
          let tableData = this.$store.state.baselist.tableData;
          let roleList = JSON.parse(localStorage.getItem("roleList"));
          tableData.forEach((item, index) => {
            doc_id.forEach((i) => {
              if (item.fileId == i) {
                item.review_role = params.review_role;
                roleList.forEach((j) => {
                  if (item.review_role.includes(j.id)) {
                    item.review_role = item.review_role.replace(j.id, j.name);
                  }
                });
              }
            });
          });
          this.$store.commit("baselist/SAVE_TABLEDATA", tableData);
          if (updataBaseList) {
            this.$store.dispatch(
              "baselist/REQUESTBASE_KNOWLEDGE_DOCUMENT_LIST",
              this.p(this.$route, "query_all")
            );
          }
          this.$message({ message: "修改成功", type: "success" });
        } else {
          this.$message({ message: res.data.err_msg, type: "error" });
        }
      });
    },
    
  },
};
