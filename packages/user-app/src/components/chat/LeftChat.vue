<!--
  @description: 左侧聊天栏组件，包含新建对话、历史记录和功能菜单
  @file: LeftChat.vue
  @module: components
 -->
<template>
  <div class="leftChat" :class="{ 'collapsed': leftchatCollapsed }">
    <!-- 收起/展开按钮 - 参考Home.vue样式 -->
    <div @click="isShowLeft" class="modern-toggle">
      <i :class="leftchatCollapsed ? 'el-icon-s-fold' : 'el-icon-s-unfold'"></i>
    </div>
    <div>
      <div
        v-show="leftchatCollapsed"
        style="margin-top: 10px; font-size: 20px"
      >
      </div>
      <el-button
        v-if="leftchatCollapsed"
        :class="leftchatCollapsed ? 'new-chat-show' : 'new-chat'"
        @click="getNewChat()"
        >新建对话</el-button
      >
      <el-button v-else class="new-chat" @click="getNewChat()">+</el-button>
      <el-divider></el-divider>
      <div class="list-control">
        <el-tooltip
          :content="showList ? '收起' : '展开'"
          placement="top"
          effect="light"
        >
          <i
            :class="showList ? 'el-icon-arrow-up' : 'el-icon-arrow-down'"
            @click="showList = !showList"
          ></i>
        </el-tooltip>
      </div>

      <el-collapse-transition>
        <div class="chat-list-container" v-show="showList">
          <ul @click="enterChat($event)" class="leftChat-list">
            <li
              type="text"
              class="chat-list"
              v-for="(item, index) in displayChatList"
              :key="index"
              :num="index"
              :title="item.user_input"
            >
              <i :num="index" class="el-icon-chat-dot-round"></i>
              <span :num="index" v-if="leftchatCollapsed">{{
                item.user_input
              }}</span>
              <el-popconfirm
                title="是否删除？"
                v-if="leftchatCollapsed"
                icon="el-icon-info"
                icon-color="red"
                @confirm="hasConfirm(index)"
              >
                <i slot="reference" class="el-icon-delete"></i>
              </el-popconfirm>
            </li>
          </ul>
        </div>
      </el-collapse-transition>
    </div>
    <!-- <div
      class="left-menu"
      :style="{ width: `calc(${$store.state.leftWidth}px)` }"
    >
      <ul>
        <li
          v-if="chat_mode == 'chat_knowledge'"
          @click="topath('/knowledgeBase')"
        >
          <i class="el-icon-document" title="我的知识"></i>
          <span v-if="leftchatCollapsed">我的知识</span>
        </li>
        <li
          v-if="chat_mode == 'chat_with_db_execute'"
          @click="topath('/sqlBase')"
        >
          <i class="el-icon-document" title="我的数据库"></i>
          <span v-if="leftchatCollapsed">我的数据库</span>
        </li>
      </ul>
    </div> -->
  </div>
</template>

<script>
/**
 * @description 左侧聊天组件
 * @file LeftChat.vue
 */
