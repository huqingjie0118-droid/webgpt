<template>
  <div class="home-wrapper">
    <!-- 顶部导航栏 -->
    <div class="top-nav">
      <div class="nav-left">
        <div class="logo">
          <img src="@/assets/chat/left_logo.png" alt="logo" />
        </div>
        <div class="nav-title">{{ projectName }}</div>
      </div>
      <div class="nav-right">
        <!-- 下载按钮 -->
        <div class="download-buttons">
          <el-button class="nav-btn" type="plain" @click="downloadFile('exe')">
            <span class="nav-btn-content">{{ projectName }}插件</span>
          </el-button>
          <div class="vertical-line"></div>
          <el-button class="nav-btn" type="plain" @click="downloadFile('doc')">
            <span class="nav-btn-content">使用说明</span>
          </el-button>
          <el-dropdown style="margin-left: 10px">
            <span class="el-dropdown-link">
              <i class="el-icon-more el-icon--right"></i>
            </span>
            <el-dropdown-menu slot="dropdown">
              <el-dropdown-item
                @click.native="clickDropDown(item)"
                v-for="(item, index) in dropdownMenu"
                :key="index"
                >{{ item.label }}</el-dropdown-item
              >
            </el-dropdown-menu>
          </el-dropdown>
        </div>
        
        <!-- 用户信息 -->
        <el-dropdown>
          <span class="user-dropdown-link">
            您好！{{ $store.state.user.userInfo.fullname }}
            <i class="nav-el-icon-arrow-down el-icon--right"></i>
          </span>
          <el-dropdown-menu slot="dropdown">
            <el-dropdown-item @click.native="logout">退出</el-dropdown-item>
          </el-dropdown-menu>
        </el-dropdown>
        
        <!-- 退出按钮 -->
        <i class="iconfont icon_tuichu" title="退出登录" @click="logout"></i>
      </div>
    </div>

    <!-- 主要内容区域 -->
    <div class="main-content">
      <!-- 现代感可折叠左侧边栏 -->
      <div class="left-sidebar" :class="{ 'collapsed': sidebarCollapsed }">
        <!-- 收起/展开按钮 -->
        <div class="sidebar-toggle" @click="toggleSidebar">
          <i :class="sidebarCollapsed ? 'el-icon-s-unfold' : 'el-icon-s-fold'"></i>
        </div>

        <!-- 对话区域 -->
        <div class="modern-section">
          <div class="section-header" @click="toggleSection('conversations')">
            <div class="header-left">
              <div class="section-icon">
                <i class="el-icon-chat-dot-round"></i>
              </div>
              <span v-if="!sidebarCollapsed" class="section-title">对话</span>
            </div>
            <i v-if="!sidebarCollapsed"
               :class="['expand-icon', expandedSections.conversations ? 'el-icon-arrow-up' : 'el-icon-arrow-down']">
            </i>
          </div>
          <el-collapse-transition>
            <div v-show="expandedSections.conversations && !sidebarCollapsed" class="section-content">
              <div class="modern-nav-item"
                   :class="{ 'active': isNavItemActive('chat_document') }"
                   @click="gotoChat('chat_document')">
                <div class="nav-item-icon">
                  <i class="el-icon-document"></i>
                </div>
                <span class="nav-item-text">智能问答</span>
                <div class="nav-item-indicator"></div>
              </div>
              <div class="modern-nav-item"
                   :class="{ 'active': isNavItemActive('chat_knowledge') }"
                   @click="gotoChat('chat_knowledge')">
                <div class="nav-item-icon">
                  <i class="el-icon-coin"></i>
                </div>
                <span class="nav-item-text">知识库问答</span>
                <div class="nav-item-indicator"></div>
              </div>
              <div class="modern-nav-item"
                   :class="{ 'active': isNavItemActive('chat_excel') }"
                   @click="gotoChat('chat_excel')">
                <div class="nav-item-icon">
                  <i class="el-icon-s-grid"></i>
                </div>
                <span class="nav-item-text">表格问答</span>
                <div class="nav-item-indicator"></div>
              </div>
              <div class="modern-nav-item"
                   :class="{ 'active': isNavItemActive('chat_translate') }"
                   @click="gotoChat('chat_translate')">
                <div class="nav-item-icon">
                  <i class="el-icon-refresh"></i>
                </div>
                <span class="nav-item-text">智能翻译</span>
                <div class="nav-item-indicator"></div>
              </div>
              <div class="modern-nav-item"
                   :class="{ 'active': isNavItemActive('/agenticKnowledgeAgent') }"
                   @click="gotoAgenticAgent()">
                <div class="nav-item-icon">
                  <i class="el-icon-magic-stick"></i>
                </div>
                <span class="nav-item-text">知识库智能体</span>
                <div class="nav-item-indicator"></div>
              </div>
            </div>
          </el-collapse-transition>
        </div>

        <!-- 智能体区域 -->
        <div class="modern-section">
          <div class="section-header" @click="toggleSection('agents')">
            <div class="header-left">
              <div class="section-icon">
                <i class="el-icon-user"></i>
              </div>
              <span v-if="!sidebarCollapsed" class="section-title">智能体</span>
            </div>
            <i v-if="!sidebarCollapsed"
               :class="['expand-icon', expandedSections.agents ? 'el-icon-arrow-up' : 'el-icon-arrow-down']">
            </i>
          </div>
          <el-collapse-transition>
            <div v-show="expandedSections.agents && !sidebarCollapsed" class="section-content">
              <!-- <div class="modern-nav-item"
                   :class="{ 'active': isNavItemActive('/agentList') }"
                   @click="gotoAgentList()">
                <div class="nav-item-icon">
                  <i class="el-icon-user-solid"></i>
                </div>
                <span class="nav-item-text">智能体管理</span>
                <div class="nav-item-indicator"></div>
              </div> -->
              <div class="modern-nav-item"
                   :class="{ 'active': isNavItemActive('/agentSpaceManage') }"
                   @click="gotoAgentSpace()">
                <div class="nav-item-icon">
                  <i class="el-icon-magic-stick"></i>
                </div>
                <span class="nav-item-text">智能体空间</span>
                <div class="nav-item-indicator"></div>
              </div>
            </div>
          </el-collapse-transition>
        </div>

        <!-- 工具区域 -->
        <div class="modern-section">
          <div class="section-header" @click="toggleSection('tools')">
            <div class="header-left">
              <div class="section-icon">
                <i class="el-icon-setting"></i>
              </div>
              <span v-if="!sidebarCollapsed" class="section-title">工具</span>
            </div>
            <i v-if="!sidebarCollapsed"
               :class="['expand-icon', expandedSections.tools ? 'el-icon-arrow-up' : 'el-icon-arrow-down']">
            </i>
          </div>
          <el-collapse-transition>
            <div v-show="expandedSections.tools && !sidebarCollapsed" class="section-content">
              <div class="modern-nav-item"
                   :class="{ 'active': isNavItemActive('/pdfToWord') }"
                   @click="gotoPdfToWord()">
                <div class="nav-item-icon">
                  <i class="el-icon-document-copy"></i>
                </div>
                <span class="nav-item-text">PDF转Word</span>
                <div class="nav-item-indicator"></div>
              </div>
            </div>
          </el-collapse-transition>
        </div>

        <!-- 工作区区域 -->
        <div class="modern-section">
          <div class="section-header" @click="toggleSection('workspace')">
            <div class="header-left">
              <div class="section-icon">
                <i class="el-icon-folder"></i>
              </div>
              <span v-if="!sidebarCollapsed" class="section-title">工作区</span>
            </div>
            <i v-if="!sidebarCollapsed"
               :class="['expand-icon', expandedSections.workspace ? 'el-icon-arrow-up' : 'el-icon-arrow-down']">
            </i>
          </div>
          <el-collapse-transition>
            <div v-show="expandedSections.workspace && !sidebarCollapsed" class="section-content">
              <div class="modern-nav-item"
                   :class="{ 'active': isNavItemActive('/knowledgeBase') }"
                   @click="gotoKnowledgeBase()">
                <div class="nav-item-icon">
                  <i class="el-icon-notebook-2"></i>
                </div>
                <span class="nav-item-text">知识库管理</span>
                <div class="nav-item-indicator"></div>
              </div>
              <div class="modern-nav-item"
                   :class="{ 'active': isNavItemActive('/CorpusMgrNew') }"
                   @click="gotoCorpus()">
                <div class="nav-item-icon">
                  <i class="el-icon-collection"></i>
                </div>
                <span class="nav-item-text">语料空间</span>
                <div class="nav-item-indicator"></div>
              </div>
              <div v-if="hasRoleNames(adminRole)"
                   class="modern-nav-item"
                   :class="{ 'active': isNavItemActive('/feedbackManage') }"
                   @click="gotoFeedbackManage()">
                <div class="nav-item-icon">
                  <i class="el-icon-message"></i>
                </div>
                <span class="nav-item-text">反馈管理</span>
                <div class="nav-item-indicator"></div>
              </div>
              <div v-if="hasRoleNames(adminRole)"
                   class="modern-nav-item"
                   :class="{ 'active': isNavItemActive('/modelManagement') }"
                   @click="gotoModelManagement()">
                <div class="nav-item-icon">
                  <i class="el-icon-cpu"></i>
                </div>
                <span class="nav-item-text">模型管理</span>
                <div class="nav-item-indicator"></div>
              </div>
              <div class="modern-nav-item"
                   :class="{ 'active': isNavItemActive('/mcpTools') }"
                   @click="gotoMcpTools()">
                <div class="nav-item-icon">
                  <i class="el-icon-connection"></i>
                </div>
                <span class="nav-item-text">MCP 工具</span>
                <div class="nav-item-indicator"></div>
              </div>
              <div class="modern-nav-item multimodal-kb-item"
                   :class="{ 'active': isNavItemActive('/multimodalKB') }"
                   @click="gotoMultimodalKB()">
                <div class="nav-item-icon gradient-icon">
                  <i class="el-icon-picture-outline"></i>
                </div>
                <span class="nav-item-text">多模态知识库</span>
                <el-tag size="mini" type="success" class="new-tag">NEW</el-tag>
                <div class="nav-item-indicator"></div>
              </div>
            </div>
          </el-collapse-transition>
        </div>
      </div>

      <!-- 右侧内容区域 -->
      <div class="right-content">
        <router-view></router-view>
      </div>
    </div>

    <!-- 浮动反馈组件 -->
    <floating-feedback />
  </div>
