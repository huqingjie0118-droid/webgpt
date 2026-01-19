<template>
  <el-dialog
    :title="mode === 'add' ? '添加语料' : '编辑语料'"
    :visible.sync="dialogVisible"
    width="600px"
    :close-on-click-modal="false"
  >
    <el-form :model="form" :rules="rules" ref="form" label-width="120px">
      <el-form-item label="语料名称" prop="name">
        <el-input v-model="form.name" placeholder="请输入语料名称" />
      </el-form-item>
      
      <el-form-item label="密级" prop="secrecy">
        <el-select v-model="form.secrecy" placeholder="请选择密级" style="width: 100%">
          <el-option
            v-for="(value, key) in gradeList"
            :key="key"
            :label="value"
            :value="key"
          />
        </el-select>
      </el-form-item>
      
      <el-form-item label="上传语料" prop="fileId" v-if="mode === 'add'">
        <div class="upload-container">
          <el-upload
            :show-file-list="false"
            :http-request="handleUpload"
            :before-upload="beforeUpload"
            accept=".json,.jsonl,.txt"
            action=""
          >
            <el-button :loading="uploading" type="primary">
              <i class="el-icon-upload" /> 选择文件
            </el-button>
          </el-upload>
          
          <!-- 上传进度 -->
          <div v-if="uploading" class="upload-progress">
            <el-progress
              :percentage="uploadProgress"
              :stroke-width="6"
              status="success"
            />
            <p class="upload-text">正在上传文件...</p>
          </div>
          
          <!-- 文件信息 -->
          <div v-if="form.filename && !uploading" class="file-info">
            <el-tag type="success">
              <i class="el-icon-document" /> {{ form.filename }}
            </el-tag>
          </div>
        </div>
      </el-form-item>
      
      <el-form-item label="所属目录" prop="directoryIds">
        <el-select
          v-model="form.directoryIds"
          placeholder="请选择所属目录"
          multiple
          style="width: 100%"
        >
          <el-option-group
            v-for="group in directoryOptions"
            :key="group.label"
            :label="group.label"
          >
            <el-option
              v-for="item in group.options"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-option-group>
        </el-select>
      </el-form-item>
      
      <el-form-item label="描述" prop="remark">
        <el-input
          type="textarea"
          v-model="form.remark"
          placeholder="请输入描述信息"
          :rows="4"
        />
      </el-form-item>
    </el-form>
    
    <div slot="footer">
      <el-button @click="handleCancel">取消</el-button>
      <el-button type="primary" @click="handleSubmit" :loading="submitting">确定</el-button>
    </div>
  </el-dialog>
</template>

<script>
import { createCorpus, updateCorpus } from '@shared/api/System/Corpus'
import { uploadFile } from '@shared/api/FileService'

