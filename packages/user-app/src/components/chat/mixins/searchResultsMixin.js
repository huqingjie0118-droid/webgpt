/**
 * 搜索结果面板 Mixin
 * 职责：处理网络搜索结果的显示、格式化、下载等功能
 * 作者：胡庆杰
 * 日期：2026-01-08
 */

export default {
	data() {
		return {
			/**
			 * @description 搜索结果面板相关属性
			 */
			showSearchResults: false, // 是否显示搜索结果面板
			currentWebSearchResults: [], // 当前的网络搜索结果
			searchResultsCollapsed: false, // 搜索结果面板是否收起
		};
	},

	methods: {
		/**
		 * 更新网络搜索结果
		 * @param {Array} results - 搜索结果数组
		 */
		updateWebSearchResults(results) {
			if (results && results.length > 0) {
				this.currentWebSearchResults = results;
				this.showSearchResults = true;
				this.searchResultsCollapsed = false;
			}
		},

		/**
		 * 格式化结果URL - 简化显示
		 * @param {string} url - 原始URL
		 * @returns {string} 格式化后的URL
		 */
		formatResultUrl(url) {
			try {
				// 处理文件URL格式
				if (url.startsWith('ftp://')) {
					const parts = url.split('/');
					return `${parts[2]}/.../` + parts[parts.length - 1];
				}

				const urlObj = new URL(url);
				return `${urlObj.hostname}${urlObj.pathname.length > 40 ? urlObj.pathname.substring(0, 40) + '...' : urlObj.pathname}`;
			} catch (e) {
				return url;
			}
		},

		/**
		 * 格式化结果日期 - 转换为本地化日期格式
		 * @param {string} dateString - 日期字符串
		 * @returns {string} 格式化后的日期
		 */
		formatResultDate(dateString) {
			if (!dateString) return '';

			try {
				const date = new Date(dateString);
				return date.toLocaleDateString('zh-CN');
			} catch (e) {
				return dateString;
			}
		},

		/**
		 * 获取结果类型样式类
		 * @param {Object} result - 搜索结果对象
		 * @returns {string} CSS 类名
		 */
		getResultTypeClass(result) {
			const type = this.determineDocType(result);
			return `type-${type}`;
		},

		/**
		 * 获取结果类型名称 - 中文显示
		 * @param {Object} result - 搜索结果对象
		 * @returns {string} 类型名称
		 */
		getResultType(result) {
			const typeMap = {
				'pdf': 'PDF文档',
				'doc': 'Word文档',
				'xls': 'Excel表格',
				'ppt': '演示文稿',
				'txt': '文本文件',
				'html': '网页'
			};
			return typeMap[this.determineDocType(result)] || '文档';
		},

		/**
		 * 确定文档类型 - 根据文件扩展名
		 * @param {Object} item - 搜索结果项
		 * @returns {string} 文档类型标识
		 */
		determineDocType(item) {
			// 根据文件名和路径判断文档类型
			const fileName = item.file || item.title || '';
			const path = item.path || item.link || '';
			const fullPath = (path + '/' + fileName).toLowerCase();

			if (fullPath.endsWith('.pdf')) return 'pdf';
			if (fullPath.endsWith('.doc') || fullPath.endsWith('.docx')) return 'doc';
			if (fullPath.endsWith('.xls') || fullPath.endsWith('.xlsx')) return 'xls';
			if (fullPath.endsWith('.ppt') || fullPath.endsWith('.pptx')) return 'ppt';
			if (fullPath.endsWith('.txt')) return 'txt';

			return 'html'; // 默认为HTML
		},

		/**
		 * 下载文件 - 通过FTP下载接口
		 * @param {Object} result - 搜索结果对象（必须包含 link 字段）
		 */
		async downloadFile(result) {
			if (!result.link) {
				this.$message.error('文件链接不存在');
				return;
			}

			try {
				// 确定请求的来源
				let origin = '';
				if (window.location.hostname === 'localhost') {
					origin = 'http://192.168.48.128:5000';
				} else {
					origin = window.origin;
				}

				// 使用 FormData 传递参数
				const formData = new FormData();
				formData.append("doc_ftp_link", result.link);

				// ✅ 获取 JWT token 用于身份认证
				const token = localStorage.getItem('token');

				// 调用 ftp_download 接口
				const response = await fetch(`${origin}/knowledge/document/ftp_download`, {
					method: 'POST',
					headers: {
						'Authorization': `Bearer ${token}` // ✅ 添加 JWT 认证
					},
					body: formData
				});

				if (response.ok) {
					const responseData = await response.json();

					if (responseData.success && responseData.data && responseData.data.download_url) {
						// 使用返回的 download_url 进行下载
						const downloadUrl = responseData.data.download_url;
						const fileName = responseData.data.filename || result.file || result.title || 'download';

						// 创建下载链接并触发下载
						const link = document.createElement('a');
						link.href = downloadUrl;
						link.download = fileName;
						link.target = '_blank';
						document.body.appendChild(link);
						link.click();
						document.body.removeChild(link);

						this.$message.success('文件下载成功');
					} else {
						this.$message.error(`下载失败: ${responseData.err_msg || '获取下载链接失败'}`);
					}
				} else {
					const errorData = await response.json();
					this.$message.error(`下载失败: ${errorData.message || '未知错误'}`);
				}
			} catch (error) {
				console.error('下载文件时出错:', error);
				this.$message.error(`下载失败: ${error.message}`);
			}
		},
	}
};
