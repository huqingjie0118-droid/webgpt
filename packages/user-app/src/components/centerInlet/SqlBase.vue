<!--
  @description:数据库列表组件，展示所有数据库配置并提供添加、编辑、删除功能
 -->
<template>
  <div class="knowledgeBase">
    <div>
      <!-- 添加数据库按钮 -->
      <div class="knowledge-base-add" @click="addSqlBase">
        <div>
          <i class="el-icon-plus"></i>
        </div>
        <span>数据库</span>
      </div>
      
      <!-- 数据库列表项 -->
      <div
        v-for="(item, index) in sqlBaseList"
        :key="index"
        class="knowledge-base-hand"
      >
        <div class="knowledge-base-backgroundColor"></div>
        <div class="knowledge-base-box">
          <!-- 数据库操作按钮区域 -->
          <div class="knowledge-base-configuration">
            <el-button
              :class="baseBtn[0].icon"
              @click="editSqlBase(item)"
              :configuration="index"
              >{{ baseBtn[0].name }}</el-button
            >
            <!-- 删除确认弹窗 -->
            <el-popconfirm
              confirm-button-text="确定"
              cancel-button-text="取消"
              icon="el-icon-info"
              icon-color="red"
              @confirm="confirm(item)"
              title="确定删除吗？"
            >
              <i :class="baseBtn[1].icon" slot="reference"></i>
              <!-- <i  slot="reference"></i> -->
            </el-popconfirm>
          </div>
          
          <!-- 数据库信息展示区域 -->
          <div @click="editSqlBase(item)">
            <!-- 数据库名称 -->
            <div class="knowledge-base-name" :title="item.DB_NAME">
              <i class="el-icon-document-cheecked"></i>
              <span>{{ item.DB_NAME }}</span>
            </div>
            
            <!-- 数据库基本信息 -->
            <div class="knowledge-base-docNumber">
              <span class="knowledge-base-docMine"
                >数据库类型 <span>{{ item.DB_TYPE }}</span></span
              >
              <span class="knowledge-base-doc"
                >数据库地址 <span>{{ item.DB_HOST }}</span></span
              >
              <span class="knowledge-base-doc"
                >数据库端口号 <span>{{ item.DB_PORT }}</span></span
              >
            </div>
            
            <!-- 数据库描述 -->
            <div class="knowledge-base-describe">描述：</div>
            <div
              class="knowledge-base-describeContext"
              :title="item.DB_COMMENT"
            >
              {{ item.DB_COMMENT }}
            </div>
          </div>
        </div>
      </div>
      
      <!-- 添加数据库组件 -->
      <add-sql
        ref="addSql"
        :modify="modify"
        :addSoure="addSoure"
        :allDb="sqlBaseList"
      ></add-sql>
    </div>
  </div>
</template>

<script>
import { deleteSql_space, sql_space_list } from "@shared/request/requestBase.js";
import AddSql from "./AddSql.vue";
export default {
  name: "SqlBase",
  components: {
    AddSql,
  },
  data() {
    return {
      dialogVisible: false,
      sqlBaseList: [],
      addSoure: {},
      modify: false,
      deleteDetermine: false,
      baseBtn: [
        {
          name: "数据库配置",
          icon: "el-icon-s-tools",
          key: "pz_zsk",
          isShow: this.p(this.$route, "pz_zsk"),
        },
        {
          name: "",
          icon: "el-icon-delete",
          key: "Delete",
          isShow: this.p(this.$route, "Delete"),
        },
        {
          name: "知识库",
          isShow: this.p(this.$route, "Create"),
        },
      ],
    };
  },
  created() {
    this.requestBase_sql_space_list();
  },
  provide() {
    return {
      requestBase_sql_space_list: this.requestBase_sql_space_list,
    };
  },
  methods: {
    /**
     * 返回问答页
     */
    toBack() {
      this.$store.commit("SAVE_CHAT_MODE", "chat_with_db_execute");
      this.$router.push({
        path: "/chatWindow",
      });
    },
    // 配置数据库
    editSqlBase(item) {
      this.modify = true; //设置编辑状态
      this.addSoure = {
        DB_TYPE: item.DB_TYPE,
        DB_NAME: item.DB_NAME,
        DB_PATH: item.DB_NAM,
        DB_HOST: item.DB_HOST,
        DB_PORT: item.DB_PORT,
        DB_USER: item.DB_USER,
        DB_SIN: item.DB_SIN,
        DB_PWD: item.DB_PWD,
        DB_COMMENT: item.DB_COMMENT,
      };
      this.$refs.addSql.open();
    },
    addSqlBase() {
      this.addSoure = {};
      this.$refs.addSql.open();
      this.modify = false;
    },
    confirm(params) {
      this.requestBase_sql_space_delete(params);
    },
    requestBase_sql_space_list(params) {
      sql_space_list(params).then((res) => {
        if (res.data.success) {
          this.sqlBaseList = res.data.data;
        }
      });
    },
    requestBase_sql_space_delete(params) {
      deleteSql_space(params.DB_NAME).then((res) => {
        if (res.data.success) {
          this.$message({ message: "删除成功", type: "success" });
          this.requestBase_sql_space_list();
        }
      });
    },
  },
};
</script>
<style lang="scss" scoped>
.knowledgeBase {
  height: 100%;
  width: 100%;
  overflow: auto;
  background-color: #f1f2f6;
}