export default {
  name: 'CorpusDetailDialog',
  props: {
    visible: {
      type: Boolean,
      default: false
    },
    mode: {
      type: String,
      default: 'add' // add | edit
    },
    corpusData: {
      type: Object,
      default: null
    },
    directoryOptions: {
      type: Array,
      default: () => []
    },
    selectedDirectoryId: {
      type: [String, Number],
      default: null
    }
  },
  
  data() {
    return {
      dialogVisible: false,
      submitting: false,
      uploading: false,
      uploadProgress: 0,

      form: {
        name: '',
        secrecy: '',
        fileId: null,
        filename: '',
        directoryIds: [],
        remark: ''
      },

      rules: {
        name: [
          { required: true, message: '请输入语料名称', trigger: 'blur' }
        ],
        secrecy: [
          { required: true, message: '请选择密级', trigger: 'change' }
        ],
        fileId: [
          { required: true, message: '请上传语料文件', trigger: 'change' }
        ]
      },

      gradeList: {},
      userAllowResourceGrades: []
    }
  },
  
  watch: {
    visible(val) {
      this.dialogVisible = val
      if (val) {
        this.initForm()
      }
    },
    
    dialogVisible(val) {
      this.$emit('update:visible', val)
    }
  },
  
  mounted() {
    this.gradeList = JSON.parse(localStorage.getItem('AllResourceGrade') || '{}')
    this.userAllowResourceGrades = JSON.parse(
      localStorage.getItem('userAllowResourceGrades') || '[]'
    )
  },
  
  methods: {
    initForm() {
      if (this.mode === 'edit' && this.corpusData) {
        this.form = {
          id: this.corpusData.id,
          name: this.corpusData.name,
          secrecy: this.corpusData.secrecy,
          fileId: this.corpusData.fileId,
          filename: this.corpusData.filename,
          directoryIds: [], // 需要从API获取语料所属目录
          remark: this.corpusData.remark
        }
        
        // 获取语料所属目录
        this.loadCorpusDirectories()
      } else {
        this.form = {
          name: '',
          secrecy: '',
          fileId: null,
          filename: '',
          directoryIds: this.selectedDirectoryId ? [this.selectedDirectoryId] : [],
          remark: ''
        }
      }
    },
    
    async loadCorpusDirectories() {
      // 如果是编辑模式，加载语料所属的目录
      // 这里需要调用获取语料目录的API
    },

    /**
     * 从带 UUID 前缀的文件名中提取原始文件名
     * 后端存储时会添加 UUID 前缀，如：a3f44edb-dcce-4063-971e-2d93189db4f2_alpaca_zh_demo(公开).json
     * @param {string} fileName - 带 UUID 前缀的文件名
     * @returns {string} 原始文件名
     */
    extractOriginalFileName(fileName) {
      if (!fileName) {
        return ''
      }

      // 匹配 UUID 格式：xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx_
      const uuidPattern = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}_/i

      // 去除 UUID 前缀
      return fileName.replace(uuidPattern, '')
    },

    /**
     * 从文件名中提取密级标识
     * 参考 KnowledgeListUpload.vue 的 getFileName 方法
     * @param {string} fileName - 文件名
     * @returns {string} 提取的密级标识
     */
    extractSecrecyFromFileName(fileName) {
      // 匹配文件名中的括号内容（支持中英文括号）
      const matches = fileName.match(
        /\（(.+?)\）|\（(.+?)\)|\((.+?)\）|\((.+?)\)/g
      )

      if (!matches) {
        return ''
      }

      // 提取并清理括号内的内容
      let secrecyLabels = matches.map((item) => {
        return item.replace(/\s+/g, '').replace(/\(|\)|（|）/g, '')
      })

      // 按密级等级排序，返回最高等级的密级
      secrecyLabels.sort((a, b) => {
        const aIndex = this.userAllowResourceGrades.findIndex(
          (item) => item.text === a
        )
        const bIndex = this.userAllowResourceGrades.findIndex(
          (item) => item.text === b
        )
        return aIndex - bIndex
      })

      return secrecyLabels[secrecyLabels.length - 1] || ''
    },

    /**
     * 根据密级标识获取密级代码
     * @param {string} secrecyLabel - 密级标识（如"公开"、"秘密"等）
     * @returns {string} 密级代码
     */
    getSecrecyCode(secrecyLabel) {
      if (!secrecyLabel) {
        return ''
      }

      // 在用户可用密级列表中精确匹配
      for (let i = 0; i < this.userAllowResourceGrades.length; i++) {
        if (secrecyLabel === this.userAllowResourceGrades[i].text) {
          return this.userAllowResourceGrades[i].code
        }
      }

      return ''
    },
    
    beforeUpload(file) {
      const allowedTypes = ['application/json', 'text/plain']
      const isValidType = allowedTypes.includes(file.type) || 
                         file.name.toLowerCase().endsWith('.json') ||
                         file.name.toLowerCase().endsWith('.jsonl') ||
                         file.name.toLowerCase().endsWith('.txt')
      
      if (!isValidType) {
        this.$message.error('只支持 JSON、JSONL、TXT 格式的文件')
        return false
      }
      
      const isLt50M = file.size / 1024 / 1024 < 50
      if (!isLt50M) {
        this.$message.error('文件大小不能超过 50MB')
        return false
      }
      
      return true
    },
    
    async handleUpload(params) {
      this.uploading = true
      this.uploadProgress = 0

      let progressInterval = null

      try {
        const formData = new FormData()
        formData.append('file', params.file)
        formData.append('fileType', 'file')

        // 模拟上传进度
        progressInterval = setInterval(() => {
          if (this.uploadProgress < 90) {
            this.uploadProgress += Math.random() * 10
          }
        }, 200)

        const res = await uploadFile(formData)

        clearInterval(progressInterval)
        progressInterval = null
        this.uploadProgress = 100

        // ✅ 修复：适配实际返回的数据结构 { code: 200, data: { id, file_name, file_size } }
        if (res.data && res.data.code === 200 && res.data.data) {
          this.form.fileId = res.data.data.id
          this.form.filename = res.data.data.file_name

          // ✅ 提取原始文件名（去除后端添加的 UUID 前缀）
          const originalFileName = this.extractOriginalFileName(res.data.data.file_name)
          console.log(`📁 原始文件名: "${originalFileName}"（后端返回: "${res.data.data.file_name}"）`)

          // ✅ 自动填充表单：用原始文件名（去除扩展名）填充语料名称
          if (!this.form.name) {
            const nameWithoutExt = originalFileName.replace(/\.[^/.]+$/, '')
            this.form.name = nameWithoutExt
            console.log(`📝 语料名称: "${nameWithoutExt}"`)
          }

          // ✅ 自动填充表单：从原始文件名提取密级并填充
          if (!this.form.secrecy) {
            const secrecyLabel = this.extractSecrecyFromFileName(originalFileName)
            let secrecyCode = this.getSecrecyCode(secrecyLabel)

            // 如果没有匹配到密级，使用默认值（第一个密级选项）
            if (!secrecyCode && this.gradeList) {
              secrecyCode = Object.keys(this.gradeList)[0]
              console.log(`⚠️ 文件名未包含密级标识，使用默认值: ${secrecyCode} (${this.gradeList[secrecyCode]})`)
            } else if (secrecyCode) {
              console.log(`✅ 从文件名提取密级: "${secrecyLabel}" -> ${secrecyCode}`)
            }

            this.form.secrecy = secrecyCode
          }

          setTimeout(() => {
            this.uploading = false
            this.uploadProgress = 0
            this.$message.success('文件上传成功')
          }, 500)
        } else {
          throw new Error(res.data?.msg || '文件上传失败')
        }

      } catch (error) {
        if (progressInterval) {
          clearInterval(progressInterval)
        }
        this.$message.error(error.message || '文件上传失败')
        console.error('Upload failed:', error)
      } finally {
        // ✅ 确保在所有情况下都重置状态
        setTimeout(() => {
          this.uploading = false
          this.uploadProgress = 0
        }, 500)
      }
    },
    
    async handleSubmit() {
      try {
        await this.$refs.form.validate()
        
        this.submitting = true
        
        const formData = {
          ...this.form,
          directory_ids: this.form.directoryIds, // 确保传递 directory_ids 字段
          status: '待处理',
          count: 0
        }
        
        let res
        if (this.mode === 'add') {
          res = await createCorpus(formData)
        } else {
          res = await updateCorpus(formData)
        }
        
        if (res.data.success) {
          this.$message.success(this.mode === 'add' ? '语料添加成功' : '语料更新成功')
          this.$emit('saved')
        }
        
      } catch (error) {
        this.$message.error(this.mode === 'add' ? '语料添加失败' : '语料更新失败')
        console.error('Submit failed:', error)
      } finally {
        this.submitting = false
      }
    },
    
    handleCancel() {
      this.dialogVisible = false
    }
  }
}
</script>

<style lang="scss" scoped>
.upload-container {
  .upload-progress {
    margin-top: 15px;
    
    .upload-text {
      text-align: center;
      margin-top: 5px;
      font-size: 12px;
      color: #606266;
    }
  }
  
  .file-info {
    margin-top: 10px;
    
    .el-tag {
      max-width: 300px;
      
      i {
        margin-right: 5px;
      }
    }
  }
}
</style>