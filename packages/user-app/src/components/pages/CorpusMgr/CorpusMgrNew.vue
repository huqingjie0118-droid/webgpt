<template>
  <div class="main" :style="{ height: screenHeight - 40 + 'px' }">
    <base-layout
      width="100%"
      height="100%"
      :top-height="60"
      :layout-config="layoutConfig"
    >
      <template v-slot:top>
        <div class="nav">
          <div class="point" style="margin-left: 20px;">
            <i class="iconfont icon_tuichu" title="退出登录" @click="logout"></i>
            <i class="iconfont icon_fanhui" title="返回上一页" @click="goBack"></i>
            <i class="iconfont icon_shouye" title="返回主页" @click="goToTransit"></i>
          </div>
          <div class="nav-right">
            <el-dropdown>
              <span class="nav-el-dropdown-link">
                您好！{{ userInfo.fullName }}
                <i class="nav-el-icon-arrow-down el-icon--right"></i>
              </span>
              <el-dropdown-menu slot="dropdown">
                <el-dropdown-item @click.native="logout">退出</el-dropdown-item>
              </el-dropdown-menu>
            </el-dropdown>
          </div>
        </div>
      </template>
      <template v-slot:center>
        <!-- 主标签页容器 -->
        <el-tabs v-model="activeTab" type="border-card" style="height: 100%;">
          <!-- 语料库管理标签页 -->
          <el-tab-pane label="语料库管理" name="corpus-management">
            <div class="layout-container" style="width: 100%; height: 100%">
              <!-- 左侧目录树 -->
              <div class="left-panel">
                <div class="directory-header">
                  <h3>语料目录</h3>
                  <el-button
                    type="primary"
                    size="small"
                    icon="el-icon-plus"
                    @click="openCreateDirectoryDialog"
                  >
                    新建目录
                  </el-button>
                </div>

                <!-- 目录类型选择 -->
                <el-tabs v-model="activeDirectoryType" @tab-click="handleTabChange">
                  <el-tab-pane label="公共目录" name="public">
                    <directory-tree
                      :tree-data="publicDirectories"
                      :selected-id="selectedDirectoryId"
                      @node-click="handleDirectoryClick"
                      @create-subdirectory="handleCreateSubdirectory"
                      @edit-directory="handleEditDirectory"
                      @delete-directory="handleDeleteDirectory"
                    />
                  </el-tab-pane>
                  <el-tab-pane label="个人目录" name="personal">
                    <directory-tree
                      :tree-data="personalDirectories"
                      :selected-id="selectedDirectoryId"
                      @node-click="handleDirectoryClick"
                      @create-subdirectory="handleCreateSubdirectory"
                      @edit-directory="handleEditDirectory"
                      @delete-directory="handleDeleteDirectory"
                    />
                  </el-tab-pane>
                  <el-tab-pane label="项目目录" name="project">
                    <directory-tree
                      :tree-data="projectDirectories"
                      :selected-id="selectedDirectoryId"
                      @node-click="handleDirectoryClick"
                      @create-subdirectory="handleCreateSubdirectory"
                      @edit-directory="handleEditDirectory"
                      @delete-directory="handleDeleteDirectory"
                    />
                  </el-tab-pane>
                </el-tabs>
              </div>

              <!-- 右侧内容区域 -->
              <div class="right-panel">
                <div class="content-header">
                  <div class="breadcrumb">
                    <el-breadcrumb separator="/">
                      <el-breadcrumb-item>{{ getDirectoryTypeLabel(activeDirectoryType) }}</el-breadcrumb-item>
                      <el-breadcrumb-item v-if="selectedDirectoryInfo">
                        {{ selectedDirectoryInfo.name }}
                      </el-breadcrumb-item>
                    </el-breadcrumb>
                  </div>

                  <div class="toolbar">
                    <el-button type="primary" @click="showCorpusDialog('add')">
                      <i class="el-icon-upload"></i> 导入语料
                    </el-button>
                    <!-- <el-button @click="batchExport" :disabled="!selectedCorpusList.length">
                      <i class="el-icon-download"></i> 批量导出
                    </el-button> -->
                    <el-button @click="batchDelete" type="danger" :disabled="!selectedCorpusList.length">
                      <i class="el-icon-delete"></i> 批量删除
                    </el-button>
                  </div>
                </div>

                <!-- 语料列表 -->
                <div class="corpus-list">
                  <el-table
                    :data="corpusListData"
                    v-loading="corpusListLoading"
                    @selection-change="handleCorpusSelectionChange"
                    stripe
                  >
                    <el-table-column type="selection" width="55" />
                    <el-table-column type="index" label="序号" width="60" />
                    <el-table-column prop="name" label="名称" min-width="150" show-overflow-tooltip />
                    <el-table-column prop="filename" label="文件名" min-width="200" show-overflow-tooltip />
                    <el-table-column prop="count" label="语料数量" width="100" />
                    <el-table-column prop="status" label="状态" width="100">
                      <template slot-scope="scope">
                        <el-tag :type="getStatusColor(scope.row.status)">
                          {{ scope.row.status }}
                        </el-tag>
                      </template>
                    </el-table-column>
                    <el-table-column prop="uploadTime" label="上传时间" width="160" />
                    <el-table-column label="操作" width="240" fixed="right">
                      <template slot-scope="scope">
                        <el-tooltip class="item" effect="dark" content="预览" placement="top">
                          <el-button
                            class="mx-1"
                            icon="el-icon-search"
                            type="text"
                            size="small"
                            @click.stop="previewCorpus(scope.row)"
                          ></el-button>
                        </el-tooltip>
                        <el-tooltip class="item" effect="dark" content="编辑" placement="top">
                          <el-button
                            class="mx-1"
                            icon="el-icon-edit"
                            type="text"
                            size="small"
                            @click.stop="showCorpusDialog('edit', scope.row)"
                          ></el-button>
                        </el-tooltip>
                        <el-tooltip class="item" effect="dark" content="权限设置" placement="top">
                          <el-button
                            class="mx-1"
                            icon="el-icon-set-up"
                            type="text"
                            size="small"
                            @click.stop="setPermission(scope.row)"
                          ></el-button>
                        </el-tooltip>
                        <el-tooltip class="item" effect="dark" content="导出" placement="top">
                          <el-button
                            class="mx-1"
                            icon="el-icon-bottom"
                            type="text"
                            size="small"
                            @click.stop="downloadFile(scope.row.fileId, scope.row.filename)"
                          ></el-button>
                        </el-tooltip>
                        <el-tooltip
                          class="item"
                          effect="dark"
                          content="语料清洗"
                          placement="top">
                          <el-button
                            class="mx-1"
                            icon="el-icon-share"
                            size="small"
                            type="text"
                            @click.stop="cleansing(scope.row.id)">
                          </el-button>
                        </el-tooltip>
                        <el-tooltip class="item" effect="dark" content="删除" placement="top">
                          <el-button
                            class="mx-1"
                            type="text"
                            size="small"
                            icon="el-icon-delete"
                            @click.stop="deleteCorpus(scope.row)"
                          ></el-button>
                        </el-tooltip>
                      </template>
                    </el-table-column>
                  </el-table>
                </div>

                <!-- 分页 -->
                <div class="pagination-container">
                  <el-pagination
                    @current-change="handlePageChange"
                    @size-change="handleSizeChange"
                    :current-page="pagination.page"
                    :page-size="pagination.limit"
                    :page-sizes="[10, 20, 50, 100]"
                    :total="pagination.total"
                    layout="total, sizes, prev, pager, next, jumper"
                  />
                </div>
              </div>
            </div>
          </el-tab-pane>

          <!-- 语料生成工具标签页 -->
          <el-tab-pane label="语料生成工具" name="import-corpus">
            <import-corpus />
          </el-tab-pane>

          <!-- 模型训练工具标签页 -->
          <el-tab-pane label="模型训练工具" name="model-generation">
            <model-generation />
          </el-tab-pane>
        </el-tabs>
      </template>
    </base-layout>
    
    <!-- 创建目录对话框 -->
    <el-dialog
      title="创建目录"
      :visible.sync="showCreateDirectoryDialog"
      width="500px"
    >
      <el-form :model="directoryForm" :rules="directoryRules" ref="directoryForm" label-width="100px">
        <el-form-item label="目录名称" prop="name">
          <el-input v-model="directoryForm.name" placeholder="请输入目录名称" />
        </el-form-item>
        <el-form-item label="目录类型" prop="type">
          <el-select v-model="directoryForm.type" placeholder="请选择目录类型" style="width: 100%">
            <el-option label="公共目录" value="public" />
            <el-option label="个人目录" value="personal" />
            <el-option label="项目目录" value="project" />
          </el-select>
        </el-form-item>
        <el-form-item label="父目录" prop="parent_id" v-if="directoryForm.parent_id">
          <span>{{ getParentDirectoryName(directoryForm.parent_id) }}</span>
        </el-form-item>
      </el-form>
      
      <div slot="footer">
        <el-button @click="showCreateDirectoryDialog = false">取消</el-button>
        <el-button type="primary" @click="createDirectory">确定</el-button>
      </div>
    </el-dialog>
    
    <!-- 语料详情对话框 -->
    <corpus-detail-dialog
      :visible.sync="showCorpusDetailDialog"
      :corpus-data="currentCorpusData"
      :mode="corpusDialogMode"
      :directory-options="getAllDirectoryOptions()"
      :selected-directory-id="selectedDirectoryId"
      @saved="handleCorpusSaved"
    />
    
    <!-- 权限设置对话框 -->
    <permission-dialog
      :visible.sync="showPermissionDialog"
      :corpus-data="currentCorpusData"
      @saved="handlePermissionSaved"
    />

    <!-- 语料预览对话框 -->
    <el-dialog
      title="语料预览"
      :visible.sync="showPreviewDialog"
      width="80%"
      top="5vh"
      :show-close="true"
      @close="closePreviewDialog"
    >
      <div class="preview-content">
        <CodeMirror ref="mycode" :value="previewCode" :options="codeMirrorOptions" class="code-editor">
        </CodeMirror>
        <div class="preview-pagination">
          <el-pagination
            @size-change="handlePreviewSizeChange"
            @current-change="handlePreviewCurrentChange"
            :current-page.sync="previewPagination.page"
            :page-sizes="[10, 20, 30, 50]"
            :page-size="previewPagination.limit"
            small
            background
            layout="prev, pager, next, jumper, ->, total, sizes"
            :total="previewPagination.total">
          </el-pagination>
        </div>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="showPreviewDialog = false">关闭</el-button>
          <el-button type="primary" @click="formatPreviewJSON">格式化 JSON</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import { getDirectoryTree, createDirectory as createDirectoryApi, deleteDirectory, getDirectoryCorpusList } from '@shared/api/System/Directory'
