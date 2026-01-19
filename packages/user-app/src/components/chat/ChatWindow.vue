<!--
  @description: 对话窗口组件，处理用户与AI的交互界面
  @file: ChatWindow.vue
  @module: components
 -->
<template>
	<div class="chatWindow-wrapper">
		<!-- 左侧聊天历史栏 -->
		<div
			class="left-chat-container"
			v-if="shouldShowLeftChat"
		>
			<left-chat></left-chat>
		</div>

		<!-- 主聊天窗口 -->
		<div class="chatWindow"
			:style="{
				width: $store.state.isShow && shouldShowLeftChat ? `calc(100% - ${$store.state.leftWidth}px)` : '100%'
			}"
		>

		<!-- 左上角模型选择按钮 -->
		<div class="model-select-button">
			<!-- 模型选择下拉框 -->
			<el-select
				size="small"
				v-model="selectedLLM"
				placeholder="请选择大模型"
				@change="handleLLMChange"
			>
				<el-option
				:style="{ maxWidth: '300px' }"
				:title="item.label"
				v-for="item in llmModels"
				:key="item.value"
				:label="item.label"
				:value="item.value"
				></el-option>
			</el-select>
		</div>

		<div class="chatWindow-show" ref="container">
			<el-divider></el-divider>
			<div class="chatWindow-answer" v-loading="loading" style="height: 88%">
				<empty v-if="!chatData.length && !loading" :empty="'chatWindow'">
					<div class="empty-input">
						<div>
							<div class="translate" v-if="chatMode == 'chat_translate'">
								<span>翻译至：</span>
								<el-select
									size="medium"
									v-model="selectValue"
									placeholder="翻译至">
									<el-option
										:style="{ maxWidth: 300 + 'px' }"
										value="cn"
										label="中文"></el-option>
									<el-option
										:style="{ maxWidth: 300 + 'px' }"
										value="en"
										label="英文"></el-option>
								</el-select>
							</div>

							<el-select
								size="medium"
								v-model="selectValue"
								placeholder="请选择一个或多个知识库"
								@focus="inquire"
								@change="handleKnowledgeBaseChange"
								v-if="chatMode == 'chat_knowledge'"
								multiple
								collapse-tags>
								<el-option
									:style="{ maxWidth: 300 + 'px' }"
									:title="item.label"
									v-for="item in knowledgeListWithAuto"
									:key="item.value"
									:label="item.label"
									:value="item.value"
									:class="{ 'option-auto': item.value === 'Auto' }">
									<span :style="{ color: item.value === 'Auto' ? '#409eff' : '', fontWeight: item.value === 'Auto' ? '600' : '' }">
										{{ item.label }}
									</span>
									<el-tag
										v-if="item.value === 'Auto'"
										size="mini"
										type="primary"
										style="margin-left: 8px;">
										推荐
									</el-tag>
								</el-option>
							</el-select>
							<el-select
								size="medium"
								v-model="selectValue"
								placeholder="请选择"
								@focus="inquire"
								v-if="chatMode == 'chat_with_db_execute'">
								<el-option
									:style="{ maxWidth: 300 + 'px' }"
									:title="item.label"
									v-for="item in $store.state.sql"
									:key="item.value"
									:label="item.label"
									:value="item.value">
								</el-option>
							</el-select>
						</div>
						<div class="controls-row-empty">
							<!-- 文件上传按钮 -->
							<modern-upload-button
								v-if="chatMode == 'chat_document' || chatMode == 'chat_excel'"
								:disabled="transferStatus || singleDisabled"
								:accept="chatMode == 'chat_excel' ? '.xls, .xlsx' : '.doc, .docx, .pdf, .txt, .xls, .xlsx, .csv, .ppt, .pptx'"
								@file-selected="handleModernFileUpload">
							</modern-upload-button>
							
							<!-- 联网检索按钮 -->
							<modern-search-button
								v-model="enableWebSearch"
								:disabled="transferStatus">
							</modern-search-button>
							
							<!-- 深度思考按钮 -->
							<modern-think-button
								v-model="enableDeepThink"
								:disabled="transferStatus">
							</modern-think-button>
						</div>
						<!-- 文件上传进度条 -->
						<div v-if="showUploadProgress" class="upload-progress-container">
							<div class="progress-text">文件上传中...</div>
							<el-progress :percentage="uploadProgress" :show-text="false" :stroke-width="10"></el-progress>
						</div>
						<div class="input-area">
							<el-input
								id="middleBox"
								type="textarea"
								:autosize="{ minRows: 4, maxRows: 4 }"
								:disabled="transferStatus || singleDisabled"
								size="medium"
								v-model="inputContext"
								placeholder="请输入内容"
								@keydown.enter.native.prevent="keyShift">
							</el-input>

							<!-- 知识库工具推荐（空状态） -->
							<tool-recommendation
								v-if="showToolRecommendation && enableKnowledgeTools"
								@tool-selected="handleToolSelected"
								style="position: absolute; bottom: 100%; left: 0; right: 0; margin-bottom: 8px; z-index: 100;">
							</tool-recommendation>

							<el-button
								:disabled="transferStatus"
								@click="createChat"
								icon="el-icon-s-promotion"
								style="
									position: absolute;
									bottom: 10px;
									right: 20px;
								"></el-button>
						</div>
					</div>
				</empty>
				<div v-if="chatData.length && !loading">
					<chat-window-inquire
						v-for="(item, index) in chatData"
						:key="index"
						:result="result"
						:chatContext="item"
                        :fileId="singleFile.file_id"
                        :convId="$store.state.id"
                        :customMode="$store.state.custom_mode"
                        :systemLogs="systemLogs"
                        :isSystemProcessing="isSystemProcessing"
                        :isLatestMessage="index === chatData.length - 1"
						@on-generate_custom="OnGenerateCustom"
						@on-excel-analysis="requestExcelAnalysis"
						@on-follow-up-question-click="onFollowUpQuestionClick"
                        @form-submit="handleFormSubmit"
                        @message-feedback="handleMessageFeedback"
                        @speech-input="handleSpeechInput"></chat-window-inquire>
				</div>
			</div>
		</div>
		<div style="width: 60%" v-if="chatData.length && !loading">
			<ul class="single-file">
				<template>
					<li v-if="singleFile.name || singleFile.filename">
						<div class="single-icon">
							<i
								class="el-icon-document"
								v-if="
									singleFile.process_status !== 'PROCESSING' &&
									singleFile.process_status !== 'ready'
								"></i>
							<i class="el-icon-loading" v-else=""></i>
						</div>
						<div class="single-name">
							<div class="title" :title="singleFile.filename">
								{{ singleFile.filename }}
							</div>
							<div
								v-if="singleFile.process_status"
								:class="`status-${singleFile.process_status}`">
								({{ singleStatus[`${singleFile.process_status}`] }})
							</div>
						</div>
					</li>
				</template>
			</ul>
			<!-- 聊天输入区域组件 -->
			<chat-input-area
				:chat-mode="chatMode"
				:input-context.sync="inputContext"
				:transfer-status="transferStatus"
				:single-disabled="singleDisabled"
				:show-tool-recommendation="showToolRecommendation"
				:enable-knowledge-tools="enableKnowledgeTools"
				:enable-web-search.sync="enableWebSearch"
				:enable-deep-think.sync="enableDeepThink"
				:show-upload-progress="showUploadProgress"
				:upload-progress="uploadProgress"
				:select-value.sync="selectValue"
				:knowledge-list="knowledgeListWithAuto"
				:sql-list="$store.state.sql"
				:enable-agent-mode.sync="enableAgentMode"
				:pending-tool-call="pendingToolCall"
				@focus="inquire"
				@select-change="handleKnowledgeBaseChange"
				@file-upload="handleModernFileUpload"
				@tool-selected="handleToolSelected"
				@send="createChat"
				@interrupt="preventChat"
				@approve-tool="handleApproveToolCall"
				@reject-tool="handleRejectToolCall">
			</chat-input-area>
			<!-- <el-button
        type="primary"
        class="test_button"
        @click="referenceDialogVisible = true"
        >测试文档生成</el-button
      > -->
		</div>

		<!-- 网络搜索结果面板 -->
		<div
			v-if="showSearchResults"
			:class="['search-results-panel', { collapsed: searchResultsCollapsed }]"
		>
			<div class="panel-header">
				<div class="panel-title">
					<i class="el-icon-search"></i>
					<span>网络搜索结果</span>
					<span class="result-count" v-if="currentWebSearchResults.length > 0">
						({{ currentWebSearchResults.length }} 条结果)
					</span>
				</div>
				<div class="panel-controls">
					<el-button
						size="mini"
						type="text"
						:icon="searchResultsCollapsed ? 'el-icon-arrow-down' : 'el-icon-arrow-up'"
						@click="searchResultsCollapsed = !searchResultsCollapsed"
					>
						{{ searchResultsCollapsed ? '展开' : '收起' }}
					</el-button>
					<el-button
						size="mini"
						type="text"
						icon="el-icon-close"
						@click="showSearchResults = false"
					>
						关闭
					</el-button>
				</div>
			</div>

			<div v-if="!searchResultsCollapsed" class="panel-content">
				<div v-if="currentWebSearchResults.length === 0" class="no-results">
					<i class="el-icon-warning-outline"></i>
					<p>暂无搜索结果</p>
				</div>

				<div v-else class="results-list">
					<div
						v-for="(result, index) in currentWebSearchResults"
						:key="index"
						class="result-item"
						:class="{'first-result': index === 0}"
					>
						<div class="result-header">
							<div class="result-title-container">
								<span
									class="result-title"
									:title="result.title"
								>
									{{ result.title }}
								</span>
								<span class="result-type" :class="getResultTypeClass(result)">
									{{ getResultType(result) }}
								</span>
							</div>
						</div>

						<!-- <a :href="result.link" class="result-url" target="_blank">
							<i class="el-icon-link"></i>
							{{ formatResultUrl(result.link) }}
						</a> -->

						<p class="result-content" v-html="result.description"></p>

						<div class="result-footer">
							<span class="result-date" v-if="result.pubDate">
								{{ formatResultDate(result.pubDate) }}
							</span>
							<div class="result-actions">
								<el-button
									v-if="result.sizename"
									size="mini"
									type="text"
								>
									<i class="el-icon-document"></i> {{ result.sizename }}
								</el-button>
								<el-button
									size="mini"
									type="text"
									@click="downloadFile(result)"
								>
									<i class="el-icon-download"></i> 下载
								</el-button>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>

		<el-dialog
			:visible.sync="referenceDialogVisible"
			width="33%"
			@close="stepActive = 0">
			<el-steps :active="stepActive" simple>
				<el-step title="上传所需文档" icon="el-icon-upload"></el-step>
				<el-step title="绑定知识库" icon="el-icon-edit"></el-step>
				<el-step title="等待结果" icon="el-icon-success"></el-step>
			</el-steps>
			<el-form v-if="stepActive != 2" :model="testParams" ref="stepForm">
				<div v-if="stepActive === 0" class="step-item">
					<div class="upload-item">
						<el-form-item label="测试样例模板：" prop="testcase_template">
							<el-upload
								:action="''"
								:limit="1"
								:on-change="handleFileChange"
								:on-remove="handleRemove"
								:auto-upload="false">
								<i class="el-icon-upload"></i>
							</el-upload>
						</el-form-item>
					</div>
					<div class="upload-item">
						<el-form-item label="评测需求文档：" prop="evaluation_requirements">
							<el-upload
								:action="''"
								:limit="1"
								:on-change="handleEvaluationChange"
								:on-remove="handleEvaluationRemove"
								:auto-upload="false">
								<i class="el-icon-upload"></i>
							</el-upload>
						</el-form-item>
						<div class="upload-item">
							<el-form-item label="软件更动依据：" prop="software_parameters">
								<el-upload
									:action="''"
									multiple
									:limit="3"
									:on-change="handleSoftwareChange"
									:on-remove="handleSoftwareRemove"
									:auto-upload="false">
									<i class="el-icon-upload"></i>
								</el-upload>
							</el-form-item>
						</div>
					</div>
				</div>
				<div v-if="stepActive === 1" class="step-item">
					<el-form-item label="历史测试样例：" prop="past_testcases">
						<el-select
							size="medium"
							v-model="testParams.past_testcases"
							placeholder="请选择">
							<el-option
								:style="{ maxWidth: 300 + 'px' }"
								:title="item.label"
								v-for="item in $store.state.knowledge"
								:key="item.value"
								:label="item.label"
								:value="item.value">
							</el-option>
						</el-select>
					</el-form-item>
					<el-form-item
						label="软件参考文档："
						prop="software_reference_documents">
						<el-select
							size="medium"
							v-model="testParams.software_reference_documents"
							placeholder="请选择">
							<el-option
								:style="{ maxWidth: 300 + 'px' }"
								:title="item.label"
								v-for="item in $store.state.knowledge"
								:key="item.value"
								:label="item.label"
								:value="item.value">
							</el-option>
						</el-select>
					</el-form-item>
				</div>
			</el-form>
			<div v-else>
				<div class="step-item task-status" id="load-div">
					<el-result
						icon="error"
						v-if="statusResult.task_status === 'FAILED'"
						title="生成文档失败"
						:subTitle="statusResult.task_error_message">
					</el-result>
					<div v-if="statusResult.task_status === 'FINISHED'">
						<el-button type="primary" @click="downloadFile"
							>下载测试文档</el-button
						>
					</div>
				</div>
			</div>
			<div slot="footer" class="dialog-footer">
				<el-button type="primary" v-if="stepActive == 0" @click="nextStep"
					>下一步</el-button
				>
				<el-button type="primary" v-if="stepActive == 1" @click="submitCase"
					>生成文档</el-button
				>
				<el-button
					type="primary"
					v-if="stepActive === 2 && statusResult.task_status === 'FINISHED'"
					@click="closeDialog"
