<!--
  @description: 知识库智能体对话界面
  @file: AgenticKnowledgeAgent.vue
  @author: 胡庆杰
-->
<template>
  <div class="agentic-knowledge-agent">
    <!-- 左侧历史会话面板 -->
    <div class="history-panel" :class="{ collapsed: historyPanelCollapsed }">
      <div class="history-header">
        <template v-if="!historyPanelCollapsed">
          <span class="history-title">历史会话</span>
          <el-button
            type="text"
            size="small"
            icon="el-icon-plus"
            @click="createNewSession">
            新建
          </el-button>
        </template>
        <el-button
          type="text"
          size="small"
          :icon="historyPanelCollapsed ? 'el-icon-s-unfold' : 'el-icon-s-fold'"
          @click="toggleHistoryPanel">
        </el-button>
      </div>

      <div v-if="!historyPanelCollapsed" class="history-list">
        <div v-if="sessionsLoading" class="history-loading">
          <i class="el-icon-loading"></i>
          <span>加载中...</span>
        </div>

        <div v-else-if="sessions.length === 0" class="history-empty">
          <i class="el-icon-chat-line-square"></i>
          <span>暂无历史会话</span>
        </div>

        <div
          v-else
          v-for="session in sessions"
          :key="session.thread_id"
          class="history-item"
          :class="{ active: threadId === session.thread_id }"
          @click="loadSession(session)">
          <div class="session-info">
            <div class="session-title" :title="session.title">
              {{ session.title }}
            </div>
            <div class="session-meta">
              <span class="session-time">{{ formatRelativeTime(session.updated_at || session.created_at) }}</span>
              <span class="session-count">{{ session.message_count || 0 }} 条消息</span>
            </div>
          </div>
          <div class="session-actions" @click.stop>
            <el-dropdown trigger="click" @command="handleSessionAction($event, session)">
              <i class="el-icon-more"></i>
              <el-dropdown-menu slot="dropdown">
                <el-dropdown-item command="rename">
                  <i class="el-icon-edit"></i> 重命名
                </el-dropdown-item>
                <el-dropdown-item command="delete" divided>
                  <i class="el-icon-delete"></i> 删除
                </el-dropdown-item>
              </el-dropdown-menu>
            </el-dropdown>
          </div>
        </div>
      </div>
    </div>

    <!-- 主内容区域 -->
    <div class="main-container">
      <!-- 对话区域 -->
      <div class="chat-area">
        <!-- 顶部标题栏 -->
        <div class="chat-header">
          <div class="header-left">
            <i class="el-icon-magic-stick header-icon"></i>
            <span class="header-title">知识库智能体</span>
            <el-tag size="small" type="primary">Beta</el-tag>
          </div>
          <div class="header-right">
            <el-button
              size="small"
              type="text"
              icon="el-icon-download"
              @click="exportConversation"
              :disabled="messages.length === 0">
              导出对话
            </el-button>
            <el-button
              size="small"
              type="text"
              icon="el-icon-delete"
              @click="clearConversation">
              清空对话
            </el-button>
          </div>
        </div>

        <!-- 消息列表 -->
        <div class="messages-container" ref="messagesContainer">
          <!-- 空状态 -->
          <div v-if="messages.length === 0" class="empty-state">
            <div class="empty-icon">
              <i class="el-icon-magic-stick"></i>
            </div>
            <h3>知识库智能体</h3>
            <p>我可以帮您智能检索知识库，自动优化查询并评估结果相关性</p>
            <div class="feature-list">
              <div class="feature-item">
                <i class="el-icon-search"></i>
                <span>自动检索知识库</span>
              </div>
              <div class="feature-item">
                <i class="el-icon-refresh"></i>
                <span>智能重写查询</span>
              </div>
              <div class="feature-item">
                <i class="el-icon-star-off"></i>
                <span>评估结果相关性</span>
              </div>
            </div>
          </div>

          <!-- 消息列表 -->
          <div v-else class="messages-list">
            <div
              v-for="(message, index) in messages"
              :key="index"
              class="message-item"
              :class="{ 'user-message': message.role === 'user', 'agent-message': message.role === 'agent' }">

              <!-- 用户消息 -->
              <div v-if="message.role === 'user'" class="message-wrapper">
                <div class="message-avatar user-avatar">
                  <i class="el-icon-user"></i>
                </div>
                <div class="message-content">
                  <div class="message-header">
                    <span class="message-role">您</span>
                    <span class="message-time">{{ message.timestamp }}</span>
                  </div>
                  <div class="message-text">{{ message.content }}</div>
                </div>
              </div>

              <!-- Agent 消息 -->
              <div v-else class="message-wrapper">
                <div class="message-avatar agent-avatar">
                  <i class="el-icon-magic-stick"></i>
                </div>
                <div class="message-content">
                  <div class="message-header">
                    <span class="message-role">知识库智能体</span>
                    <span class="message-time">{{ message.timestamp }}</span>
                  </div>

                  <!-- Agent 思考过程 -->
                  <div v-if="message.retrievalHistory && message.retrievalHistory.length > 0" class="thinking-process">
                    <div
                      class="thinking-header"
                      @click="message.showDetails = !message.showDetails">
                      <i :class="message.showDetails ? 'el-icon-arrow-down' : 'el-icon-arrow-right'"></i>
                      <span>Agent 思考过程</span>
                      <el-tag size="mini" type="info">{{ message.iterations }} 次迭代</el-tag>
                    </div>

                    <el-collapse-transition>
                      <div v-show="message.showDetails" class="thinking-details">
                        <!-- 检索迭代历史 -->
                        <div class="iterations-timeline">
                          <div
                            v-for="(iteration, idx) in message.retrievalHistory"
                            :key="idx"
                            class="iteration-item">
                            <div class="iteration-badge">
                              <span>{{ idx + 1 }}</span>
                            </div>
                            <div class="iteration-content">
                              <div class="iteration-header">
                                <span class="iteration-title">第 {{ idx + 1 }} 次检索</span>
                                <el-tag
                                  size="mini"
                                  :type="getRelevanceTagType(iteration.relevance_score)">
                                  相关性: {{ (iteration.relevance_score * 100).toFixed(0) }}%
                                </el-tag>
                              </div>
                              <div class="iteration-detail">
                                <div class="detail-row">
                                  <span class="detail-label">查询内容:</span>
                                  <span class="detail-value">{{ iteration.query }}</span>
                                </div>
                                <div class="detail-row">
                                  <span class="detail-label">检索结果:</span>
                                  <span class="detail-value">{{ iteration.blocks_count }} 个文档块</span>
                                </div>
                                <div class="detail-row">
                                  <span class="detail-label">相关性评分:</span>
                                  <div class="relevance-bar">
                                    <el-progress
                                      :percentage="iteration.relevance_score * 100"
                                      :color="getRelevanceColor(iteration.relevance_score)"
                                      :show-text="false">
                                    </el-progress>
                                    <span class="relevance-value">{{ (iteration.relevance_score * 100).toFixed(2) }}%</span>
                                  </div>
                                </div>

                                <!-- 文档片段展示 -->
                                <div v-if="iteration.blocks && iteration.blocks.length > 0" class="blocks-section">
                                  <div
                                    class="blocks-toggle"
                                    @click="iteration.showBlocks = !iteration.showBlocks">
                                    <i :class="iteration.showBlocks ? 'el-icon-arrow-down' : 'el-icon-arrow-right'"></i>
                                    <span>查看文档片段 ({{ iteration.blocks.length }})</span>
                                  </div>
                                  <el-collapse-transition>
                                    <div v-show="iteration.showBlocks" class="blocks-list">
                                      <div
                                        v-for="(block, blockIdx) in iteration.blocks"
                                        :key="blockIdx"
                                        class="block-item">
                                        <div class="block-header">
                                          <span class="block-title">
                                            <i class="el-icon-document"></i>
                                            {{ block.metadata?.document_name || '未知文档' }}
                                          </span>
                                          <el-tag size="mini" type="info">
                                            得分: {{ (block.score * 100).toFixed(0) }}%
                                          </el-tag>
                                        </div>
                                        <div class="block-content">{{ block.content }}</div>
                                      </div>
                                    </div>
                                  </el-collapse-transition>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </el-collapse-transition>
                  </div>

                  <!-- 最终答案 -->
                  <div class="final-answer">
                    <div class="answer-header">
                      <i class="el-icon-chat-dot-round"></i>
                      <span>最终答案</span>
                      <el-tag
                        v-if="message.finalRelevanceScore !== undefined"
                        size="mini"
                        :type="getRelevanceTagType(message.finalRelevanceScore)">
                        相关性: {{ (message.finalRelevanceScore * 100).toFixed(0) }}%
                      </el-tag>
                    </div>
                    <div class="answer-content" v-html="formatMarkdown(message.content)"></div>
                  </div>

                  <!-- 反馈按钮 -->
                  <div class="message-feedback">
                    <el-button
                      size="mini"
                      :type="message.feedback === 'like' ? 'primary' : 'default'"
                      :plain="message.feedback !== 'like'"
                      @click="handleFeedback(message, index, 'like')">
                      <i class="el-icon-thumb"></i> 有帮助
                    </el-button>
                    <el-button
                      size="mini"
                      :type="message.feedback === 'dislike' ? 'danger' : 'default'"
                      :plain="message.feedback !== 'dislike'"
                      @click="handleFeedback(message, index, 'dislike')">
                      <i class="el-icon-thumb" style="transform: rotate(180deg);"></i> 没帮助
                    </el-button>
                    <el-button
                      v-if="message.feedback"
                      size="mini"
                      type="text"
                      @click="showFeedbackDialog(message, index)">
                      <i class="el-icon-edit-outline"></i> 添加评论
                    </el-button>
                  </div>
                </div>
              </div>
            </div>

            <!-- Loading 状态 -->
            <div v-if="isLoading" class="message-item agent-message">
              <div class="message-wrapper">
                <div class="message-avatar agent-avatar">
                  <i class="el-icon-magic-stick"></i>
                </div>
                <div class="message-content">
                  <div class="message-header">
                    <span class="message-role">知识库智能体</span>
                  </div>
                  <div class="loading-indicator">
                    <div class="loading-dots">
                      <span></span>
                      <span></span>
                      <span></span>
                    </div>
                    <span class="loading-text">{{ agentStatus }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 输入区域 -->
        <div class="input-area">
          <!-- 模型选择器 -->
          <div class="model-selector">
            <label>选择模型：</label>
            <el-select
              v-model="selectedModel"
              placeholder="请选择模型"
              size="small"
              :loading="modelsLoading"
              @change="handleModelChange">
              <el-option
                v-for="model in availableModels"
                :key="model.model_uid"
                :label="model.model_name || model.model_uid"
                :value="model.model_uid">
                <span>{{ model.model_name || model.model_uid }}</span>
                <span style="float: right; color: #8492a6; font-size: 12px;">{{ model.model_type || '' }}</span>
              </el-option>
            </el-select>
          </div>

          <div class="input-wrapper">
            <el-input
              v-model="inputMessage"
              type="textarea"
              :autosize="{ minRows: 2, maxRows: 6 }"
              placeholder="请输入您的问题，我会智能检索知识库为您解答..."
              :disabled="isLoading"
              @keydown.enter.prevent="handleEnterKey">
            </el-input>
            <div class="input-actions">
              <div class="input-hint">
                <span>按 Enter 发送，Shift + Enter 换行</span>
              </div>
              <el-button
                type="primary"
                icon="el-icon-s-promotion"
                :disabled="!inputMessage.trim() || isLoading"
                :loading="isLoading"
                @click="sendMessage">
                发送
              </el-button>
            </div>
          </div>
        </div>
      </div>

      <!-- 右侧状态面板 -->
      <div class="status-panel">
        <div class="panel-section">
          <div class="panel-header">
            <i class="el-icon-info"></i>
            <span>会话信息</span>
          </div>
          <div class="panel-content">
            <div class="info-item">
              <span class="info-label">会话 ID:</span>
              <span class="info-value" :title="threadId">{{ threadId ? truncateId(threadId) : '未开始' }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">消息数量:</span>
              <span class="info-value">{{ messages.length }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">当前模型:</span>
              <span class="info-value">{{ currentModelName || '默认' }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Agent 状态:</span>
              <el-tag
                size="mini"
                :type="isLoading ? 'warning' : 'success'">
                {{ isLoading ? agentStatus : '空闲' }}
              </el-tag>
            </div>
          </div>
        </div>

        <div class="panel-section" v-if="currentIterations > 0">
          <div class="panel-header">
            <i class="el-icon-data-analysis"></i>
            <span>实时状态</span>
          </div>
          <div class="panel-content">
            <div class="info-item">
              <span class="info-label">当前迭代:</span>
              <span class="info-value">{{ currentIterations }} 次</span>
            </div>
            <div class="info-item">
              <span class="info-label">相关性评分:</span>
              <div class="score-display">
                <el-progress
                  type="circle"
                  :percentage="currentRelevanceScore * 100"
                  :width="60"
                  :color="getRelevanceColor(currentRelevanceScore)">
                </el-progress>
              </div>
            </div>
          </div>
        </div>

        <div class="panel-section">
          <div class="panel-header">
            <i class="el-icon-question"></i>
            <span>使用说明</span>
          </div>
          <div class="panel-content help-content">
            <ul>
              <li>Agent 会自动从知识库中检索相关信息</li>
              <li>如果首次检索结果不够相关，会自动重写查询并重试</li>
              <li>最多进行 3 次迭代优化</li>
              <li>相关性评分高于 70% 表示结果质量较好</li>
            </ul>
          </div>
        </div>
      </div>
    </div>

    <!-- 重命名对话框 -->
    <el-dialog
      title="重命名会话"
      :visible.sync="renameDialogVisible"
      width="400px"
      :close-on-click-modal="false">
      <el-input
        v-model="renameTitle"
        placeholder="请输入新的会话标题"
        maxlength="50"
        show-word-limit>
      </el-input>
      <span slot="footer" class="dialog-footer">
        <el-button @click="renameDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmRename">确定</el-button>
      </span>
    </el-dialog>

    <!-- 反馈评论对话框 -->
    <el-dialog
      title="添加反馈评论"
      :visible.sync="feedbackDialogVisible"
      width="500px"
      :close-on-click-modal="false">
      <el-input
        v-model="feedbackComment"
        type="textarea"
        :rows="4"
        placeholder="请输入您的反馈意见，帮助我们改进..."
        maxlength="500"
        show-word-limit>
      </el-input>
      <span slot="footer" class="dialog-footer">
        <el-button @click="feedbackDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitFeedbackComment">提交</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import {
  invokeAgenticKnowledgeAgent,
  getAgentHistory,
  getAgentSessions,
  saveAgentSession,
  deleteAgentSession,
  renameAgentSession,
  saveAgentFeedback,
  getAvailableModels
} from '@shared/api/Agent';
import { marked } from 'marked';

// localStorage key for messages
const AGENT_MESSAGES_KEY = 'agentMessages';

export default {
  name: 'AgenticKnowledgeAgent',
  data() {
    return {
      // 对话数据
      messages: [],
      inputMessage: '',
      isLoading: false,

      // 会话状态
      threadId: null,
      agentStatus: '思考中...',

      // 实时状态
      currentIterations: 0,
      currentRelevanceScore: 0,

      // 历史会话
      historyPanelCollapsed: false,
      sessions: [],
      sessionsLoading: false,

      // 模型选择
      selectedModel: '',
      availableModels: [],
      modelsLoading: false,

      // 重命名对话框
      renameDialogVisible: false,
      renameTitle: '',
      renameSession: null,

      // 反馈对话框
      feedbackDialogVisible: false,
      feedbackComment: '',
      feedbackMessage: null,
      feedbackMessageIndex: -1,
    };
  },

  computed: {
    currentModelName() {
      if (!this.selectedModel) return '';
      const model = this.availableModels.find(m => m.model_uid === this.selectedModel);
      return model ? (model.model_name || model.model_uid) : '';
    }
  },

  mounted() {
    this.loadSessions();
    this.loadAvailableModels();
    this.$nextTick(() => {
      this.scrollToBottom();
    });
  },

  methods: {
    // 加载历史会话列表
    async loadSessions() {
      this.sessionsLoading = true;
      try {
        const response = await getAgentSessions();
        this.sessions = response.data || [];
      } catch (error) {
        console.error('加载会话列表失败:', error);
      } finally {
        this.sessionsLoading = false;
      }
    },

    // 加载可用模型列表
    async loadAvailableModels() {
      this.modelsLoading = true;
      try {
        const response = await getAvailableModels();
        console.log('模型列表响应:', response);

        // /api/xinference/models/all-llm 直接返回模型数组
        // response_model=list[Union[XinferenceModel, RegisteredModel]]
        if (response.data && Array.isArray(response.data)) {
          this.availableModels = response.data;
        } else {
          this.availableModels = [];
        }

        // 设置默认模型
        if (this.availableModels.length > 0 && !this.selectedModel) {
          this.selectedModel = this.availableModels[0].model_uid;
        }
      } catch (error) {
        console.error('加载模型列表失败:', error);
        // 使用模拟数据
        this.availableModels = [
          { model_uid: 'Qwen3-32B', model_name: 'Qwen3-32B', model_type: 'LLM', model_source: 'xinference' },
          { model_uid: 'Qwen2.5-14B', model_name: 'Qwen2.5-14B', model_type: 'LLM', model_source: 'xinference' }
        ];
        this.selectedModel = 'Qwen3-32B';
      } finally {
        this.modelsLoading = false;
      }
    },

    // 创建新会话
    createNewSession() {
      this.messages = [];
      this.threadId = null;
      this.currentIterations = 0;
      this.currentRelevanceScore = 0;
      this.$message.success('已创建新会话');
    },

    // 加载会话
    async loadSession(session) {
      if (this.threadId === session.thread_id) return;

      this.threadId = session.thread_id;
      this.messages = [];
      this.currentIterations = 0;
      this.currentRelevanceScore = 0;

      // 尝试从localStorage加载消息
      const messagesKey = `${AGENT_MESSAGES_KEY}_${session.thread_id}`;
      const savedMessages = localStorage.getItem(messagesKey);
      if (savedMessages) {
        this.messages = JSON.parse(savedMessages);
        this.scrollToBottom();
        return;
      }

      // 尝试从后端加载历史
      try {
        const response = await getAgentHistory(session.thread_id);
        if (response.data && response.data.messages) {
          this.messages = response.data.messages.map(msg => ({
            role: msg.role === 'assistant' ? 'agent' : msg.role,
            content: msg.content,
            timestamp: msg.timestamp || this.getCurrentTime(),
            showDetails: false
          }));
        }
      } catch (error) {
        console.error('加载会话历史失败:', error);
      }

      this.scrollToBottom();
    },

    // 切换历史面板
    toggleHistoryPanel() {
      this.historyPanelCollapsed = !this.historyPanelCollapsed;
    },

    // 处理会话操作
    handleSessionAction(action, session) {
      if (action === 'rename') {
        this.renameSession = session;
        this.renameTitle = session.title;
        this.renameDialogVisible = true;
      } else if (action === 'delete') {
        this.confirmDeleteSession(session);
      }
    },

    // 确认删除会话
    confirmDeleteSession(session) {
      this.$confirm('确定要删除该会话吗？删除后无法恢复。', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }).then(async () => {
        try {
          await deleteAgentSession(session.thread_id);
          // 删除本地存储的消息
          localStorage.removeItem(`${AGENT_MESSAGES_KEY}_${session.thread_id}`);
          // 从列表中移除
          this.sessions = this.sessions.filter(s => s.thread_id !== session.thread_id);
          // 如果删除的是当前会话，清空界面
          if (this.threadId === session.thread_id) {
            this.createNewSession();
          }
          this.$message.success('会话已删除');
        } catch (error) {
          this.$message.error('删除会话失败');
        }
      }).catch(() => {});
    },

    // 确认重命名
    async confirmRename() {
      if (!this.renameTitle.trim()) {
        this.$message.warning('请输入会话标题');
        return;
      }

      try {
        await renameAgentSession(this.renameSession.thread_id, this.renameTitle.trim());
        // 更新本地列表
        const index = this.sessions.findIndex(s => s.thread_id === this.renameSession.thread_id);
        if (index >= 0) {
          this.sessions[index].title = this.renameTitle.trim();
        }
        this.renameDialogVisible = false;
        this.$message.success('重命名成功');
      } catch (error) {
        this.$message.error('重命名失败');
      }
    },

    // 模型变更处理
    handleModelChange(newModel) {
      if (this.messages.length > 0) {
        this.$confirm('切换模型将开启新会话，当前对话将被保存。确定要切换吗？', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'info',
        }).then(() => {
          this.selectedModel = newModel;
          this.createNewSession();
        }).catch(() => {
          // 恢复之前的选择
          this.selectedModel = this.selectedModel;
        });
      }
    },

    // 发送消息
    async sendMessage() {
      if (!this.inputMessage.trim() || this.isLoading) return;

      const userMessage = this.inputMessage.trim();
      this.inputMessage = '';

      // 添加用户消息
      this.messages.push({
        role: 'user',
        content: userMessage,
        timestamp: this.getCurrentTime(),
      });

      this.scrollToBottom();

      // 调用 Agent
      this.isLoading = true;
      this.agentStatus = '正在思考...';
      this.currentIterations = 0;
      this.currentRelevanceScore = 0;

      try {
        const requestData = {
          message: userMessage,
          thread_id: this.threadId,
        };

        // 如果选择了模型，添加到请求中
        if (this.selectedModel && this.selectedModel !== 'default') {
          requestData.model_uid = this.selectedModel;

          // 查找模型对象，获取 model_source
          const selectedModelObj = this.availableModels.find(m => m.model_uid === this.selectedModel);
          if (selectedModelObj && selectedModelObj.model_source) {
            requestData.model_source = selectedModelObj.model_source;
          }
        }

        const response = await invokeAgenticKnowledgeAgent(requestData);

        const data = response.data;

        // 更新线程 ID
        if (data.thread_id) {
          this.threadId = data.thread_id;
        }

        // 处理检索历史，添加showBlocks属性
        const retrievalHistory = (data.retrieval_history || []).map(iter => ({
          ...iter,
          showBlocks: false
        }));

        // 添加 Agent 回复
        const agentMessage = {
          role: 'agent',
          content: data.message || '抱歉，我无法生成回复。',
          timestamp: this.getCurrentTime(),
          iterations: data.iterations || 0,
          finalRelevanceScore: data.final_relevance_score,
          retrievalHistory: retrievalHistory,
          showDetails: false,
          feedback: null,
        };

        this.messages.push(agentMessage);

        // 更新实时状态
        this.currentIterations = data.iterations || 0;
        this.currentRelevanceScore = data.final_relevance_score || 0;

        // 保存会话信息
        await this.saveCurrentSession(userMessage);

        this.scrollToBottom();
      } catch (error) {
        console.error('调用 Agent 失败:', error);
        this.$message.error('调用 Agent 失败，请稍后重试');

        // 添加错误消息
        this.messages.push({
          role: 'agent',
          content: '抱歉，处理您的请求时出现错误，请稍后重试。',
          timestamp: this.getCurrentTime(),
          isError: true,
        });
      } finally {
        this.isLoading = false;
        this.agentStatus = '空闲';
      }
    },

    // 保存当前会话
    async saveCurrentSession(firstMessage) {
      if (!this.threadId) return;

      // 生成会话标题
      const title = this.messages.length > 0
        ? this.messages[0].content.substring(0, 20) + (this.messages[0].content.length > 20 ? '...' : '')
        : '新会话';

      const session = {
        thread_id: this.threadId,
        title: title,
        message_count: this.messages.length,
        created_at: Date.now(),
        updated_at: Date.now(),
      };

      // 检查是否已存在
      const existingIndex = this.sessions.findIndex(s => s.thread_id === this.threadId);
      if (existingIndex >= 0) {
        session.created_at = this.sessions[existingIndex].created_at;
        session.title = this.sessions[existingIndex].title;
      }

      await saveAgentSession(session);

      // 保存消息到localStorage
      const messagesKey = `${AGENT_MESSAGES_KEY}_${this.threadId}`;
      localStorage.setItem(messagesKey, JSON.stringify(this.messages));

      // 更新本地列表
      await this.loadSessions();
    },

    // 处理反馈
    async handleFeedback(message, index, type) {
      // 如果点击相同的反馈，取消反馈
      if (message.feedback === type) {
        message.feedback = null;
      } else {
        message.feedback = type;
      }

      // 保存反馈
      if (this.threadId) {
        try {
          await saveAgentFeedback({
            thread_id: this.threadId,
            message_index: index,
            type: message.feedback,
          });
        } catch (error) {
          console.error('保存反馈失败:', error);
        }
      }

      // 更新本地存储
      if (this.threadId) {
        const messagesKey = `${AGENT_MESSAGES_KEY}_${this.threadId}`;
        localStorage.setItem(messagesKey, JSON.stringify(this.messages));
      }
    },

    // 显示反馈评论对话框
    showFeedbackDialog(message, index) {
      this.feedbackMessage = message;
      this.feedbackMessageIndex = index;
      this.feedbackComment = message.feedbackComment || '';
      this.feedbackDialogVisible = true;
    },

    // 提交反馈评论
    async submitFeedbackComment() {
      if (this.feedbackMessage) {
        this.feedbackMessage.feedbackComment = this.feedbackComment;

        // 保存反馈
        if (this.threadId) {
          try {
            await saveAgentFeedback({
              thread_id: this.threadId,
              message_index: this.feedbackMessageIndex,
              type: this.feedbackMessage.feedback,
              comment: this.feedbackComment,
            });
          } catch (error) {
            console.error('保存反馈评论失败:', error);
          }
        }

        // 更新本地存储
        if (this.threadId) {
          const messagesKey = `${AGENT_MESSAGES_KEY}_${this.threadId}`;
          localStorage.setItem(messagesKey, JSON.stringify(this.messages));
        }
      }

      this.feedbackDialogVisible = false;
      this.$message.success('反馈已提交');
    },

    // 导出对话记录
    exportConversation() {
      if (this.messages.length === 0) {
        this.$message.warning('暂无对话记录可导出');
        return;
      }

      let markdown = `# 知识库智能体对话\n\n`;
      markdown += `**会话 ID**: ${this.threadId || '未知'}\n`;
      markdown += `**创建时间**: ${new Date().toLocaleString()}\n`;
      markdown += `**消息数量**: ${this.messages.length}\n`;
      if (this.currentModelName) {
        markdown += `**使用模型**: ${this.currentModelName}\n`;
      }
      markdown += `\n---\n\n`;

      this.messages.forEach(msg => {
        if (msg.role === 'user') {
          markdown += `## 用户\n${msg.content}\n\n`;
        } else {
          // Agent 思考过程
          if (msg.retrievalHistory && msg.retrievalHistory.length > 0) {
            markdown += `## Agent 思考过程\n\n`;
            msg.retrievalHistory.forEach(iter => {
              markdown += `### 第 ${iter.iteration + 1} 次迭代\n`;
              markdown += `- **查询**: ${iter.query}\n`;
              markdown += `- **检索结果**: ${iter.blocks_count} 个文档块\n`;
              markdown += `- **相关性评分**: ${(iter.relevance_score * 100).toFixed(2)}%\n`;
              if (iter.feedback) {
                markdown += `- **评估反馈**: ${iter.feedback}\n`;
              }
              // 导出文档片段
              if (iter.blocks && iter.blocks.length > 0) {
                markdown += `\n**检索到的文档片段:**\n`;
                iter.blocks.forEach((block, idx) => {
                  markdown += `\n${idx + 1}. **${block.metadata?.document_name || '未知文档'}** (得分: ${(block.score * 100).toFixed(0)}%)\n`;
                  markdown += `   > ${block.content.substring(0, 200)}${block.content.length > 200 ? '...' : ''}\n`;
                });
              }
              markdown += `\n`;
            });
          }

          markdown += `## Agent 回答\n\n${msg.content}\n\n`;

          // 添加反馈信息
          if (msg.feedback) {
            markdown += `> **用户反馈**: ${msg.feedback === 'like' ? '有帮助' : '没帮助'}`;
            if (msg.feedbackComment) {
              markdown += ` - ${msg.feedbackComment}`;
            }
            markdown += `\n\n`;
          }

          markdown += `---\n\n`;
        }
      });

      // 创建并下载文件
      const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
      a.download = `知识库智能体对话_${timestamp}.md`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      this.$message.success('对话已导出');
    },

    // 处理回车键
    handleEnterKey(event) {
      if (event.shiftKey) {
        // Shift + Enter: 换行（默认行为）
        return;
      } else {
        // Enter: 发送消息
        event.preventDefault();
        this.sendMessage();
      }
    },

    // 清空对话
    clearConversation() {
      this.$confirm('确定要清空当前对话吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }).then(() => {
        this.messages = [];
        this.threadId = null;
        this.currentIterations = 0;
        this.currentRelevanceScore = 0;
        this.$message.success('对话已清空');
      }).catch(() => {
        // 取消操作
      });
    },

    // 滚动到底部
    scrollToBottom() {
      this.$nextTick(() => {
        const container = this.$refs.messagesContainer;
        if (container) {
          container.scrollTop = container.scrollHeight;
        }
      });
    },

    // 获取当前时间
    getCurrentTime() {
      const now = new Date();
      const hours = String(now.getHours()).padStart(2, '0');
      const minutes = String(now.getMinutes()).padStart(2, '0');
      return `${hours}:${minutes}`;
    },

    // 格式化 Markdown
    formatMarkdown(text) {
      return marked(text || '');
    },

    // 格式化相对时间
    formatRelativeTime(timestamp) {
      if (!timestamp) return '';
      const now = Date.now();
      const diff = now - timestamp;
      const minutes = Math.floor(diff / 60000);
      const hours = Math.floor(diff / 3600000);
      const days = Math.floor(diff / 86400000);

      if (minutes < 1) return '刚刚';
      if (minutes < 60) return `${minutes}分钟前`;
      if (hours < 24) return `${hours}小时前`;
      if (days < 7) return `${days}天前`;

      const date = new Date(timestamp);
      return `${date.getMonth() + 1}/${date.getDate()}`;
    },

    // 截断ID显示
    truncateId(id) {
      if (!id || id.length <= 12) return id;
      return id.substring(0, 8) + '...';
    },

    // 获取相关性标签类型
    getRelevanceTagType(score) {
      if (score >= 0.7) return 'success';
      if (score >= 0.5) return 'warning';
      return 'danger';
    },

    // 获取相关性颜色
    getRelevanceColor(score) {
      if (score >= 0.7) {
        return '#67C23A'; // 绿色
      } else if (score >= 0.5) {
        return '#E6A23C'; // 黄色
      } else {
        return '#F56C6C'; // 红色
      }
    },
  },
};
</script>

<style lang="scss" scoped>
.agentic-knowledge-agent {
  height: 100%;
  display: flex;
  background: #f5f7fa;
}

// 左侧历史会话面板
.history-panel {
  width: 280px;
  background: #fff;
  margin: 16px;
  margin-right: 8px;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  display: flex;
  flex-direction: column;
  transition: width 0.3s ease;
  overflow: hidden;

  &.collapsed {
    width: 48px;

    .history-header {
      justify-content: center;
      padding: 12px 8px;
    }
  }
}

.history-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  border-bottom: 1px solid #e6e8eb;
  background: linear-gradient(90deg, rgba(59, 130, 246, 0.05) 0%, rgba(147, 51, 234, 0.05) 100%);

  .history-title {
    font-size: 16px;
    font-weight: 600;
    color: #1f2937;
  }
}

