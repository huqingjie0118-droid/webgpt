<!--
  @description: Dify智能体对话窗口组件
  @file: DifyChatWindow.vue
  @module: components
 -->
<template>
	<div class="dify-chat-window-wrapper">
		<!-- 左侧聊天历史栏 -->
		<div class="left-chat-container" v-if="shouldShowLeftChat">
			<left-chat></left-chat>
		</div>

		<!-- 主聊天窗口 -->
		<div class="dify-chat-window" :style="{ width: shouldShowLeftChat && $store.state.isShow ? `calc(100% - ${$store.state.leftWidth}px)` : '100%' }">
			<div class="chat-header" v-if="currentAppInfo">
			<div class="app-info">
				<i class="el-icon-message"></i>
				<span class="app-name">{{ currentAppInfo.name || 'Dify智能体' }}</span>
				<el-tag size="mini" type="info">{{ currentAppInfo.mode || 'chat' }}</el-tag>
				<span class="app-description" v-if="currentAppInfo.description">{{ currentAppInfo.description }}</span>
			</div>
			<div class="connection-status">
				<el-tag :type="isConnected ? 'success' : 'warning'" size="mini">
					{{ isConnected ? '已连接' : '未连接' }}
				</el-tag>
				<!-- 导出对话下拉菜单 -->
				<el-dropdown @command="handleExportCommand" v-if="messages.length > 0">
					<el-button size="mini" type="text">
						<i class="el-icon-download"></i> 导出对话 <i class="el-icon-arrow-down el-icon--right"></i>
					</el-button>
					<el-dropdown-menu slot="dropdown">
						<el-dropdown-item command="markdown">
							<i class="el-icon-document"></i> 导出为 Markdown
						</el-dropdown-item>
						<el-dropdown-item command="word">
							<i class="el-icon-tickets"></i> 导出为 Word
						</el-dropdown-item>
					</el-dropdown-menu>
				</el-dropdown>
				<el-button size="mini" type="text" @click="clearConversation" v-if="messages.length > 0">
					<i class="el-icon-delete"></i> 清空对话
				</el-button>
			</div>
		</div>

		<div class="chat-content" ref="chatContainer">
			<div class="message-list" v-if="messages.length > 0">
				<div
					v-for="(message, index) in messages"
					:key="index"
					:class="['message-item', message.role]">
					<div class="message-avatar">
						<i
							:class="message.role === 'user' ? 'el-icon-user' : 'el-icon-service'"
							class="avatar-icon"></i>
					</div>
					<div class="message-content">
						<div class="message-bubble" v-html="formatMessage(message.content)"></div>
						<div class="message-time">{{ formatTime(message.timestamp) }}</div>
						<!-- 消息反馈和操作按钮 -->
						<div class="message-actions" v-if="message.role === 'assistant' && message.content">
							<div class="copy-feedback-area" @click="handleActionClick">
								<i 
									v-if="message.id" 
									class="el-icon-moon" 
									name="like" 
									title="点赞"
									:class="{ active: message.feedback === 'like' }"></i>
								<el-divider v-if="message.id" direction="vertical"></el-divider>
								<i 
									v-if="message.id" 
									class="el-icon-moon-night" 
									name="dislike" 
									title="点踩"
									:class="{ active: message.feedback === 'dislike' }"></i>
								<el-divider v-if="message.id" direction="vertical"></el-divider>
								<i 
									class="el-icon-document-copy" 
									name="copy" 
									title="复制"></i>
							</div>
						</div>
						<!-- 建议问题 -->
						<div class="suggested-questions" v-if="message.suggested_questions && message.suggested_questions.length > 0">
							<div class="questions-label">建议问题:</div>
							<div class="questions-list">
								<el-tooltip
									v-for="(question, qIndex) in message.suggested_questions"
									:key="qIndex"
									:content="question"
									:disabled="question.length <= 50"
									placement="top">
									<el-button
										size="small"
										type="text"
										class="question-button"
										@click="handleSuggestedQuestion(question)">
										{{ question }}
									</el-button>
								</el-tooltip>
							</div>
						</div>
					</div>
				</div>
			</div>

			<!-- 空状态 -->
			<div class="empty-state" v-if="messages.length === 0 && !loading">
				<i class="el-icon-chat-line-square"></i>
				<h3>{{ currentAppInfo?.name || 'Dify智能体' }} 对话</h3>
				<p>{{ currentAppInfo?.description || appParameters?.opening_statement || '您可以开始提问，我会尽力帮助您。' }}</p>
				<!-- 开场建议问题 -->
				<div class="welcome-questions" v-if="appParameters?.suggested_questions?.length > 0">
					<div class="questions-label">您可以这样问我:</div>
					<div class="questions-list">
						<el-tooltip
							v-for="(question, index) in appParameters.suggested_questions"
							:key="index"
							:content="question"
							:disabled="question.length <= 50"
							placement="top">
							<el-button
								size="small"
								type="primary"
								plain
								class="question-button"
								@click="handleSuggestedQuestion(question)">
								{{ question }}
							</el-button>
						</el-tooltip>
					</div>
				</div>
			</div>

			<!-- 加载状态 -->
			<div class="loading-indicator" v-if="loading">
				<i class="el-icon-loading"></i>
				<span>AI正在思考中...</span>
			</div>
		</div>

		<!-- 输入区域 -->
		<div class="chat-input">
			
			<!-- 动态表单区域 -->
			<div class="dynamic-form-area" v-if="appParameters && appParameters.user_input_form && appParameters.user_input_form.length > 0">
				<div class="form-header">
					<i class="el-icon-s-order"></i>
					<span>输入参数</span>
					<el-button 
						v-if="!showInputForm" 
						type="text" 
						size="mini" 
						@click="showInputForm = true"
						icon="el-icon-arrow-down">
						展开
					</el-button>
					<el-button 
						v-if="showInputForm" 
						type="text" 
						size="mini" 
						@click="showInputForm = false"
						icon="el-icon-arrow-up">
						收起
					</el-button>
				</div>
				
				<div v-show="showInputForm" class="form-content">
					<div v-for="(fieldConfig, index) in appParameters.user_input_form" :key="index" class="form-field">
						<!-- 文本输入控件 -->
						<div v-if="fieldConfig.type === 'text-input'">
							<label>{{ fieldConfig.label }}
								<span v-if="fieldConfig.required" class="required">*</span>
							</label>
							<el-input
								v-model="inputFormData[fieldConfig.variable]"
								:placeholder="fieldConfig.default || '请输入' + fieldConfig.label"
								:maxlength="fieldConfig.max_length"
								show-word-limit
								clearable
								size="small"
							/>
						</div>
						
						<!-- 段落文本输入控件 -->
						<div v-else-if="fieldConfig.type === 'paragraph'">
							<label>{{ fieldConfig.label }}
								<span v-if="fieldConfig.required" class="required">*</span>
							</label>
							<el-input
								v-model="inputFormData[fieldConfig.variable]"
								type="textarea"
								:placeholder="fieldConfig.default || '请输入' + fieldConfig.label"
								:rows="2"
								:maxlength="fieldConfig.max_length"
								show-word-limit
								clearable
								size="small"
							/>
						</div>
						
						<!-- 下拉选择控件 -->
						<div v-else-if="fieldConfig.type === 'select'">
							<label>{{ fieldConfig.label }}
								<span v-if="fieldConfig.required" class="required">*</span>
							</label>
							<el-select
								v-model="inputFormData[fieldConfig.variable]"
								:placeholder="'请选择' + fieldConfig.label"
								clearable
								size="small"
								style="width: 100%"
							>
								<el-option
									v-for="option in fieldConfig.options"
									:key="option"
									:label="option"
									:value="option"
								/>
							</el-select>
						</div>
						
						<!-- 数字输入控件 -->
						<div v-else-if="fieldConfig.type === 'number'">
							<label>{{ fieldConfig.label }}
								<span v-if="fieldConfig.required" class="required">*</span>
							</label>
							<el-input-number
								v-model="inputFormData[fieldConfig.variable]"
								:min="fieldConfig.min || 0"
								:max="fieldConfig.max || 100"
								:step="fieldConfig.step || 1"
								size="small"
								style="width: 100%"
							/>
						</div>
					</div>
					
					<div class="form-actions">
						<el-button size="small" @click="clearInputForm">清空</el-button>
						<el-button type="primary" size="small" @click="applyInputForm">应用参数</el-button>
					</div>
				</div>
			</div>

			<!-- 文件上传区域 -->
			<div class="file-upload-area" v-if="canUploadFiles">
				<el-upload
					ref="fileUpload"
					:action="''"
					:auto-upload="false"
					:on-change="handleFileSelect"
					:on-remove="handleFileRemove"
					:show-file-list="true"
					:multiple="true"
					:limit="uploadConfig?.image?.number_limits || 5"
					:file-list="uploadedFiles"
					:disabled="uploading"
					:accept="getAcceptTypes()">
					<el-button 
						size="small" 
						type="text" 
						icon="el-icon-paperclip"
						:loading="uploading"
						:disabled="uploading">
						{{ uploading ? '上传中...' : '添加文件' }}
					</el-button>
				</el-upload>
			</div>

			<!-- 输入框 -->
			<div class="input-area">
				<el-input
					v-model="inputText"
					type="textarea"
					:rows="3"
					:maxlength="4000"
					show-word-limit
					placeholder="请输入您的问题... (Enter发送，Shift+Enter换行)"
					:disabled="loading || !isConnected"
					@keydown.enter.native.prevent="handleEnterKey">
				</el-input>
				<div class="input-controls">
					<div class="left-controls">
						<!-- 语音输入按钮 -->
						<el-button
							v-if="appParameters?.speech_to_text?.enabled"
							size="small"
							icon="el-icon-microphone"
							:disabled="loading"
							@click="handleVoiceInput">
							语音
						</el-button>
					</div>
					<div class="right-controls">
						<!-- 停止生成按钮 -->
						<el-button
							v-if="loading"
							size="small"
							type="warning"
							icon="el-icon-close"
							@click="handleStopGeneration">
							停止
						</el-button>
						<!-- 发送按钮 -->
						<el-button
							type="primary"
							size="small"
							icon="el-icon-s-promotion"
							:disabled="!inputText.trim() || loading || !isConnected"
							@click="handleSendMessage">
							发送
						</el-button>
					</div>
				</div>
			</div>
		</div>

		<!-- 连接配置对话框 -->
		<el-dialog
			title="配置Dify连接"
			:visible.sync="configDialogVisible"
			width="500px">
			<el-form :model="configForm" label-width="100px">
				<el-form-item label="API地址">
					<el-input v-model="configForm.apiBase" placeholder="http://127.0.0.1/v1"></el-input>
				</el-form-item>
				<el-form-item label="API密钥">
					<el-input v-model="configForm.apiKey" type="password" placeholder="app-xxxxxxxxx"></el-input>
				</el-form-item>
				<el-form-item label="用户ID">
					<el-input v-model="configForm.user" placeholder="user123"></el-input>
				</el-form-item>
			</el-form>
			<div slot="footer">
				<el-button @click="configDialogVisible = false">取消</el-button>
				<el-button type="primary" @click="handleSaveConfig">保存配置</el-button>
			</div>
		</el-dialog>
		</div>
	</div>