import bus from "@shared/utils/evenBus";
import {
  chatKnowledge_delect,
  history_list,
  cancelUpload,
} from "@shared/request/requestChat";
export default {
  /**
   * @description 组件名称
   * @type {String}
   */
  name: "LeftChat",
  /**
   * @description 组件数据
   */
  data() {
    return {
      /**
       * @description 聊天历史记录列表
       * @type {Array}
       */
      chatList: [],
      /**
       * @description Dify对话历史记录列表
       * @type {Array}
       */
      difyConversations: [],
      /**
       * @description 项目名称，从全局配置中获取
       * @type {String}
       */
      projectName: window.project.name,
      /**
       * @description 不同聊天模式对应的标题映射
       * @type {Object}
       */
      modeTitle: {
        // chat_normal: "大模型对话",
        chat_knowledge: "知识问答",
        chat_document: "智能问答",
        chat_translate: "文档翻译",
        chat_with_db_execute: "数据库问答",
        chat_excel: "表格问答",
        OUTL: "内容纲要生成",
        LECT: "课程讲稿生成",
        QUIZ: "试题库辅助生成",
        KNOW: "知识点讲解",
        EXER: "习题解答",
      },
      /**
       * @description 当前聊天模式
       * @type {String}
       */
      chat_mode: "",
      /**
       * @description 自定义模式
       * @type {String}
       */
      custom_mode: "",
      /**
       * @description 是否显示功能菜单
       * @type {Boolean}
       */
      showFuc: false,
      /**
       * @description 切换值
       * @type {Boolean}
       */
      switchValue: true,
      /**
       * @description 是否显示聊天列表
       * @type {Boolean}
       */
      showList: true,
      sidebarCollapsed: false
    };
  },
  computed: {
    /**
     * @description 根据当前路由返回相应的对话列表
     * @returns {Array} 显示的对话列表
     */
    displayChatList() {
      // 如果当前是Dify聊天页面，显示Dify对话
      if (this.$route.path === '/difyChat') {
        return this.difyConversations;
      }
      // 否则显示普通聊天列表
      return this.chatList;
    },
    /**
     * @description 左侧聊天栏是否展开状态
     * @returns {Boolean} 展开状态
     */
    leftchatCollapsed() {
      return this.$store.state.isShow;
    }
  },
  watch: {
    /**
     * @description 监听切换值变化，触发事件总线
     */
    switchValue: {
      handler(val) {
        this.$bus.$emit("switch-value", val);
      },
      immediate: true,
    },
    /**
     * @description 监听聊天模式变化，更新本地chat_mode并刷新历史记录
     */
    "$store.state.chat_mode": {
      immediate: true,  // 添加 immediate 确保初始化时同步
      deep: true,
      handler(newVal, oldVal) {
        this.chat_mode = newVal;
        // 模式变化时刷新历史记录(排除初始化时的调用)
        if (oldVal !== undefined && this.$route.path === '/chatWindow') {
          this.getHistoryList();
        }
      },
    },
    /**
     * @description 监听自定义模式变化，更新本地custom_mode并刷新历史记录
     */
    "$store.state.custom_mode": {
      immediate: true,
      deep: true,
      handler(newVal, oldVal) {
        this.custom_mode = newVal;
        // 模式变化时刷新历史记录（排除初始化时的调用）
        if (oldVal !== undefined && this.$route.path === '/chatWindow') {
          this.getHistoryList();
        }
      },
    },
    /**
     * @description 监听路由变化，加载相应的对话历史
     */
    "$route.path": {
      handler(newPath) {
        if (newPath === '/difyChat') {
          this.getDifyConversations();
        } else if (newPath === '/chatWindow') {
          // 只在路由到 chatWindow 时才加载，避免初始化时重复加载
          this.getHistoryList();
        }
      },
    },
  },
  created() {
    /**
     * @description 组件创建时监听事件总线,但不立即获取列表
     * 等待 watch 中的 immediate 触发后再获取(确保 chat_mode 已初始化)
     */
    // 初始化时只在特定路由下获取列表
    // 由于 $store.state.chat_mode 的 immediate:true 会先同步状态
    // 所以这里使用 $nextTick 确保在状态同步后执行
    this.$nextTick(() => {
      if (this.$route.path === '/chatWindow' || this.$route.path === '/difyChat') {
        this.getHistoryList();
      }
    });

    bus.$on("getHistoryList", () => {
      this.getHistoryList(true);  // 事件触发时强制刷新
    });
    // 监听Dify对话保存事件
    this.$bus.$on("save-dify-conversation", (conversationData) => {
      this.saveDifyConversation(conversationData);
    });
    let allFunc = JSON.parse(localStorage.getItem("allFunc"));
    this.showFuc = allFunc.some((item) => item == "/implConfigMgr/funcMgr");
  },
  methods: {
    /**
     * @description 获取显示的模式标题
     * @returns {String} 模式标题
     */
    getDisplayModeTitle() {
      // 如果是Dify聊天模式，优先显示当前Dify应用名称
      if (this.chat_mode === 'chat_dify') {
        const currentDifyApp = this.$store.getters['agent/currentDifyApp'];
        if (currentDifyApp && currentDifyApp.name) {
          return currentDifyApp.name;
        }
        // 如果没有当前应用，从路由参数获取
        if (this.$route.query.appName) {
          return this.$route.query.appName;
        }
        return 'Dify智能体';
      }
      
      if (this.custom_mode) {
        // 如果custom_mode存在，先检查是否是智能体ID
        const agent = this.$store.getters['agent/getAgentById'](this.custom_mode);
        if (agent && agent.name) {
          return agent.name;
        }
        // 如果不是智能体ID，检查modeTitle映射
        return this.modeTitle[this.custom_mode] || this.custom_mode;
      }
      // 没有custom_mode时，使用chat_mode的标题
      return this.modeTitle[this.chat_mode] || this.chat_mode;
    },
    /**
     * @description 请求历史聊天记录列表 - 使用 Vuex 缓存优化
     * @param {Object} params 请求参数
     */
    async requestChat_history_list(params) {
      // 使用 Vuex action 获取对话列表（带缓存）
      const dialogueList = await this.$store.dispatch('FETCH_DIALOGUE_LIST', params);
      this.chatList = dialogueList;
    },
    /**
     * @description 进入指定的聊天对话
     * @param {Event} e 点击事件对象
     */
    enterChat(e) {
      let id, chat_mode, sys_code, select_param;
      if (
        e.target &&
        e.target.attributes.num &&
        e.target.attributes.num.value
      ) {
        const index = e.target.attributes.num.value;
        
        // 检查当前是否显示Dify对话
        if (this.$route.path === '/difyChat') {
          // Dify对话处理
          const difyConv = this.difyConversations[index];
          if (difyConv) {
            // 跳转到DifyChat并传递对话ID和配置参数
            this.$router.push({
              path: '/difyChat',
              query: {
                conversationId: difyConv.id,
                appId: difyConv.appId,
                appName: difyConv.appName,
                apiBase: difyConv.apiBase,
                apiKey: difyConv.apiKey,
                user: difyConv.user || 'default-user',
                mode: 'chat'
              }
            });
          }
        } else {
          // 普通对话处理
          id = this.chatList[index].conv_uid;
          chat_mode = this.chatList[index].chat_mode;
          sys_code = this.chatList[index].sys_code;
          select_param = this.chatList[index].select_param;
          
          this.$store.commit("SAVE_SELECTVALUE", select_param);
          this.$store.commit("SAVE_ID", id);
          this.$store.commit("SAVE_CHAT_MODE", chat_mode);
          this.$store.commit("SAVE_CUSTOM_MODE", sys_code);
          this.$router.push({
            path: "/chatWindow",
            query: {
              id: id,
              chat_mode: chat_mode,
            },
          });
        }
      }
    },
    /**
     * @description 确认删除聊天记录
     * @param {Number} index 要删除的聊天记录索引
     */
    async hasConfirm(index) {
      // 检查当前是否显示Dify对话
      if (this.$route.path === '/difyChat') {
        // 删除Dify对话
        const difyConv = this.difyConversations[index];
        if (!difyConv) {
          return;
        }

        try {
          // 尝试从 Dify API 删除会话
          const { createDifyApiInstance } = require('@shared/api/DifyClient');

          // 获取 API 配置
          const difyApp = this.$store.getters['agent/currentDifyApp'];
          const apiBase = difyApp?.api_base_url || difyConv.apiBase || this.$route.query.apiBase;
          const apiKey = difyApp?.api_key || difyConv.apiKey || this.$route.query.apiKey;

          if (apiBase && apiKey) {
            // 创建 Dify 客户端
            const userInfo = JSON.parse(localStorage.getItem("userInfo") || '{}');
            const userId = userInfo.id || 'default-user';
            const difyClient = createDifyApiInstance({
              apiBase: apiBase,
              apiKey: apiKey,
              user: userId.toString()
            });

            // 调用 API 删除会话
            await difyClient.deleteConversation(difyConv.id);
            console.log('从Dify API删除会话成功:', difyConv.id);
          } else {
            console.warn('无法获取Dify API配置，仅从本地删除');
          }

          // 从数组中移除
          this.difyConversations.splice(index, 1);

          // 更新localStorage
          const savedDifyConversations = localStorage.getItem('difyConversations');
          if (savedDifyConversations) {
            try {
              const allConversations = JSON.parse(savedDifyConversations);
              const filteredConversations = allConversations.filter(conv => conv.id !== difyConv.id);
              localStorage.setItem('difyConversations', JSON.stringify(filteredConversations));
            } catch (error) {
              console.error('更新localStorage失败:', error);
            }
          }

          this.$message({
            message: "删除成功",
            type: "success",
          });

          // 触发事件通知其他组件
          bus.$emit("clear-dify-chat", difyConv.id);

        } catch (error) {
          console.error('删除Dify对话失败:', error);
          this.$message({
            message: "删除失败: " + (error.message || '未知错误'),
            type: "error",
          });
        }
      } else {
        // 删除普通对话
        chatKnowledge_delect(this.chatList[index].conv_uid).then((res) => {
          if (res.data.success) {
            this.$message({
              message: "删除成功",
              type: "success",
            });
            bus.$emit("clear-chat", this.chatList[index].conv_uid);
            this.chatList.splice(index, 1);
            // 删除后强制刷新列表
            this.getHistoryList(true);
          } else {
            this.$message({
              message: "删除失败，请重试",
              type: "warning",
            });
          }
        });
      }
    },
    /**
     * @description 切换左侧栏显示状态
     */
    isShowLeft() {
      this.$store.dispatch("IS_SHOW_LEFT", this.$store.state.isShow);
    },
    /**
     * @description 创建新的聊天对话
     */
    getNewChat() {
      cancelUpload();
      this.$store.commit("SAVE_ID", "");
      
      // 如果当前在Dify聊天页面，创建新的Dify对话
      if (this.$route.path === '/difyChat') {
        // 获取当前Dify应用信息
        const currentDifyApp = this.$store.getters['agent/currentDifyApp'];
        if (currentDifyApp) {
          // 重新跳转到DifyChat但不带conversationId，这样会创建新对话
          this.$router.push({
            path: '/difyChat',
            query: {
              appId: currentDifyApp.id,
              appName: currentDifyApp.name,
              apiBase: currentDifyApp.api_base_url,
              apiKey: currentDifyApp.api_key,
              user: currentDifyApp.user || 'default-user',
              mode: currentDifyApp.mode || 'chat'
            }
          });
        } else {
          // 如果没有当前应用信息，跳转到智能体管理页面
          this.$router.push('/agentSpaceManage');
        }
      } else {
        // 普通聊天的新建对话
        this.$router.push("/chatWindow");
      }
      
      this.$bus.$emit("chatData", []);
      this.$bus.$emit("single-file", {});
      this.$bus.$emit("stop-send-message");
      this.$bus.$emit("close-search-results"); // 新建对话时关闭搜索结果面板
      // this.$store.commit("SAVE_CHAT_MODE", "chat_normal");
      // this.$store.commit("SAVE_SELECTVALUE", "normal_answer");
    },
    /**
     * @description 跳转到系统管理页面
     */
    toSysMgr() {
      this.$router.push({ path: "/sysMgr", query: { name: "系统管理" } });
    },
    /**
     * @description 跳转到指定路由
     * @param {String} router 路由路径
     */
    topath(router) {
      if (router === "/toolsBase") {
        this.$router.push({
          path: "/toolsList",
          query: {
            name: "默认工具库",
            id: 1,
          },
        });
      } else {
        this.$router.push(router);
      }
    },
    /**
     * @description 获取历史聊天记录 - 优化版本
     * @param {Boolean} forceRefresh 是否强制刷新（跳过缓存）
     */
    getHistoryList(forceRefresh = false) {
      // 如果是 dify_chat 模式或路由是 /difyChat，使用 Dify 对话历史
      if (this.chat_mode === 'chat_dify' || this.$route.path === '/difyChat') {
        this.getDifyConversations();
        return;
      }

      // 其他模式使用后端 API
      this.requestChat_history_list({
        user_id: JSON.parse(localStorage.getItem("userInfo")).id,
        chat_mode: this.chat_mode,
        sys_code: this.custom_mode,
        forceRefresh: forceRefresh,  // 传递强制刷新参数
      });
    },
    
    /**
     * @description 获取Dify对话历史记录 - 使用真实的 Dify API
     */
    async getDifyConversations() {
      try {
        // 获取当前 Dify 应用配置
        const difyApp = this.$store.getters['agent/currentDifyApp'];
        if (!difyApp || !difyApp.api_key || !difyApp.api_base_url) {
          console.warn('未找到Dify应用配置，尝试从路由参数获取');

          // 尝试从路由参数获取配置
          const { apiKey, apiBase } = this.$route.query;
          if (!apiKey || !apiBase) {
            console.warn('无法获取Dify API配置，回退到localStorage');
            this.loadDifyConversationsFromLocalStorage();
            return;
          }

          // 使用路由参数创建临时配置
          const userInfo = JSON.parse(localStorage.getItem("userInfo") || '{}');
          const userId = userInfo.id || 'default-user';
          const { createDifyApiInstance } = require('@shared/api/DifyClient');
          const difyClient = createDifyApiInstance({
            apiBase: apiBase,
            apiKey: apiKey,
            user: userId.toString()
          });

          // 调用 API 获取会话列表
          const response = await difyClient.listConversations({ limit: 50 });
          this.difyConversations = response.data.map(conv => ({
            id: conv.id,
            name: conv.name || conv.introduction || '未命名对话',
            user_input: conv.introduction || conv.name || '未命名对话',
            created_at: conv.created_at,
            updated_at: conv.updated_at,
            apiBase: apiBase,
            apiKey: apiKey,
            userId: userInfo.id?.toString()
          }));

          console.log('从Dify API加载对话历史:', this.difyConversations.length, '条');
          return;
        }

        // 使用 Vuex 中的 Dify 应用配置
        const userInfo = JSON.parse(localStorage.getItem("userInfo") || '{}');
        const userId = userInfo.id || 'default-user';
        const { createDifyApiInstance } = require('@shared/api/DifyClient');
        const difyClient = createDifyApiInstance({
          apiBase: difyApp.api_base_url,
          apiKey: difyApp.api_key,
          user: userId.toString()
        });

        // 调用 API 获取会话列表（获取最近50条）
        const response = await difyClient.listConversations({ limit: 50 });

        // 转换数据格式以匹配界面显示需求
        this.difyConversations = response.data.map(conv => ({
          id: conv.id,
          name: conv.name || conv.introduction || '未命名对话',
          user_input: conv.introduction || conv.name || '未命名对话',
          created_at: conv.created_at,
          updated_at: conv.updated_at,
          appId: difyApp.id,
          appName: difyApp.name,
          apiBase: difyApp.api_base_url,
          apiKey: difyApp.api_key,
          userId: userInfo.id?.toString()
        }));

        console.log('从Dify API加载对话历史:', this.difyConversations.length, '条');

        // 可选：同步到 localStorage 作为备份
        this.syncDifyConversationsToLocalStorage();

      } catch (error) {
        console.error('获取Dify对话历史失败:', error);
        this.$message.warning('获取对话历史失败，尝试从本地缓存加载');

        // 失败时回退到 localStorage
        this.loadDifyConversationsFromLocalStorage();
      }
    },

    /**
     * @description 从 localStorage 加载 Dify 对话历史（备用方案）
     */
    loadDifyConversationsFromLocalStorage() {
      const userInfo = JSON.parse(localStorage.getItem("userInfo") || '{}');
      const currentUserId = userInfo.id?.toString();

      if (!currentUserId) {
        console.warn('无法获取当前用户ID');
        this.difyConversations = [];
        return;
      }

      const savedDifyConversations = localStorage.getItem('difyConversations');
      if (savedDifyConversations) {
        try {
          const allConversations = JSON.parse(savedDifyConversations);
          this.difyConversations = allConversations.filter(conv =>
            conv.userId === currentUserId || conv.user === currentUserId
          );
          console.log('从localStorage加载Dify对话历史:', this.difyConversations.length, '条');
        } catch (error) {
          console.error('解析localStorage中的Dify对话历史失败:', error);
          this.difyConversations = [];
        }
      } else {
        this.difyConversations = [];
      }
    },

    /**
     * @description 同步 Dify 对话历史到 localStorage（备份）
     */
    syncDifyConversationsToLocalStorage() {
      try {
        // 获取现有的 localStorage 数据
        const savedDifyConversations = localStorage.getItem('difyConversations');
        let allConversations = savedDifyConversations ? JSON.parse(savedDifyConversations) : [];

        // 合并当前对话（去重）
        const existingIds = new Set(allConversations.map(conv => conv.id));
        const newConversations = this.difyConversations.filter(conv => !existingIds.has(conv.id));
        allConversations = [...newConversations, ...allConversations];

        // 限制总数（保留最近100条）
        if (allConversations.length > 100) {
          allConversations = allConversations.slice(0, 100);
        }

        localStorage.setItem('difyConversations', JSON.stringify(allConversations));
      } catch (error) {
        console.error('同步Dify对话历史到localStorage失败:', error);
      }
    },
    
    /**
     * @description 保存Dify对话到本地存储（用于即时更新显示）
     * @param {Object} conversation 对话信息
     */
    saveDifyConversation(conversation) {
      // 确保对话包含必要的字段
      const userInfo = JSON.parse(localStorage.getItem("userInfo") || '{}');
      const currentUserId = userInfo.id?.toString();

      if (!currentUserId) {
        console.warn('无法获取当前用户ID，跳过保存');
        return;
      }

      // 确保对话数据包含 userId
      if (!conversation.userId && !conversation.user) {
        conversation.userId = currentUserId;
      }

      // 检查当前显示列表中是否已存在
      const existingIndex = this.difyConversations.findIndex(conv => conv.id === conversation.id);

      if (existingIndex >= 0) {
        // 更新现有对话
        this.difyConversations[existingIndex] = {
          ...this.difyConversations[existingIndex],
          ...conversation
        };
      } else {
        // 只添加当前用户的对话到显示列表
        if (conversation.userId === currentUserId || conversation.user === currentUserId) {
          this.difyConversations.unshift(conversation);

          // 限制显示列表的数量
          if (this.difyConversations.length > 50) {
            this.difyConversations = this.difyConversations.slice(0, 50);
          }
        }
      }

      // 更新 localStorage（合并所有用户的对话）
      try {
        const savedDifyConversations = localStorage.getItem('difyConversations');
        let allConversations = savedDifyConversations ? JSON.parse(savedDifyConversations) : [];

        // 查找是否已存在该对话
        const globalIndex = allConversations.findIndex(conv => conv.id === conversation.id);

        if (globalIndex >= 0) {
          // 更新现有对话
          allConversations[globalIndex] = {
            ...allConversations[globalIndex],
            ...conversation
          };
        } else {
          // 添加新对话到开头
          allConversations.unshift(conversation);

          // 限制 localStorage 保存的总数量（所有用户）
          if (allConversations.length > 100) {
            allConversations = allConversations.slice(0, 100);
          }
        }

        localStorage.setItem('difyConversations', JSON.stringify(allConversations));
      } catch (error) {
        console.error('保存Dify对话到localStorage失败:', error);
      }
    },
  },
};
</script>
<style lang="scss" scoped>
.leftChat {
  text-align: center;
  height: 100vh;
  display: flex;
  flex-direction: column;
  position: relative;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);

  &.collapsed {

    .modern-toggle {
      right: -10px;
    }
  }
}

