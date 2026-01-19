<template>
	<div class="transit_wrapper">
		<div class="nav">
			<div class="point">
				<i class="iconfont icon_tuichu" title="退出登录" @click="logout"></i>
			</div>
			<div class="nav-right">
				<!-- 将下载按钮移到这里 -->
				<div class="download-buttons">
					<el-button class="bottom-btn" type="plain" @click="downloadFile('exe')">
						<span class="bottom-btn-content">{{ projectName }}插件</span>
					</el-button>
					<div class="vertical-line"></div>
					<el-button class="bottom-btn" type="plain" @click="downloadFile('doc')">
						<span class="bottom-btn-content">使用说明</span>
					</el-button>
					<el-dropdown style="margin-left: 0">
						<span class="el-dropdown-link">
							<i class="el-icon-more el-icon--right"></i>
						</span>
						<el-dropdown-menu slot="dropdown">
							<el-dropdown-item
								@click.native="clickDropDown(item)"
								v-for="(item, index) in dropdownMenu"
								:key="index"
								>{{ item.label }}</el-dropdown-item
							>
						</el-dropdown-menu>
					</el-dropdown>
				</div>
				
				<el-dropdown>
					<span class="nav-el-dropdown-link">
						您好！{{ $store.state.user.userInfo.fullname }}
						<i class="nav-el-icon-arrow-down el-icon--right"></i>
					</span>
					<el-dropdown-menu slot="dropdown">
						<el-dropdown-item @click.native="logout">退出</el-dropdown-item>
					</el-dropdown-menu>
				</el-dropdown>
			</div>
		</div>
		<div class="content">
			<div class="header">
				<div class="header-logo">
					<img src="@/assets/chat/left_logo.png" alt="logo" />
				</div>
				<div class="header-name"></div>
			</div>
			
			<!-- 重新设计的功能板块布局 -->
			<div class="functions-container">
				<!-- 通用功能 -->
				<div class="function-group general-group">
					<div class="group-title">通用功能</div>
					<!-- 添加滚动容器 -->
					<div class="nav-buttons-container">
						<div class="nav-buttons">
							<div class="nav-btn" type="primary" @click="gotoChat('chat_document')">
								<div class="nav-btn-left">
									<div class="nav-title">大模型对话</div>
									<div class="nav-content">{{ normalDesc }}</div>
								</div>
								<div class="nav-btn-icon nav-btn-icon-8"></div>
							</div>
							<div class="nav-btn" type="primary" @click="gotoChat('chat_translate')">
								<div class="nav-btn-left">
									<div class="nav-title">中英文翻译</div>
									<div class="nav-content">{{ translationDesc }}</div>
								</div>
								<div class="nav-btn-icon nav-btn-icon-9"></div>
							</div>
							<div class="nav-btn" type="primary" @click="gotoChat('chat_knowledge')">
								<div class="nav-btn-left">
									<div class="nav-title">知识问答</div>
									<div class="nav-content">{{ sqlDesc }}</div>
								</div>
								<div class="nav-btn-icon nav-btn-icon-10"></div>
							</div>
							<!-- 新增智能体空间功能 -->
							<div class="nav-btn" type="primary" @click="gotoAgentSpace()">
								<div class="nav-btn-left">
									<div class="nav-title">智能体空间</div>
									<div class="nav-content">访问和管理智能体</div>
								</div>
								<div class="nav-btn-icon nav-btn-icon-agent"></div>
							</div>
						</div>
					</div>
				</div>
				
				<!-- 教学功能 -->
				<div class="function-group teaching-group" v-if="hasRoleNames(teacherRole)">
					<div class="group-title">个人功能</div>
					<div class="nav-buttons">
						<!-- <div class="nav-btn nav-btn-1" type="primary" @click="gotoChat('chat_document', 'OUTL')">
							<div class="nav-btn-left">
								<div class="nav-title">内容纲要生成</div>
								<div class="nav-content">{{ contentDesc }}</div>
							</div>
							<div class="nav-btn-icon nav-btn-icon-1"></div>
						</div>
						<div class="nav-btn" type="primary" @click="gotoChat('chat_document', 'LECT')">
							<div class="nav-btn-left">
								<div class="nav-title">课程讲稿生成</div>
								<div class="nav-content">{{ courseDesc }}</div>
							</div>
							<div class="nav-btn-icon nav-btn-icon-2"></div>
						</div>
						<div class="nav-btn" type="primary" @click="gotoChat('chat_document', 'QUIZ')">
							<div class="nav-btn-left">
								<div class="nav-title">试题库辅助生成</div>
								<div class="nav-content">{{ courseDesc }}</div>
							</div>
							<div class="nav-btn-icon nav-btn-icon-3"></div>
						</div> -->
					</div>
				</div>
				
				<!-- 学员教学功能 -->
				<div class="function-group teaching-group" v-else>
					<div class="group-title">教学功能</div>
					<div class="nav-buttons">
						<!-- <div class="nav-btn nav-btn-1" type="primary" @click="gotoChat('chat_knowledge', 'KNOW')">
							<div class="nav-btn-left">
								<div class="nav-title">知识点讲解</div>
								<div class="nav-content">{{ knowledgeDesc }}</div>
							</div>
							<div class="nav-btn-icon nav-btn-icon-5"></div>
						</div>
						<div class="nav-btn" type="primary" @click="gotoChat('chat_knowledge', 'EXER')">
							<div class="nav-btn-left">
								<div class="nav-title">习题解答</div>
								<div class="nav-content">{{ exerciseDesc }}</div>
							</div>
							<div class="nav-btn-icon nav-btn-icon-6"></div>
						</div>
						<div class="nav-btn" type="primary" @click="gotoResourceSearch()">
							<div class="nav-btn-left">
								<div class="nav-title">资源检索</div>
								<div class="nav-content">{{ resourceDesc }}</div>
							</div>
							<div class="nav-btn-icon nav-btn-icon-4"></div>
						</div> -->
					</div>
				</div>
				
				<!-- 教师个人管理功能 -->
				<div class="function-group personal-group" v-if="hasRoleNames(teacherRole)">
					<div class="group-title">个人管理</div>
					<div class="nav-buttons">
						<div class="nav-btn" type="primary" @click="gotoKnowledgeBase()">
							<div class="nav-btn-left">
								<div class="nav-title">知识库管理</div>
								<div class="nav-content">{{ sqlDesc }}</div>
							</div>
							<div class="nav-btn-icon nav-btn-icon-10"></div>
						</div>
						<div class="nav-btn" type="primary" @click="gotoCorpus()">
							<div class="nav-btn-left">
								<div class="nav-title">语料空间</div>
								<div class="nav-content">{{ corpusDesc }}</div>
							</div>
							<div class="nav-btn-icon nav-btn-icon-4"></div>
						</div>
						<div class="nav-btn" v-if="hasRoleNames(adminRole)" type="primary" @click="gotoFeedbackManage()">
							<div class="nav-btn-left">
								<div class="nav-title">反馈管理</div>
								<div class="nav-content">管理所有用户反馈</div>
							</div>
							<div class="nav-btn-icon nav-btn-icon-8"></div>
						</div>
						<!-- 新增模型管理按钮 -->
						<div class="nav-btn" v-if="hasRoleNames(adminRole)" type="primary" @click="gotoModelManagement()">
							<div class="nav-btn-left">
								<div class="nav-title">模型管理</div>
								<div class="nav-content">注册和管理AI模型</div>
							</div>
							<div class="nav-btn-icon nav-btn-icon-4"></div>
						</div>
					</div>
				</div>
			</div>
		</div>
		
		<!-- 浮动反馈组件 -->
		<floating-feedback />
	</div>