.history-list {
  flex: 1;
  overflow-y: auto;
  padding: 8px;
}

.history-loading,
.history-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 16px;
  color: #9ca3af;

  i {
    font-size: 32px;
    margin-bottom: 12px;
  }

  span {
    font-size: 14px;
  }
}

.history-item {
  display: flex;
  align-items: center;
  padding: 12px;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
  margin-bottom: 4px;

  &:hover {
    background: #f3f4f6;
  }

  &.active {
    background: linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, rgba(147, 51, 234, 0.1) 100%);
    border: 1px solid rgba(59, 130, 246, 0.2);
  }

  .session-info {
    flex: 1;
    min-width: 0;
  }

  .session-title {
    font-size: 14px;
    font-weight: 500;
    color: #1f2937;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    margin-bottom: 4px;
  }

  .session-meta {
    display: flex;
    gap: 8px;
    font-size: 12px;
    color: #9ca3af;
  }

  .session-actions {
    opacity: 0;
    transition: opacity 0.2s;

    i {
      padding: 4px;
      cursor: pointer;
      color: #6b7280;

      &:hover {
        color: #3b82f6;
      }
    }
  }

  &:hover .session-actions {
    opacity: 1;
  }
}

.main-container {
  flex: 1;
  display: flex;
  overflow: hidden;
}