.knowledgeBase > div {
  background-color: #f1f2f6;
  display: grid;
  justify-content: space-evenly;
  grid-template-columns: repeat(auto-fill, 326px);
  grid-gap: 30px 50px;

  .item {
    height: 182px;
    background: #f8fafd;
  }

  padding: 30px 0 30px 0;
}
.nav {
  position: relative;
  margin-left: 2%;
  width: 96%;
  height: 80px;
  .point {
    position: absolute;
    right: 20px;
    top: 20px;
    cursor: pointer;
    display: flex;
    flex-flow: row nowrap;
    justify-content: center;
    align-items: center;
  }
}

.knowledge-base-add {
  background-color: #eaebef;
  border-radius: 10px;
  height: 188px;
  width: 326px;
  text-align: center;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}

.knowledge-base-add > div {
  width: 50px;
  height: 50px;
  color: #5da3ec;
  border: 2px #5da3ec solid;
  border-radius: 6px;
  line-height: 46px;
  margin-bottom: 10px;
}

.knowledge-base-add .el-icon-plus {
  -webkit-transform: scale(2);
  transform: scale(2);
}

.knowledge-base-add > span {
  font-weight: 600;
}

.knowledge-base-hand {
  position: relative;
}

.knowledge-base-hand,
.knowledge-base-add {
  cursor: pointer;

  &:hover {
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
    border-radius: 10px;
  }
}

.knowledge-base-backgroundColor {
  width: 326px;
  height: 30px;
  border-radius: 10px;
  background-color: #5da3ec;
  position: absolute;
  top: -6px;
}

.knowledge-base-box {
  height: 218px;
  padding: 10px;
  font-size: 13px;
  background-color: #ffffff;
  border-radius: 10px;
  position: relative;
}

.knowledge-base-box .knowledge-base-configuration {
  height: 20px;
  display: flex;
  flex-direction: row;
  flex-wrap: nowrap;
  justify-content: flex-end;
  align-items: center;
  margin-bottom: 12px;
}

.knowledge-base-box .knowledge-base-configuration button {
  margin-right: 10px;
  padding: 2px;
}

.knowledge-base-box .knowledge-base-configuration i {
  font-size: 16px;
  color: #c8615c;

  &:hover {
    font-weight: 900;
  }
}

.knowledge-base-box .knowledge-base-name {
  font-weight: 700;
  font-size: 18px;
  word-break: break-all;
  text-overflow: ellipsis;
  display: -webkit-box;
  line-clamp: 1;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 1;
  overflow: hidden;
}
.knowledge-base-box .knowledge-base-docNumber {
  padding: 10px 0;
}
.knowledge-base-box .knowledge-base-docMine,
.knowledge-base-box .knowledge-base-doc {
  font-weight: 600;
  display: inline-block;
  width: 100%;
  height: auto;
  span {
    color: #5da3ec;
    font-weight: 400;
  }
}

.knowledge-base-box .knowledge-base-describe {
  font-weight: 600;
}

.knowledge-base-box .knowledge-base-describeContext {
  word-break: break-all;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 1;
  overflow: hidden;
}

.knowledge-base-box .knowledge-base-docMine {
  margin: 18px 0 0 0;
}

.knowledge-base-box .knowledge-base-doc {
  line-height: 1.7;
}
</style>
