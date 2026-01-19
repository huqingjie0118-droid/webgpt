/*
 * @Description:
 * @Author: 张潇康
 * @LastEditTime: 2025-06-09 08:56:21
 * @FilePath: /webgpt/vue.config.js
 */
const path = require("path");
const HtmlWebpackPlugin = require("html-webpack-plugin");
const fs = require("fs");

function resolve (dir) {
  return path.join(__dirname, dir);
}

// 读取 env.js 文件并解析项目名称
const envPath = path.resolve(__dirname, "./public/env.js");
let projectName = "默认项目名称"; // 设置一个默认值
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, "utf-8");
  const match = envContent.match(/name:\s*["'](.+?)["']/); // 匹配 name 的值
  if (match && match[1]) {
    projectName = match[1];
  }
}

// 增加 EventEmitter 监听器限制，避免内存泄漏警告
process.setMaxListeners(20);

module.exports = {
  transpileDependencies: true,
  devServer: {
    host: '192.168.48.128',
    port: 7083,
    // 在服务器启动时设置最大监听器数量，避免多代理配置导致的警告
    onListening: function(devServer) {
      if (!devServer) {
        throw new Error('webpack-dev-server is not defined');
      }
      const server = devServer.server;
      if (server) {
        server.setMaxListeners(20); // 设置服务器实例的最大监听器数量
      }
    },
    proxy: {
      // FileLoader 文档解析服务
      "/api/fileloader": {
        target: "http://192.168.48.128:5055",
        changeOrigin: true,
        pathRewrite: {
          "^/api/fileloader": "",
        },
      },
      // 登录
      "/api/login": {
        target: "http://192.168.48.128:8001",
        changeOrigin: true,
        pathRewrite: {
          "^/api/login": "",
        },
      },
      "/api/sysMgr": {
        target: "http://192.168.48.128:8001",
        changeOrigin: true,
        pathRewrite: {
          "^/api/sysMgr": "",
        },
      },
      "/api/fileService": {
        target: "http://192.168.48.128:8002/api/v1/files",
        changeOrigin: true,
        pathRewrite: {
          "^/api/fileService": "",
        },
      },
      "/api/xinference": {
        target: "http://192.168.48.128:5000/",
        changeOrigin: true,
        ws: false,
      },
      "/api/utils": {
        target: "http://192.168.48.128:5000/api/utils/",
        changeOrigin: true,
        pathRewrite: {
          "^/api/utils": "",
        },
      },
      // PDF 转 Word 服务
      "/api/convert": {
        target: "http://192.168.48.128:5055",
        changeOrigin: true,
        pathRewrite: {
          "^/api/convert": "/api/convert",
        },
      },
      // PDF 转换历史服务（orientgpt-file）
      // 注意：路径末尾添加 /，避免 FastAPI 307 重定向导致跨端口时丢失 Authorization 头
      "/api/v1/pdf-conversion-history": {
        target: "http://192.168.48.128:8002",
        changeOrigin: true,
        pathRewrite: {
          "^/api/v1/pdf-conversion-history": "/api/v1/pdf-conversion-history/",
        },
      },
      // MCP服务器管理接口 (新增) - 优先级高于通用/api规则
      "/api/ai-mcp-servers": {
        target: "http://192.168.48.128:5000",
        changeOrigin: true,
        ws: false,
      },
      // 多模态知识库服务
      "/multimodal-kb": {
        target: "http://192.168.48.128:8003",
        changeOrigin: true,
        pathRewrite: {
          "^/multimodal-kb": "",
        },
      },
      // 通用 /api 规则放在最后(作为fallback)
      "/api": {
        target: "http://192.168.48.128:5000/",
        changeOrigin: true,
        ws: false,
      },
      "/knowledge": {
        target: "http://192.168.48.128:5000/",
        changeOrigin: true,
        ws: false,
      },
      "/tool": {
        target: "http://192.168.48.128:5000/",
        changeOrigin: true,
        ws: false,
      },
      "/chat": {
        target: "http://192.168.48.128:5000/",
        changeOrigin: true,
        ws: false,
      },
      "/corpus": {
        target: "http://192.168.48.128:5000/",
        changeOrigin: true,
        ws: false,
      },
      "/feedback": {
        target: "http://192.168.48.128:5000/",
        changeOrigin: true,
        ws: false,
      },
    },
    client: {
      overlay: false,
      // 移除WebSocket客户端配置
    },
  },
  chainWebpack: (config) => {
    // 修改默认的 HtmlWebpackPlugin 配置
    config.plugin("html").tap((args) => {
      args[0].title = projectName; // 动态设置标题
      return args;
    });
    config.module
      .rule("js")
      .include.add(path.resolve(__dirname, "../shared/src"))
      .end();
  },
  configureWebpack: {
    resolve: {
      alias: {
        "@": resolve("src"),
        "@shared": path.resolve(__dirname, "../shared/src"),
      },
    },
  },
  css: {
    loaderOptions: {
      scss: {
        additionalData: (content, loaderContext) => {
          // Avoid circular import in var.scss itself
          if (loaderContext.resourcePath.includes('var.scss')) {
            return content;
          }
          // Sass 3.0.0 将移除对 @import 规则的支持，这里使用 @use 规则替代 @import
          return `@use "~@/assets/css/var.scss" as *; ${content}`;
        },
      },
    },
  },
};