// 对话区域
.chat-area {
  flex: 1;
  display: flex;
  flex-direction: column;
  background: #fff;
  margin: 16px;
  margin-right: 8px;
  margin-left: 0;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  overflow: hidden;
}

.chat-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
  border-bottom: 1px solid #e6e8eb;
  background: linear-gradient(90deg, rgba(59, 130, 246, 0.05) 0%, rgba(147, 51, 234, 0.05) 100%);

  .header-left {
    display: flex;
    align-items: center;
    gap: 12px;

    .header-icon {
      font-size: 24px;
      color: #3b82f6;
    }

    .header-title {
      font-size: 18px;
      font-weight: 600;
      color: #1f2937;
    }
  }

  .header-right {
    display: flex;
    gap: 8px;
  }
}

.messages-container {
  flex: 1;
  overflow-y: auto;
  padding: 24px;
}

// 空状态
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #6b7280;

  .empty-icon {
    width: 80px;
    height: 80px;
    border-radius: 50%;
    background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 24px;

    i {
      font-size: 40px;
      color: white;
    }
  }

  h3 {
    font-size: 24px;
    font-weight: 600;
    color: #1f2937;
    margin-bottom: 8px;
  }

  p {
    font-size: 14px;
    color: #6b7280;
    margin-bottom: 32px;
  }

  .feature-list {
    display: flex;
    gap: 32px;

    .feature-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;

      i {
        font-size: 32px;
        color: #3b82f6;
      }

      span {
        font-size: 14px;
        color: #6b7280;
      }
    }
  }
}