>
					>完成</el-button
				>
			</div>
		</el-dialog>
		</div>
	</div>
</template>

<script>
import { loginOutAndSetLog } from '@shared/api/Login';
import Empty from '@/components/centerInlet/Empty.vue';
import LeftChat from './LeftChat.vue';
import bus from '@shared/utils/evenBus';
import { fetchEventSource } from '@microsoft/fetch-event-source';
import axios from 'axios';
import {
	cancelUpload,
	getConcurrency,
	history_chat,
	new_chat,
	single_list,
	single_status,
} from '@shared/request/requestChat';
import { getAllLLMModels } from '@shared/api/Xinference';
import ChatInterrupt from '../centerInlet/chatWindow/ChatInterrupt.vue';
import ChatWindowInquire from '../centerInlet/chatWindow/ChatWindowInquire.vue';
import SingleFile from '../centerInlet/chatWindow/SingleFile.vue';
import ModernThinkButton from '../common/ModernThinkButton.vue';
import ModernUploadButton from '../common/ModernUploadButton.vue';
import ModernSearchButton from '../common/ModernSearchButton.vue';
import SystemProcessLog from '../SystemProcessLog.vue';
import ToolRecommendation from '../knowledge/ToolRecommendation.vue';
// Agent自动工具调用API
import { invokeAgent, approveToolCall, rejectToolCall } from '@shared/api/Agent';

