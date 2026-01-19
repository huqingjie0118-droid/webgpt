/**
 * 文件上传 Mixin
 * 职责：处理文件上传、验证、轮询状态、推荐问题生成等所有文件相关操作
 * 作者：胡庆杰
 * 日期：2026-01-08
 */

import bus from '@shared/utils/evenBus';
import {
	single_list,
	single_status,
} from '@shared/request/requestChat';
import { new_chat } from '@shared/request/requestChat';
import axios from 'axios';

export default {
	data() {
		return {
			/**
			 * @description 当前上传的文件信息对象
			 */
			singleFile: {},
			/**
			 * @description 文件上传禁用状态
			 */
			singleDisabled: false,
			/**
			 * @description 文件上传进度（0-100）
			 */
			uploadProgress: 0,
			/**
			 * @description 是否显示上传进度条
			 */
			showUploadProgress: false,
			/**
			 * @description 轮询状态标识，控制轮询是否继续
			 */
			pollingStatus: true,
			/**
			 * @description 文件状态映射对象
			 */
			singleStatus: {
				ready: '正在上传...',
				uploadSuccess: '上传成功',
				uploadFail: '上传失败',
				PROCESSING: '解析中...',
				SUCCESS: '解析完成',
				FAILED: '解析失败',
				MISSING: '任务不存在',
				PENDING: '待处理',
			},
		};
	},

	methods: {
		/**
		 * upload上传时,单文件的信息
		 * @params {object} val 上传的file
		 */
		changeSingleFile(val) {
			console.log('changeSingleFile called with val:', val);
			if (val.status) {
				this.singleFile = val;
				this.singleFile.process_status = val.status;
				this.singleFile.filename = val.name;
				if (this.singleFile.process_status === 'uploadSuccess') {
					bus.$emit('getHistoryList', true);
					this.request_single_status(this.singleFile.file_id);
				}
			}
		},

		/**
		 * 处理现代化文件上传
		 */
		handleModernFileUpload(file) {
			// 添加日志输出，查看文件信息
			console.log('handleModernFileUpload called with file:', file);
			console.log('Current chat_mode:', this.$store.state.chat_mode);
			console.log('Current id:', this.$store.state.id);
			console.log('Current custom_mode:', this.$store.state.custom_mode);

			// 检查文件大小
			if (!this.checkFileSize(file)) {
				return false;
			}

			this.singleFile = file;
			this.singleDisabled = true;

			// 优化逻辑：如果当前对话模式是chat_document且已经有conv_uid，直接上传文件
			if (this.$store.state.chat_mode === 'chat_document' && this.$store.state.id) {
				console.log('Direct upload path: chat_document mode and id exists');
				this.handleUpload(file);
			} else {
				console.log('Pre-upload check path: either not chat_document mode or no id');
				this.preUploadCheck(file);
			}
		},

		/**
		 * 检查文件大小
		 */
		checkFileSize(file) {
			const maxSize = window.project?.fileUpload?.maxSize || (50 * 1024 * 1024); // 默认50MB
			const maxSizeMB = window.project?.fileUpload?.maxSizeMB || 50; // 默认50MB

			if (file.size > maxSize) {
				this.$message.error(`文件大小不能超过 ${maxSizeMB}MB，当前文件大小为 ${(file.size / 1024 / 1024).toFixed(2)}MB，建议上传至知识库。`);
				return false;
			}
			return true;
		},

		/**
		 * 预上传检查
		 */
		async preUploadCheck(file) {
			console.log('preUploadCheck called with file:', file);

			this.$bus.$emit("chatData", []);

			// 处理 custom_mode，如果是 'undefined' 字符串则传 null
			let custom_mode = this.$store.state.custom_mode;
			if (custom_mode === 'undefined' || (custom_mode && custom_mode.trim() === '')) {
				custom_mode = null;
			}

			let res = await new_chat({
				chat_mode: this.$store.state.chat_mode,
				sys_code: custom_mode,  // 使用处理后的 custom_mode
				user_id: JSON.parse(localStorage.getItem("userInfo")).id,
			});
			console.log('new_chat response:', res);

			if (res && res.data.success) {
				this.$store.commit("SAVE_ROLE_ID", res.data.data.role_id);
				this.$store.commit("SAVE_ID", res.data.data.conv_uid);
				console.log('Store after SAVE_ID:', this.$store.state.id);
			}

			if (!this.$store.state.id) {
				console.log('No id in store, returning');
				return;
			}

			this.handleUpload(file);
		},

		/**
		 * 上传文件
		 */
		handleUpload(file) {
			console.log('handleUpload called with file:', file);
			console.log('Store id:', this.$store.state.id);
			console.log('Store custom_mode:', this.$store.state.custom_mode);

			// 处理 custom_mode，如果是 'undefined' 字符串则传 null
			let custom_mode = this.$store.state.custom_mode;
			if (custom_mode === 'undefined' || (custom_mode && custom_mode.trim() === '')) {
				custom_mode = null;
			}

			// 显示进度条
			this.showUploadProgress = true;
			this.uploadProgress = 0;

			// 导入uploadSingle函数
			const { uploadSingle } = require('@shared/request/requestChat');

			// 定义上传进度回调函数
			const onUploadProgress = (progressEvent) => {
				if (progressEvent.lengthComputable) {
					const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
					this.uploadProgress = percentCompleted;
				}
			};

			uploadSingle(file, this.$store.state.id, custom_mode, onUploadProgress, this.$store.state.chat_mode)  // ✅ 传递 chat_mode 用于区分上传接口
				.then((res) => {
					console.log('uploadSingle response:', res);
					if (res.data && res.data.success) {
						file.status = "uploadSuccess";
						file = { ...file, ...res.data.data };
					} else {
						file.status = "uploadFail";
					}
					this.singleFile = { ...file };
					this.changeSingleFile(this.singleFile);
				})
				.catch((error) => {
					console.error('uploadSingle error:', error);
					file.status = "uploadFail";
					this.singleFile = { ...file };
				})
				.finally(() => {
					this.singleDisabled = false;
					// 隐藏进度条
					this.showUploadProgress = false;
					this.uploadProgress = 0;
				});
		},

		/**
		 * 获取单文件的状态接口（轮询）
		 */
		request_single_status(str) {
			// 设置一个标志来控制轮询
			this.pollingStatus = true;

			// 轮询配置
			let retryCount = 0;
			const maxRetries = 60; // 最大重试次数（约5分钟）
			let baseInterval = 3000; // 基础轮询间隔3秒
			let currentInterval = baseInterval;
			const maxInterval = 30000; // 最大轮询间隔30秒

			const pollStatus = () => {
				if (!this.pollingStatus) {
					console.log('Polling stopped due to pollingStatus flag');
					return; // 如果标志为false，则停止轮询
				}

				// 检查重试次数
				if (retryCount >= maxRetries) {
					console.warn("文件状态轮询超过最大重试次数，停止轮询");
					this.singleFile.process_status = 'FAILED';
					this.pollingStatus = false;
					this.singleDisabled = false;
					return;
				}

				console.log(`Polling file status (attempt ${retryCount + 1}/${maxRetries})`);
				single_status(str).then(({ data }) => {
					console.log('single_status response:', data);
					// 请求成功，重置间隔和重试计数
					retryCount = 0;
					currentInterval = baseInterval;

					if (data.success && data.data) {
						this.singleFile.process_status = data.data.status;
						console.log('File status updated to:', this.singleFile.process_status);

						if (this.singleFile.process_status == 'PROCESSING' && this.chatData.length === 0) {
							this.chatData = [
								{
									context: `文件《${this.singleFile.filename}》正在解析中，请稍后......`,
									role: 'ai',
								},
							];
						}

						if (this.singleFile.process_status == 'SUCCESS') {
							console.log('File processing succeeded, checking custom_mode');
							// 检查是否存在 custom_mode (且不为空字符串)
							// 添加对 undefined 字符串的检查
							if (this.$store.state.custom_mode &&
							    typeof this.$store.state.custom_mode === 'string' &&
							    this.$store.state.custom_mode !== 'undefined' &&
							    this.$store.state.custom_mode.trim() !== '') {
								console.log('File status SUCCESS - custom_mode check passed, showing generate buttons');
								// 检查 chatData 中是否已经有 generate_custom 消息
								const hasGenerateCustomMsg = this.chatData.some(msg => msg.role === 'generate_custom');

								if (!hasGenerateCustomMsg) {
									// 如果没有 generate_custom 消息，则添加
									this.chatData = [
										{
											context: `是否要根据文件《${this.singleFile.filename}》进行生成?`,
											role: 'generate_custom',
										},
									];
								}
							} else {
								console.log('File status SUCCESS - custom_mode check failed, checking chat_mode');

								// ✅ 检查是否是 chat_excel 模式
								if (this.$store.state.chat_mode === 'chat_excel') {
									console.log('chat_excel mode detected - showing analysis button');
									// 显示表格内容分析按钮
									this.chatData = [
										{
											context: `文件《${this.singleFile.filename}》上传成功！`,
											role: 'ai',
											excel_analysis: true,  // 标记为 Excel 分析消息
											file_id: this.singleFile.file_id
										},
									];
								} else {
									// 其他模式调用接口生成推荐问题
									console.log('Other mode - requesting follow-up questions');
									this.requestFollowUpQuestions();
								}
							}
							// 成功后停止轮询
							this.pollingStatus = false;
						} else if (['PROCESSING', 'PENDING'].includes(this.singleFile.process_status)) {
							// 如果状态还在处理中，则继续轮询
							console.log(`File status is ${this.singleFile.process_status}, continuing polling`);
							setTimeout(pollStatus, currentInterval);
						} else {
							// 其他状态（如FAILED），停止轮询
							console.log(`File status is ${this.singleFile.process_status}, stopping polling`);
							this.pollingStatus = false;
						}
					} else {
						console.log('File status request failed or no data, stopping polling');
						this.singleFile.process_status = 'FAILED';
						// 失败后停止轮询
						this.pollingStatus = false;
					}
					this.singleDisabled = false;
				}).catch((error) => {
					console.error("获取文件状态失败:", error);
					retryCount++;

					// 处理不同类型的错误
					if (error.response) {
						const status = error.response.status;
						if (status === 429) {
							// 429 Too Many Requests - 使用指数退避
							currentInterval = Math.min(currentInterval * 2, maxInterval);
							console.warn(`请求频率过高(429)，延长轮询间隔至 ${currentInterval/1000} 秒`);
						} else if (status >= 500) {
							// 服务器错误 - 适度延长间隔
							currentInterval = Math.min(currentInterval * 1.5, maxInterval);
							console.warn(`服务器错误(${status})，延长轮询间隔至 ${currentInterval/1000} 秒`);
						}
					}

					// 如果未超过最大重试次数，继续轮询
					if (retryCount < maxRetries && this.pollingStatus) {
						console.log(`Retrying polling in ${currentInterval/1000} seconds`);
						setTimeout(pollStatus, currentInterval);
					} else {
						// 超过重试次数或停止轮询
						console.log('Max retries reached or polling stopped, setting file status to FAILED');
						this.singleFile.process_status = 'FAILED';
						this.pollingStatus = false;
						this.singleDisabled = false;
					}
				});
			};

			// 开始轮询
			pollStatus();
		},

		/**
		 * 获取单文件详情的接口
		 */
		request_single_list() {
			console.log('request_single_list called');
			single_list(this.$store.state.id).then((res) => {
				console.log('single_list response:', res);
				if (res.data.data.length > 0) {
					this.singleFile = res.data.data[0];
					console.log('singleFile updated:', this.singleFile);
					let boo = ['FAILED', 'SUCCESS'].includes(
						this.singleFile.process_status
					);
					if (
						this.singleFile.process_status == 'SUCCESS' &&
						this.chatData.length === 0
					) {
						if (this.$store.state.custom_mode &&
							typeof this.$store.state.custom_mode === 'string' &&
							this.$store.state.custom_mode !== 'undefined' &&
							this.$store.state.custom_mode.trim() !== '') {
							this.chatData = [
								{
									context: `是否要对根据《${this.singleFile.filename}》进行生成?`,
									role: 'generate_custom',
								},
							];
						} else {
							this.chatData = [
								{
									context: `文件《${this.singleFile.filename}》解析完成。您可以开始提问了！`,
									role: 'ai',
								},
							];
						}
					}
					if (!boo) {
						console.log('File status is not FAILED or SUCCESS, requesting status');
						this.request_single_status(this.singleFile.file_id);
					} else {
						console.log('File status is FAILED or SUCCESS, enabling singleDisabled');
						this.singleDisabled = false;
					}
				}
			});
		},

		/**
		 * 请求生成推荐问题
		 */
		async requestFollowUpQuestions() {
			try {
				// 构造请求参数
				const params = {
					file_id: this.singleFile.file_id,
					conv_id: this.$store.state.id,
					n_chars: 1000
				};

				console.log('Requesting follow-up questions with params:', params);

				// 发送 POST 请求
				let origin = '';
				if (window.location.hostname == 'localhost') {
					origin = 'http://192.168.48.128:5000';
				} else {
					origin = window.origin;
				}

				// ✅ 获取 JWT token 用于身份认证
				const token = localStorage.getItem('token');

				const response = await axios.post(`${origin}/document/chat/file/follow-up-questions`, params, {
					headers: {
						'Authorization': `Bearer ${token}` // ✅ 添加 JWT 认证
					}
				});

				console.log('Follow-up questions response:', response.data);

				if (response.data.success) {
					// 构造要显示的消息内容
					let messageContent = `文件《${response.data.data.filename}》解析完成。`;
					messageContent += "基于文档内容，您可能想问：";

					// 添加推荐问题
					if (response.data.data.questions && response.data.data.questions.length > 0) {
						response.data.data.questions.forEach((question, index) => {
							messageContent += `${index + 1}. ${question}`;
						});
					} else {
						messageContent += "暂无推荐问题。";
					}

					// 将消息添加到 chatData
					this.chatData = [
						{
							context: messageContent,
							role: 'ai',
							follow_up_questions: response.data.data.questions || []
						},
					];
				} else {
					// 如果请求不成功，显示错误消息
					this.chatData = [
						{
							context: `文件《${this.singleFile.filename}》解析完成，但获取推荐问题失败：${response.data.err_msg || '未知错误'}`,
							role: 'ai'
						},
					];
				}
			} catch (error) {
				console.error('Error requesting follow-up questions:', error);
				// 如果请求失败，显示错误消息
				this.chatData = [
					{
						context: `文件《${this.singleFile.filename}》解析完成，但获取推荐问题时发生错误。`,
						role: 'ai'
					},
				];
			}
		},

		/**
		 * 请求 Excel 表格内容分析
		 */
		async requestExcelAnalysis() {
			try {
				console.log('Requesting Excel analysis');

				// 导入必要的模块
				const { fetchEventSource } = require('@microsoft/fetch-event-source');

				// 获取原点和 token
				let origin = '';
				if (window.location.hostname == 'localhost') {
					origin = 'http://192.168.48.128:5000';
				} else {
					origin = window.origin;
				}
				const token = localStorage.getItem('token');

				// 显示加载消息（带动态提示）
				this.chatData = [
					{
						context: `🔄 正在分析表格《${this.singleFile.filename}》...\n\n这可能需要一些时间，请耐心等待...`,
						role: 'ai',
						analyzing: true  // 标记为分析中状态
					}
				];

				// 构造流式响应的 AI 消息
				const aiMessage = {
					context: '',
					role: 'ai'
				};

				let hasReceivedData = false;
				let errorMessage = '';

				// 发送 POST 请求并处理流式响应
				await fetchEventSource(`${origin}/document/excel/chat/file/analysis`, {
					method: 'POST',
					headers: {
						'Content-Type': 'application/json',
						'Authorization': `Bearer ${token}`
					},
					body: JSON.stringify({
						file_id: this.singleFile.file_id,
						conv_id: this.$store.state.id
					}),
					async onopen(response) {
						console.log('Excel analysis stream opened, status:', response.status);
						if (response.ok) {
							return;
						}

						// 处理非 200 响应
						if (response.status >= 400) {
							// 尝试解析错误响应
							const errorData = await response.json().catch(() => null);
							if (errorData) {
								errorMessage = errorData.err_msg || `HTTP error! status: ${response.status}`;
							} else {
								errorMessage = `HTTP error! status: ${response.status}`;
							}
							throw new Error(errorMessage);
						}
					},
					onmessage: (event) => {
						console.log('Excel analysis message:', event.data);
						hasReceivedData = true;

						// 解析流式数据
						if (event.data && event.data !== '[DONE]') {
							try {
								const data = JSON.parse(event.data);

								// 检查是否有错误
								if (data.error || data.err_msg) {
									errorMessage = data.err_msg || data.error || '分析失败';
									throw new Error(errorMessage);
								}

								// 累积内容
								if (data.text) {
									aiMessage.context += data.text;
								} else if (data.content) {
									aiMessage.context += data.content;
								} else if (data.delta) {
									aiMessage.context += data.delta;
								}

								// 更新显示
								if (aiMessage.context) {
									this.chatData = [{
										context: aiMessage.context,
										role: 'ai'
									}];
								}

								// 滚动到底部
								this.$nextTick(() => {
									this.toScroll();
								});
							} catch (error) {
								console.error('Error parsing Excel analysis message:', error);
								if (error.message.includes('分析失败')) {
									throw error;
								}
							}
						}
					},
					onerror: (error) => {
						console.error('Excel analysis stream error:', error);
						// 抛出错误以便在 catch 块中处理
						throw error;
					},
					onclose() {
						console.log('Excel analysis stream closed');
					}
				});

				// 检查是否收到了数据
				if (!hasReceivedData && !errorMessage) {
					throw new Error('未收到分析结果');
				}

			} catch (error) {
				console.error('Error requesting Excel analysis:', error);

				// 提取错误信息
				let errorMsg = error.message || '未知错误';

				// 如果错误对象包含响应信息，尝试提取更详细的错误
				if (error.response) {
					try {
						const errorData = await error.response.json();
						errorMsg = errorData.err_msg || errorData.message || errorMsg;
					} catch (e) {
						// JSON 解析失败，使用默认错误消息
					}
				}

				// 显示错误消息
				this.chatData = [
					{
						context: `❌ 分析表格时发生错误：\n\n${errorMsg}\n\n请稍后重试或联系管理员。`,
						role: 'ai',
						error: true
					}
				];

				// 弹出错误提示
				this.$message.error(`分析失败: ${errorMsg}`);

				// 滚动到底部
				this.$nextTick(() => {
					this.toScroll();
				});
			}
		},
	}
};