</template>
<script>
import { getInfo, loginOutAndSetLog } from '@shared/api/Login';
import { validatenull } from '@shared/utils/validate';
import FloatingFeedback from '@/components/FloatingFeedback.vue';
export default {
	name: 'Transit',
	components: {
		FloatingFeedback
	},
	computed: {
		hasRoleNames() {
			return function (params) {
				return (
					this.userInfo &&
					this.userInfo.roleNames &&
					Array.isArray(this.userInfo.roleNames) &&
					this.userInfo.roleNames.includes(params)
				);
			};
		},
	},
	data() {
		return {
			userInfo: {},
			projectName: window.project.name,
			dropdownMenu: window.project.dropdownMenu,
			normalDesc: window.project.normalDesc,
			contentDesc: window.project.contentDesc,
			courseDesc: window.project.courseDesc,
			questionDesc: window.project.questionDesc,
			corpusDesc: window.project.corpusDesc,
			knowledgeDesc: window.project.knowledgeDesc,
			exerciseDesc: window.project.exerciseDesc,
			resourceDesc: window.project.resourceDesc,
			translationDesc: window.project.translationDesc,
			sqlDesc: window.project.sqlDesc,
			teacherRole: window.project.teacherRole,
			adminRole: window.project.adminRole,
		};
	},
	mounted() {
		this.userInfo = JSON.parse(localStorage.getItem('userInfo'));
		if (!Array.isArray(this.userInfo.roleNames)) {
			this.userInfo.roleNames = this.userInfo.roleNames.split(',');
		}
		const token = window.localStorage.getItem('token');
		getInfo(token).then(({ data }) => {
			if (data.success) {
				localStorage.setItem('userInfo', JSON.stringify(data.results));
				this.$store.commit('user/USER_INFO', {
					id: data.results.id,
					fullname: data.results.fullName,
					username: data.results.username,
				});
			}
		}).catch(error => {
			// 错误已在拦截器中处理（跳转登录页），这里只是避免未捕获的 Promise 错误
			console.log('获取用户信息失败:', error.message);
		});
	},
	methods: {
		// // 错情分析
		// analysis() {
		//   window.open(window.project.analysis);
		// },
		// // 文字提取
		// extract() {
		//   window.open(window.project.extract);
		// },
		clickDropDown(item) {
			if (validatenull(item.url)) {
				return;
			}
			window.open(item.url);
		},
		gotoChat(scene, mode) {
			this.$store.commit('SAVE_CHAT_MODE', scene);
			this.$store.commit('SAVE_CUSTOM_MODE', mode);
			this.$router.push({
				path: '/chatWindow',
			});
		},
		// 新增智能体空间跳转方法
		gotoAgentSpace() {
			this.$router.push({ path: '/agentSpaceManage' });  // 更新为新的整合页面
		},
		gotoCorpus() {
			this.$router.push({ path: '/CorpusMgrNew' });
		},
		gotoKnowledgeBase() {
			// 彻底隐藏leftchat（在Home.vue的路由守卫中会自动还原，除了knowledgeBase和knowledgeList页面）
			this.$store.commit('SAVE_ISSHOW', false);
			this.$store.commit('SAVE_LEFTWIDTH', 0);
			// 设置聊天模式为知识库模式
			this.$store.commit('SAVE_CHAT_MODE', 'chat_knowledge');
			// 跳转到知识库管理页面
			this.$router.push({ path: '/knowledgeBase' });
		},
		gotoFeedbackManage() {
			// 跳转到反馈管理页面
			this.$router.push({ path: '/feedbackManage' });
		},
		// 新增模型管理跳转方法
		gotoModelManagement() {
			// 跳转到模型管理页面
			this.$router.push({ path: '/modelManagement' });
		},
		// 新增资源检索跳转方法
		gotoResourceSearch() {
			// 跳转到资源检索页面
			this.$router.push({ path: '/resourceSearch' });
		},
		downloadFile(type) {
			switch (type) {
				case 'doc':
					let a = document.createElement('a');
					a.href = `/file/${window.project.instructions}`;
					//路径中'/'为根目录，即index.html所在的目录
					a.download = name;
					a.click();
					break;
				case 'exe':
					let b = document.createElement('a');
					b.href = `/file/${window.project.plugin}`;
					//路径中'/'为根目录，即index.html所在的目录
					b.download = name;
					b.click();

					break;
				default:
					break;
			}
		},
		/**
		 * 登出
		 */
		async logout() {
			loginOutAndSetLog(this.$store.state.user.userInfo.username);
			window.localStorage.clear();
			this.$store.commit('SAVE_ID', '');
			this.$router.push('/login');
		},
	},
};
</script>
<style lang="scss" scoped>
.transit_wrapper {
	height: 100%;
	width: 100%;
	background: url(../assets/transit/transit.png) no-repeat left top/100% 100%;
	.nav {
		position: absolute;
		top: 0;
		width: 100%;
		height: 5vh;
		display: flex;
		flex-flow: row nowrap;
		justify-content: space-between;
		align-items: center;
		padding: 0 20px;
		& .point {
			cursor: pointer;
			display: flex;

			i {
				font-size: 22px !important;
			}
		}
		& .nav-right {
			display: flex;
			flex-flow: row nowrap;
			justify-content: center;
			align-items: center;
			
			/* 下载按钮样式 */
			.download-buttons {
				display: flex;
				flex-flow: row nowrap;
				justify-content: center;
				align-items: center;
				margin-right: 20px;
				transform: scale(0.75);
				
				& > .bottom-btn {
					border: none;
					box-shadow: none;
					background: transparent;
					padding: 5px 10px;
					min-width: 0;
					& .bottom-btn-content {
						color: #2c67d2;
						font-size: 20px; /* 增大字体 */
					}
				}
				& > .vertical-line {
					width: 2px;
					height: 50%;
					background-color: #d0d7e8;
					margin: 0 10px;
				}
				
				// 响应式设计
				@media (max-width: 1600px) {
					transform: scale(0.7);
				}
				
				@media (max-width: 1400px) {
					transform: scale(0.65);
				}
				
				@media (max-width: 1200px) {
					transform: scale(0.6);
				}
				
				@media (max-width: 768px) {
					transform: scale(0.55);
				}
			}
			
			& .nav-el-dropdown-link {
				cursor: pointer;
				color: #2e3a59;
				line-height: 24px;
				font-size: 16px; /* 增大字体 */
			}
			& .nav-el-icon-arrow-down {
				background: url(../assets/transit/arrowDown.svg) no-repeat left top/100%
					100%;
				width: 16px;
				height: 16px;
			}
			& .el-icon-arrow-down {
				display: inline-block;
				font-size: 20px;
				vertical-align: top;
			}
		}
	}

	.content {
		height: calc(100% - 5vh);
		position: absolute;
		top: 5vh; /* 与导航栏高度一致 */
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: flex-start; /* 改为从顶部开始排列 */
		width: 100%;
		overflow-y: auto; /* 添加垂直滚动条 */
		padding: 20px 0; /* 添加内边距 */
		.header {
			display: flex;
			flex-direction: column; /* 垂直排列 */
			align-items: center;
			gap: 8px;
			transform: scale(0.75);

			& > .header-logo {
				display: flex;
				justify-content: center;
				align-items: center;
				margin-right: 10px;
				img {
					max-width: 100%;
					max-height: 100%;
					object-fit: contain; /* 图片垂直居中，不改变原图片比例 */
				}
			}
			& > .header-name {
				background: url(../assets/headerName.svg) no-repeat left center/100%
					100%;
				width: 281px;
				height: 52px;
			}
			
			// 响应式设计
			@media (max-width: 1600px) {
				transform: scale(0.7);
			}
			
			@media (max-width: 1400px) {
				transform: scale(0.65);
			}
			
			@media (max-width: 1200px) {
				transform: scale(0.6);
			}
			
			@media (max-width: 768px) {
				transform: scale(0.5);
			}
		}

		/* 新增的功能板块容器 */
		.functions-container {
			display: flex;
			flex-direction: column;
			width: 100%;
			max-width: 1400px; /* 缩小最大宽度 */
			margin: 0 auto;
			gap: 20px; /* 减小间距 */
			
			// 响应式设计
			@media (max-width: 1600px) {
				max-width: 1100px;
				gap: 18px;
			}
			
			@media (max-width: 1400px) {
				max-width: 1000px;
				gap: 15px;
			}
			
			@media (max-width: 1200px) {
				max-width: 900px;
				gap: 12px;
			}
		}

		/* 功能组样式 */
		.function-group {
			border-radius: 16px; /* 减小圆角 */
			padding: 15px; /* 减小内边距 */
			box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
			
			.group-title {
				font-size: 20px; /* 减小标题字体 */
				font-weight: bold;
				margin-bottom: 15px; /* 减小下边距 */
				text-align: center;
				color: #2e3a59;
			}
			
			// 响应式设计
			@media (max-width: 1400px) {
				padding: 12px;
				border-radius: 14px;
				
				.group-title {
					font-size: 18px;
					margin-bottom: 12px;
				}
			}
			
			@media (max-width: 1200px) {
				padding: 10px;
				border-radius: 12px;
				
				.group-title {
					font-size: 16px;
					margin-bottom: 10px;
				}
			}
		}

		/* 不同功能组的背景色 */
		.general-group {
			background: linear-gradient(112.23deg, rgba(231, 240, 255, 0.7) 5.07%, rgba(234, 254, 255, 0.7) 95.48%);
		}

		/* 教学功能使用透明背景 */
		.teaching-group {
			background: transparent;
		}

		.personal-group {
			background: linear-gradient(112.23deg, rgba(231, 255, 240, 0.7) 5.07%, rgba(234, 240, 254, 0.7) 95.48%);
		}

		/* 通用功能滚动容器 */
		.nav-buttons-container {
			overflow-x: auto;
			white-space: nowrap;
			padding: 10px 0;
			scrollbar-width: thin;
			scrollbar-color: #409eff transparent;
			
			&::-webkit-scrollbar {
				height: 8px;
			}
			
			&::-webkit-scrollbar-track {
				background: transparent;
			}
			
			&::-webkit-scrollbar-thumb {
				background-color: #409eff;
				border-radius: 4px;
			}
		}

		.nav-buttons {
			display: inline-flex;
			flex-flow: row nowrap;
			justify-content: flex-start;
			text-align: center;
			min-width: 1320px; /* 确保4个按钮能并排显示 (320px * 4 + 间距) */
			
			& > .nav-btn {
				background: transparent;
				border: none;
				width: 320px; /* 保持按钮宽度 */
				height: 160px; /* 恢复到适中的高度 */
				padding: 14px; /* 适中的内边距 */
				border-radius: 16px; /* 适中的圆角 */
				border: 1px solid rgba(207, 228, 250, 1);
				/* 教学功能使用透明背景 */
				.function-group.teaching-group & {
					background: transparent;
				}
				/* 其他功能组使用半透明背景 */
				.function-group.general-group &,
				.function-group.personal-group & {
					background: rgba(255, 255, 255, 0.6);
				}
				cursor: pointer;
				display: flex;
				justify-content: space-between;
				align-items: center;
				margin: 8px 12px; /* 调整外边距 */
				transition: transform 0.2s, box-shadow 0.2s;
				flex-shrink: 0; /* 防止按钮在容器缩小时被压缩 */
				
				&:hover {
					transform: translateY(-5px);
					box-shadow: 0 6px 16px rgba(0, 0, 0, 0.15);
				}

				& > .nav-btn-left {
					display: flex;
					flex-direction: column;
					margin-left: 20px; /* 适中的左外边距 */
					height: 100%;
					justify-content: space-around;
					text-align: left;
					.nav-title {
						font-size: 26px; /* 适中的标题字体 */
						font-family: Microsoft YaHei;
						font-weight: 400;
						color: rgba(46, 58, 89, 1);
						line-height: 30px; /* 适中的行高 */
					}
					.nav-content {
						font-size: 15px; /* 适中的内容字体 */
						font-family: Microsoft YaHei;
						color: rgba(46, 58, 89, 0.8);
					}
				}

				& > .nav-btn-icon {
					width: 90px; /* 适中的图标宽度 */
					height: 90px; /* 适中的图标高度 */
				}
				& > .nav-btn-icon-1 {
					background: url('../assets/transit/icon1.png') no-repeat left
						center/100% 100%;
				}

				& > .nav-btn-icon-2 {
					background: url('../assets/transit/icon2.png') no-repeat left
						center/100% 100%;
				}

				& > .nav-btn-icon-3 {
					background: url('../assets/transit/icon3.png') no-repeat left
						center/100% 100%;
				}

				& > .nav-btn-icon-4 {
					background: url('../assets/transit/icon4.png') no-repeat left
						center/100% 100%;
				}

				& > .nav-btn-icon-5 {
					background: url('../assets/transit/icon5.png') no-repeat left
						center/100% 100%;
				}

				& > .nav-btn-icon-6 {
					background: url('../assets/transit/icon6.png') no-repeat left
						center/100% 100%;
				}

				& > .nav-btn-icon-7 {
					background: url('../assets/transit/icon7.png') no-repeat left
						center/100% 100%;
				}
				& > .nav-btn-icon-8 {
					background: url('../assets/transit/icon8.png') no-repeat left
						center/100% 100%;
				}
				& > .nav-btn-icon-9 {
					background: url('../assets/transit/icon9.png') no-repeat left
						center/100% 100%;
				}
				& > .nav-btn-icon-10 {
					background: url('../assets/transit/icon10.png') no-repeat left
						center/100% 100%;
				}
				/* 智能体相关图标样式 */
				& > .nav-btn-icon-agent {
					background: url('../assets/transit/icon4.png') no-repeat left
						center/100% 100%;
				}
				& > .nav-btn-icon-agent-mgmt {
					background: url('../assets/transit/icon4.png') no-repeat left
						center/100% 100%;
				}
			}
			
			// 响应式设计
			@media (max-width: 1600px) {
				min-width: 1160px; /* 调整最小宽度以适应较小屏幕 */
				
				& > .nav-btn {
					width: 280px;
					height: 130px;
					margin: 7px 10px;
				}
			}
			
			@media (max-width: 1400px) {
				min-width: 1080px; /* 调整最小宽度以适应较小屏幕 */
				
				& > .nav-btn {
					width: 260px;
					height: 120px;
					margin: 6px 8px;
					
					& > .nav-btn-left {
						margin-left: 15px;
						
						.nav-title {
							font-size: 22px;
							line-height: 26px;
						}
						.nav-content {
							font-size: 13px;
						}
					}
					
					& > .nav-btn-icon {
						width: 70px;
						height: 70px;
					}
				}
			}
			
			@media (max-width: 1200px) {
				min-width: 920px; /* 调整最小宽度以适应较小屏幕 */
				
				& > .nav-btn {
					width: 220px;
					height: 100px;
					margin: 5px 6px;
					
					& > .nav-btn-left {
						margin-left: 12px;
						
						.nav-title {
							font-size: 18px;
							line-height: 22px;
						}
						.nav-content {
							font-size: 11px;
						}
					}
					
					& > .nav-btn-icon {
						width: 50px;
						height: 50px;
					}
				}
			}
		}
		
		::v-deep .el-button {
			width: auto;
			min-width: 150px;
			height: 50px;
			font-size: 20px;
		}
		::v-deep .el-dropdown-link {
			display: inline-block;
			transform: rotate(90deg);
			font-size: 20px;
		}
		/* 原来的下载按钮样式已移除，现在在顶部显示 */
	}
}</style>