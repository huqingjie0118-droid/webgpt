import { Message } from "element-ui";
import Vue from "vue";
import VueRouter from "vue-router";

Vue.use(VueRouter);

const routes = [
  {
    path: "/",
    meta: { title: "首页" },
    component: () => import("@/views/Home.vue"),
    children: [
      {
        path: "/",
        redirect: "/chatWindow",
      },
      {
        path: "/knowledgeBase",
        name: "knowledgeBase",
        component: () => import("@/components/centerInlet/KnowledgeBase.vue"),
      },
      {
        path: "/knowledgeList",
        name: "knowledgeList",
        component: () =>
          import("@/components/centerInlet/knowledgeList/Index.vue"),
      },
      {
        path: "/knowledgeTools",
        name: "knowledgeTools",
        meta: { title: "知识库工具" },
        component: () => import("@/views/KnowledgeToolsView.vue"),
      },
      {
        path: "/sqlBase",
        name: "sqlBase",
        component: () => import("@/components/centerInlet/SqlBase.vue"),
      },
      {
        path: "/toolsBase",
        name: "toolsBase",
        component: () => import("@/components/centerInlet/ToolsBase/Index.vue"),
      },
      {
        path: "/toolsList",
        name: "toolsList",
        component: () => import("@/components/centerInlet/ToolsList/Index.vue"),
      },
      {
        path: "/pdfToWord",
        name: "pdfToWord",
        meta: { title: "PDF转Word工具" },
        component: () => import("@/components/tools/PdfToWordConverter.vue"),
      },
      {
        path: "/mcpTools",
        name: "mcpTools",
        meta: { title: "MCP 工具管理" },
        component: () => import("@/components/pages/McpTools/McpToolManager.vue"),
      },
      {
        path: "/resourceSearch",
        name: "resourceSearch",
        component: () => import("@/components/centerInlet/ResourceSearch.vue"),
      },
      {
        path: "/chatWindow",
        name: "chatWindow",
        component: () => import("@/components/chat/ChatWindow.vue"),
      },
      {
        path: "/difyChat",
        name: "difyChat",
        component: () => import("@/components/chat/DifyChatWindow.vue"),
        meta: { title: "Dify智能体对话" },
      },
      {
        path: "/difyWorkflow",
        name: "difyWorkflow",
        component: () => import("@/components/chat/DifyWorkflowWindow.vue"),
        meta: { title: "Dify工作流" },
      },
      {
        path: "/agentSpaceManage",
        name: "agentSpaceManage",
        component: () => import("@/components/agent/AgentSpaceManage.vue"),
      },
      {
        path: "/agentList",
        name: "agentList",
        component: () => import("@/components/agent/AgentList.vue"),
        meta: { title: "智能体管理" },
      },
      {
        path: "/agent/:id",
        name: "agentDetail",
        component: () => import("@/components/agent/AgentDetail.vue"),
        meta: { title: "智能体详情" },
        props: true,
      },
      {
        path: "/CorpusMgrNew",
        name: "CorpusMgrNew",
        component: () => import("@/components/pages/CorpusMgr/CorpusMgrNew.vue"),
      },
      {
        path: "/feedbackManage",
        name: "feedbackManage",
        component: () => import("@/components/pages/FeedbackMgr/FeedbackManage.vue"),
      },
      {
        path: "/modelManagement",
        name: "modelManagement",
        component: () => import("@/components/pages/ModelMgr/ModelManagementImproved.vue"),
      },
      {
        path: "/langGraphManage",
        name: "langGraphManage",
        component: () => import("@/components/centerInlet/LangGraphManage.vue"),
        meta: { title: "LangGraph工作流管理" },
      },
      {
        path: "/langGraphEditor",
        name: "langGraphEditor",
        component: () => import("@/components/centerInlet/LangGraphEditor.vue"),
        meta: { title: "LangGraph工作流编辑器" },
      },
      {
        path: "/agenticKnowledgeAgent",
        name: "agenticKnowledgeAgent",
        component: () => import("@/views/AgenticKnowledgeAgent.vue"),
        meta: { title: "知识库智能体" },
      },
      // 多模态知识库路由
      {
        path: "/multimodalKB",
        name: "multimodalKBList",
        component: () => import("@/components/multimodal-kb/MultimodalKBList.vue"),
        meta: { title: "多模态知识库" },
      },
      {
        path: "/multimodalKB/:spaceId",
        name: "multimodalKBDetail",
        component: () => import("@/components/multimodal-kb/MultimodalKBDetail.vue"),
        meta: { title: "知识空间详情" },
        props: true,
      },
      {
        path: "/multimodalKB/:spaceId/retrieval",
        name: "multimodalRetrievalTest",
        component: () => import("@/components/multimodal-kb/MultimodalRetrievalTest.vue"),
        meta: { title: "检索测试" },
        props: true,
      },
    ],
  },
  {
    path: "/login",
    name: "login",
    meta: { title: "登录" },
    component: () => import("@/views/Login.vue"),
  },
  {
    path: "/Transit",
    name: "transit",
    meta: { title: "首页" },
    component: () => import("@/views/Transit.vue"),
  },
  {
    path: "*",
    component: () => import("@/views/NoFound.vue"),
  },
];

const router = new VueRouter({
  mode: "hash",
  base: process.env.BASE_URL,
  routes,
});

router.beforeEach((to, from, next) => {
  const token = localStorage.getItem("token");
  document.title = window.project?.name || "智能化知识平台";

  if (token) {
    if (to.path === "/login") {
      return next("/");
    }
    return next();
  }

  if (to.path !== "/login") {
    Message({
      message: "登录信息已失效，请重新登录！",
      type: "error",
      duration: 5 * 1000,
    });
    return next("/login");
  }

  return next();
});

// 全局处理路由重复导航错误
const originalPush = VueRouter.prototype.push;
VueRouter.prototype.push = function push(location, onResolve, onReject) {
  if (onResolve || onReject) {
    return originalPush.call(this, location, onResolve, onReject);
  }
  return originalPush.call(this, location).catch(err => {
    if (err.name !== 'NavigationDuplicated') {
      throw err;
    }
  });
};

export default router;
