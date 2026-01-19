/*
 * @Description:
 * @Author: 张潇康
 * @LastEditTime: 2023-12-29 14:11:26
 * @FilePath: \demo\src\main.js
 */
import ElementUI from "element-ui";
import "element-ui/lib/theme-chalk/index.css";
import Vue from "vue";
import App from "./App.vue";
import router from "./router";
import store from "./store";
// import './assets/css/element-variables.scss'
import Avue from "@smallwei/avue";
import "@smallwei/avue/lib/index.css";
import clipboard from "clipboard";
import "github-markdown-css/github-markdown.css";
import hljs from "highlight.js";
import "highlight.js/styles/an-old-hope.css";
import _ from "lodash";
import VueClipBoard from "vue-clipboard2";
import "./assets/element.css";
// 引入全局样式
import "@/assets/css/public.scss";
// 引入字体图标
import "@/assets/iconfont/iconfont.css";
import "@/assets/iconfont/iconfont.js";
import "@/assets/iconfont2/iconfont.css";
import "@/assets/iconfont2/iconfont.js";
import global from "@/components/global";
import dialogDrag from "@shared/directive/dialog";
import DictCode from "@shared/utils/DictCode";
import { getPrivilege } from "@shared/utils/util.js";
import * as echarts from "echarts";
import JsonViewer from "vue-json-viewer";

Vue.prototype.$hljs = hljs;
Vue.prototype.clipboard = clipboard;
Vue.prototype._ = _;
Vue.prototype.$DictCode = DictCode;
Vue.prototype.p = getPrivilege;

Vue.config.productionTip = false;

Vue.use(ElementUI, { size: "small", zIndex: 3000 });
Vue.use(VueClipBoard);
Vue.use(hljs);
Vue.use(global);
Vue.use(JsonViewer);
Vue.use(Avue);

Vue.directive("hljs", (el) => {
  let blocks = el.querySelectorAll("pre code");
  Array.prototype.forEach.call(blocks, hljs.highlightBlock);
});
Vue.directive("dialog-drag", dialogDrag);

const isWeb = function () {
  return !window.hasOwnProperty("setRBStatus");
};

Vue.prototype.$isWeb = isWeb();
Vue.prototype.$echarts = echarts;

new Vue({
  router,
  store,
  render: (h) => h(App),
  beforeCreate() {
    Vue.prototype.$bus = this;
  },
}).$mount("#app");
