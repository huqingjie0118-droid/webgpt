/**
 * 辅助方法 Mixin
 * 职责：处理滚动、导航、知识库选择、大模型选择、表单交互等辅助功能
 * 作者：胡庆杰
 * 日期：2026-01-08
 */

import { getAllLLMModels } from '@shared/api/Xinference';

export default {
	methods: {
		/**
		 * 对话滚动到最底部
		 */
		toScroll() {
			this.$nextTick(() => {
				if (
					this.$refs.container &&
					this.scrollContext !== this.$refs.container.scrollHeight
				) {
					this.scrollContext = this.$refs.container.scrollHeight;
					this.$refs.container.scrollTop = this.$refs.container.scrollHeight;
				}
			});
		},

		/**
		 * 返回首页
		 */
		toIndex() {
			this.$router.push({
				path: '/Transit',
			});
		},

		/**
		 * 获取下拉框知识库列表 - 按需加载优化
		 */
		inquire() {
			const mode = this.$store.state.chat_mode;

			// 只在需要时才请求对应的参数列表
			if (mode === 'chat_knowledge') {
				// 知识库模式：只请求知识库列表
				this.$store.dispatch('REQUEST_KNOWLEDGE_LIST');
			} else if (mode === 'chat_with_db_execute') {
				// 数据库问答模式：只请求数据库列表
				this.$store.dispatch('REQUEST_SQL_LIST');
			}
			// chat_document、chat_normal、chat_translate 等模式不需要请求列表
		},

		/**
		 * 处理知识库选择变化，实现 Auto 模式与其他知识库互斥
		 * @param {Array} newValue - 新选择的知识库数组
		 */
		handleKnowledgeBaseChange(newValue) {
			if (!Array.isArray(newValue) || newValue.length === 0) {
				// 如果清空了所有选择，默认设置为 Auto
				this.$nextTick(() => {
					this.selectValue = ['Auto'];
				});
				return;
			}

			// 获取最后一次选择的值（用户刚刚点击的那个选项）
			const lastSelected = newValue[newValue.length - 1];

			if (lastSelected === 'Auto') {
				// 如果选择了 Auto，移除其他所有选择，只保留 Auto
				console.log('[知识库选择器] 选择了 Auto 模式，清除其他知识库选择');
				this.$nextTick(() => {
					this.selectValue = ['Auto'];
				});
			} else if (newValue.includes('Auto')) {
				// 如果选择了其他知识库，且列表中有 Auto，则移除 Auto
				console.log('[知识库选择器] 选择了具体知识库，移除 Auto 模式');
				this.$nextTick(() => {
					this.selectValue = newValue.filter(item => item !== 'Auto');
				});
			}
			// 否则保持用户的多选
		},

		/**
		 * 更改偏好：更有创造力=>0.9  ,更平衡=>0.7  ,更精确=>0.3
		 * @param {number} selectedIndex - 选择的偏好索引
		 */
		changePreference(selectedIndex) {
			this.selectedIndex = selectedIndex;
			this.$store.commit('SAVE_SELECTEDINDEX', selectedIndex);
			this.temperature =
				this.selectedIndex == 0 ? 0.9 : this.selectedIndex == 1 ? 0.7 : 0.3;
			this.$store.commit('SAVE_TEMPERATURE', this.temperature);
		},

		/**
		 * 加载大模型列表
		 */
		async loadLLMModels() {
			try {
				const response = await getAllLLMModels();

				// 根据实际返回的数据结构进行处理
				// 从您提供的数据看，API响应结构是 { data: [...], status: 200, ... }
				const models = response.data || response;

				if (Array.isArray(models)) {
					// 处理不同类型的模型数据
					this.llmModels = models.map(model => {
						// 对于代理模型（包含proxy_server_url字段）
						if (model.proxy_server_url) {
							// 确定代理模型来源
							let model_source = model.model_source;

							return {
								value: model.model_uid,
								label: `${model.model_uid} (${model.proxy_llm_backend})`,
								model_source: model_source
							};
						}
						// 对于本地模型
						else {
							// 使用更详细的标签信息
							const label = model.model_name ?
								`${model.model_uid} (${model.model_name})` :
								(model.model_type ?
									`${model.model_uid} (${model.model_type})` :
									model.model_uid);
							return {
								value: model.model_uid,
								label: label,
								model_source: 'xinference'  // 本地Xinference模型
							};
						}
					});

					// 如果有可用模型，默认选择第一个，除非用户之前已选择且该选择仍然有效
					if (this.llmModels.length > 0) {
						// 从 localStorage 加载上次选择的大模型
						const lastSelectedLLM = localStorage.getItem('lastSelectedLLM');

						// 检查保存的选择是否在当前可用模型列表中
						const isLastSelectedValid = lastSelectedLLM &&
							this.llmModels.some(model => model.value === lastSelectedLLM);

						// 如果保存的选择有效，则使用它；否则默认选择第一个模型
						if (isLastSelectedValid) {
							this.selectedLLM = lastSelectedLLM;
						} else {
							// 默认选择第一个模型
							this.selectedLLM = this.llmModels[0].value;
							// 同时更新localStorage
							localStorage.setItem('lastSelectedLLM', this.selectedLLM);
						}
					}
				}
			} catch (error) {
				console.error('加载大模型列表失败:', error);
				this.$message.error('加载大模型列表失败');
			}
		},

		/**
		 * 处理大模型选择变化
		 * @param {string} value - 选择的大模型值
		 */
		handleLLMChange(value) {
			// 保存选择到 localStorage
			localStorage.setItem('lastSelectedLLM', value);
			this.selectedLLM = value;
			console.log('大模型选择已更新:', value);
		},

		/**
		 * 追问问题点击处理
		 * @param {string} question - 点击的追问问题
		 */
		onFollowUpQuestionClick(question) {
			this.inputContext = question;
			this.createChat();
		},

		/**
		 * 处理表单提交
		 * @param {Object} data - 表单数据
		 */
		handleFormSubmit(data) {
			console.log('Form submitted:', data);
			// 这里可以发送表单数据到后端
			this.$message.success('表单已提交');
		},

		/**
		 * 处理消息反馈（点赞/点踩）
		 * @param {Object} data - 反馈数据
		 */
		handleMessageFeedback(data) {
			console.log('Message feedback:', data);
			// 这里可以发送反馈数据到后端
			if (data.feedback === 'like') {
				this.$message.success('已点赞');
			} else if (data.feedback === 'dislike') {
				this.$message.success('已点踩');
			}
		},

		/**
		 * 处理语音输入
		 * @param {string} text - 识别的文本
		 */
		handleSpeechInput(text) {
			console.log('Speech input:', text);
			// 将识别的文本添加到输入框
			this.inputContext += text;
			this.$message.success('语音输入成功');
		},
	}
};