// 新增：导入拆分的子组件
import ChatConfigPanel from './ChatConfigPanel.vue';
import ChatInputArea from './ChatInputArea.vue';

// 新增：导入 mixins
import agentModeMixin from './mixins/agentModeMixin';
import fileUploadMixin from './mixins/fileUploadMixin';
import eventSourceMixin from './mixins/eventSourceMixin';
import difyModeMixin from './mixins/difyModeMixin';
import searchResultsMixin from './mixins/searchResultsMixin';
import toolCallMixin from './mixins/toolCallMixin';
import helpersMixin from './mixins/helpersMixin';
import testCaseMixin from './mixins/testCaseMixin';


export default {
	/**
	 * @description 对话窗口组件
	 * @name ChatWindow
	 */
	name: 'ChatWindow',

	// 混入模块化的逻辑
	mixins: [
		agentModeMixin,
		fileUploadMixin,
		eventSourceMixin,
		difyModeMixin,
		searchResultsMixin,
		toolCallMixin,
		helpersMixin,
		testCaseMixin
	],

	/**
	 * @description 注册子组件
	 */
	components: {
		ChatWindowInquire, // 对话内容显示组件
		Empty, // 空状态组件
		ChatInterrupt, // 对话中断组件
		SingleFile, // 单文件信息组件
		ModernThinkButton, // 深度思考按钮组件
		ModernUploadButton, // 文件上传按钮组件
		ModernSearchButton, // 联网检索按钮组件
		SystemProcessLog, // 系统处理日志组件
		LeftChat, // 左侧聊天历史组件
		ToolRecommendation, // 知识库工具推荐组件
		AgentToolApproval: () => import('@/components/agent/AgentToolApproval.vue'), // Agent工具批准组件
		ChatConfigPanel, // 聊天配置面板组件（新增）
		ChatInputArea, // 聊天输入区域组件（新增）
	},
	data() {
		return {
			/**
			 * @description 用户输入的对话内容
			 */
			inputContext: '',
			/**
			 * @description 用户输入内容的副本，用于发送
			 */
			inputContextCopy: '',
			/**
			 * @description 当前选中的偏好索引
			 */
			selectedIndex: 0,
			/**
			 * @description 对话温度参数，控制AI回复的随机性
			 */
			temperature: 0.9,
			/**
			 * @description 偏好选项列表
			 */
			preference: ['更有创造力', '更平衡', '更精确'],
			/**
			 * @description 对话历史数据
			 */
			chatData: [],
			/**
			 * @description 选中的知识库或数据库值
			 * @default ['Auto'] - 默认使用自动选择模式
			 */
			selectValue: ['Auto'],
			/**
			 * @description 选中的大模型值
			 */
			selectedLLM: '',
			/**
			 * @description 可用的大模型列表
			 */
			llmModels: [],
			/**
			 * @description 加载状态标识
			 */
			loading: false,
			/**
			 * @description 滚动容器引用
			 */
			scrollContext: null,
			/**
			 * @description 选择框宽度
			 */
			selectOptionWidth: '',
			/**
			 * @description 输入状态对象
			 */
			inputStatus: {},
			/**
			 * @description 结果标识
			 */
			result: true,
			/**
			 * @description 刷新左侧列表标识
			 */
			refreshLeftList: false,
			/**
			 * @description 切换值
			 */
			switchValue: '',
			/**
			 * @description 参考文档对话框可见性
			 */
			referenceDialogVisible: false,
			/**
			 * @description 步骤激活索引
			 */
			stepActive: 0,
			/**
			 * @description 模板文件列表
			 */
			templateFileList: [],
			/**
			 * @description 测试参数对象
			 */
			testParams: {},
			/**
			 * @description 状态结果对象
			 */
			statusResult: {},
			/**
			 * @description 当前聊天模式
			 */
			chatMode: '',
			/**
			 * @description 联网检索开关，默认关闭
			 */
			enableWebSearch: false,
			/**
			 * @description 深度思考开关，默认关闭
			 */
			enableDeepThink: false,
			/**
			 * @description 智能体相关属性
			 */
			agentId: null, // 智能体ID
			agentName: null, // 智能体名称
			agentPrompt: null, // 智能体的prompt
			agentTemperature: null, // 智能体的temperature
			agentMaxTokens: null, // 智能体的max_tokens
			agentConversationId: null, // 智能体对话ID
			isAgentMode: false, // 是否为智能体模式

			// 注意：以下属性已移至对应的 mixins 中
			// - transferStatus, controller, systemLogs, isSystemProcessing, isChatBegin -> eventSourceMixin.js
			// - singleFile, singleStatus, singleDisabled, uploadProgress, showUploadProgress, pollingStatus -> fileUploadMixin.js
			// - appId, appName, appConversationId, isAppMode -> difyModeMixin.js
			// - showSearchResults, currentWebSearchResults, searchResultsCollapsed -> searchResultsMixin.js
			// - showToolRecommendation, enableKnowledgeTools -> toolCallMixin.js
			// - Agent 相关的属性 -> agentModeMixin.js
		};
	},
	computed: {
		/**
		 * @description 计算是否应该显示左侧聊天历史
		 * @returns {Boolean} 是否显示左侧聊天历史
		 */
		shouldShowLeftChat() {
			// 默认显示 LeftChat，可以根据具体需求调整显示逻辑
			return true;
		},
		/**
		 * @description 在知识库列表前添加 Auto 选项
		 * @returns {Array} 包含 Auto 选项的知识库列表
		 */
		knowledgeListWithAuto() {
			const autoOption = {
				label: 'Auto（自动选择）',
				value: 'Auto'
			};
			return [autoOption, ...(this.$store.state.knowledge || [])];
		}
	},
	watch: {
		/**
		 * @description 监听路由变化，处理对话历史和状态重置
		 */
		$route(to, from) {
			this.loading = true;

			// 对话切换时关闭搜索结果面板
			this.showSearchResults = false;
			this.currentWebSearchResults = [];
			this.searchResultsCollapsed = false;

			cancelUpload();
			this.preventChat();
			console.log('to', to?.query?.text);
			if (
				to.query.id &&
				this.$store.state.id &&
				to.query.id !== from.query.id
			) {
				this.$store.commit('SAVE_ID', to.query.id);
				this.result = true;
				this.preventChat();
				// this.annexName = [];
				this.requestChat_history_chat({
					con_uid: to.query.id,
					user_id: JSON.parse(localStorage.getItem('userInfo')).id,
				});
				this.singleFile = {};
				if (
					this.$store.state.chat_mode === 'chat_document' &&
					this.$store.state.id
				) {
					this.$store.commit('SAVE_SELECTVALUE', '智能问答');
				}
			} else if (!this.$store.state.id) {
				this.chatData = [];
			}
			if (to?.query?.text) {
				this.setInputStatus();
			}
			this.loading = false;
			// 根据聊天模式初始化 selectValue
			if (this.$store.state.chat_mode === 'chat_knowledge') {
				// 知识库模式使用数组
				const storedValue = this.$store.state.selectValue;
				if (Array.isArray(storedValue)) {
					this.selectValue = storedValue;
				} else if (storedValue) {
					this.selectValue = [storedValue];
				} else {
					this.selectValue = ['Auto']; // 默认使用自动选择模式
				}
			} else {
				// 其他模式保持原有逻辑
				this.selectValue = this.$store.state.selectValue || '';
			}
		},
		/**
		 * @description 监听聊天数据变化，触发滚动到底部
		 */
		chatData: {
			handler() {
				this.toScroll();
			},
			deep: true,
			immediate: true,
		},
		/**
		 * @description 监听选中值变化，保存到Vuex状态管理
		 */
		selectValue(val) {
			this.$store.commit('SAVE_SELECTVALUE', val);
		},
		/**
		 * @description 监听切换值变化，保存到Vuex状态管理
		 */
		switchValue: {
			handler() {
				this.$store.commit('tools/SAVE_SWITCHVALUE', this.switchValue);
			},
		},
		/**
		 * @description 监听聊天模式变化，设置输入状态和知识库选择器
		 */
		'$store.state.chat_mode': {
			handler(newMode, oldMode) {
				this.setInputStatus();

				// 当切换到知识库对话模式时，自动设置为 Auto 模式
				if (newMode === 'chat_knowledge') {
					const storedValue = this.$store.state.selectValue;

					// 检查是否是从其他模式切换过来的
					if (oldMode && oldMode !== 'chat_knowledge') {
						// 从其他模式切换过来，直接重置为 Auto
						console.log('[ChatWindow] 从', oldMode, '切换到知识库模式，重置为 Auto');
						this.selectValue = ['Auto'];
						return;
					}

					// 如果是首次进入或刷新页面，检查 storedValue 是否有效
					if (!storedValue || storedValue === '' ||
					    (Array.isArray(storedValue) && storedValue.length === 0)) {
						console.log('[ChatWindow] 知识库模式无历史选择，设置为 Auto');
						this.selectValue = ['Auto'];
					} else if (Array.isArray(storedValue)) {
						// 保留用户之前在知识库模式下的选择
						this.selectValue = storedValue;
					} else if (typeof storedValue === 'string') {
						// 如果是字符串，检查是否是 'Auto' 或有效的知识库名
						const validKnowledgeBases = this.$store.state.knowledge || [];
						const isValidKb = validKnowledgeBases.some(kb => kb.value === storedValue) || storedValue === 'Auto';

						if (isValidKb) {
							this.selectValue = [storedValue];
						} else {
							// 不是有效的知识库选项，重置为 Auto
							console.log('[ChatWindow] 检测到无效的知识库选项:', storedValue, '，重置为 Auto');
							this.selectValue = ['Auto'];
						}
					}
				}
			},
			deep: true,
		},
		/**
		 * @description 监听深度思考开关变化，显示提示信息并保存状态
		 */
		enableDeepThink(newVal) {
			console.log('enableDeepThink changed to:', newVal);
			// 保存状态到localStorage
			localStorage.setItem('enableDeepThink', newVal);
			if (newVal) {
				this.$message.success('深度思考模式已开启');
			} else {
				this.$message.info('深度思考模式已关闭');
			}
		},
		/**
		 * @description 监听联网检索开关变化，显示提示信息并保存状态
		 */
		enableWebSearch(newVal) {
			console.log('enableWebSearch changed to:', newVal);
			// 保存状态到localStorage
			localStorage.setItem('enableWebSearch', newVal);
			if (newVal) {
				this.$message.success('联网检索已开启');
			} else {
				this.$message.info('联网检索已关闭');
			}
		},
		/**
		 * @description 监听输入内容变化，触发工具推荐
		 */
		inputContext(newVal) {
			// 仅在知识库模式且启用工具推荐时触发
			if (this.enableKnowledgeTools && this.$store.state.chat_mode === 'chat_knowledge') {
				if (newVal && newVal.trim().length > 2) {
					// 输入内容足够时，触发工具推荐
					this.$store.dispatch('knowledgeTools/recommendTools', newVal);
					this.showToolRecommendation = true;
				} else {
					// 输入内容不足，清除推荐
					this.$store.dispatch('knowledgeTools/recommendTools', '');
					this.showToolRecommendation = false;
				}
			}
		},
	},
	created() {
		/**
		 * @description 组件创建时初始化聊天模式和相关状态
		 */
		const chat_mode = this.$route.query.chat_mode;
		const custom_mode = this.$route.query.custom_mode;
		
		// 检查是否是智能体模式
		const agentId = this.$route.query.agentId;
		if (agentId) {
			this.isAgentMode = true;
			this.agentId = agentId;
			this.agentName = this.$route.query.agentName || '智能体';

			// 优先从 Vuex 获取智能体配置,避免从 URL 参数获取敏感信息
			const currentAgent = this.$store.state.currentAgent;
			if (currentAgent && currentAgent.id === agentId) {
				// 从 Vuex 获取完整配置
				this.agentPrompt = currentAgent.prompt || '';
				this.agentTemperature = currentAgent.temperature || 0.7;
				this.agentMaxTokens = currentAgent.max_tokens || 2048;
			} else {
				// 兼容旧的 URL 参数方式(逐步废弃)
				if (this.$route.query.prompt) {
					this.agentPrompt = this.$route.query.prompt;
				}
				if (this.$route.query.temperature) {
					this.agentTemperature = parseFloat(this.$route.query.temperature);
				}
				if (this.$route.query.max_tokens) {
					this.agentMaxTokens = parseInt(this.$route.query.max_tokens);
				}
			}
			this.$message.info(`正在与 ${this.agentName} 对话`);
		}
		
		// 检查是否是Dify应用模式
		const appId = this.$route.query.appId;
		if (appId) {
			this.isAppMode = true;
			this.appId = appId;
			this.appName = this.$route.query.appName || '应用';
			this.$message.info(`正在与 ${this.appName} 对话`);
		}
		
		
		if (chat_mode) {
			this.$store.commit('SAVE_CHAT_MODE', chat_mode);
			this.$store.commit('SAVE_CUSTOM_MODE', custom_mode);
		}
		this.switchValue = this.$store.state.tools.switchValue;
		if (this.$route.query.id) {
			this.$store.commit('SAVE_ID', this.$route.query.id);
		}
		if (!this.$store.state.chat_mode) {
			this.$store.commit('SAVE_CHAT_MODE', 'chat_document');
			this.chatMode = 'chat_document';
			this.selectValue = '智能问答';
			this.$store.commit('SAVE_SELECTVALUE', '智能问答');
		}
		if (this.$store.state.id) {
			this.requestChat_history_chat({
				con_uid: this.$store.state.id,
				user_id: JSON.parse(localStorage.getItem('userInfo')).id,
			});
		}
		//从其知识库跳到对话时触发

		this.selectedIndex = this.$store.state.selectedIndex;
		this.temperature = this.$store.state.temperature;

		// 确保 chatMode 被正确初始化（修复刷新后渲染问题）
		this.setInputStatus();

		this.inquire();
		
		// 初始化大模型选择值
		const lastSelectedLLM = localStorage.getItem('lastSelectedLLM');
		if (lastSelectedLLM) {
			this.selectedLLM = lastSelectedLLM;
		}
		
		// 加载大模型列表
		this.loadLLMModels();
		
		// 从localStorage加载按钮状态
		const lastEnableWebSearch = localStorage.getItem('enableWebSearch');
		if (lastEnableWebSearch !== null) {
			this.enableWebSearch = lastEnableWebSearch === 'true';
		}
		
		const lastEnableDeepThink = localStorage.getItem('enableDeepThink');
		if (lastEnableDeepThink !== null) {
			this.enableDeepThink = lastEnableDeepThink === 'true';
		}

		// 加载知识库工具列表（仅在知识库模式下）
		if (this.enableKnowledgeTools && this.$store.state.chat_mode === 'chat_knowledge') {
			this.$store.dispatch('knowledgeTools/loadAvailableTools').catch(error => {
				console.error('加载知识库工具失败:', error);
			});
		}

		this.$bus.$on('chatData', (val) => {
			this.chatData = val;
			if (val.length === 0) {
				// this.selectValue = "normal_answer";
				this.singleDisabled = false;
				// this.$store.commit("SAVE_SELECTVALUE", "normal_answer");
				// this.$store.commit("SAVE_CHAT_MODE", "chat_normal");
			}
		});
		bus.$on('clear-chat', (val) => {
			if (val == this.$store.state.id) {
				this.chatData = [];
				this.$store.commit('SAVE_ID', '');

				// 清空对话时关闭搜索结果面板
				this.showSearchResults = false;
				this.currentWebSearchResults = [];
				this.searchResultsCollapsed = false;
			}
			this.singleFile = {};
		});
		this.$bus.$on('single-file', (val) => {
			this.singleFile = val;
		});
		this.$bus.$on('stop-send-message', () => {
			this.preventChat();
		});
		this.$bus.$on('close-search-results', () => {
			// 新建对话时关闭搜索结果面板
			this.showSearchResults = false;
			this.currentWebSearchResults = [];
			this.searchResultsCollapsed = false;
		});
	},
	methods: {
		// ═══════════════════════════════════════════════════════════════
		// 注意：以下方法已移至对应的 mixins 中（不要在此重复定义）
		// ═══════════════════════════════════════════════════════════════
		// fileUploadMixin.js:
		//   - handleModernFileUpload, checkFileSize, preUploadCheck, handleUpload
		//   - changeSingleFile, request_single_status, request_single_list
		//   - requestFollowUpQuestions, requestExcelAnalysis
		//
		// eventSourceMixin.js:
		//   - connectEventSource, sendMessage, preventChat
		//
		// difyModeMixin.js:
		//   - connectAppEventSource, getFileType
		//
		// searchResultsMixin.js:
		//   - updateWebSearchResults, formatResultUrl, formatResultDate
		//   - getResultTypeClass, getResultType, determineDocType
		//   - downloadFile (搜索结果下载)
		//
		// toolCallMixin.js:
		//   - handleToolSelected, buildToolParams, formatToolResultMessage
		//
		// helpersMixin.js:
		//   - toScroll, toIndex, inquire, handleKnowledgeBaseChange
		//   - changePreference, loadLLMModels, handleLLMChange
		//   - onFollowUpQuestionClick, handleFormSubmit
		//   - handleMessageFeedback, handleSpeechInput
		//
		// agentModeMixin.js:
		//   - Agent 相关方法
		// ═══════════════════════════════════════════════════════════════

		/**
		 * 根据对话模式设置底部输入框状态
		 */
		setInputStatus() {
			const chat_mode = this.$store.state.chat_mode;
			this.inputContext = this.$route.query.text;
			this.chatMode = chat_mode;
			switch (chat_mode) {
				case 'chat_normal':
					// this.$store.commit("SAVE_SELECTVALUE", val);
					this.$store.commit('SAVE_TEMPERATURE', 0.9);
					this.$store.commit('SAVE_SELECTEDINDEX', 0);
					this.selectedIndex = 0;

					if (this.inputContext) {
						this.createChat();
					}
					break;
				case 'chat_knowledge':
					let value = this.$store.state.selectValue;
					// 如果 value 是数组（多选），直接赋值；否则检查是否存在并转换为数组
					if (Array.isArray(value)) {
						this.selectValue = value;
					} else if (value) {
						let knowledge = this.$store.state.knowledge;
						const exists = knowledge.some((obj) => obj.value === value);
						if (exists) {
							this.selectValue = [value];
						}
					} else {
						this.selectValue = [];
					}
					// this.$store.commit("SAVE_SELECTVALUE", val);
					this.$store.commit('SAVE_TEMPERATURE', 0.9);
					this.$store.commit('SAVE_SELECTEDINDEX', 0);
					this.selectedIndex = 0;
					break;
				case 'chat_document':
					// this.$store.commit("SAVE_SELECTVALUE", val);
					this.$store.commit('SAVE_TEMPERATURE', 0.7);
					this.$store.commit('SAVE_SELECTEDINDEX', 1);
					this.selectValue = '智能问答';
					this.selectedIndex = 1;
					break;
				case 'chat_translate':
					this.$store.commit('SAVE_SELECTVALUE', 'en');
					this.selectValue = 'en';
					this.$store.commit('SAVE_TEMPERATURE', 0.9);
					this.$store.commit('SAVE_SELECTEDINDEX', 0);
					this.selectedIndex = 0;
					break;
				case 'chat_with_db_execute':
					// this.$store.commit("SAVE_SELECTVALUE", val);
					this.$store.commit('SAVE_TEMPERATURE', 0.7);
					this.$store.commit('SAVE_SELECTEDINDEX', 1);

					this.selectedIndex = 1;
					break;
				case 'chat_excel':
					this.$store.commit('SAVE_TEMPERATURE', 0.7);
					this.$store.commit('SAVE_SELECTEDINDEX', 1);
					this.selectValue = '表格问答';
					this.selectedIndex = 1;
					break;
				case 'chat_dify':
					// Dify智能体模式
					this.$store.commit('SAVE_TEMPERATURE', 0.9);
					this.$store.commit('SAVE_SELECTEDINDEX', 0);
					this.selectedIndex = 0;
					break;
				default:
					break;
			}
		},
		/**
		 * 返回首页
		 */
		/**
		 *获取下拉框知识库列表 - 按需加载优化
		 */
		
	/** 
     * 与智能体对话
     */
    async connectAgentEventSource() {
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
        // 调用Vuex中的智能体对话方法
        const response = await this.$store.dispatch('agent/chatWithAgent', {
          agentId: this.agentId,
          message: this.inputContextCopy,
          conversationId: this.agentConversationId
        });
        
        // 处理响应
        if (response && response.data) {
          // 如果返回了新的对话ID，保存它
          if (response.data.conversation_id) {
            this.agentConversationId = response.data.conversation_id;
          }
          
          // 添加AI回复到聊天记录
          // 检查是否有消息类型
          if (response.data.message_type) {
            // 新的消息格式
            this.chatData.push({ 
              id: Date.now(),
              type: response.data.message_type,
              content: response.data.answer || response.data.response || '抱歉，我没有理解您的问题。',
              role: 'ai' 
            });
          } else {
            // 旧的消息格式
            this.chatData.push({ 
              context: response.data.answer || response.data.response || '抱歉，我没有理解您的问题。',
              role: 'ai' 
            });
          }
        } else {
          // 如果没有有效响应，显示错误消息
          this.chatData.push({ 
            context: '抱歉，我无法回答您的问题。请稍后再试。',
            role: 'ai' 
          });
        }
      } catch (error) {
        console.error('与智能体对话失败:', error);
        this.$message({
          message: '与智能体对话失败: ' + (error.message || '未知错误'),
          type: 'error',
        });
        
        // 添加错误消息到聊天记录
        this.chatData.push({ 
          context: '抱歉，我在处理您的请求时遇到了问题。请稍后再试。',
          role: 'ai' 
        });
      } finally {
        // 滚动到最新消息
        this.toScroll();
      }
    },
		
	/** 
     * 与Dify应用对话 - 使用真实的Dify API流式响应
     */
		
		/**获取历史会话的接口
		 * @param con_uid
		 * @params user_id
		 */
		async requestChat_history_chat(params) {
			history_chat(params).then((res) => {
				this.chatData = res.data.data;
				if (this.$store.state.chat_mode === 'chat_document') {
					this.request_single_list();
				}
				this.$nextTick(() => {
					this.loading = false;
					this.toScroll();
				});
			});
		},
		/**
		 * 对话滚动到最底部
		 */
		/**
		 * 发送对话接口
		 */
		async createChat() {
			// 判断是否使用 Agentic RAG 模式
			//  判断是否使用Agent自动调用模式
			if (this.chatMode === 'chat_knowledge' && this.enableAgentMode && this.inputContext.trim()) {
				await this.sendMessageToAgent(this.inputContext.trim());
				return;
			}

			// 原有的创建对话逻辑
			// 检查是否有有效的会话 ID 和聊天模式
			const hasValidSession =
				this.$store.state.id && this.$store.state.chat_mode;
			// 检查是否有有效的聊天模式和选择值
			const hasValidModeAndValue =
				this.$store.state.chat_mode && this.$store.state.selectValue;
			// 检查是否为普通聊天模式
			const isNormalChat = this.chatMode === 'chat_normal';

			if (hasValidSession) {
				// 在每次新对话开始时，清空系统日志
				this.systemLogs = [];
				this.isSystemProcessing = true;
				this.connectEventSource();
			} else if (hasValidModeAndValue || isNormalChat) {
				if (this.$store.state.custom_mode) {
					await this.requestChat_new_chat({
						chat_mode: this.$store.state.chat_mode,
						sys_code: this.$store.state.custom_mode,
					});
				} else {
					await this.requestChat_new_chat({
						chat_mode: this.$store.state.chat_mode,
					});
				}

				this.refreshLeftList = true;
				// 在每次新对话开始时，清空系统日志
				this.systemLogs = [];
				this.isSystemProcessing = true;
				this.connectEventSource();
			} else {
				this.$message({
					message: '请选择对话类型',
					type: 'warning',
				});
			}
		},
		/**
		 * 快捷键换行
		 */
		keyShift(e) {
			if (e.keyCode == 13) {
				if (e.shiftKey) {
					let input = document.getElementById('inputBox');
					let index = input.selectionStart;
					this.inputContext =
						this.inputContext.slice(0, index) +
						'\n' +
						this.inputContext.slice(index, this.inputContext.length);
				} else {
					this.createChat();
				}
			}
		},
		/** 开启新会话的接口
		 * @params chat_mode
		 * @params user_id
		 */
		async requestChat_new_chat(params) {
			await new_chat(params).then((res) => {
				if (res.data.success) {
					this.$store.commit('SAVE_ROLE_ID', res.data.data.role_id);
					this.$store.commit('SAVE_ID', res.data.data.conv_uid);
					// 返回值chat_mode永远是normol,暂时不保存
				}
			});
		},
		/**
		 * 深度思考功能切换
		 */
		handleDeepThink() {
			// 切换深度思考状态
			this.enableDeepThink = !this.enableDeepThink;
			if (this.enableDeepThink) {
				this.$message.success('深度思考模式已开启');
			} else {
				this.$message.info('深度思考模式已关闭');
			}
		},
		/**
     * 生成按钮触发
     */
    OnGenerateCustom(fileId, convId, customMode, summary_level) {
      // 处理 custom_mode，如果是 'undefined' 字符串则传 null
      if (customMode === 'undefined' || (customMode && customMode.trim() === '')) {
        customMode = null;
      }
      
      const params = {
        file_id: fileId,
        conv_id: convId,
        custom_mode: customMode,  // 使用处理后的 custom_mode
        summary_level: summary_level // 添加生成模式参数
      };
      console.log('Sending generate custom request with params:', params);
      this.sendMessage('/document/chat/file/generate_custom', params, 'generate_custom');
    },
		
		/**
		 * 追问问题点击处理
		 */
		
		/**
		 * 获取文件类型
		 */
		
		/**
		 * 加载大模型列表
		 */

		/**
		 * 更新网络搜索结果
		 */

		/**
		 * 处理工具选择
		 * @param {Object} tool - 被选中的工具对象
		 */

		// 注意：以下方法已移至对应的 mixins 中（不要在此重复定义）
		// - Agent 相关 -> agentModeMixin.js
		// - 测试文档生成相关 -> testCaseMixin.js:
		//   nextStep, handleFileChange, handleRemove, handleSoftwareChange,
		//   handleSoftwareRemove, handleEvaluationChange, handleEvaluationRemove,
		//   submitCase, downloadFile, closeDialog
	},
	beforeDestroy() {
	// 停止文件状态轮询
		this.pollingStatus = false;

		this.chatData = [];
		this.$store.commit('SAVE_ID', '');

		// 组件销毁时关闭搜索结果面板
		this.showSearchResults = false;
		this.currentWebSearchResults = [];
		this.searchResultsCollapsed = false;

		// this.$store.commit("SAVE_CHAT_MODE", "");
		// 重置 selectValue，根据当前聊天模式决定默认值
		if (this.$store.state.chat_mode === 'chat_knowledge') {
			this.selectValue = ['Auto']; // 默认使用自动选择模式
		} else {
			this.selectValue = '';
		}
	},
};
</script>

