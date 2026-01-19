const __CURRENT_PROTOCOL__ = window.location.protocol;
const __CURRENT_HOSTNAME__ = window.location.hostname;
const __ADMIN_PORT__ = "7082";
const __DEFAULT_ADMIN_BASE__ = `${__CURRENT_PROTOCOL__}//${__CURRENT_HOSTNAME__}:${__ADMIN_PORT__}/#/sysMgr`;

window.project = {
  // 项目名称
  name: "智能化知识平台",
  // 使用说明
  instructions: "大模型使用说明.docx",
  // 插件
  plugin: "OrientWordAddIn.exe",
  // 文字提取
  extract: "",
  // 错情分析
  analysis: "",
  dropdownMenu: [],
  contentDesc:'内容纲要生成描述', // 内容纲要生成描述
  courseDesc:'课程讲稿生成描述', // 课程讲稿生成描述
  questionDesc:'试题库辅助生成描述', // 试题库辅助生成描述
  corpusDesc:'语料管理生成描述' ,// 语料管理生成描述
  knowledgeDesc:'知识点讲解描述', // 知识点讲解描述
  exerciseDesc:'习题解答描述', // 习题解答描述
  resourceDesc:'资源检索描述', // 资源检索描述
  normalDesc:'知识问答描述', // 知识问答描述
  translationDesc:'翻译描述', // 翻译描述
  sqlDesc:'知识库问答', // 知识库问答描述
  teacherRole:'教员', // 教师角色
  adminRole:'业务维护管理员', // 管理员角色
  corpusUrl:'http://192.168.3.26:1717', //语料生成地址
  toolUrl:'http://192.168.3.26:7860', //模型生成工具地址
  difyUrl:'http://192.168.3.141/apps', //Dify地址
  // 多模态知识库服务地址
  multimodalKBUrl: '/multimodal-kb',
  // 文件上传配置
  fileUpload: {
    maxSize: 50 * 1024 * 1024, // 最大文件大小，默认50MB（单位：字节）
    maxSizeMB: 50 // 最大文件大小，单位：MB（用于显示）
  },
  // 管理端入口（默认同域 /admin）
  adminBaseUrl: __DEFAULT_ADMIN_BASE__
  
};
window.timeDifference=1000 * 60 * 600; // 时间差，单位毫秒，默认为10小时

window.VUE_APP_OAUTH_CLIENT_ID = 'orientgpt-admin-default'
window.VUE_APP_OAUTH_CLIENT_SECRET = 'SD46ag4imPIbN2llxupBD8W442nj1XYYeRU01Ip_Bpk'