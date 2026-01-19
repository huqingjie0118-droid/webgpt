/**
 * EventSource 连接 Mixin
 * 职责：处理 SSE 流式连接、消息发送、系统日志、对话中断等所有 EventSource 相关操作
 * 作者：胡庆杰
 * 日期：2026-01-08
 */

import bus from '@shared/utils/evenBus';
import { getConcurrency } from '@shared/request/requestChat';
import { fetchEventSource } from '@microsoft/fetch-event-source';

export default {
	data() {
		return {
			/**
			 * @description 传输状态标识，false表示传输结束，true表示传输中
			 */
			transferStatus: false,
			/**
			 * @description AbortController 实例，用于中断 SSE 连接
			 */
			controller: null,
			/**
			 * @description 系统处理日志数组
			 */
			systemLogs: [],
			/**
			 * @description 系统是否正在处理中标识
			 */
			isSystemProcessing: false,
			/**
			 * @description 对话是否已开始标识
			 */
			isChatBegin: false,
		};
	},

	methods: {
		/**
		 * 获取ai对话
		 */
		async connectEventSource() {
			// 重置系统日志状态
			this.systemLogs = [];
			this.isSystemProcessing = true;
			this.isChatBegin = false;

			// 如果是Dify应用模式，直接调用Dify应用API
			if (this.isAppMode && this.appId) {
				await this.connectAppEventSource();
				return;
			}

			// 如果聊天模式是 chat_dify，也调用Dify应用API
			if (this.$store.state.chat_mode === 'chat_dify') {
				await this.connectAppEventSource();
				return;
			}

			// 检查是否选择了知识库或数据库
			// Auto模式允许不选择具体知识库
			if (this.chatMode == 'chat_knowledge' &&
			    (!this.selectValue || this.selectValue.length === 0 ||
			    (this.selectValue.length === 1 && this.selectValue[0] === ''))) {
				// 如果没有选择任何知识库（包括Auto），则提示错误
				this.$message({
					message: '请选择至少一个知识库或使用自动模式（Auto）',
					type: 'warning',
				});
				return false;
			} else if (this.chatMode == 'chat_with_db_execute' && !this.selectValue) {
				this.$message({
					message: '请选择数据库',
					type: 'warning',
				});
				return false;
			}

			let select_param = '';
			if (this.$store.state.chat_mode === 'chat_document') {
				select_param = '智能问答';
			} else if (this.$store.state.chat_mode === 'chat_knowledge') {
				// 对于知识库模式，将数组转换为后端需要的格式
				select_param = this.selectValue;
			} else {
				select_param = this.selectValue;
			}
			this.inputContextCopy = this.inputContext;

			this.chatData.push({ context: this.inputContextCopy, role: 'human' });
			const inputContext = await getConcurrency({
				model: 'chatgpt_proxyllm',
				wokr_type: 'llm',
			});

			this.chatData.push({ context: inputContext.data.data, role: 'ai' });
			this.inputContext = '';

			let userInfo = JSON.parse(localStorage.getItem('userInfo'));

			// 处理 custom_mode，如果是 'undefined' 字符串则传 null
			let custom_mode = this.$store.state.custom_mode;
			if (custom_mode === 'undefined' || (custom_mode && custom_mode.trim() === '')) {
				custom_mode = null;
			}

			// 处理 prompt，优先使用智能体的prompt，否则使用默认值
			let prompt = this.agentPrompt || '';

			// 确定模型来源
			let model_source = 'xinference'; // 默认为本地Xinference模型
			if (this.selectedLLM && this.llmModels && this.llmModels.length > 0) {
				// 查找选中模型的信息
				const selectedModel = this.llmModels.find(model => model.value === this.selectedLLM);
				// 如果找到模型且有model_source字段，则使用该字段
				if (selectedModel && selectedModel.model_source) {
					model_source = selectedModel.model_source;
				}
			}

			let params = {
				select_param: select_param,
				chat_mode: this.$store.state.chat_mode,
				custom_mode: custom_mode,  // 使用处理后的 custom_mode
				conv_uid: this.$store.state.id,
				user_input: this.inputContextCopy,
				temperature: this.agentTemperature !== null ? this.agentTemperature : this.$store.state.temperature,
				max_tokens: this.agentMaxTokens || 2000, // 添加max_tokens参数
				user_id: userInfo.id,
				template_define: prompt,
				userInfo: userInfo,
				user_secrecy: JSON.parse(
					localStorage.getItem('userAllowResourceGradesChat')
				),
				tool_space_id: 1,
				enable_tool: this.$store.state.tools.switchValue,
				enable_web_search: this.enableWebSearch, // 添加联网检索参数
				enable_thinking: this.enableDeepThink, // 添加深度思考参数
				// 添加选中的大模型参数
				model_uid: this.selectedLLM,
				// 添加模型来源参数
				model_source: model_source
			};
			console.log('Sending chat request with params:', params);
			this.sendMessage('/api/v1/chat/completions', params, 'send');
		},

		/**
		 * 对话中断
		 */
		preventChat() {
			if (this.controller) {
				this.controller.abort();
				this.transferStatus = false;
			}
		},

		/**
		 * 发送消息的接口(生成+正常对话)
		 * @param url 接口的地址
		 * @param params 接口携带的参数
		 * @param type type=generate_custom时对应生成接口,type=send时对应普通发送消息的接口
		 */
		sendMessage(url, params, type) {
			const controller = new AbortController();
			const signal = controller.signal;
			this.controller = controller;
			let origin = '';
			if (window.location.hostname == 'localhost') {
				origin = 'http://192.168.48.128:5000';
			} else {
				origin = window.origin;
			}
			this.transferStatus = true;
			const _this = this;
			// ✅ 获取 JWT token 用于身份认证
			const token = localStorage.getItem('token');
			fetchEventSource(`${origin}${url}`, {
				method: 'POST',
				openWhenHidden: true,
				signal,
				headers: {
					'Content-Type': 'application/json',
					'Authorization': `Bearer ${token}`, // ✅ 添加 JWT 认证
				},
				body: JSON.stringify(params),
				async onopen(response) {
					if (response.ok) {
						console.log('开始建立连接');
						_this.transferStatus = true;
					}
				},
				onmessage(event) {
					const jsonData = JSON.parse(event.data);

					// 处理 event: wait 事件，标记系统处理结束
					if (event.event === 'wait') {
						console.log('System processing finished, starting actual conversation');
						_this.isSystemProcessing = false;
						_this.isChatBegin = true;
						return;
					}

					if (jsonData.content && event.event === 'message') {
						// 简化系统日志处理逻辑
						if (!_this.isChatBegin) {
							// 检查是否为系统处理日志（在 wait 事件之前的所有消息）
							const isSystemLog = _this.isSystemProcessing || (
								jsonData.content.includes('**[进行中]**') ||
								jsonData.content.includes('**[已完成]**') ||
								jsonData.content.includes('🔄') ||
								jsonData.content.includes('✅') ||
								jsonData.content.includes('🔍') ||
								jsonData.content.includes('🪄')
							);

							// 如果是系统处理日志，添加到系统日志数组
							if (isSystemLog && _this.transferStatus) {
								_this.systemLogs.push(jsonData.content.replace(/\n/g, '\n'));
								_this.isSystemProcessing = true;
								return;
							}
						}

						// 处理不同消息类型的响应
						if (jsonData.message_type) {
							// 新的消息格式，包含消息类型
							const message = {
								id: Date.now(),
								type: jsonData.message_type,
								content: jsonData.content,
								...jsonData
							};

							_this.chatData.push({
								...message,
								role: 'ai'
							});
						} else if (type === 'generate_custom') {
							let annexName = [],
								tools = [],
								followUpQuestions = [],
								webSearchResults = [];
							if (jsonData.relations && jsonData.relations.length > 0) {
								annexName = jsonData.relations;
							}
							if (jsonData.tools && jsonData.tools.length > 0) {
								tools = jsonData.tools;
							}
							if (jsonData.follow_up_questions && jsonData.follow_up_questions.length > 0) {
								followUpQuestions = jsonData.follow_up_questions;
							}
							if (jsonData.web_search_results && jsonData.web_search_results.length > 0) {
								webSearchResults = jsonData.web_search_results;
								// 更新搜索结果面板
								_this.updateWebSearchResults(webSearchResults);
							}
							_this.chatData = [
								{
									context: `请帮我根据《${_this.singleFile.filename}》文件内容进行生成。`,
									role: 'human',
								},
								{
									context: jsonData.content,
									role: 'ai',
									relations: annexName,
									tools: tools,
									follow_up_questions: followUpQuestions,
									web_search_results: webSearchResults,
								},
							];
						} else if (type === 'send') {
							// 简化普通消息处理逻辑
							let annexName = [],
								tools = [],
								followUpQuestions = [],
								webSearchResults = [];
							if (jsonData.relations && jsonData.relations.length > 0) {
								annexName = jsonData.relations;
							}
							if (jsonData.tools && jsonData.tools.length > 0) {
								tools = jsonData.tools;
							}
							if (jsonData.follow_up_questions && jsonData.follow_up_questions.length > 0) {
								followUpQuestions = jsonData.follow_up_questions;
							}
							if (jsonData.web_search_results && jsonData.web_search_results.length > 0) {
								webSearchResults = jsonData.web_search_results;
								// 更新搜索结果面板
								_this.updateWebSearchResults(webSearchResults);
							}
							// 判断是否为进度消息（包含特殊的进度标识）
							const isProgressMessage = jsonData.content.includes('**[进行中]**') ||
													 jsonData.content.includes('**[已完成]**') ||
													 jsonData.content.includes('**[失败]**');

							// 确保始终有消息显示，即使在transferStatus为false时
							if (_this.chatData && _this.chatData.length > 0) {
								if (_this.transferStatus) {
									// 如果是进度消息，检查最后一个消息是否也是进度消息
									const lastMessage = _this.chatData[_this.chatData.length - 1];
									const lastIsProgress = lastMessage.context && (
										lastMessage.context.includes('**[进行中]**') ||
										lastMessage.context.includes('**[已完成]**') ||
										lastMessage.context.includes('**[失败]**')
									);

									if (isProgressMessage && lastIsProgress) {
										// 两个都是进度消息，替换最后一个（累积进度）
										_this.chatData.splice(_this.chatData.length - 1, 1, {
											context: jsonData.content.replace(/\\n/g, '\n'),
											role: 'ai',
											relations: annexName,
											tools: tools,
											follow_up_questions: followUpQuestions,
											web_search_results: webSearchResults,
										});
									} else if (!isProgressMessage) {
										// 当前消息不是进度消息（是实际回答），替换最后一个
										_this.chatData.splice(_this.chatData.length - 1, 1, {
											context: jsonData.content.replace(/\\n/g, '\n'),
										role: 'ai',
										relations: annexName,
										tools: tools,
										follow_up_questions: followUpQuestions,
										web_search_results: webSearchResults,
									});
								} else {
									// 否则添加新消息
									_this.chatData.push({
										context: jsonData.content.replace(/\\n/g, '\n'),
										role: 'ai',
										relations: annexName,
										tools: tools,
										follow_up_questions: followUpQuestions,
										web_search_results: webSearchResults,
									});
								}
							} else {
								// 如果没有消息，添加第一条
								_this.chatData.push({
									context: jsonData.content.replace(/\\n/g, '\n'),
									role: 'ai',
									relations: annexName,
									tools: tools,
									follow_up_questions: followUpQuestions,
									web_search_results: webSearchResults,
								});
							}
							} else {
								_this.chatData = [
									{
										context: jsonData.content,
										role: 'ai',
										relations: annexName,
										tools: tools,
										follow_up_questions: followUpQuestions,
										web_search_results: webSearchResults,
									},
								];
							}
						}
					}
				},
				onerror(e) {
					console.log('onerror', e);
					controller.abort();
					_this.transferStatus = false;
					throw new Error('Connection error, aborting');
				},
				onclose() {
					if (_this.refreshLeftList) {
						_this.refreshLeftList = false;
						bus.$emit('getHistoryList', true);
					}
					_this.transferStatus = false;
					controller.abort();
				},
			});
		},
	}
};