<style lang="scss" scoped>
.chatWindow-wrapper {
	display: flex;
	height: 100%;
	width: 100%;


}

.left-chat-container {
	flex-shrink: 0;
	height: 100%;    
	max-width: 280px;
	background: #fff;
	border-right: 1px solid #e5e7eb;
}

.chatWindow {
	height: 100%;
	width: 100%;
	display: flex;
	flex-flow: column nowrap;
	align-items: center;
	position: relative; /* 添加相对定位，让子元素的绝对定位相对于此容器 */


	.model-select-button {
		position: absolute;
		top: 22px; /* 调整距离顶部的距离 */
		left: 20px;
		FONT-WEIGHT: 200;
		z-index: 10;
	}

	.chatWindow-show {
		height: 80%;
		width: 96%;
		overflow-y: auto;
		overflow-x: auto;
		scroll-behavior: smooth;

		> div:nth-child(1) {
			position: sticky;
			top: 0px;
			z-index: 100;
			background-color: #ffffff;
		}

		ul {
			width: 432px;
			height: 48px;
			line-height: 48px;
			margin: auto;
			list-style-type: none;
			display: flex;
			justify-content: space-between;
			flex-wrap: nowrap;
			flex-direction: row;

			@media screen and (max-width: 900px) {
				width: 280px;
			}

			> li {
				width: 128px;
				text-align: center;
				border-radius: 5px;
				font-size: 16px;
				border: 1px solid #d9d9d9;
				cursor: pointer;

				@media screen and (max-width: 900px) {
					width: 90px;
				}
			}
		}

		.point {
			position: absolute;
			right: 20px;
			top: 20px;
			cursor: pointer;
			display: flex;
			flex-flow: row nowrap;
			justify-content: center;
			align-items: center;

			.el-switch {
				margin-right: 10px;
			}
		}
	}

	.chatWindow-answer {
		width: 100%;
		height: 86%;
	}

	.translate {
		::v-deep .el-select {
			width: calc(100% - 90px);
		}
	}

	.single-file {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(160px, 12%));
		grid-gap: 10px;
		overflow-y: scroll;
		max-height: 100px;
		padding: 10px 0;
		
		li {
			display: flex;
			list-style: none;
			flex-wrap: nowrap;
			align-items: center;
			border: 1px solid #cecdcd;
			border-radius: 4px;
			padding: 2px;
			background-color: #f7fdeb;

			.single-icon {
				padding-right: 10px;
			}

			.single-name {
				font-size: 12px;
				font-weight: lighter;

				.title {
					display: -webkit-box;
					-webkit-box-orient: vertical;
					-webkit-line-clamp: 1;
					line-clamp: 1;
					overflow: hidden;
				}

				.status-ready {
					color: #9c9c9c;
				}

				.status-uploading,
				.status-PROCESSING,
				.status-PENDING {
					color: #2972ff;
				}

				.status-uploadSuccess,
				.status-SUCCESS {
					color: #00ba38;
				}

				.status-uploadFail,
				.status-FAILED,
				.status-MISSING {
					color: #d30101;
				}
			}
		}
	}
	.empty-input {
		display: flex;
		position: relative;
		flex-direction: column;
		flex-wrap: nowrap;
		align-items: flex-start;
		margin: 20px 0px 0px 0px;
		width: 800px;

		textarea {
			width: 95%;
			font-size: 13px;
			height: 32px;
			line-height: 32px;
			border-radius: 4px 0 0 4px;
			outline: none;
			border-color: #d2d7de;
			background: rgba(243, 244, 246, 1);
		}

		.el-input-group {
			width: 100% !important;
			flex: 1;
		}

		.el-select {
			margin-right: 10px;
		}
		.web-search-switch-empty {
			::v-deep .el-switch {
				transform: scale(1.2);
			}
			
			::v-deep .el-switch__label {
				font-size: 14px;
				color: #606266;
				font-weight: 500;
			}
			
			::v-deep .el-switch__label--left {
				margin-right: 12px;
			}
		}
		
		.controls-row-empty {
			display: flex;
			flex-direction: row;
			align-items: center;
			justify-content: flex-start;
			width: 100%;
			margin-top: 15px;
			margin-bottom: 10px;
			gap: 15px;
			flex-wrap: wrap;
			
			.modern-upload-button,
			.modern-search-button,
			.modern-think-button {
				flex-shrink: 0;
				min-width: fit-content;
			}
		}

		::v-deep .el-textarea__inner {
			background: rgba(243, 244, 246, 1);
			resize: none;
			width: 100% !important;
		}

		::v-deep .el-button--small,
		::v-deep .el-button--small:hover,
		::v-deep .el-button--small:focus {
			border-radius: 4px;
			border-color: #d2d7de;
			background-color: #e5e7eb;
			color: #888;
			min-width: 0px;
			width: 50px;
			margin-left: 10px;
			height: 32px;
		}

		::v-deep .el-select .el-input__suffix {
			padding: 0px;
		}
		.input-area {
			display: flex;
			flex-direction: row;
			margin-top: 5px;
			padding: 20px;
			width: 100%;
			height: 130px;
			box-sizing: border-box;

			border-radius: 15px;
			background: rgba(243, 244, 246, 1);
			border-top: 1px solid rgba(231, 231, 231, 1);
			

		}
	}
	.chatWindow-input {
		display: flex;
		position: relative;
		flex-direction: column;
		flex-wrap: nowrap;
		align-items: flex-start;
		// margin: 5px 0px 0px 0px;
		width: 100%;

		textarea {
			width: 95%;
			font-size: 13px;
			height: 32px;
			line-height: 32px;
			border-radius: 4px 0 0 4px;
			outline: none;
			border-color: #d2d7de;
		}

		.el-input-group {
			width: 100% !important;
		}

		.el-select {
			margin-right: 10px;
		}

		::v-deep .el-textarea__inner {
			resize: none;
		}

		::v-deep .el-button--small,
		::v-deep .el-button--small:hover,
		::v-deep .el-button--small:focus {
			border-radius: 4px;
			border-color: #d2d7de;
			background-color: #e5e7eb;
			color: #888;
			min-width: 0px;
			width: 50px;
			margin-left: 10px;
			height: 32px;
		}

		::v-deep .el-select .el-input__suffix {
			padding: 0px;
		}
	}

	.test_button {
		margin-top: 20px;
		background-image: linear-gradient(to right, #5fb4f0, #1779fe);
		border-radius: 4px;
		color: #ffffff;
		font-weight: 500;
		font-size: 16px;
	}

	.step-item {
		margin: 20px 40px;

		.upload-item {
			margin-top: 20px;
			font-size: 16px;

			span {
				width: 110px;
			}

			i {
				margin-left: 20px;
				line-height: 28px;
				font-size: 22px;
				color: #187bff;
			}

			::v-deep .el-upload-list {
				display: flex;
			}
		}
	}

	.task-status {
		height: 300px;
		overflow: auto;
	}

	::v-deep #middleBox {
		border: none;
	}

	::v-deep .el-select-dropdown.el-popper {
		width: 300px;
	}

	.el-button {
		flex-shrink: 0;
	}
	
	/* 文件上传进度条样式 */
	.upload-progress-container {
		width: 100%;
		margin-top: 10px;
		margin-bottom: 10px;
	}
	
	.progress-text {
		font-size: 14px;
		color: #606266;
		margin-bottom: 5px;
	}

	.input-controls {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-top: 10px;
	}

	.controls-row {
		display: flex;
		flex-direction: row;
		align-items: center;
		justify-content: flex-start;
		width: 100%;
		margin-top: 15px;
		margin-bottom: 15px;
		gap: 15px;
		flex-wrap: wrap;
		
		.modern-upload-button,
		.modern-search-button,
		.modern-think-button {
			flex-shrink: 0;
			min-width: fit-content;
		}
	}

	.web-search-control {
		display: flex;
		justify-content: flex-start;
		width: auto;
		flex-shrink: 0;
		
		::v-deep .el-switch {
			transform: scale(1.2);
		}
		
		::v-deep .el-switch__label {
			font-size: 14px;
			color: #606266;
			font-weight: 500;
		}
		
		::v-deep .el-switch__label--left {
			margin-right: 12px;
		}
	}

	.input-row {
		display: flex;
		flex-direction: row;
		align-items: flex-start;
		width: 100%;
		gap: 10px;

		.el-input {
			flex: 1;
		}

		.el-button {
			flex-shrink: 0;
		}
	}


}

