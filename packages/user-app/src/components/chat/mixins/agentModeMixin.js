/**
 * Agent 自动工具调用模式 Mixin
 * 职责：Agent 相关的数据、方法和逻辑
 * 作者：胡庆杰
 * 日期：2026-01-08
 */

import { invokeAgent, approveToolCall, rejectToolCall } from '@shared/api/Agent';

export default {
	data() {
		return {
			/**
			 * @description Agent自动工具调用相关属性
			 */
			enableAgentMode: true, // 是否启用Agent自动调用模式(默认开启)
			currentThreadId: null, // Agent会话线程ID
			pendingToolCall: null, // 待批准的工具调用信息
			agentMessageIndex: null, // Agent消息在chatData中的索引
		};
	},

	methods: {
		/**
		 * 发送消息给Agent (自动判断并调用工具)
		 * @param {String} userMessage - 用户消息
		 */
		async sendMessageToAgent(userMessage) {
			try {
				// 检查是否选择了模型
				if (!this.selectedLLM) {
					this.$message.warning('请先选择一个大模型');
					return;
				}

				// 获取选中模型的信息
				const selectedModel = this.llmModels.find(model => model.value === this.selectedLLM);
				let model_source = null;
				if (selectedModel && selectedModel.model_source) {
					model_source = selectedModel.model_source;
				}

				// 1. 添加用户消息到聊天记录
				this.chatData.push({
					context: userMessage,
					role: 'user'
				});
				this.inputContext = '';
				this.toScroll();

				// 2. 添加AI思考状态消息
				const aiMessageIndex = this.chatData.length;
				this.chatData.push({
					context: '正在思考...',
					role: 'ai',
					agent_status: 'thinking'
				});
				this.agentMessageIndex = aiMessageIndex;
				this.toScroll();

				// 3. 调用Agent API，传递模型参数
				const { data } = await invokeAgent({
					message: userMessage,
					thread_id: this.currentThreadId,  // 保持会话连续性
					model_uid: this.selectedLLM,      // 传递选中的模型
					model_source: model_source         // 传递模型来源
				});

				// 4. 保存线程ID (后端直接返回字段，不包装在 results 中)
				if (data.thread_id) {
					this.currentThreadId = data.thread_id;
				}

				// 5. 处理响应 (后端直接返回字段，不包装在 success/results 中)
				if (data.status === 'interrupted') {
					// Agent需要调用工具,等待批准
					this.handleToolApprovalNeeded(aiMessageIndex, data);
				} else if (data.status === 'completed') {
					// 直接完成,显示回复
					this.$set(this.chatData, aiMessageIndex, {
						context: data.message,
						role: 'ai',
						agent_status: 'completed'
					});
					this.toScroll();
				} else {
					// 未知状态
					throw new Error(`未知的Agent状态: ${data.status}`);
				}
			} catch (error) {
				console.error('Agent调用失败:', error);
				// 更新消息为错误状态
				this.$set(this.chatData, this.agentMessageIndex, {
					context: `❌ Agent调用失败: ${error.message}`,
					role: 'ai',
					agent_status: 'error'
				});
				this.$message.error('Agent调用失败: ' + error.message);
				this.toScroll();
			}
		},

		/**
		 * 处理需要工具批准的情况
		 * @param {Number} messageIndex - 消息索引
		 * @param {Object} agentResponse - Agent响应
		 */
		handleToolApprovalNeeded(messageIndex, agentResponse) {
			// 保存待批准的工具调用信息
			this.pendingToolCall = {
				messageIndex,
				threadId: agentResponse.thread_id,
				toolInfo: agentResponse.pending_tool_call
			};

			// 更新消息状态为"等待批准"
			this.$set(this.chatData, messageIndex, {
				context: `Agent请求调用工具: ${agentResponse.pending_tool_call.tool}`,
				role: 'ai',
				agent_status: 'waiting_approval',
				tool_info: agentResponse.pending_tool_call
			});
			this.toScroll();
		},

		/**
		 * 批准工具调用
		 * @param {Object} editedArgs - 可选的编辑后参数
		 */
		async handleApproveToolCall(editedArgs = null) {
			if (!this.pendingToolCall) {
				this.$message.warning('没有待批准的工具调用');
				return;
			}

			try {
				const { messageIndex, threadId } = this.pendingToolCall;

				// 更新为执行中状态
				this.$set(this.chatData, messageIndex, {
					context: '正在执行工具调用...',
					role: 'ai',
					agent_status: 'executing'
				});
				this.toScroll();

				// 调用批准API
				const { data } = await approveToolCall({
					thread_id: threadId,
					edited_args: editedArgs
				});

				// 处理响应 (后端直接返回字段，不包装在 success/results 中)
				if (data.status === 'completed') {
					// 更新为完成状态
					this.$set(this.chatData, messageIndex, {
						context: data.message,
						role: 'ai',
						agent_status: 'completed'
					});
					this.toScroll();
				} else {
					throw new Error(`批准工具调用失败: 未知状态 ${data.status}`);
				}

				// 清空待批准状态
				this.pendingToolCall = null;
				this.agentMessageIndex = null;
			} catch (error) {
				console.error('批准工具调用失败:', error);
				this.$message.error('批准工具调用失败: ' + error.message);
			}
		},

		/**
		 * 拒绝工具调用
		 */
		async handleRejectToolCall() {
			if (!this.pendingToolCall) {
				this.$message.warning('没有待批准的工具调用');
				return;
			}

			try {
				const { messageIndex, threadId } = this.pendingToolCall;

				// 调用拒绝API
				const { data } = await rejectToolCall({
					thread_id: threadId
				});

				// 处理响应 (后端直接返回字段，不包装在 success/results 中)
				if (data.status === 'completed') {
					// 更新消息
					this.$set(this.chatData, messageIndex, {
						context: data.message,
						role: 'ai',
						agent_status: 'rejected'
					});
					this.toScroll();
				} else {
					throw new Error(`拒绝工具调用失败: 未知状态 ${data.status}`);
				}

				// 清空待批准状态
				this.pendingToolCall = null;
				this.agentMessageIndex = null;
			} catch (error) {
				console.error('拒绝工具调用失败:', error);
				this.$message.error('拒绝工具调用失败: ' + error.message);
			}
		}
	}
};
