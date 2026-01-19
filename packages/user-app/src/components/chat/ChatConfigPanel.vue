<!--
  @description: 聊天配置面板组件
  @file: ChatConfigPanel.vue
  @module: components/chat
  @author: 胡庆杰
  @date: 2026-01-08
-->
<template>
	<div class="chat-config-panel">
		<!-- 翻译模式配置 -->
		<div v-if="chatMode === 'chat_translate'" class="translate">
			<span>翻译至：</span>
			<el-select
				size="medium"
				:value="selectValue"
				@input="$emit('update:selectValue', $event)"
				placeholder="翻译至">
				<el-option value="cn" label="中文"></el-option>
				<el-option value="en" label="英文"></el-option>
			</el-select>
		</div>

		<!-- 知识库选择 -->
		<el-select
			v-if="chatMode === 'chat_knowledge'"
			size="medium"
			:value="selectValue"
			@input="$emit('update:selectValue', $event)"
			placeholder="请选择一个或多个知识库"
			@focus="$emit('focus')"
			@change="$emit('change', $event)"
			multiple
			collapse-tags>
			<el-option
				v-for="item in knowledgeList"
				:key="item.value"
				:label="item.label"
				:value="item.value"
				:title="item.label"
				:class="{ 'option-auto': item.value === 'Auto' }">
				<span :style="{
					color: item.value === 'Auto' ? '#409eff' : '',
					fontWeight: item.value === 'Auto' ? '600' : ''
				}">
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

		<!-- 数据库选择 -->
		<el-select
			v-if="chatMode === 'chat_with_db_execute'"
			size="medium"
			:value="selectValue"
			@input="$emit('update:selectValue', $event)"
			placeholder="请选择"
			@focus="$emit('focus')">
			<el-option
				v-for="item in sqlList"
				:key="item.value"
				:label="item.label"
				:value="item.value"
				:title="item.label">
			</el-option>
		</el-select>

		<!-- Agent模式开关 -->
		<div v-if="chatMode === 'chat_knowledge'" style="margin-top: 12px;">
			<el-switch
				:value="enableAgentMode"
				@input="$emit('update:enableAgentMode', $event)"
				active-text="Agent自动调用"
				inactive-text="手动选择工具"
				active-color="#13ce66">
			</el-switch>
			<el-tooltip effect="dark" content="开启后,大模型会自动判断并调用合适的知识库工具" placement="top">
				<i class="el-icon-question" style="margin-left: 8px; color: #909399; cursor: help;"></i>
			</el-tooltip>
		</div>
	</div>
</template>

<script>
export default {
	name: 'ChatConfigPanel',

	props: {
		chatMode: {
			type: String,
			required: true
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
		}
	}
};
</script>

<style scoped>
.chat-config-panel {
	width: 100%;
}

.translate {
	display: flex;
	align-items: center;
	gap: 8px;
}

.translate span {
	white-space: nowrap;
}

.translate .el-select {
	flex: 1;
}

.option-auto {
	background-color: #f0f9ff !important;
}
</style>