</template>

<script>
import { getInfo, loginOutAndSetLog } from '@shared/api/Login';
import { validatenull } from '@shared/utils/validate';
import FloatingFeedback from '@/components/FloatingFeedback.vue';
import bus from '@shared/utils/evenBus';

export default {
  name: 'Home',
  components: {
    FloatingFeedback
  },
  computed: {
    hasRoleNames() {
      return function (params) {
        return (
          this.userInfo &&
          this.userInfo.roleNames &&
          Array.isArray(this.userInfo.roleNames) &&
          this.userInfo.roleNames.includes(params)
        );
      };
    },
  },
  data() {
    return {
      userInfo: {},
      projectName: window.project.name,
      dropdownMenu: window.project.dropdownMenu,
      teacherRole: window.project.teacherRole,
      adminRole: window.project.adminRole,
      expandedSections: {
        conversations: true,
        agents: true,
        tools: true,
        workspace: true
      },
      sidebarCollapsed: false
    };
  },
  mounted() {
    this.userInfo = JSON.parse(localStorage.getItem('userInfo'));
    if (!Array.isArray(this.userInfo.roleNames)) {
      this.userInfo.roleNames = this.userInfo.roleNames.split(',');
    }
    const token = window.localStorage.getItem('token');
    getInfo(token).then(({ data }) => {
      if (data.success) {
        localStorage.setItem('userInfo', JSON.stringify(data.results));
        this.$store.commit('user/USER_INFO', {
          id: data.results.id,
          fullname: data.results.fullName,
          username: data.results.username,
        });
      }
    }).catch(error => {
      // 错误已在拦截器中处理（跳转登录页），这里只是避免未捕获的 Promise 错误
      console.log('获取用户信息失败:', error.message);
    });
  },
  methods: {
    toggleSection(section) {
      // 如果侧边栏收起状态下，点击任何section都先展开侧边栏
      if (this.sidebarCollapsed) {
        this.sidebarCollapsed = false;
        return;
      }
      this.expandedSections[section] = !this.expandedSections[section];
    },

    toggleSidebar() {
      this.sidebarCollapsed = !this.sidebarCollapsed;
    },
    
    clickDropDown(item) {
      if (validatenull(item.url)) {
        return;
      }
      window.open(item.url);
    },
    
    gotoChat(scene, mode) {
      this.$store.commit('SAVE_CHAT_MODE', scene);
      this.$store.commit('SAVE_CUSTOM_MODE', mode);

      // 避免重复导航到当前路由
      if (this.$route.path !== '/chatWindow') {
        this.$router.push({
          path: '/chatWindow',
        });
      } else {
        // 如果已经在 chatWindow 路由，清空当前对话ID来开始新对话
        this.$store.commit('SAVE_ID', '');

        // 强制刷新历史列表 - 通过事件总线通知 LeftChat 组件
        // 使用 $nextTick 确保状态更新后再触发刷新
        this.$nextTick(() => {
          bus.$emit('getHistoryList');
        });
      }
    },

    isNavItemActive(sceneOrPath) {
      // 如果是聊天场景（不以/开头），检查聊天模式和路由
      if (!sceneOrPath.startsWith('/')) {
        return this.$store.state.chat_mode === sceneOrPath && this.$route.path === '/chatWindow';
      }
      // 如果是路径（以/开头），直接匹配路由路径
      return this.$route.path === sceneOrPath;
    },
    
    gotoAgentList() {
      this.$router.push({ path: '/agentList' });
    },

    gotoAgentSpace() {
      this.$router.push({ path: '/agentSpaceManage' });
    },
    
    gotoCorpus() {
      this.$router.push({ path: '/CorpusMgrNew' });
    },
    
    gotoKnowledgeBase() {
      this.$store.commit('SAVE_ISSHOW', false);
      this.$store.commit('SAVE_LEFTWIDTH', 0);
      this.$store.commit('SAVE_CHAT_MODE', 'chat_knowledge');
      this.$router.push({ path: '/knowledgeBase' });
    },
    
    gotoFeedbackManage() {
      this.$router.push({ path: '/feedbackManage' });
    },
    
    gotoModelManagement() {
      this.$router.push({ path: '/modelManagement' });
    },

    gotoMcpTools() {
      this.$router.push({ path: '/mcpTools' });
    },

    gotoPdfToWord() {
      this.$router.push({ path: '/pdfToWord' });
    },

    gotoAgenticAgent() {
      this.$router.push({ path: '/agenticKnowledgeAgent' });
    },

    gotoMultimodalKB() {
      this.$router.push({ path: '/multimodalKB' });
    },

    downloadFile(type) {
      switch (type) {
        case 'doc':
          let a = document.createElement('a');
          a.href = `/file/${window.project.instructions}`;
          a.download = name;
          a.click();
          break;
        case 'exe':
          let b = document.createElement('a');
          b.href = `/file/${window.project.plugin}`;
          b.download = name;
          b.click();
          break;
        default:
          break;
      }
    },
    
    async logout() {
      loginOutAndSetLog(this.$store.state.user.userInfo.username);
      window.localStorage.clear();
      this.$store.commit('SAVE_ID', '');
      this.$router.push('/login');
    },
  },
};
</script>

