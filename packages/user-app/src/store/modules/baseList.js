import { knowledge_document_list } from "@shared/request/requestBase";
import { Message } from "element-ui";
import moment from "moment";
const baselist = {
  namespaced: true,
  state: {
    tableContext: [],
    baseName: "",
    page: 1,
    page_size: 25,
    total: 0,
    doc_name: "",
    secrecy: "",
    tableData: [],
    fileName: [],
    ids: [],
    isRefresh: false,
    mode: "0",
    timeoutId: null,
  },
  mutations: {
    SAVE_TABLECONTEXT: (state, params) => {
      state.tableContext = params;
    },
    SAVA_BASENAME: (state, params) => {
      state.baseName = params;
    },
    SAVA_PAGE: (state, params) => {
      state.page = params;
    },
    SAVA_PAGE_SIZE: (state, params) => {
      state.page_size = params;
    },
    SAVA_TOTAL: (state, params) => {
      state.total = params;
    },
    SAVE_DOC_NAME: (state, params) => {
      state.doc_name = params;
    },
    SAVE_SECRECY: (state, params) => {
      state.secrecy = params;
    },
    SAVE_STATUS: (state, params) => {
      state.status = params;
    },
    SAVE_TABLEDATA: (state, params) => {
      state.tableData = params;
    },
    SAVE_FILENAME: (state, params) => {
      state.fileName = params;
    },
    SAVE_IDS: (state, params) => {
      state.ids = params;
    },
    SAVE_ISREFRESH: (state, params) => {
      state.isRefresh = params;
    },
    SAVE_MODE: (state, mode) => {
      state.mode = mode;
    },
  },
  actions: {
    REQUESTBASE_KNOWLEDGE_DOCUMENT_LIST({ commit, state }, params) {
      const userInfo = JSON.parse(localStorage.getItem("userInfo"));
      let val = {
        page: state.page,
        page_size: state.page_size,
        owner: userInfo.id,
        secrecy: JSON.parse(
          localStorage.getItem("userAllowResourceGradesChat")
        ),
      };
      if (state.doc_name) {
        val.doc_name = state.doc_name;
      }
      if (state.secrecy) {
        val.secrecy = state.secrecy;
      }
      if (state.status) {
        val.status = state.status;
      }
      if (params) {
        delete val.owner;
      }
      if (state.mode == "0") {
        delete val.owner;
        let review_role;
        let array = [];
        for (let i = 0; i < userInfo.roles.length; i++) {
          array.push(userInfo.roles[i].id);
        }
        review_role = array.join(",");
        val.review_role = review_role;
      }
      if (!val.secrecy) {
        delete val.secrecy;
      }
      if (!val.status) {
        delete val.status;
      }
      // 清除之前设置的 setTimeout
      if (state.timeoutId) {
        clearTimeout(state.timeoutId);
      }

      function getList() {
        knowledge_document_list(state.baseName, val).then((res) => {
          commit("SAVA_TOTAL", res.data.data.total);
          let roleList = JSON.parse(localStorage.getItem("roleList"));
          let AllResourceGrade = JSON.parse(
            localStorage.getItem("AllResourceGrade")
          );
          roleList.push({ id: "-2", name: "所有人可见" });
          if (res.data.success) {
            commit("SAVE_TABLECONTEXT", res.data.data.data);
            state.tableContext.map((item, index) => {
              if (item.gmt_modified) {
                item.last_sync = moment(new Date(item.gmt_modified)).format(
                  "YYYY-MM-DD HH:mm:ss"
                );
              }
              if (!item.review_role) {
                item.review_role = "所有人可见";
              } else {
                item.review_role = item.review_role.split(",");
                roleList.forEach((i, j) => {
                  for (
                    let index = 0;
                    index < item.review_role.length;
                    index++
                  ) {
                    item.review_role[index];
                    if (item.review_role[index] == i.id) {
                      item.review_role[index] = i.name;
                    }
                  }
                });

                item.review_role = item.review_role.join(",");
              }

              item.secrecy = AllResourceGrade[item.secrecy];
            });

            commit("SAVE_TABLECONTEXT", state.tableContext);
            const hasRunningStatus = state.tableContext.some(
              (item) => item.status === "RUNNING" || item.status === "TODO"
            );
            if (hasRunningStatus) {
              // 设置新的 setTimeout 并保存其 ID
              state.timeoutId = setTimeout(() => {
                getList();
              }, 5000);
            }

            if (state.isRefresh) {
              Message({ message: "刷新成功", type: "success" });
              commit("SAVE_ISREFRESH", false);
            }
          }
        });
      }
      getList();
    },
  },
};
export default baselist;
