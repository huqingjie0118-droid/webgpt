<!--
  @description: 聊天输入区域组件
  @file: ChatInputArea.vue
  @module: components/chat
  @author: 胡庆杰
  @date: 2026-01-08
-->
<template>
	<div class="chat-input-area">
		<!-- Agent工具批准面板 -->
		<agent-tool-approval
			v-if="pendingToolCall && pendingToolCall.toolInfo"
			:tool-info="pendingToolCall.toolInfo"
			@approve="$emit('approve-tool', $event)"
			@reject="$emit('reject-tool')"
			style="margin-bottom: 16px;">
		</agent-tool-approval>

		<!-- 配置面板 -->
		<chat-config-panel
			:chat-mode="chatMode"
			:select-value.sync="localSelectValue"
			:knowledge-list="knowledgeList"
			:sql-list="sqlList"
			:enable-agent-mode.sync="localEnableAgentMode"
			@focus="$emit('focus')"
			@change="$emit('select-change', $event)">
		</chat-config-panel>

		<!-- 控制按钮行 -->
		<div class="controls-row">
			<!-- 文件上传按钮 -->
			<modern-upload-button
				v-if="chatMode === 'chat_document' || chatMode === 'chat_excel'"
				:disabled="transferStatus || singleDisabled"
				:accept="chatMode === 'chat_excel' ? '.xls, .xlsx' : '.doc, .docx, .pdf, .txt, .xls, .xlsx, .csv, .ppt, .pptx'"
				@file-selected="$emit('file-upload', $event)">
			</modern-upload-button>

			<!-- 联网检索按钮 -->
			<modern-search-button
				:value="enableWebSearch"
				@input="$emit('update:enableWebSearch', $event)"
				:disabled="transferStatus">
			</modern-search-button>

			<!-- 深度思考按钮 -->
			<modern-think-button
				:value="enableDeepThink"
				@input="$emit('update:enableDeepThink', $event)"
				:disabled="transferStatus">
			</modern-think-button>
		</div>

		<!-- 文件上传进度条 -->
		<div v-if="showUploadProgress" class="upload-progress-container">
			<div class="progress-text">文件上传中...</div>
			<el-progress :percentage="uploadProgress" :show-text="false" :stroke-width="10"></el-progress>
		</div>

		<!-- 输入行 -->
		<div class="input-row">
			<el-input
				id="inputBox"
				type="textarea"
				:autosize="{ minRows: 2, maxRows: 7 }"
				:disabled="transferStatus || singleDisabled"
				size="medium"
				:value="inputContext"
				@input="$emit('update:inputContext', $event)"
				placeholder="请输入内容"
				@keydown.enter.native.prevent="handleEnter">
			</el-input>

			<!-- 知识库工具推荐 -->
			<tool-recommendation
				v-if="showToolRecommendation && enableKnowledgeTools"
				@tool-selected="$emit('tool-selected', $event)"
				style="position: absolute; bottom: 100%; left: 0; right: 0; margin-bottom: 8px; z-index: 100;">
			</tool-recommendation>

			<el-button
				:disabled="transferStatus"
				@click="$emit('send')"
				icon="el-icon-s-promotion">
			</el-button>

			<div @click="$emit('interrupt')" v-if="transferStatus">
				<chat-interrupt></chat-interrupt>
			</div>
		</div>
	</div>
</template>

<script>
import ChatConfigPanel from './ChatConfigPanel.vue';
import ModernThinkButton from '../common/ModernThinkButton.vue';
import ModernUploadButton from '../common/ModernUploadButton.vue';
import ModernSearchButton from '../common/ModernSearchButton.vue';
import ChatInterrupt from '../centerInlet/chatWindow/ChatInterrupt.vue';
import ToolRecommendation from '../knowledge/ToolRecommendation.vue';

export default {
	name: 'ChatInputArea',

	components: {
		ChatConfigPanel,
		ModernThinkButton,
		ModernUploadButton,
		ModernSearchButton,
		ChatInterrupt,
		ToolRecommendation,
		AgentToolApproval: () => import('@/components/agent/AgentToolApproval.vue'),
	},

	props: {
		chatMode: {
			type: String,
			required: true
		},
		inputContext: {
			type: String,
			default: ''
		},
		transferStatus: {
			type: Boolean,
			default: false
		},
		singleDisabled: {
			type: Boolean,
			default: false
		},
		showToolRecommendation: {
			type: Boolean,
			default: false
		},
		enableKnowledgeTools: {
			type: Boolean,
			default: true
		},
		enableWebSearch: {
			type: Boolean,
			default: false
		},
		enableDeepThink: {
			type: Boolean,
			default: false
		},
		showUploadProgress: {
			type: Boolean,
			default: false
		},
		uploadProgress: {
			type: Number,
			default: 0
		},
		selectValue: {
			type: [String, Array],
			default: ''
		},
		knowledgeList: {
			type: Array,
			default: () => []
		},
		sqlList: {
			type: Array,
			default: () => []
		},
		enableAgentMode: {
			type: Boolean,
			default: true
		},
		pendingToolCall: {
			type: Object,
			default: null
		}
	},

	computed: {
		localSelectValue: {
			get() {
				return this.selectValue;
			},
			set(value) {
				this.$emit('update:selectValue', value);
			}
		},
		localEnableAgentMode: {
			get() {
				return this.enableAgentMode;
			},
			set(value) {
				this.$emit('update:enableAgentMode', value);
			}
		}
	},

	methods: {
		handleEnter(e) {
			if (e.shiftKey) {
				// Shift+Enter 换行（由浏览器默认处理）
				return;
			}
			// Enter 发送
			this.$emit('send');
		}
	}
};
</script>

<style scoped>
.chat-input-area {
	width: 100%;
}

.controls-row {
	display: flex;
	gap: 8px;
	margin-top: 12px;
	margin-bottom: 8px;
}

.upload-progress-container {
	margin: 12px 0;
}

.progress-text {
	font-size: 14px;
	color: #606266;
	margin-bottom: 8px;
}

.input-row {
	position: relative;
	display: flex;
	gap: 8px;
	align-items: flex-end;
}

.input-row .el-input {
	flex: 1;
}

.input-row .el-button {
	flex-shrink: 0;
}
</style>