import { cleanCorpus, getCorpusList, deleteCorpusId, getCorpusPreview } from '@shared/api/System/Corpus'
import { fileDownload } from '@shared/utils/util'
import DirectoryTree from './components/DirectoryTree'
import CorpusDetailDialog from './components/CorpusDetailDialog'
import PermissionDialog from './components/PermissionDialog'
import ImportCorpus from './ImportCorpus'
import ModelGeneration from './ModelGeneration'
import BaseLayout from '@/components/common/BaseLayout'
import { codemirror } from 'vue-codemirror'
// CodeMirror styles and modes
import 'codemirror/lib/codemirror.css'
import 'codemirror/mode/javascript/javascript.js'
import 'codemirror/addon/edit/closebrackets.js'
import 'codemirror/addon/edit/matchbrackets.js'
import 'codemirror/addon/lint/json-lint.js'
import 'codemirror/addon/lint/lint.js'

export default {
  name: 'CorpusManagerNew',
  components: {
    DirectoryTree,
    CorpusDetailDialog,
    PermissionDialog,
    ImportCorpus,
    ModelGeneration,
    BaseLayout,
    CodeMirror: codemirror
  },
  data() {
    return {
      screenHeight: document.documentElement.clientHeight,
      userInfo: {},

      // 标签页控制
      activeTab: 'corpus-management',

      layoutConfig: {
        value: 'wrapper',
        layout: 'col',
        items: [
          {
            value: 'top'
          },
          {
            value: 'center'
          }
        ]
      },
      
      // 目录相关
      activeDirectoryType: 'public',
      publicDirectories: [],
      personalDirectories: [],
      projectDirectories: [],
      selectedDirectoryId: null,
      selectedDirectoryInfo: null,
      
      // 语料列表相关
      corpusListData: [],
      corpusListLoading: false,
      selectedCorpusList: [],
      pagination: {
        page: 1,
        limit: 20,
        total: 0
      },
      
      // 对话框相关
      showCreateDirectoryDialog: false,
      showCorpusDetailDialog: false,
      showPermissionDialog: false,
      corpusDialogMode: 'add', // add | edit
      currentCorpusData: null,

      // 语料预览相关
      showPreviewDialog: false,
      previewCode: '',
      currentCorpusId: '',
      previewPagination: {
        page: 1,
        limit: 10,
        total: 0
      },
      codeMirrorOptions: {
        mode: 'application/json',
        lineNumbers: true,
        line: true,
        styleActiveLine: true,
        matchBrackets: true,
        autoCloseBrackets: true,
        indentUnit: 2,
        smartIndent: true,
        tabSize: 2,
        lint: true,
        gutters: ['CodeMirror-lint-markers'],
        extraKeys: {
          'Ctrl-Space': 'autocomplete',
          'Ctrl-F': 'findPersistent',
          Tab: 'indentMore',
          'Shift-Tab': 'indentLess',
        },
      },
      
      // 表单相关
      directoryForm: {
        name: '',
        type: 'public',
        parent_id: null
      },
      directoryRules: {
        name: [
          { required: true, message: '请输入目录名称', trigger: 'blur' }
        ],
        type: [
          { required: true, message: '请选择目录类型', trigger: 'change' }
        ]
      }
    }
  },
  
  mounted() {
    this.initData()
    this.userInfo = JSON.parse(localStorage.getItem('userInfo')) || {}
    
    this.$nextTick(() => {
      window.addEventListener('resize', this.handleResize)
    })
  },
  
  beforeDestroy() {
    window.removeEventListener('resize', this.handleResize)
  },
  
  methods: {
    async initData() {
      await this.loadDirectoryTrees()
    },
    
    handleResize() {
      this.screenHeight = window.innerHeight
    },
    
    async loadDirectoryTrees() {
      const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}')

      try {
        // 加载公共目录
        const publicRes = await getDirectoryTree({ type: 'public' })
        if (publicRes.data.success) {
          this.publicDirectories = publicRes.data.data

          // 自动选择第一个公共目录作为默认目录
          if (this.publicDirectories && this.publicDirectories.length > 0) {
            const firstDirectory = this.publicDirectories[0]

            // 延迟设置选中状态，确保组件已渲染
            this.$nextTick(() => {
              this.selectedDirectoryId = firstDirectory.id
              this.selectedDirectoryInfo = firstDirectory

              // 加载该目录下的语料列表
              this.loadCorpusList()
            })
          }
        }

        // 加载个人目录
        const personalRes = await getDirectoryTree({
          type: 'personal',
          user_id: userInfo.id
        })
        if (personalRes.data.success) {
          this.personalDirectories = personalRes.data.data
        }

        // 加载项目目录
        const projectRes = await getDirectoryTree({ type: 'project' })
        if (projectRes.data.success) {
          this.projectDirectories = projectRes.data.data
        }

      } catch (error) {
        this.$message.error('加载目录失败')
        console.error('Load directories failed:', error)
      }
    },
    
    handleTabChange() {
      // 清空当前选择
      this.selectedDirectoryId = null
      this.selectedDirectoryInfo = null
      this.corpusListData = []
      this.pagination.total = 0

      // 如果切换到公共目录且有数据，自动选择第一个目录
      if (this.activeDirectoryType === 'public' && this.publicDirectories.length > 0) {
        const firstDirectory = this.publicDirectories[0]

        // 延迟设置选中状态
        this.$nextTick(() => {
          this.selectedDirectoryId = firstDirectory.id
          this.selectedDirectoryInfo = firstDirectory

          // 加载该目录下的语料列表
          this.loadCorpusList()
        })
      }
    },
    
    handleDirectoryClick(node) {
      this.selectedDirectoryId = node.id
      this.selectedDirectoryInfo = node
      this.loadCorpusList()
    },
    
    async loadCorpusList() {
      if (!this.selectedDirectoryId) {
        this.corpusListData = []
        return
      }
      
      this.corpusListLoading = true
      
      try {
        // 这里需要调用获取目录下语料列表的API
        const res = await getDirectoryCorpusList(
          this.selectedDirectoryId,
          this.pagination.page,
          this.pagination.limit
        )
        
        if (res.data.success) {
          this.corpusListData = res.data.data.data || []
          this.pagination.total = res.data.data.total || 0
        }
      } catch (error) {
        this.$message.error('加载语料列表失败')
        console.error('Load corpus list failed:', error)
      } finally {
        this.corpusListLoading = false
      }
    },
    
    handleCorpusSelectionChange(selection) {
      this.selectedCorpusList = selection
    },
    
    handlePageChange(page) {
      this.pagination.page = page
      this.loadCorpusList()
    },
    
    handleSizeChange(size) {
      this.pagination.limit = size
      this.pagination.page = 1
      this.loadCorpusList()
    },
    
    // 目录操作
    openCreateDirectoryDialog() {
      this.directoryForm = {
        name: '',
        type: this.activeDirectoryType,
        parent_id: null
      }
      this.showCreateDirectoryDialog = true
    },

    handleCreateSubdirectory(parentNode) {
      this.directoryForm = {
        name: '',
        type: this.activeDirectoryType,
        parent_id: parentNode.id
      }
      this.showCreateDirectoryDialog = true
    },
    
    async createDirectory() {
      try {
        await this.$refs.directoryForm.validate()
        
        const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}')
        const directoryData = {
          ...this.directoryForm,
          owner_id: this.directoryForm.type === 'personal' ? userInfo.id : null
        }
        
        const res = await createDirectoryApi(directoryData)
        if (res.data.success) {
          this.$message.success('目录操作成功')
          this.showCreateDirectoryDialog = false
          this.loadDirectoryTrees()
        }
      } catch (error) {
        this.$message.error('目录操作失败')
        console.error('Directory operation failed:', error)
      }
    },
    
    async handleDeleteDirectory(node) {
      try {
        await this.$confirm('确定要删除此目录吗？', '警告', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })
        
        const res = await deleteDirectory(node.id)
        if (res.data.success) {
          this.$message.success('目录删除成功')
          this.loadDirectoryTrees()
          
          // 如果删除的是当前选中的目录，清空选择
          if (this.selectedDirectoryId === node.id) {
            this.selectedDirectoryId = null
            this.selectedDirectoryInfo = null
            this.corpusListData = []
          }
        }
      } catch (error) {
        if (error !== 'cancel') {
          this.$message.error('目录删除失败')
          console.error('Delete directory failed:', error)
        }
      }
    },
    
    handleEditDirectory(node) {
      // 编辑目录功能
      this.directoryForm = {
        name: node.name,
        type: this.activeDirectoryType,
        parent_id: node.parent_id || null
      }
      this.showCreateDirectoryDialog = true
    },
    
    // 语料操作
    showCorpusDialog(mode, corpusData = null) {
      this.corpusDialogMode = mode
      this.currentCorpusData = corpusData
      this.showCorpusDetailDialog = true
    },
    
    previewCorpus(corpusData) {
      this.currentCorpusId = corpusData.id
      this.previewPagination.page = 1
      this.previewPagination.limit = 10
      this.viewCorpus(corpusData.id)
    },

    async viewCorpus(id, page = 1, limit = 10) {
      this.currentCorpusId = id
      try {
        const { data } = await getCorpusPreview(id, page, limit)
        if (data.success) {
          this.showPreviewDialog = true
          this.previewPagination.total = data?.data?.total || 0
          this.previewPagination.page = page
          this.previewPagination.limit = limit

          // 检查内容是否为 JSONL 格式
          const content = data?.data?.content || ''
          const lines = content.split('\n')
          let isJSONL = true
          let formattedJSONL = []

          try {
            for (let i = 0; i < Math.min(lines.length, 10); i++) { // 只检查前10行
              if (lines[i].trim()) { // 忽略空行
                JSON.parse(lines[i])
                // 为显示格式化，给每行 JSON 前加一个行号注释
                formattedJSONL.push(`// Line ${i + 1}\n${JSON.stringify(JSON.parse(lines[i]), null, 2)}`)
              }
            }
          } catch (e) {
            // 如果任何一行不是有效的 JSON，则不是 JSONL
            isJSONL = false
          }

          if (isJSONL && lines.length > 1) {
            // 如果是 JSONL，将格式化后的内容显示出来
            this.previewCode = formattedJSONL.join('\n\n')
          } else {
            // 如果不是 JSONL，按原来的逻辑处理
            try {
              // 尝试格式化 JSON
              const jsonObj = JSON.parse(content)
              // 使用 JSON.stringify() 将 JSON 对象转换为格式化的字符串
              this.previewCode = JSON.stringify(jsonObj, null, 2)
            } catch (error) {
              // 如果解析失败，显示原始内容
              this.previewCode = content
              this.$message.warning('内容不是有效的 JSON 或 JSONL 格式')
            }
          }

          // 在下一个 tick 执行格式化
          this.$nextTick(() => {
            this.formatPreviewJSON()
          })
        }
      } catch (error) {
        this.$message.error('获取语料预览失败')
        console.error('Get corpus preview failed:', error)
      }
    },

    handlePreviewSizeChange(val) {
      this.previewPagination.limit = val
      this.viewCorpus(
        this.currentCorpusId,
        this.previewPagination.page,
        this.previewPagination.limit
      )
    },

    handlePreviewCurrentChange(val) {
      this.previewPagination.page = val
      this.viewCorpus(
        this.currentCorpusId,
        this.previewPagination.page,
        this.previewPagination.limit
      )
    },

    formatPreviewJSON() {
      try {
        const editor = this.$refs.mycode.codemirror
        // 获取当前内容
        const content = editor.getValue()

        // 简单检查是否已经格式化为带注释的 JSONL
        // 如果第一行包含 '// Line' 注释，则认为已经格式化
        const lines = content.split('\n')
        if (lines[0] && lines[0].trim().startsWith('// Line')) {
          this.$message.info('内容似乎已格式化为 JSONL')
          return
        }

        // 检查是否为原始 JSONL 格式
        let isJSONL = true

        try {
          for (let i = 0; i < Math.min(lines.length, 10); i++) { // 只检查前10行
            if (lines[i].trim()) { // 忽略空行
              JSON.parse(lines[i])
            }
          }
        } catch (e) {
          // 如果任何一行不是有效的 JSON，则不是 JSONL
          isJSONL = false
        }

        if (isJSONL && lines.length > 1) {
          // 如果是 JSONL，将格式化后的内容显示出来
          let formattedJSONL = []
          for (let i = 0; i < lines.length; i++) {
            if (lines[i].trim()) { // 忽略空行
              try {
                const parsedLine = JSON.parse(lines[i])
                // 为显示格式化，给每行 JSON 前加一个行号注释
                formattedJSONL.push(`// Line ${i + 1}\n${JSON.stringify(parsedLine, null, 2)}`)
              } catch (parseError) {
                // 如果某行解析失败，将其原样添加（可能包含错误）
                formattedJSONL.push(`// Line ${i + 1} (Parse Error)\n${lines[i]}`)
              }
            }
          }
          const formatted = formattedJSONL.join('\n\n')
          editor.setValue(formatted)
          this.$message.success('JSONL 格式化成功')
        } else {
          // 如果不是 JSONL，按原来的逻辑处理单个 JSON 对象
          // 解析 JSON
          const jsonObj = JSON.parse(content)
          // 格式化 JSON（使用2个空格缩进）
          const formatted = JSON.stringify(jsonObj, null, 2)
          // 更新编辑器内容
          editor.setValue(formatted)
          this.$message.success('JSON 格式化成功')
        }
      } catch (error) {
        this.$message.error('JSON/JSONL 格式错误：' + error.message)
      }
    },

    closePreviewDialog() {
      this.showPreviewDialog = false
      this.previewCode = ''
      this.currentCorpusId = ''
    },
    
    batchExport() {
      if (this.selectedCorpusList.length === 0) {
        this.$message.warning('请先选择要导出的语料')
        return
      }
      
      this.$message.info(`批量导出 ${this.selectedCorpusList.length} 个语料`)
      // 这里添加实际的批量导出逻辑
    },
    
    async batchDelete() {
      if (this.selectedCorpusList.length === 0) {
        this.$message.warning('请先选择要删除的语料')
        return
      }
      
      try {
        await this.$confirm(`确定要删除选中的 ${this.selectedCorpusList.length} 个语料吗？此操作不可撤销。`, '警告', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })
        
        // 执行批量删除
        const promises = this.selectedCorpusList.map(corpus => deleteCorpusId(corpus.id))
        await Promise.all(promises)
        
        this.$message.success('批量删除成功')
        this.loadCorpusList()
      } catch (error) {
        if (error !== 'cancel') {
          this.$message.error('批量删除失败')
          console.error('Batch delete failed:', error)
        }
      }
    },
    
    setPermission(corpusData) {
      this.currentCorpusData = corpusData
      this.showPermissionDialog = true
    },
    
    handleCorpusSaved() {
      this.showCorpusDetailDialog = false
      this.loadCorpusList()
    },
    
    handlePermissionSaved() {
      this.showPermissionDialog = false
      this.loadCorpusList()
    },

    
		// 语料清洗
		async cleansing(id) {
			try {
				const res = await cleanCorpus({ corpus_id: id })
				if (res.data.success) {
					this.$message({
						type: 'success',
						message: '语料清洗任务创建成功',
					})
					this.loadCorpusList()
				}
			} catch (error) {
				this.$message.error('语料清洗任务创建失败')
				console.error('Clean corpus failed:', error)
			}
		},

    
    async deleteCorpus(corpus) {
      try {
        await this.$confirm('确定要删除这条语料吗？', '警告', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })
        
        const res = await deleteCorpusId(corpus.id)
        if (res.data.success) {
          this.$message.success('删除成功')
          this.loadCorpusList()
        }
      } catch (error) {
        if (error !== 'cancel') {
          this.$message.error('删除失败')
          console.error('Delete corpus failed:', error)
        }
      }
    },
    
    // 辅助方法
    getDirectoryTypeLabel(type) {
      const typeMap = {
        public: '公共目录',
        personal: '个人目录',
        project: '项目目录'
      }
      return typeMap[type] || type
    },
    
    getStatusColor(status) {
      const colorMap = {
        '待处理': 'warning',
        '已处理': 'success',
        '处理失败': 'danger'
      }
      return colorMap[status] || 'info'
    },
    
    getAllDirectoryOptions() {
      // 返回所有目录选项，供语料关联使用
      let options = []
      
      if (this.publicDirectories.length) {
        options.push({
          label: '公共目录',
          options: this.flattenDirectoryTree(this.publicDirectories)
        })
      }
      
      if (this.personalDirectories.length) {
        options.push({
          label: '个人目录',
          options: this.flattenDirectoryTree(this.personalDirectories)
        })
      }
      
      if (this.projectDirectories.length) {
        options.push({
          label: '项目目录',
          options: this.flattenDirectoryTree(this.projectDirectories)
        })
      }
      
      return options
    },
    
    flattenDirectoryTree(tree, level = 0) {
      let result = []
      tree.forEach(node => {
        result.push({
          label: '  '.repeat(level) + node.name,
          value: node.id
        })
        if (node.children && node.children.length) {
          result = result.concat(this.flattenDirectoryTree(node.children, level + 1))
        }
      })
      return result
    },
    
    // 导航方法
    logout() {
      localStorage.clear()
      this.$router.push('/login')
    },

    goBack() {
      this.$router.go(-1)
    },

    goToTransit() {
      this.$router.push('/Transit')
    },
    
    // 添加下载文件方法
    async downloadFile(id, name) {
      // ✅ 使用共享的 fileDownload 函数替代硬编码路径
      fileDownload(id, name)
    }
  }
}
</script>