<style lang="scss" scoped>
.home-wrapper {
  height: 100vh;
  width: 100vw;
  display: flex;
  flex-direction: column;
  background: #f5f7fa;
}

.top-nav {
  height: 60px;
  background: #fff;
  border-bottom: 1px solid #e6e8eb;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 24px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
  
  .nav-left {
    display: flex;
    align-items: center;
    gap: 16px;
    
    .logo {
      img {
        height: 32px;
        width: auto;
      }
    }
    
    .nav-title {
      font-size: 18px;
      font-weight: 600;
      color: #1f2937;
    }
  }
  
  .nav-right {
    display: flex;
    align-items: center;
    gap: 20px;
    
    .download-buttons {
      display: flex;
      align-items: center;
      gap: 8px;
      
      .nav-btn {
        border: none;
        background: transparent;
        padding: 6px 12px;
        
        .nav-btn-content {
          color: #2563eb;
          font-size: 14px;
        }
        
        &:hover {
          background: #f3f4f6;
        }
      }
      
      .vertical-line {
        width: 1px;
        height: 20px;
        background: #d1d5db;
      }
    }
    
    .user-dropdown-link {
      cursor: pointer;
      color: #374151;
      font-size: 14px;
      
      &:hover {
        color: #2563eb;
      }
    }
    
    .icon_tuichu {
      cursor: pointer;
      font-size: 20px;
      color: #6b7280;
      
      &:hover {
        color: #ef4444;
      }
    }
  }
}