// 消息列表
.messages-list {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.message-item {
  display: flex;

  &.user-message {
    justify-content: flex-end;
  }

  &.agent-message {
    justify-content: flex-start;
  }
}

.message-wrapper {
  display: flex;
  gap: 12px;
  max-width: 85%;
}

.message-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  &.user-avatar {
    background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);

    i {
      color: white;
      font-size: 20px;
    }
  }

  &.agent-avatar {
    background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%);

    i {
      color: white;
      font-size: 20px;
    }
  }
}

.message-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.message-header {
  display: flex;
  align-items: center;
  gap: 8px;

  .message-role {
    font-weight: 600;
    color: #1f2937;
    font-size: 14px;
  }

  .message-time {
    font-size: 12px;
    color: #9ca3af;
  }
}

.message-text {
  padding: 12px 16px;
  background: linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%);
  border-radius: 8px;
  color: #1f2937;
  line-height: 1.6;
  font-size: 14px;
}

// Agent 思考过程
.thinking-process {
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  overflow: hidden;
  margin-bottom: 12px;

  .thinking-header {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 12px 16px;
    background: #f3f4f6;
    cursor: pointer;
    transition: background 0.2s;

    &:hover {
      background: #e5e7eb;
    }

    i {
      font-size: 14px;
      color: #6b7280;
    }

    span {
      flex: 1;
      font-weight: 600;
      color: #374151;
      font-size: 14px;
    }
  }

  .thinking-details {
    padding: 16px;
  }
}

