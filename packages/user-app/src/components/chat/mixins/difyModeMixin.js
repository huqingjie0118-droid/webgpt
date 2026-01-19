/**
 * Dify 应用模式 Mixin
 * 职责：处理 Dify 应用对话、文件类型识别等 Dify 相关功能
 * 作者：胡庆杰
 * 日期：2026-01-08
 */

export default {
	data() {
		return {
			/**
			 * @description Dify应用相关属性
			 */
			appId: null, // Dify应用ID
			appName: null, // Dify应用名称
			appConversationId: null, // Dify应用对话ID
			isAppMode: false, // 是否为Dify应用模式
		};
	},

	methods: {
		/**
		 * 与Dify应用对话 - 使用真实的Dify API流式响应
		 */
		async connectAppEventSource() {
			// 检查输入是否为空
			if (!this.inputContextCopy.trim()) {
				this.$message({
					message: '请输入内容',
					type: 'warning',
				});
				return false;
			}

			// 添加用户消息到聊天记录
			this.chatData.push({ context: this.inputContextCopy, role: 'human' });

			// 清空输入框
			this.inputContext = '';

			try {
				// 从Vuex获取Dify应用详情
				const difyApp = this.$store.getters['agent/currentDifyApp'];
				if (!difyApp) {
					throw new Error('未找到Dify应用配置');
				}

				// 导入Dify API
				const { createDifyApiInstance, handleStreamResponse } = require('@shared/api/DifyClient');

				// 创建Dify客户端实例
				const difyClient = createDifyApiInstance({
					apiBase: difyApp.api_base || 'http://127.0.0.1/v1',
					apiKey: difyApp.api_key,
					user: JSON.parse(localStorage.getItem('userInfo')).username || 'default-user'
				});

				// 准备文件参数（如果有上传的文件）
				let files = [];
				if (this.singleFile && this.singleFile.file_id) {
					files = [{
						type: this.getFileType(this.singleFile.filename || this.singleFile.name),
						transfer_method: 'local_file',
						upload_file_id: this.singleFile.file_id
					}];
				}

				// 准备请求参数
				const params = {
					query: this.inputContextCopy,
					inputs: {},
					files: files,
					conversation_id: this.appConversationId,
					user: difyClient.options.user,
					response_mode: 'streaming'
				};

				console.log('Sending Dify message with params:', params);

				// 创建空的AI消息
				const aiMessage = {
					context: '',
					role: 'ai',
					id: null,
					message_id: null,
					conversation_id: null,
					follow_up_questions: []
				};
				this.chatData.push(aiMessage);

				// 发送消息并处理流式响应
				const response = await difyClient.sendMessage(params);

				// 处理流式响应
				await handleStreamResponse(response, {
					onMessage: (data) => {
						// 更新最后一条AI消息的内容
						const lastMessage = this.chatData[this.chatData.length - 1];
						if (lastMessage.role === 'ai') {
							lastMessage.context += data.answer || '';
							lastMessage.message_id = data.message_id;
							lastMessage.conversation_id = data.conversation_id;

							// 实时滚动到底部
							this.$nextTick(() => {
								this.toScroll();
							});
						}
					},
					onError: (error) => {
						console.error('Dify流式响应错误:', error);
						this.$message.error('消息发送失败: ' + error.message);

						// 更新最后一条消息为错误消息
						const lastMessage = this.chatData[this.chatData.length - 1];
						if (lastMessage.role === 'ai' && !lastMessage.context) {
							lastMessage.context = '抱歉，我在处理您的请求时遇到了问题。请稍后再试。';
						}
					},
					onEnd: (data) => {
						console.log('Dify消息发送完成:', data);

						// 保存对话ID
						if (data && data.conversation_id) {
							this.appConversationId = data.conversation_id;
						}

						// 更新最后一条消息的完整信息
						const lastMessage = this.chatData[this.chatData.length - 1];
						if (lastMessage.role === 'ai' && data) {
							lastMessage.message_id = data.message_id;
							lastMessage.conversation_id = data.conversation_id;

							// 处理建议问题
							if (data.suggested_questions) {
								lastMessage.follow_up_questions = data.suggested_questions;
							}
						}

						// 滚动到底部
						this.$nextTick(() => {
							this.toScroll();
						});
					}
				});

			} catch (error) {
				console.error('与Dify应用对话失败:', error);
				this.$message({
					message: '与Dify应用对话失败: ' + (error.message || '未知错误'),
					type: 'error',
				});

				// 更新或添加错误消息
				const lastMessage = this.chatData[this.chatData.length - 1];
				if (lastMessage.role === 'ai' && !lastMessage.context) {
					lastMessage.context = '抱歉，我在处理您的请求时遇到了问题。请稍后再试。';
				} else {
					this.chatData.push({
						context: '抱歉，我在处理您的请求时遇到了问题。请稍后再试。',
						role: 'ai'
					});
				}
			} finally {
				// 滚动到最新消息
				this.toScroll();
			}
		},

		/**
		 * 获取文件类型
		 * @param {string} fileName - 文件名
		 * @returns {string} 文件类型 ('image'|'audio'|'video'|'document'|'custom')
		 */
		getFileType(fileName) {
			if (!fileName) return 'document';

			const ext = fileName.split('.').pop().toLowerCase();
			if (['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'svg'].includes(ext)) {
				return 'image';
			} else if (['mp3', 'wav', 'ogg', 'm4a', 'aac', 'flac'].includes(ext)) {
				return 'audio';
			} else if (['mp4', 'avi', 'mov', 'wmv', 'flv', 'webm', 'mkv'].includes(ext)) {
				return 'video';
			} else if (['pdf', 'doc', 'docx', 'txt', 'rtf', 'odt'].includes(ext)) {
				return 'document';
			} else if (['xls', 'xlsx', 'csv', 'ods'].includes(ext)) {
				return 'document'; // 表格文件也归类为文档
			} else if (['ppt', 'pptx', 'odp'].includes(ext)) {
				return 'document'; // 演示文件也归类为文档
			} else {
				return 'custom';
			}
		},
	}
};