.main-content {
  flex: 1;
  display: flex;
  overflow: hidden;
}

.left-sidebar {
  width: 200px;
  background: linear-gradient(180deg, #ffffff 0%, #fafbfc 100%);
  border-right: 1px solid #e1e5e9;
  box-shadow: 2px 0 8px rgba(0, 0, 0, 0.08);
  overflow-y: auto;
  padding: 20px 0;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;

  &.collapsed {
    width: 80px;

    .sidebar-toggle {
      right: 1px;
    }
  }
}

.sidebar-toggle {
  position: absolute;
  top: 550px;
  right: 0px;
  width: 10px;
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

.modern-section {
  margin: 0 12px 16px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.7);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(226, 232, 240, 0.8);
  overflow: hidden;
  transition: all 0.2s ease;

  &:hover {
    background: rgba(255, 255, 255, 0.9);
    border-color: rgba(148, 163, 184, 0.4);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  }

  .section-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 14px 16px;
    cursor: pointer;
    background: linear-gradient(90deg, rgba(59, 130, 246, 0.05) 0%, rgba(147, 51, 234, 0.05) 100%);
    border-bottom: 1px solid rgba(226, 232, 240, 0.6);
    transition: all 0.2s ease;

    &:hover {
      background: linear-gradient(90deg, rgba(59, 130, 246, 0.08) 0%, rgba(147, 51, 234, 0.08) 100%);
    }

    .header-left {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .section-icon {
      width: 24px;
      height: 24px;
      border-radius: 6px;
      background: linear-gradient(135deg, #3b82f6 0%);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;

      i {
        color: white;
        font-size: 12px;
      }
    }

    .section-title {
      font-weight: 600;
      color: #1e293b;
      font-size: 14px;
    }

    .expand-icon {
      font-size: 14px;
      color: #64748b;
      transition: all 0.2s ease;
    }
  }

  .section-content {
    padding: 8px;
  }
}

.modern-nav-item {
  display: flex;
  align-items: center;
  padding: 10px 12px;
  margin: 2px 0;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    left: 0;
    top: 0;
    height: 100%;
    width: 0;
    background: linear-gradient(90deg, #3b82f6 0%, #8b5cf6 100%);
    transition: width 0.3s ease;
  }

  &:hover {
    background: linear-gradient(90deg, rgba(59, 130, 246, 0.1) 0%, rgba(147, 51, 234, 0.1) 100%);
    transform: translateX(4px);

    &::before {
      width: 3px;
    }

    .nav-item-icon {
      background: linear-gradient(135deg, #3b82f6 0%);
      i {
        color: white;
      }
    }

    .nav-item-text {
      color: #1e293b;
      font-weight: 600;
    }

    .nav-item-indicator {
      opacity: 1;
      transform: translateX(0);
    }
  }

  &.active {
    background: linear-gradient(90deg, rgba(59, 130, 246, 0.15) 0%, rgba(147, 51, 234, 0.15) 100%);
    border: 1px solid rgba(59, 130, 246, 0.3);
    transform: translateX(4px);

    &::before {
      width: 3px;
    }

    .nav-item-icon {
      background: linear-gradient(135deg, #3b82f6 0%);
      i {
        color: white;
      }
    }

    .nav-item-text {
      color: #1e293b;
      font-weight: 600;
    }

    .nav-item-indicator {
      opacity: 1;
      transform: translateX(0);
    }
  }

  .nav-item-icon {
    width: 20px;
    height: 20px;
    border-radius: 4px;
    background: #f1f5f9;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-right: 12px;
    transition: all 0.2s ease;
    flex-shrink: 0;

    i {
      font-size: 11px;
      color: #64748b;
      transition: all 0.2s ease;
    }
  }

  .nav-item-text {
    font-size: 13px;
    color: #475569;
    font-weight: 500;
    transition: all 0.2s ease;
    flex: 1;
  }

  .nav-item-indicator {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: linear-gradient(135deg, #3b82f6 0%);
    opacity: 0;
    transform: translateX(-8px);
    transition: all 0.2s ease;
    flex-shrink: 0;
  }
}

// 多模态知识库入口特殊样式
.multimodal-kb-item {
  position: relative;

  .gradient-icon {
    background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%) !important;

    i {
      color: white !important;
    }
  }

  .new-tag {
    margin-left: auto;
    margin-right: 8px;
    font-size: 10px;
    padding: 0 4px;
    height: 16px;
    line-height: 14px;
    border-radius: 4px;
    animation: pulse 2s infinite;
  }

  @keyframes pulse {
    0%, 100% {
      opacity: 1;
    }
    50% {
      opacity: 0.7;
    }
  }
}

.right-content {
  flex: 1;
  overflow: hidden;
  background: #fff;
}

// 响应式设计
@media (max-width: 1200px) {
  .left-sidebar {
    width: 240px;
  }
}

@media (max-width: 768px) {
  .left-sidebar {
    width: 200px;
  }
  
  .top-nav {
    padding: 0 16px;
    
    .nav-left .nav-title {
      font-size: 16px;
    }
    
    .nav-right .download-buttons {
      display: none;
    }
  }
}
</style>