</template>

<script>
import { createDifyApiInstance, handleStreamResponse } from '@shared/api/DifyClient';
import { marked } from 'marked';
import LeftChat from './LeftChat.vue';

export default {
	name: 'DifyChatWindow',
	components: {
		LeftChat
	},
	props: {
		// Dify应用配置
		appConfig: {
			type: Object,
			required: false,
			default: () => ({
				apiBase: 'http://127.0.0.1/v1',
				apiKey: '',
				user: 'default-user'
			})
		},
		// 当前应用信息
		currentApp: {
			type: Object,
			default: null
		}
	},
	data() {
		return {
			// Dify API客户端实例
			difyClient: null,
			// 是否已连接
			isConnected: false,
			// 消息列表
			messages: [],
			// 输入文本
			inputText: '',
			// 是否正在加载
			loading: false,
			// 当前对话ID
			conversationId: null,
			// 当前任务ID（用于停止生成）
			currentTaskId: null,
			// 应用参数
			appParameters: null,
			// 文件上传相关
			uploadedFiles: [],
			canUploadFiles: false,
			uploadConfig: null,
			uploading: false, // 是否正在上传文件
			// 动态表单相关
			showInputForm: false,
			inputFormData: {},
			// 配置对话框
			configDialogVisible: false,
			configForm: {
				apiBase: 'http://127.0.0.1/v1',
				apiKey: '',
				user: 'default-user'
			}
		};
	},
	computed: {
		// 是否显示左侧聊天历史
		shouldShowLeftChat() {
			return true;
		},

		// 格式化的消息历史
		formattedMessages() {
			return this.messages.map(msg => ({
				...msg,
				content: this.formatMessage(msg.content)
			}));
		},
		
		// 获取当前应用信息（优先级：props > Vuex > 路由参数）
		currentAppInfo() {
			// 如果有props传入的currentApp，直接使用
			if (this.currentApp) {
				return this.currentApp;
			}
			
			// 从Vuex获取
			const storeApp = this.$store.getters['agent/currentDifyApp'];
			if (storeApp) {
				return storeApp;
			}
			
			// 从路由参数构建
			const routeQuery = this.$route.query;
			if (routeQuery.appId) {
				return {
					id: routeQuery.appId,
					name: routeQuery.appName || 'Dify智能体',
					api_base: routeQuery.apiBase,
					api_key: routeQuery.apiKey,
					user: routeQuery.user || 'default-user',
					mode: routeQuery.mode || 'chat',
					description: '通过路由参数配置的Dify智能体'
				};
			}
			
			return null;
		}
	},
	watch: {
		// 监听应用配置变化
		appConfig: {
			handler(newConfig) {
				if (newConfig && newConfig.apiKey) {
					this.initializeDifyClient(newConfig);
				}
			},
			immediate: true,
			deep: true
		},
		// 监听当前应用变化
		currentAppInfo: {
			handler(newApp) {
				if (newApp && this.difyClient) {
					this.loadAppParameters();
				}
			},
			immediate: true
		},
		// 监听路由变化，处理新建对话
		'$route.query': {
			handler(newQuery, oldQuery) {
				// 如果从有conversationId变为没有conversationId，说明是新建对话
				if (oldQuery && oldQuery.conversationId && !newQuery.conversationId) {
					this.clearCurrentConversation();
				}
				// 如果conversationId发生变化，加载新的对话历史
				else if (newQuery.conversationId && newQuery.conversationId !== oldQuery?.conversationId) {
					this.conversationId = newQuery.conversationId;
					this.$nextTick(() => {
						this.loadConversationHistory();
					});
				}
			},
			deep: true
		}
	},
	mounted() {
		// 从路由参数中获取配置
		const routeQuery = this.$route.query;
		
		// 如果路由中有配置信息，使用路由配置
		if (routeQuery.appId && routeQuery.apiKey) {
			const configFromRoute = {
				apiBase: routeQuery.apiBase || 'http://127.0.0.1/v1',
				apiKey: routeQuery.apiKey,
				user: routeQuery.user || 'default-user'
			};
			
			// 设置当前应用信息
			const appFromRoute = {
				id: routeQuery.appId,
				name: routeQuery.appName || 'Dify智能体',
				api_base: routeQuery.apiBase,
				api_key: routeQuery.apiKey,
				user: routeQuery.user || 'default-user',
				mode: routeQuery.mode || 'chat'
			};
			
			// 更新组件状态
			this.$emit('config-changed', configFromRoute);
			this.configForm = { ...configFromRoute };
			
			// 如果有conversationId参数，设置当前对话ID
			if (routeQuery.conversationId) {
				this.conversationId = routeQuery.conversationId;
				console.log('从路由参数设置对话ID:', this.conversationId);
			}
			
			console.log('从路由参数初始化Dify配置:', configFromRoute);
			console.log('从路由参数设置应用信息:', appFromRoute);
			
			// 初始化Dify客户端
			this.initializeDifyClient(configFromRoute);
			
			// 如果有conversationId，加载对话历史
			if (this.conversationId) {
				this.$nextTick(async () => {
					await this.loadConversationHistory();
				});
			}
			
			// 设置当前应用（如果父组件没有传入且Vuex中没有）
			if (!this.currentApp && !this.$store.getters['agent/currentDifyApp']) {
				this.$store.commit('agent/SET_CURRENT_DIFY_APP', appFromRoute);
			}
		} else {
			// 使用默认的props配置
			this.configForm = { ...this.appConfig };
			// 如果没有API密钥，显示配置对话框
			if (!this.appConfig.apiKey) {
				this.configDialogVisible = true;
			}
		}

		// 初始化对话ID - 只有从路由参数中获取，不自己生成
		// conversation_id应该来自API返回或者历史对话选择，新对话时为null
		if (routeQuery.conversationId) {
			this.conversationId = routeQuery.conversationId;
			console.log('从路由参数设置对话ID:', this.conversationId);
		} else {
			// 新对话，不设置conversationId，让API自动创建
			this.conversationId = null;
			console.log('新对话，conversationId为null');
		}

		// 通知系统当前为Dify聊天模式
		this.$store.commit('SAVE_CHAT_MODE', 'chat_dify');
		this.$store.commit('SAVE_SELECTVALUE', this.currentAppInfo?.name || 'Dify智能体');
	},
	
	beforeDestroy() {
		// 清理资源
		
		// 恢复默认聊天模式
		this.$store.commit('SAVE_CHAT_MODE', 'chat_normal');
		this.$store.commit('SAVE_SELECTVALUE', '');
	},
	methods: {
		/**
		 * 初始化Dify客户端
		 */
		async initializeDifyClient(config) {
			try {
				// 获取当前登录用户的ID作为user参数
				const userInfo = JSON.parse(localStorage.getItem("userInfo") || '{}');
				const userId = userInfo.id || 'default-user';
				
				this.difyClient = createDifyApiInstance({
					apiBase: config.apiBase || 'http://127.0.0.1/v1',
					apiKey: config.apiKey,
					user: userId.toString() // 确保是字符串格式
				});
				
				this.isConnected = true;
				console.log('Dify客户端初始化成功');
				
				// 加载应用参数
				if (this.currentAppInfo) {
					await this.loadAppParameters();
				}
			} catch (error) {
				console.error('初始化Dify客户端失败:', error);
				this.isConnected = false;
				this.$message.error('连接Dify失败: ' + error.message);
			}
		},

		/**
		 * 加载应用参数
		 */
		async loadAppParameters() {
			if (!this.difyClient) return;

			try {
				const response = await this.difyClient.getAppParameters();
				
				// 使用$set确保响应式更新
				this.$set(this, 'appParameters', response);
				
				// 设置文件上传配置
				// 检查是否启用了文件上传功能
				this.canUploadFiles = response.file_upload?.enabled || false;
				this.uploadConfig = response.file_upload;
				
				// 初始化动态表单数据
				if (response.user_input_form && Array.isArray(response.user_input_form)) {
					this.inputFormData = {};
					response.user_input_form.forEach(fieldConfig => {
						if (fieldConfig.type === 'text-input' || fieldConfig.type === 'paragraph') {
							this.$set(this.inputFormData, fieldConfig.variable, fieldConfig.default || '');
						} else if (fieldConfig.type === 'select') {
							this.$set(this.inputFormData, fieldConfig.variable, fieldConfig.default || '');
						} else if (fieldConfig.type === 'number') {
							this.$set(this.inputFormData, fieldConfig.variable, fieldConfig.default || 0);
						}
					});
					// 如果有表单参数，默认展开表单
					this.showInputForm = true;
					console.log('动态表单已初始化，字段数量:', response.user_input_form.length);
				} else {
					console.log('没有找到user_input_form配置');
				}
				
				console.log('应用参数加载成功:', this.appParameters);
				console.log('初始化表单数据:', this.inputFormData);
				console.log('user_input_form:', response.user_input_form);
				console.log('文件上传配置:', response.file_upload);
			} catch (error) {
				console.error('加载应用参数失败:', error);
				this.$message.warning('加载应用配置失败，部分功能可能不可用');
			}
		},

		/**
		 * 发送消息
		 */
		async handleSendMessage() {
			if (!this.inputText.trim() || this.loading || !this.difyClient) return;

			const userMessage = {
				id: Date.now(),
				role: 'user',
				content: this.inputText.trim(),
				timestamp: new Date()
			};

			// 添加用户消息
			this.messages.push(userMessage);
			const messageText = this.inputText.trim();
			this.inputText = '';
			this.loading = true;

			// 滚动到底部
			this.$nextTick(() => {
				this.scrollToBottom();
			});

			try {
				// 准备请求参数
				const params = {
					query: messageText,
					inputs: { ...this.inputFormData }, // 包含动态表单数据
					files: this.prepareFiles(),
					user: this.difyClient.options.user,
					response_mode: 'streaming'
				};
				
				// 只有继续历史对话时才传递conversation_id
				if (this.conversationId) {
					params.conversation_id = this.conversationId;
				}

				// 发送消息并获取流式响应
				const response = await this.difyClient.sendMessage(params);

				// 创建AI消息对象
				const aiMessage = {
					id: null,
					role: 'assistant',
					content: '',
					timestamp: new Date(),
					suggested_questions: [],
					feedback: null
				};
				this.messages.push(aiMessage);

				// 处理流式响应
				await handleStreamResponse(response, {
					onMessage: (data) => {
						// 更新AI消息内容
						const lastMessage = this.messages[this.messages.length - 1];
						if (lastMessage.role === 'assistant') {
							lastMessage.content += data.answer || '';
							lastMessage.id = data.message_id;
							this.currentTaskId = data.task_id;
							
							// 实时滚动到底部
							this.$nextTick(() => {
								this.scrollToBottom();
							});
						}
					},
					onError: (error) => {
						console.error('流式响应错误:', error);
						this.$message.error('消息发送失败: ' + error.message);
						// 移除最后的AI消息
						if (this.messages[this.messages.length - 1].role === 'assistant') {
							this.messages.pop();
						}
					},
					onEnd: (data = {}) => {
						// 更新对话ID和消息信息
						if (data && data.conversation_id) {
							this.conversationId = data.conversation_id;
						}
						
						// 更新最后一条消息的完整信息
						const lastMessage = this.messages[this.messages.length - 1];
						if (lastMessage && lastMessage.role === 'assistant' && data) {
							if (data.message_id) {
								lastMessage.id = data.message_id;
							}
							// 处理建议问题
							if (data.suggested_questions) {
								lastMessage.suggested_questions = data.suggested_questions;
							}
						}
						
						// 保存对话到LeftChat
						this.saveDifyConversationToLeftChat(messageText);
						
						console.log('消息发送完成');
					}
				});

			} catch (error) {
				console.error('发送消息失败:', error);
				this.$message.error('发送消息失败: ' + error.message);
				// 移除最后的AI消息
				if (this.messages[this.messages.length - 1].role === 'assistant') {
					this.messages.pop();
				}
			} finally {
				this.loading = false;
				this.currentTaskId = null;
				// 清除上传的文件
				this.uploadedFiles = [];
			}
		},

		/**
		 * 停止生成
		 */
		async handleStopGeneration() {
			if (!this.currentTaskId || !this.difyClient) return;

			try {
				await this.difyClient.stopTask(this.currentTaskId);
				this.loading = false;
				this.currentTaskId = null;
				this.$message.info('已停止生成');
			} catch (error) {
				console.error('停止生成失败:', error);
				this.$message.warning('停止生成失败');
			}
		},

		/**
		 * 处理回车键
		 */
		handleEnterKey(event) {
			if (event.shiftKey) {
				// Shift+Enter 换行
				// 不阻止默认行为，让textarea自然换行
				event.stopPropagation();
				return false;
			} else {
				// 普通Enter发送消息
				event.preventDefault();
				this.handleSendMessage();
			}
		},

		/**
		 * 处理建议问题点击
		 */
		handleSuggestedQuestion(question) {
			this.inputText = question;
			this.handleSendMessage();
		},

		/**
		 * 处理操作按钮点击（点赞、点踩、复制）
		 */
		handleActionClick(e) {
			if (!e.target.attributes.name) return;
			
			const actionName = e.target.attributes.name.nodeValue;
			const messageIndex = this.messages.findIndex(msg => 
				msg.role === 'assistant' && 
				e.target.closest('.message-item') === document.querySelectorAll('.message-item.assistant')[this.messages.filter(m => m.role === 'assistant').indexOf(msg)]
			);
			
			if (messageIndex === -1) return;
			const message = this.messages[messageIndex];
			
			if (actionName === 'like') {
				this.handleMessageFeedback(message, 'like');
			} else if (actionName === 'dislike') {
				this.handleMessageFeedback(message, 'dislike');
			} else if (actionName === 'copy') {
				this.copyMessageContent(message.content);
			}
		},

		/**
		 * 处理消息反馈
		 */
		async handleMessageFeedback(message, rating) {
			if (!message.id || !this.difyClient) return;

			try {
				await this.difyClient.createMessageFeedback(message.id, {
					rating: rating,
					content: rating === 'like' ? '有用' : '无用'
				});
				
				// 更新本地消息状态
				message.feedback = rating;
				this.$message.success(rating === 'like' ? '已点赞' : '已点踩');
			} catch (error) {
				console.error('提交反馈失败:', error);
				this.$message.error('提交反馈失败');
			}
		},

		/**
		 * 复制消息内容
		 */
		copyMessageContent(content) {
			const textContent = content.replace(/<[^>]*>/g, ''); // 移除HTML标签
			this.$copyText(textContent).then(
				() => {
					this.$message.success('复制成功');
				},
				() => {
					this.$message.error('复制失败');
				}
			);
		},

		/**
		 * 准备文件数据
		 */
		prepareFiles() {
			return this.uploadedFiles.map(file => ({
				type: this.getFileType(file.name),
				transfer_method: 'local_file',
				upload_file_id: file.response?.id || file.id
			}));
		},

		/**
		 * 获取文件类型
		 */
		getFileType(fileName) {
			const ext = fileName.split('.').pop().toLowerCase();
			if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext)) {
				return 'image';
			} else if (['mp3', 'wav', 'ogg'].includes(ext)) {
				return 'audio';
			} else if (['mp4', 'avi', 'mov'].includes(ext)) {
				return 'video';
			} else {
				return 'document';
			}
		},

		/**
		 * 处理文件选择
		 */
		async handleFileSelect(file, fileList) {
			if (!this.difyClient) {
				this.$message.error('请先配置Dify连接');
				return;
			}
			
			if (this.uploading) {
				this.$message.warning('请等待当前文件上传完成');
				return;
			}

			// 设置上传状态
			this.uploading = true;

			// 显示上传中的提示
			const uploadingMessage = this.$message({
				message: `正在上传文件: ${file.name}...`,
				type: 'info',
				duration: 0, // 不自动关闭
				showClose: true
			});

			try {
				// 设置文件状态为上传中
				file.status = 'uploading';
				
				// 上传文件到Dify
				const response = await this.difyClient.uploadFile(file.raw);
				file.response = response;
				file.status = 'success';
				this.uploadedFiles = fileList;
				
				// 关闭上传中的提示
				uploadingMessage.close();
				this.$message.success(`文件上传成功: ${file.name}`);
				
				// 文件上传完成后，在输入框中填入"开始"作为默认输入
				this.inputText = '开始';
			} catch (error) {
				console.error('文件上传失败:', error);
				file.status = 'error';
				
				// 关闭上传中的提示
				uploadingMessage.close();
				this.$message.error(`文件上传失败: ${file.name} - ${error.message}`);
				
				// 移除失败的文件
				const index = fileList.indexOf(file);
				if (index > -1) {
					fileList.splice(index, 1);
				}
			} finally {
				// 重置上传状态
				this.uploading = false;
			}
		},

		/**
		 * 处理文件移除
		 */
		handleFileRemove(file, fileList) {
			this.uploadedFiles = fileList;
		},

		/**
		 * 处理语音输入
		 */
		handleVoiceInput() {
			this.$message.info('语音输入功能开发中...');
			// TODO: 实现语音转文字功能
		},

		/**
		 * 清空动态表单
		 */
		clearInputForm() {
			if (!this.appParameters?.user_input_form) return;
			
			this.appParameters.user_input_form.forEach(fieldConfig => {
				if (fieldConfig.type === 'text-input' || fieldConfig.type === 'paragraph') {
					this.inputFormData[fieldConfig.variable] = fieldConfig.default || '';
				} else if (fieldConfig.type === 'select') {
					this.inputFormData[fieldConfig.variable] = fieldConfig.default || '';
				} else if (fieldConfig.type === 'number') {
					this.inputFormData[fieldConfig.variable] = fieldConfig.default || 0;
				}
			});
			this.$message.success('表单已重置');
		},

		/**
		 * 应用输入参数
		 */
		applyInputForm() {
			// 验证必填字段
			if (!this.validateInputForm()) {
				return;
			}
			
			this.showInputForm = false;
			this.$message.success('参数已应用，现在可以发送消息');
		},

		/**
		 * 验证动态表单
		 */
		validateInputForm() {
			if (!this.appParameters?.user_input_form) return true;
			
			for (const fieldConfig of this.appParameters.user_input_form) {
				if (fieldConfig.required) {
					const value = this.inputFormData[fieldConfig.variable];
					if (value === undefined || value === null || value === '') {
						this.$message.error(`请填写必填字段: ${fieldConfig.label}`);
						return false;
					}
				}
			}
			
			return true;
		},

		/**
		 * 格式化消息内容（支持Markdown）
		 */
		formatMessage(content) {
			if (!content) return '';
			// 使用marked库解析Markdown
			return marked(content, {
				breaks: true,
				gfm: true
			});
		},

		/**
		 * 格式化时间
		 */
		formatTime(timestamp) {
			return new Date(timestamp).toLocaleTimeString('zh-CN', {
				hour: '2-digit',
				minute: '2-digit'
			});
		},

		/**
		 * 滚动到底部
		 */
		scrollToBottom() {
			this.$nextTick(() => {
				const container = this.$refs.chatContainer;
				if (container) {
					container.scrollTop = container.scrollHeight;
				}
			});
		},

		/**
		 * 保存配置
		 */
		async handleSaveConfig() {
			if (!this.configForm.apiKey.trim()) {
				this.$message.error('请输入API密钥');
				return;
			}

			this.configDialogVisible = false;
			// 触发配置更新
			this.$emit('config-changed', { ...this.configForm });
			await this.initializeDifyClient(this.configForm);
		},

		/**
		 * 清空对话
		 */
		clearConversation() {
			this.messages = [];
			this.conversationId = null;
			this.inputText = '';
			this.$message.success('对话已清空');
		},
		
		/**
		 * 清空当前对话（新建对话时调用，不显示提示消息）
		 */
		clearCurrentConversation() {
			this.messages = [];
			this.conversationId = null;
			this.inputText = '';
			this.uploadedFiles = [];
			console.log('已清空对话内容，准备新建对话');
		},

		/**
		 * 重新连接
		 */
		async reconnect() {
			this.isConnected = false;
			await this.initializeDifyClient(this.appConfig);
		},
		
		/**
		 * 保存Dify对话到LeftChat
		 * @param {String} userInput 用户输入的消息
		 */
		saveDifyConversationToLeftChat(userInput) {
			// 检查是否有必要的信息
			if (!this.conversationId || !this.currentAppInfo) return;
			
			// 获取当前用户信息
			const userInfo = JSON.parse(localStorage.getItem("userInfo") || '{}');
			const userId = userInfo.id || 'default-user';
			
			// 构建对话数据
			const conversationData = {
				id: this.conversationId,
				user_input: userInput.length > 50 ? userInput.substring(0, 50) + '...' : userInput,
				created_at: new Date().toISOString(),
				appId: this.currentAppInfo.id || this.$route.query.appId,
				appName: this.currentAppInfo.name || this.$route.query.appName || 'Dify智能体',
				apiBase: this.currentAppInfo.api_base || this.$route.query.apiBase,
				apiKey: this.currentAppInfo.api_key || this.$route.query.apiKey,
				user: userId.toString(), // 使用当前登录用户ID
				userId: userId.toString(), // 额外保存userId用于过滤
				type: 'dify'
			};
			
			// 通过事件总线通知LeftChat保存对话
			this.$bus.$emit('save-dify-conversation', conversationData);
			console.log('通知LeftChat保存Dify对话:', conversationData);
		},
		
		/**
		 * 加载对话历史
		 */
		async loadConversationHistory() {
			if (!this.conversationId || !this.difyClient) {
				console.log('无法加载对话历史: conversationId=', this.conversationId, 'difyClient=', !!this.difyClient);
				return;
			}

			try {
				console.log('开始加载对话历史:', this.conversationId);
				const response = await this.difyClient.listMessages(this.conversationId);
				
				if (response.data && response.data.length > 0) {
					// 转换为DifyChatWindow格式的消息
					const historyMessages = [];
					response.data.forEach(item => {
						// 添加用户消息
						if (item.query) {
							historyMessages.push({
								id: `${item.id}_user`,
								role: 'user',
								content: item.query,
								timestamp: new Date(item.created_at * 1000)
							});
						}
						// 添加AI回复
						if (item.answer) {
							historyMessages.push({
								id: item.id,
								role: 'assistant',
								content: item.answer,
								timestamp: new Date(item.created_at * 1000),
								feedback: item.feedback?.rating || null,
								suggested_questions: []
							});
						}
					});
					
					// 按时间排序并设置为当前消息列表
					this.messages = historyMessages.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
					console.log('对话历史加载成功:', this.messages.length, '条消息');
					
					// 滚动到底部
					this.$nextTick(() => {
						this.scrollToBottom();
					});
				} else {
					console.log('该对话没有历史消息');
				}
			} catch (error) {
				console.error('加载对话历史失败:', error);
				// 不显示错误消息，静默失败
			}
		},
		
		/**
		 * 获取允许上传的文件类型
		 */
		getAcceptTypes() {
			if (!this.uploadConfig) return '';

			// 如果有allowed_file_extensions配置，优先使用
			if (this.uploadConfig.allowed_file_extensions && this.uploadConfig.allowed_file_extensions.length > 0) {
				return this.uploadConfig.allowed_file_extensions.join(',');
			}

			// 根据allowed_file_types配置确定文件类型
			const allowedTypes = this.uploadConfig.allowed_file_types || [];
			const acceptTypes = [];

			if (allowedTypes.includes('image')) {
				acceptTypes.push('.png,.jpg,.jpeg,.webp,.gif');
			}

			if (allowedTypes.includes('document')) {
				acceptTypes.push('.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.md');
			}

			if (allowedTypes.includes('audio')) {
				acceptTypes.push('.mp3,.wav,.ogg,.flac');
			}

			if (allowedTypes.includes('video')) {
				acceptTypes.push('.mp4,.avi,.mov,.wmv,.flv');
			}

			return acceptTypes.join(',');
		},

		/**
		 * 处理导出命令
		 */
		handleExportCommand(command) {
			if (command === 'markdown') {
				this.exportAsMarkdown();
			} else if (command === 'word') {
				this.exportAsWord();
			}
		},

		/**
		 * 导出为 Markdown 格式
		 */
		exportAsMarkdown() {
			try {
				const appName = this.currentAppInfo?.name || 'Dify智能体';
				const timestamp = new Date().toLocaleString('zh-CN');

				let markdown = `# ${appName} 对话记录\n\n`;
				markdown += `**导出时间：** ${timestamp}\n\n`;
				markdown += `---\n\n`;

				this.messages.forEach((message, index) => {
					const time = this.formatTime(message.timestamp);
					const role = message.role === 'user' ? '👤 用户' : '🤖 助手';

					markdown += `## ${role} (${time})\n\n`;

					// 移除 HTML 标签，保留纯文本和 Markdown 格式
					const content = this.stripHtmlTags(message.content);
					markdown += `${content}\n\n`;

					// 添加建议问题
					if (message.suggested_questions && message.suggested_questions.length > 0) {
						markdown += `**建议问题：**\n\n`;
						message.suggested_questions.forEach((question, qIndex) => {
							markdown += `${qIndex + 1}. ${question}\n`;
						});
						markdown += `\n`;
					}

					markdown += `---\n\n`;
				});

				// 下载 Markdown 文件
				const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
				const url = URL.createObjectURL(blob);
				const link = document.createElement('a');
				link.href = url;
				link.download = `${appName}_对话记录_${Date.now()}.md`;
				document.body.appendChild(link);
				link.click();
				document.body.removeChild(link);
				URL.revokeObjectURL(url);

				this.$message.success('Markdown 文件导出成功');
			} catch (error) {
				console.error('导出 Markdown 失败:', error);
				this.$message.error('导出失败：' + error.message);
			}
		},

		/**
		 * 导出为 Word 格式
		 */
		exportAsWord() {
			try {
				const appName = this.currentAppInfo?.name || 'Dify智能体';
				const timestamp = new Date().toLocaleString('zh-CN');

				// 构建 HTML 内容
				let html = `
<!DOCTYPE html>
<html>
<head>
	<meta charset="UTF-8">
	<style>
		body {
			font-family: "Microsoft YaHei", Arial, sans-serif;
			line-height: 1.6;
			color: #333;
			max-width: 800px;
			margin: 0 auto;
			padding: 20px;
		}
		h1 {
			color: #409eff;
			border-bottom: 3px solid #409eff;
			padding-bottom: 10px;
		}
		h2 {
			color: #606266;
			margin-top: 30px;
			padding: 10px;
			background-color: #f5f7fa;
			border-left: 4px solid #409eff;
		}
		.user-message {
			background-color: #ecf5ff;
			padding: 15px;
			border-radius: 8px;
			margin: 15px 0;
		}
		.assistant-message {
			background-color: #f0f9ff;
			padding: 15px;
			border-radius: 8px;
			margin: 15px 0;
		}
		.message-time {
			color: #909399;
			font-size: 12px;
			margin-bottom: 8px;
		}
		.message-content {
			white-space: pre-wrap;
			word-wrap: break-word;
		}
		.suggested-questions {
			background-color: #fff7e6;
			padding: 10px 15px;
			border-left: 4px solid #e6a23c;
			margin-top: 10px;
		}
		.suggested-questions h4 {
			margin: 0 0 8px 0;
			color: #e6a23c;
		}
		.suggested-questions ol {
			margin: 0;
			padding-left: 20px;
		}
		hr {
			border: none;
			border-top: 1px solid #dcdfe6;
			margin: 25px 0;
		}
		code {
			background-color: #f5f7fa;
			padding: 2px 6px;
			border-radius: 3px;
			font-family: "Courier New", monospace;
		}
		pre {
			background-color: #f5f7fa;
			padding: 12px;
			border-radius: 6px;
			overflow-x: auto;
		}
	</style>
</head>
<body>
	<h1>${appName} 对话记录</h1>
	<p><strong>导出时间：</strong>${timestamp}</p>
	<hr>
`;

				this.messages.forEach((message, index) => {
					const time = this.formatTime(message.timestamp);
					const role = message.role === 'user' ? '👤 用户' : '🤖 助手';
					const messageClass = message.role === 'user' ? 'user-message' : 'assistant-message';

					html += `
	<div class="${messageClass}">
		<div class="message-time">${role} (${time})</div>
		<div class="message-content">${message.content}</div>
`;

					// 添加建议问题
					if (message.suggested_questions && message.suggested_questions.length > 0) {
						html += `
		<div class="suggested-questions">
			<h4>建议问题：</h4>
			<ol>
`;
						message.suggested_questions.forEach((question) => {
							html += `				<li>${question}</li>\n`;
						});
						html += `
			</ol>
		</div>
`;
					}

					html += `	</div>\n`;

					if (index < this.messages.length - 1) {
						html += `	<hr>\n`;
					}
				});

				html += `
</body>
</html>
`;

				// 使用 html-docx-js 或简单的方法创建 Word 文档
				// 这里使用简单的方法：创建一个 .doc 格式的文件（实际上是 HTML）
				const blob = new Blob([html], {
					type: 'application/msword;charset=utf-8'
				});
				const url = URL.createObjectURL(blob);
				const link = document.createElement('a');
				link.href = url;
				link.download = `${appName}_对话记录_${Date.now()}.doc`;
				document.body.appendChild(link);
				link.click();
				document.body.removeChild(link);
				URL.revokeObjectURL(url);

				this.$message.success('Word 文件导出成功');
			} catch (error) {
				console.error('导出 Word 失败:', error);
				this.$message.error('导出失败：' + error.message);
			}
		},

		/**
		 * 移除 HTML 标签，保留纯文本
		 */
		stripHtmlTags(html) {
			if (!html) return '';

			// 创建临时 DOM 元素来解析 HTML
			const tmp = document.createElement('div');
			tmp.innerHTML = html;

			// 获取纯文本内容
			return tmp.textContent || tmp.innerText || '';
		},
	}
};
</script>

