/**
 * 工具调用 Mixin
 * 职责：处理知识库工具推荐、工具选择、参数构建、结果格式化等功能
 * 作者：胡庆杰
 * 日期：2026-01-08
 */

export default {
	data() {
		return {
			/**
			 * @description 知识库工具推荐相关属性
			 */
			showToolRecommendation: false, // 是否显示工具推荐
			enableKnowledgeTools: true, // 是否启用知识库工具功能(可根据场景配置)
		};
	},

	methods: {
		/**
		 * 处理工具选择
		 * @param {Object} tool - 被选中的工具对象
		 */
		async handleToolSelected(tool) {
			try {
				console.log('工具被选中:', tool.name);

				// 隐藏工具推荐
				this.showToolRecommendation = false;

				// 构建工具参数
				const params = this.buildToolParams(tool);

				if (!params) {
					this.$message.warning('无法构建工具参数，请检查输入');
					return;
				}

				// 调用工具
				this.$message.info(`正在调用工具: ${tool.name}`);
				const result = await this.$store.dispatch('knowledgeTools/callTool', {
					toolName: tool.name,
					params: params
				});

				// 将工具结果格式化为消息并添加到对话中
				const resultMessage = this.formatToolResultMessage(tool, result);
				this.chatData.push(resultMessage);

				// 滚动到底部
				this.$nextTick(() => {
					this.toScroll();
				});

				this.$message.success('工具调用成功');
			} catch (error) {
				console.error('工具调用失败:', error);
				this.$message.error(`工具调用失败: ${error.message || '未知错误'}`);
			}
		},

		/**
		 * 根据工具类型构建参数
		 * @param {Object} tool - 工具对象
		 * @returns {Object|null} - 工具参数对象
		 */
		buildToolParams(tool) {
			const toolName = tool.name;
			const userInput = this.inputContext.trim();
			const selectedSpaces = Array.isArray(this.selectValue) ? this.selectValue : [this.selectValue];

			// 根据不同工具类型构建参数
			switch (toolName) {
				case 'list_knowledge_spaces':
					// 列出知识库不需要参数
					return {};

				case 'search_documents_by_metadata':
					// 文档搜索需要 space_name 和查询参数
					if (selectedSpaces.length === 0 || selectedSpaces[0] === '') {
						return null;
					}
					return {
						space_name: selectedSpaces[0], // 使用第一个选中的知识库
						query: userInput,  // ✅ 修正: 使用 query 参数
						search_fields: ["title", "summary", "keywords"], // 搜索字段
						top_k: 10
					};

				case 'search_blocks':
					// 内容检索需要 space_name 和 query
					if (selectedSpaces.length === 0 || selectedSpaces[0] === '') {
						return null;
					}
					return {
						space_name: selectedSpaces[0],
						query: userInput,
						top_k: 5
					};

				case 'get_document_detail':
					// 文档详情需要 space_name 和 doc_id
					// 这里简化处理，实际应该从用户输入解析 doc_id
					if (selectedSpaces.length === 0 || selectedSpaces[0] === '') {
						return null;
					}
					// 尝试从输入中提取 doc_id（简单的启发式方法）
					const docIdMatch = userInput.match(/\b[a-f0-9]{24}\b/i);
					if (!docIdMatch) {
						this.$message.warning('请在输入中包含有效的文档ID');
						return null;
					}
					return {
						space_name: selectedSpaces[0],
						doc_id: docIdMatch[0]
					};

				case 'retrieve_knowledge':
					// 智能检索需要 query 和可选的 space_names
					const spaceNames = selectedSpaces.includes('Auto') ? [] : selectedSpaces;
					return {
						query: userInput,
						space_names: spaceNames,
						top_k: 5
					};

				default:
					console.warn('未知的工具类型:', toolName);
					return null;
			}
		},

		/**
		 * 将工具结果格式化为对话消息
		 * @param {Object} tool - 工具对象
		 * @param {Object} result - 工具执行结果
		 * @returns {Object} - 格式化的消息对象
		 */
		formatToolResultMessage(tool, result) {
			let contextText = `📊 工具调用结果：${tool.name}\n\n`;

			if (result.success && result.data) {
				// 根据工具类型格式化结果
				switch (tool.name) {
					case 'list_knowledge_spaces':
						contextText += `找到 ${result.data.spaces?.length || 0} 个知识库：\n`;
						result.data.spaces?.forEach((space, index) => {
							contextText += `${index + 1}. ${space.display_name} (${space.doc_count} 个文档)\n`;
						});
						break;

					case 'search_documents_by_metadata':
						contextText += `找到 ${result.data.documents?.length || 0} 个相关文档：\n`;
						result.data.documents?.forEach((doc, index) => {
							contextText += `${index + 1}. ${doc.doc_name} (相关度: ${(doc.score * 100).toFixed(0)}%)\n`;
						});
						break;

					case 'search_blocks':
						contextText += `找到 ${result.data.blocks?.length || 0} 个相关内容块：\n`;
						result.data.blocks?.forEach((block, index) => {
							contextText += `${index + 1}. ${block.content.substring(0, 100)}...\n`;
						});
						break;

					case 'get_document_detail':
						contextText += `文档名称: ${result.data.doc_name}\n`;
						contextText += `摘要: ${result.data.summary || '无'}\n`;
						contextText += `关键词: ${result.data.keywords?.join(', ') || '无'}\n`;
						break;

					case 'retrieve_knowledge':
						contextText += `使用策略: ${result.data.strategy_used}\n`;
						contextText += `候选文档: ${result.data.candidate_documents?.length || 0} 个\n`;
						contextText += `检索内容块: ${result.data.retrieved_blocks?.length || 0} 个\n`;
						if (result.data.performance) {
							contextText += `总耗时: ${result.data.performance.total_time_ms}ms\n`;
						}
						break;

					default:
						contextText += JSON.stringify(result.data, null, 2);
				}
			} else {
				contextText += `❌ 调用失败: ${result.error || result.err_msg || '未知错误'}`;
			}

			return {
				context: contextText,
				role: 'ai',
				tool_result: result,  // 保存原始结果供后续使用
				tool_name: tool.name  // 保存工具名称
			};
		}
	}
};