<style lang="scss" scoped>
.main {
  padding: 10px;
}

.nav {
  position: relative;
  width: 100%;
  height: 60px;
  display: flex;
  flex-flow: row nowrap;
  justify-content: space-between;
  align-items: center;
  z-index: 1000;
  
  & .point {
    width: 120px;
    cursor: pointer;
    & > i {
      display: inline-block;
      height: 100%;
      font-size: 25px;
    }
  }
  
  & .nav-right {
    margin-right: 10px;
    display: flex;
    flex-flow: row nowrap;
    justify-content: center;
    align-items: center;
    
    & .nav-el-dropdown-link {
      cursor: pointer;
      color: #2e3a59;
      line-height: 24px;
    }
    
    & .nav-el-icon-arrow-down {
      background: url(@/assets/transit/arrowDown.svg) no-repeat left top/100% 100%;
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

.layout-container {
  display: flex;
  background: #fff;
  border-radius: 4px;
  overflow: hidden;
  height: calc(100vh - 160px); /* 调整高度以适应标签页容器 */
}

/* 主标签页容器样式 */
.el-tabs--border-card {
  height: 100%;

  .el-tabs__content {
    height: calc(100% - 40px); /* 减去标签头部高度 */
    padding: 0;
  }

  .el-tab-pane {
    height: 100%;
  }
}

.left-panel {
  width: 300px;
  border-right: 1px solid #e0e0e0;
  display: flex;
  flex-direction: column;
  
  .directory-header {
    padding: 15px;
    border-bottom: 1px solid #e0e0e0;
    display: flex;
    justify-content: space-between;
    align-items: center;
    
    h3 {
      margin: 0;
      font-size: 16px;
      color: #303133;
    }
  }
  
  .el-tabs {
    flex: 1;
    display: flex;
    flex-direction: column;
    
    ::v-deep .el-tabs__content {
      flex: 1;
      padding: 10px;
      overflow-y: auto;
    }
  }
}

.right-panel {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0; /* 允许flex子项缩小到内容以下 */
  overflow: hidden;
  
  .content-header {
    padding: 15px 20px;
    border-bottom: 1px solid #e0e0e0;
    display: flex;
    justify-content: space-between;
    align-items: center;
    
    .breadcrumb {
      flex: 1;
    }
    
    .toolbar {
      display: flex;
      gap: 10px;
    }
  }
  
  .corpus-list {
    flex: 1;
    padding: 0 20px;
    overflow: auto; /* 改为 auto，允许滚动 */
    display: flex;
    flex-direction: column;
    min-height: 0; /* 确保 flex 子项可以正确缩小 */

    .el-table {
      flex: 1;
      min-height: 0; /* 确保表格可以正确缩小 */
    }
  }
  
  .pagination-container {
    padding: 15px 20px;
    border-top: 1px solid #e0e0e0;
    display: flex;
    justify-content: center;
  }
}

// 语料预览对话框样式
.preview-content {
  height: 70vh;
  position: relative;

  .code-editor {
    height: calc(100% - 60px);

    :deep(.CodeMirror) {
      height: 100%;
      font-size: 14px;
      font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', 'Consolas', monospace;
    }
  }

  .preview-pagination {
    border-top: 1px solid #e0e0e0;
    border-radius: 0;
    position: absolute;
    bottom: 0;
    right: 0;
    padding: 0 6px;
    width: calc(100% - 32px);
    background: #f3f5f8;
    margin: 0 16px;
    z-index: 1000;

    .el-pagination {
      width: 100%;
      margin: 8px auto;
    }
  }
}

// JSON 语法高亮样式
:deep(.cm-string) {
  color: #690;
}
:deep(.cm-number) {
  color: #905;
}
:deep(.cm-atom) {
  color: #905;
}
:deep(.cm-keyword) {
  color: #07a;
}
:deep(.cm-property) {
  color: #905;
}
:deep(.cm-error) {
  color: #f00;
}
</style>