<style lang="scss" scoped>
.dify-chat-window-wrapper {
	display: flex;
	height: 100%;
	width: 100%;
	overflow: hidden;
}

.left-chat-container {
	flex-shrink: 0;
	height: 100%;
	max-width: 280px;
}

.dify-chat-window {
	display: flex;
	flex-direction: column;
	height: 100%;
	width: 100%;
	background: #fff;
	overflow: hidden;
	transition: width 0.3s ease;
	padding: 0;

	.chat-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 16px 20px;
		border-bottom: 1px solid #e4e7ed;
		background: #f8f9fa;

		.app-info {
			display: flex;
			align-items: center;
			gap: 8px;
			flex: 1;

			i {
				font-size: 20px;
				color: #409eff;
			}

			.app-name {
				font-size: 16px;
				font-weight: 600;
				color: #303133;
			}

			.app-description {
				font-size: 12px;
				color: #909399;
				margin-left: 8px;
				max-width: 200px;
				overflow: hidden;
				text-overflow: ellipsis;
				white-space: nowrap;
			}
		}

		.connection-status {
			display: flex;
			align-items: center;
			gap: 8px;
		}
	}

	.chat-content {
		flex: 1;
		overflow-y: auto;
		padding: 20px 50px; /* 左右各留50px边距 */
		background: #fafafa;
		scroll-behavior: smooth;

		.message-list {
			max-width: 100%;

			.message-item {
				display: flex;
				margin-bottom: 20px;
				align-items: flex-start;
				gap: 12px;

				&.user {
					flex-direction: row-reverse;
					justify-content: flex-end;

					.message-content {
						text-align: right;
						align-self: flex-end;
						margin-left: auto; /* 用户消息靠右 */

						.message-bubble {
							background: #409eff;
							color: white;
							border-radius: 18px 18px 4px 18px;
							display: inline-block; /* 使气泡根据内容调整宽度 */
							text-align: left; /* 保持文本左对齐 */
						}
					}

					.message-avatar .avatar-icon {
						background: #409eff;
						color: white;
					}
				}

				&.assistant {
					justify-content: flex-start;

					.message-content {
						margin-right: auto; /* 助手消息靠左 */
					}

					.message-bubble {
						background: white;
						border: 1px solid #e4e7ed;
						border-radius: 18px 18px 18px 4px;
						display: inline-block; /* 使气泡根据内容调整宽度 */
					}

					.message-avatar .avatar-icon {
						background: #67c23a;
						color: white;
					}
				}

				.message-avatar {
					flex-shrink: 0;

					.avatar-icon {
						display: inline-flex;
						align-items: center;
						justify-content: center;
						width: 36px;
						height: 36px;
						border-radius: 50%;
						font-size: 16px;
					}
				}

				.message-content {
					flex: 0 0 auto; /* 不再自动填充剩余空间 */
					max-width: 80%; /* 设置最大宽度为容器的80% */
					width: fit-content; /* 宽度根据内容自适应 */

					.message-bubble {
						padding: 12px 16px;
						box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
						word-wrap: break-word;
						line-height: 1.5;

						// Markdown样式
						::v-deep {
							p {
								margin: 0 0 8px;
								&:last-child {
									margin-bottom: 0;
								}
							}

							code {
								background: rgba(0, 0, 0, 0.1);
								padding: 2px 4px;
								border-radius: 3px;
								font-size: 0.9em;
							}

							pre {
								background: rgba(0, 0, 0, 0.05);
								padding: 12px;
								border-radius: 6px;
								overflow-x: auto;
								margin: 8px 0;

								code {
									background: none;
									padding: 0;
								}
							}

							ul, ol {
								margin: 8px 0;
								padding-left: 20px;
							}

							blockquote {
								border-left: 4px solid #409eff;
								margin: 8px 0;
								padding-left: 12px;
								color: #666;
							}
						}
					}

					.message-time {
						font-size: 12px;
						color: #909399;
						margin-top: 4px;
						text-align: left; /* 保持时间戳左对齐 */
					}

					.message-actions {
						margin-top: 8px;
						display: flex;
						justify-content: flex-start; /* 操作按钮左对齐 */
						
						.copy-feedback-area {
							display: flex;
							align-items: center;
							gap: 4px;
							cursor: pointer;
							padding: 4px 8px;
							border-radius: 4px;
							transition: background-color 0.2s;
							display: inline-flex; /* 使操作区域根据内容调整宽度 */
							&:hover {
								background-color: rgba(0, 0, 0, 0.05);
							}

							i {
								font-size: 16px;
								color: #909399;
								cursor: pointer;
								transition: color 0.2s;

								&:hover {
									color: #409eff;
								}

								&.active {
									color: #409eff;
								}
							}

							.el-divider--vertical {
								height: 16px;
								margin: 0 4px;
							}
						}
					}

					.suggested-questions {
						margin-top: 12px;
						padding: 12px;
						background: rgba(64, 158, 255, 0.05);
						border-radius: 8px;
						border-left: 4px solid #409eff;
						text-align: left; /* 保持建议问题左对齐 */

						.questions-label {
							font-size: 12px;
							color: #606266;
							margin-bottom: 8px;
						}

						.questions-list {
							display: flex;
							flex-direction: row;
							gap: 4px;
							flex-wrap: wrap; // 允许换行
							text-align: left;

							::deep(.el-tooltip) {
								flex: 0 0 auto; // 自适应宽度
								max-width: calc(50% - 2px); // 每行最多2个,减去gap的一半
								display: inline-block;
							}

							::deep(.el-button) {
								width: 100%;
								text-align: left;
								justify-content: flex-start;
								padding: 8px 12px !important;
								height: auto;
								line-height: 1.4;
								overflow: hidden;
								text-overflow: ellipsis;
								white-space: nowrap;
							}
						}
					}
				}
			}
		}

		.empty-state {
			text-align: center;
			padding: 60px 20px;
			color: #909399;

			i {
				font-size: 64px;
				margin-bottom: 20px;
				color: #c0c4cc;
			}

			h3 {
				margin: 20px 0 10px;
				color: #606266;
			}

			p {
				margin-bottom: 30px;
				line-height: 1.6;
			}

			.welcome-questions {
				max-width: 500px;
				margin: 0 auto;

				.questions-label {
					font-size: 14px;
					color: #606266;
					margin-bottom: 16px;
					font-weight: 500;
				}

				.questions-list {
					display: flex;
					flex-direction: column;
					gap: 8px;
					flex-wrap: wrap; // 允许换行
					align-items: baseline;

					::deep(.el-tooltip) {
						flex: 0 0 auto; // 自适应宽度
						max-width: calc(50% - 4px); // 每行最多2个,减去gap的一半
						display: inline-block;
					}

					::deep(.el-button) {
						width: 100%;
						overflow: hidden;
						text-overflow: ellipsis;
						white-space: nowrap;
						text-align: left;
						padding: 10px 15px !important;
						line-height: 1.5;
						justify-content: flex-start;
					}
				}
			}
		}

		.loading-indicator {
			display: flex;
			align-items: center;
			justify-content: center;
			gap: 8px;
			padding: 20px;
			color: #409eff;

			i {
				font-size: 18px;
			}
		}
	}

	.chat-input {
		position: sticky;
		bottom: 0;
		border-top: 1px solid #e4e7ed;
		background: white;
		z-index: 100;

		.dynamic-form-area {
			border-bottom: 1px solid #f0f0f0;
			background: #fafafa;

			.form-header {
				display: flex;
				align-items: center;
				padding: 12px 20px;
				background: #f5f7fa;
				border-bottom: 1px solid #ebeef5;
				gap: 8px;

				i {
					color: #409eff;
					font-size: 16px;
				}

				span {
					font-size: 14px;
					font-weight: 500;
					color: #606266;
					flex: 1;
				}
			}

			.form-content {
				padding: 16px 20px;
				max-height: 300px;
				overflow-y: auto;

				.form-field {
					margin-bottom: 16px;

					label {
						display: block;
						margin-bottom: 6px;
						font-size: 13px;
						font-weight: 500;
						color: #606266;

						.required {
							color: #f56c6c;
							margin-left: 4px;
						}
					}

					.el-input,
					.el-select,
					.el-input-number {
						width: 100%;
					}

					.el-textarea .el-textarea__inner {
						resize: vertical;
						min-height: 60px;
					}
				}

				.form-actions {
					display: flex;
					justify-content: flex-end;
					gap: 8px;
					margin-top: 16px;
					padding-top: 16px;
					border-top: 1px solid #ebeef5;
				}
			}
		}

		.file-upload-area {
			padding: 12px 20px;
			border-bottom: 1px solid #f0f0f0;

			::v-deep .el-upload-list {
				margin-top: 8px;
			}
		}

		.input-area {
			padding: 20px;

			.el-textarea {
				margin-bottom: 12px;

				::v-deep .el-textarea__inner {
					resize: none;
					border-radius: 8px;
					padding: 12px;
					font-size: 14px;
					line-height: 1.5;
				}
			}

			.input-controls {
				display: flex;
				justify-content: space-between;
				align-items: center;

				.left-controls,
				.right-controls {
					display: flex;
					gap: 8px;
				}
			}
		}
	}
}

// 响应式样式
@media (max-width: 768px) {
	.dify-chat-window-wrapper {
		.left-chat-container {
			display: none; /* 移动端隐藏左侧聊天历史 */
		}

		.dify-chat-window {
			width: 100% !important; /* 移动端占满全宽 */
		}
	}

	.dify-chat-window {
		.chat-content {
			padding: 16px 20px; /* 移动端左右边距稍小一些 */

			.message-list .message-item {
				.message-content {
					max-width: 90%; /* 在小屏幕上增加最大宽度比例 */
				}
			}
		}

		.chat-input .input-area {
			padding: 16px;
		}
	}
}
</style>