// 迭代时间线
.iterations-timeline {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.iteration-item {
  display: flex;
  gap: 16px;
  position: relative;

  &:not(:last-child)::after {
    content: '';
    position: absolute;
    left: 15px;
    top: 32px;
    bottom: -16px;
    width: 2px;
    background: linear-gradient(180deg, #3b82f6 0%, #8b5cf6 100%);
  }
}

.iteration-badge {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  box-shadow: 0 2px 8px rgba(59, 130, 246, 0.3);

  span {
    color: white;
    font-weight: 600;
    font-size: 14px;
  }
}

.iteration-content {
  flex: 1;
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 12px 16px;
}

.iteration-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;

  .iteration-title {
    font-weight: 600;
    color: #1f2937;
    font-size: 14px;
  }
}

.iteration-detail {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.detail-row {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  font-size: 13px;

  .detail-label {
    color: #6b7280;
    font-weight: 500;
    flex-shrink: 0;
  }

  .detail-value {
    color: #1f2937;
    flex: 1;
  }
}

.relevance-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1;

  .el-progress {
    flex: 1;
  }

  .relevance-value {
    font-weight: 600;
    color: #1f2937;
    font-size: 13px;
    flex-shrink: 0;
  }
}

// 文档片段展示
.blocks-section {
  margin-top: 12px;
  border-top: 1px dashed #e5e7eb;
  padding-top: 12px;
}

.blocks-toggle {
  display: flex;
  align-items: center;
  gap: 4px;
  cursor: pointer;
  font-size: 13px;
  color: #3b82f6;

  &:hover {
    color: #2563eb;
  }
}

.blocks-list {
  margin-top: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.block-item {
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  padding: 10px;

  .block-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 8px;

    .block-title {
      font-size: 12px;
      font-weight: 500;
      color: #374151;
      display: flex;
      align-items: center;
      gap: 4px;

      i {
        color: #3b82f6;
      }
    }
  }

  .block-content {
    font-size: 12px;
    color: #6b7280;
    line-height: 1.6;
    max-height: 100px;
    overflow-y: auto;
    background: white;
    padding: 8px;
    border-radius: 4px;
  }
}

// 最终答案
.final-answer {
  background: white;
  border: 2px solid #3b82f6;
  border-radius: 8px;
  overflow: hidden;

  .answer-header {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 12px 16px;
    background: linear-gradient(90deg, rgba(59, 130, 246, 0.1) 0%, rgba(147, 51, 234, 0.1) 100%);
    border-bottom: 1px solid #e5e7eb;

    i {
      font-size: 16px;
      color: #3b82f6;
    }

    span {
      flex: 1;
      font-weight: 600;
      color: #1f2937;
      font-size: 14px;
    }
  }

  .answer-content {
    padding: 16px;
    color: #1f2937;
    line-height: 1.8;
    font-size: 14px;

    ::v-deep {
      p {
        margin-bottom: 12px;

        &:last-child {
          margin-bottom: 0;
        }
      }

      ul, ol {
        margin: 12px 0;
        padding-left: 24px;
      }

      li {
        margin-bottom: 8px;
      }

      code {
        background: #f3f4f6;
        padding: 2px 6px;
        border-radius: 4px;
        font-family: 'Courier New', monospace;
        font-size: 13px;
      }

      pre {
        background: #1f2937;
        color: #f9fafb;
        padding: 16px;
        border-radius: 8px;
        overflow-x: auto;
        margin: 12px 0;

        code {
          background: transparent;
          padding: 0;
          color: #f9fafb;
        }
      }
    }
  }
}

// 反馈按钮
.message-feedback {
  display: flex;
  gap: 8px;
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px dashed #e5e7eb;
}

// Loading 指示器
.loading-indicator {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  background: #f9fafb;
  border-radius: 8px;

  .loading-dots {
    display: flex;
    gap: 4px;

    span {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #3b82f6;
      animation: loading-bounce 1.4s infinite ease-in-out both;

      &:nth-child(1) {
        animation-delay: -0.32s;
      }

      &:nth-child(2) {
        animation-delay: -0.16s;
      }
    }
  }

  .loading-text {
    color: #6b7280;
    font-size: 14px;
  }
}

@keyframes loading-bounce {
  0%, 80%, 100% {
    transform: scale(0);
    opacity: 0.5;
  }
  40% {
    transform: scale(1);
    opacity: 1;
  }
}

// 输入区域
.input-area {
  border-top: 1px solid #e6e8eb;
  padding: 16px 24px;
  background: #f9fafb;
}

// 模型选择器
.model-selector {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;

  label {
    font-size: 13px;
    color: #6b7280;
    flex-shrink: 0;
  }

  .el-select {
    width: 200px;
  }
}

.input-wrapper {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.input-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;

  .input-hint {
    font-size: 12px;
    color: #9ca3af;
  }
}

// 右侧状态面板
.status-panel {
  width: 320px;
  background: #fff;
  margin: 16px;
  margin-left: 8px;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 16px;
}

.panel-section {
  background: #f9fafb;
  border-radius: 8px;
  overflow: hidden;
}

.panel-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  background: linear-gradient(90deg, rgba(59, 130, 246, 0.1) 0%, rgba(147, 51, 234, 0.1) 100%);
  border-bottom: 1px solid #e5e7eb;

  i {
    font-size: 16px;
    color: #3b82f6;
  }

  span {
    font-weight: 600;
    color: #1f2937;
    font-size: 14px;
  }
}

