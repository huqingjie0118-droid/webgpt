/**
 * 测试文档生成 Mixin
 * 职责：测试样例模板处理、文档生成相关的数据、方法和逻辑
 * 作者：系统重构
 * 日期：2026-01-09
 */

import { testcase, testcase_status } from '@shared/request/requestChat';
import { fileDownload } from '@shared/utils/util';

export default {
	methods: {
		/**
		 * 生成文档步骤
		 */
		nextStep() {
			this.stepActive++;
		},

		/**
		 * 测试模板文件变更处理
		 */
		handleFileChange(file, fileList) {
			this.testParams.templateFileList = fileList;
		},

		/**
		 * 测试模板文件移除处理
		 */
		handleRemove(file, fileList) {
			this.testParams.templateFileList = fileList;
		},

		/**
		 * 软件参数文件变更处理
		 */
		handleSoftwareChange(file, fileList) {
			this.testParams.software_parameters = fileList;
		},

		/**
		 * 软件参数文件移除处理
		 */
		handleSoftwareRemove(file, fileList) {
			this.testParams.software_parameters = fileList;
		},

		/**
		 * 评估需求文件变更处理
		 */
		handleEvaluationChange(file, fileList) {
			this.testParams.evaluation_requirements = fileList;
		},

		/**
		 * 评估需求文件移除处理
		 */
		handleEvaluationRemove(file, fileList) {
			this.testParams.evaluation_requirements = fileList;
		},

		/**
		 * 提交测试模板
		 */
		async submitCase() {
			this.nextStep();
			const formData = new FormData();
			formData.append(
				'testcase_template',
				this.testParams.templateFileList[0].raw
			);

			for (
				let index = 0;
				index < this.testParams.software_parameters.length;
				index++
			) {
				const element = this.testParams.software_parameters[index];
				formData.append('software_parameters', element.raw);
			}

			formData.append(
				'evaluation_requirements',
				this.testParams.evaluation_requirements[0].raw
			);
			formData.append('past_testcases', this.testParams.past_testcases);
			formData.append(
				'software_reference_documents',
				this.testParams.software_reference_documents
			);

			let loading;
			const startLoading = (targetdq) => {
				loading = this.$loading({
					lock: true,
					text: '文档生成中',
					background: 'rgba(255, 255, 255, 1)',
					target: document.querySelector(targetdq),
				});
			};

			const endLoading = () => {
				loading.close();
			};

			try {
				let res = await testcase(formData);
				let taskId = res.data.data.task_id;
				startLoading('#load-div');

				const checkTaskStatus = async (taskId) => {
					let statusResult = await testcase_status([taskId]);
					if (statusResult.data.data[0].task_status === 'RUNNING') {
						setTimeout(() => checkTaskStatus(taskId), 10000);
					} else {
						this.statusResult = statusResult.data.data[0];
						endLoading();
					}
				};

				checkTaskStatus(taskId);
			} catch (error) {
				console.error('Error:', error);
			}
		},

		/**
		 * 下载测试文档
		 */
		downloadFile() {
			// ✅ 使用共享的 fileDownload 函数替代硬编码路径
			fileDownload(this.statusResult.task_result_file_id, '测试文档');
		},

		/**
		 * 关闭对话框
		 */
		closeDialog() {
			this.$refs['stepForm'].resetFields();
			this.referenceDialogVisible = false;
		}
	}
};