// 搜索结果面板样式
.search-results-panel {
	position: fixed;
	top: 70px;
	right: 20px;
	width: 400px;
	max-height: calc(100vh - 100px);
	background: white;
	border-radius: 8px;
	box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
	z-index: 1000;
	overflow: hidden;
	transition: all 0.3s ease;

	&.collapsed {
		.panel-content {
			display: none;
		}
	}

	.panel-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 12px 16px;
		background: #f8f9fa;
		border-bottom: 1px solid #e9ecef;

		.panel-title {
			display: flex;
			align-items: center;
			font-weight: 600;
			color: #333;

			i {
				color: #409EFF;
				margin-right: 8px;
			}

			.result-count {
				color: #666;
				font-weight: normal;
				margin-left: 4px;
			}
		}

		.panel-controls {
			display: flex;
			gap: 8px;
		}
	}

	.panel-content {
		max-height: calc(100vh - 200px);
		overflow-y: auto;
		padding: 16px;
	}

	.no-results {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		padding: 40px 20px;
		color: #909399;

		i {
			font-size: 48px;
			margin-bottom: 16px;
		}

		p {
			font-size: 16px;
			margin: 0;
		}
	}

	.results-list {
		display: flex;
		flex-direction: column;
		gap: 16px;
	}

	.result-item {
		background-color: white;
		border-radius: 8px;
		padding: 16px;
		border: 1px solid #e4e7ed;
		transition: all 0.2s;

		&:hover {
			box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
			border-color: #c0c4cc;
		}

		&.first-result {
			border-left: 4px solid #4285f4;
		}
	}

	.result-header {
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
		margin-bottom: 8px;
	}

	.result-title-container {
		display: flex;
		align-items: center;
		gap: 8px;
		flex: 1;
		min-width: 0;
	}

	.result-title {
		font-size: 16px;
		color: #333;
		line-height: 1.3;
		margin: 0;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		flex: 1;
		font-weight: 500;
	}

	.result-type {
		font-size: 11px;
		color: white;
		padding: 2px 6px;
		border-radius: 3px;
		font-weight: 500;
		flex-shrink: 0;
		line-height: 1.2;

		&.type-pdf {
			background-color: #ea4335;
		}

		&.type-doc {
			background-color: #4285f4;
		}

		&.type-xls {
			background-color: #34a853;
		}

		&.type-ppt {
			background-color: #fbbc05;
		}

		&.type-txt {
			background-color: #34a853;
		}

		&.type-html {
			background-color: #80868b;
		}
	}

	.result-url {
		font-size: 12px;
		color: #006621;
		display: block;
		margin: 4px 0 8px;
		text-decoration: none;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;

		i {
			color: #5f6368;
			margin-right: 4px;
		}

		&:hover {
			text-decoration: underline;
		}
	}

	.result-content {
		font-size: 14px;
		color: #4d5156;
		margin: 8px 0;
		line-height: 1.5;
		word-break: break-word;
		overflow: hidden;
		display: -webkit-box;
		-webkit-line-clamp: 4;
		line-clamp: 4;
		-webkit-box-orient: vertical;
	}

	.result-footer {
		display: flex;
		justify-content: space-between;
		align-items: center;
		font-size: 12px;
		color: #70757a;
		margin-top: 8px;

		.result-date {
			flex-shrink: 0;
		}

		.result-actions {
			display: flex;
			gap: 8px;
		}
	}
}

// 响应式设计
@media (max-width: 1200px) {
	.search-results-panel {
		width: 350px;
	}
}

@media (max-width: 768px) {
	.search-results-panel {
		position: fixed;
		top: 60px;
		left: 10px;
		right: 10px;
		width: auto;
		max-height: calc(100vh - 80px);

		.result-title {
			font-size: 14px;
		}

		.result-content {
			-webkit-line-clamp: 3;
			line-clamp: 3;
		}
	}
}

@keyframes fadeIn {
	from {
		opacity: 0;
		transform: translateY(-10px);
	}
	to {
		opacity: 1;
		transform: translateY(0);
	}
}
</style>