.panel-content {
  padding: 16px;
}

.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  font-size: 13px;

  &:last-child {
    margin-bottom: 0;
  }

  .info-label {
    color: #6b7280;
    font-weight: 500;
  }

  .info-value {
    color: #1f2937;
    font-weight: 600;
  }
}

.score-display {
  display: flex;
  justify-content: center;
  margin-top: 12px;
}

.help-content {
  ul {
    list-style: none;
    padding: 0;
    margin: 0;

    li {
      position: relative;
      padding-left: 20px;
      margin-bottom: 12px;
      font-size: 13px;
      color: #6b7280;
      line-height: 1.6;

      &:last-child {
        margin-bottom: 0;
      }

      &::before {
        content: '\2022';
        position: absolute;
        left: 8px;
        color: #3b82f6;
        font-weight: bold;
      }
    }
  }
}

// 响应式设计
@media (max-width: 1400px) {
  .history-panel {
    width: 240px;
  }

  .status-panel {
    width: 280px;
  }
}

@media (max-width: 1200px) {
  .history-panel {
    width: 48px;

    .history-header {
      justify-content: center;
      padding: 12px 8px;

      .history-title,
      .el-button:first-child {
        display: none;
      }
    }

    .history-list {
      display: none;
    }
  }

  .status-panel {
    width: 260px;
  }
}

@media (max-width: 768px) {
  .agentic-knowledge-agent {
    flex-direction: column;
  }

  .history-panel {
    display: none;
  }

  .main-container {
    flex-direction: column;
  }

  .chat-area {
    margin: 8px;
  }

  .status-panel {
    width: 100%;
    margin: 8px;
  }
}
</style>