.leftChat > div:nth-child(1) {
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.leftChat > div:nth-child(1) .el-divider {
  margin-bottom: 0px;
}

.chat-list-container {
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.leftChat-list {
  flex: 1;
  overflow-y: auto;
  padding-left: 0px;
  margin: 0;
  overflow-x: hidden;
  margin-bottom: 10px;
  min-height: 200px;
  width: 100%;
  box-sizing: border-box;
}
.list-control :hover {
  width: 100%;
  background-color: rgba(27, 130, 255, 9%);
}
::v-deep .el-icon-arrow-up {
  font-size: 30px !important;
}
::v-deep .el-icon-arrow-down {
  font-size: 30px !important;
}
.leftChat-list .chat-list {
  position: relative;
  word-break: break-all;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  margin: 6px 2px 9px 2px;
  padding: 4px 20px 4px 20px;
  color: rgb(80, 80, 80);
  height: 30px;
  font-size: 16px;
  font-weight: 500;
  text-align: left;
  border-radius: 4px;
  cursor: pointer;

  &:hover {
    background-color: rgba(27, 130, 255, 9%);
  }

  &:nth-child(1) {
    margin-top: 8px;
  }

  & :nth-child(2) {
    margin-left: 6px;
  }

  & :nth-child(3) {
    display: none;
  }

  &:hover > :nth-child(3) {
    display: inline;
    position: absolute;
    top: 5px;
    right: 5px;
    color: #cf0505;
  }
}

[class^="el-icon-"] {
  font-size: 16px;
  vertical-align: baseline !important;
}

.el-icon-delete {
  font-size: 20px;
}

::-webkit-scrollbar {
  background-color: rgba(71, 160, 244, 13%);
  width: 0px;
}

::-webkit-scrollbar-thumb {
  background-color: #00000000;
}
.left-header {
  display: flex;
  margin-top: 15px;
  margin-bottom: 25px;
  height: 25px;
  align-items: center;
  justify-content: center;
  
  .left-pic {
    width: 25px;
  }
  .left-title {
    margin-left: 5px;
    font-size: 25px;
    line-height: 25px;
  }
}

.new-chat-show {
  width: 240px;
  height: 50px;
  background: linear-gradient(90deg, #E7F0FF 1.2%, #EBF9FF 100%);
  border: 1px solid rgba(207, 228, 250, 1);
  border-radius: 4px;
  color: rgb(67,117,217);
  font-weight: 500;
  font-size: 16px;
  margin: 10px;
  display: block;
}

.left-menu {
  position: relative;
  border-top: 1px solid #d2d7de;
  height: 240px;
  text-align: left;
  padding-top: 12px;
  font-size: 16px;
  flex-shrink: 0;
  width: 100%;
  li {
    margin-top: 10px;
  }
  i {
    margin-right: 6px;
  }
}

// 现代化收起/展开按钮样式 - 参考Home.vue
.modern-toggle {
  position: absolute;
  top: 550px;
  right: -6px;
  width: 12px;
  height: 60px;
  border-radius: 0 6px 6px 0;
  background: linear-gradient(135deg, rgba(37, 99, 235, 0.3) 0%);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-left: none;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  z-index: 10;
  transform: translateY(-50%);
  box-shadow: 2px 0 8px rgba(0, 0, 0, 0.1);

  &:hover {
    background: linear-gradient(135deg, rgba(37, 99, 235, 1) 0%, rgba(124, 58, 237, 1) 100%);
    transform: translateY(-50%) translateX(2px);
    box-shadow: 4px 0 12px rgba(0, 0, 0, 0.15);
  }

  i {
    font-size: 10px;
    color: white;
    font-weight: bold;
  }

  &::before {
    content: '';
    position: absolute;
    top: 50%;
    left: 2px;
    width: 2px;
    height: 16px;
    background: rgba(255, 255, 255, 0.3);
    border-radius: 1px;
    transform: translateY(-50%);
  }

  &::after {
    content: '';
    position: absolute;
    top: 50%;
    right: 2px;
    width: 2px;
    height: 16px;
    background: rgba(255, 255, 255, 0.3);
    border-radius: 1px;
    transform: translateY(-50%);
  }
}

.left-menu ul {
  margin: 0;
  padding-left: 22px;
  height: 50%;
  overflow-y: scroll;
  border-bottom: 1px solid #d2d7de;
}

.left-menu li {
  list-style-type: none;
  cursor: pointer;
  line-height: 24px;
  display: flex;
  flex-direction: row;
  flex-wrap: nowrap;
  justify-content: flex-start;
  align-items: center;
}
.left-menu .el-switch {
  padding: 0;
  margin-left: 6px;
}
.new-chat {
  min-width: 0px;
  width: 40px;
  height: 40px;
  background-image: linear-gradient(to right, #5fb4f0, #1779fe);
  border-radius: 50%;
  color: #ffffff;
  font-weight: 500;
  font-size: 36px;
  line-height: 20px;
  padding: 0;
  text-align: center;
  margin-top: 24px;
}
</style>
