<template>
  <div class="multimodal-retrieval-test">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-left">
        <el-button
          icon="el-icon-arrow-left"
          class="back-btn"
          @click="goBack"
        >
          返回
        </el-button>
        <div class="header-info">
          <h1 class="page-title">检索测试</h1>
          <span class="space-name">{{ spaceName }}</span>
        </div>
      </div>
      <div class="header-right">
        <el-tag :type="connectionStatus === 'connected' ? 'success' : 'danger'" size="small">
          <i :class="connectionStatus === 'connected' ? 'el-icon-success' : 'el-icon-warning'"></i>
          {{ connectionStatus === 'connected' ? '服务已连接' : '服务未连接' }}
        </el-tag>
      </div>
    </div>

    <!-- 主体内容 -->
    <div class="main-content">
      <!-- 左侧：查询面板 -->
      <div class="query-panel">
        <div class="panel-card query-input-card">
          <div class="card-header">
            <span class="card-title">
              <i class="el-icon-search"></i>
              查询输入
            </span>
          </div>
          <div class="card-body">
            <!-- 查询文本输入 -->
            <div class="input-section">
              <label class="input-label">查询文本</label>
              <el-input
                v-model="queryText"
                type="textarea"
                :rows="4"
                placeholder="请输入要检索的内容..."
                class="query-textarea"
              ></el-input>
            </div>

            <!-- 查询图片上传（可选） -->
            <div class="input-section">
              <label class="input-label">
                查询图片
                <span class="label-hint">（可选，支持图文混合检索）</span>
              </label>
              <el-upload
                class="image-uploader"
                :show-file-list="false"
                :before-upload="handleImageUpload"
                accept="image/*"
                drag
              >
                <div v-if="queryImage" class="uploaded-image">
                  <img :src="queryImage" alt="查询图片" />
                  <div class="image-actions">
                    <el-button
                      type="danger"
                      icon="el-icon-delete"
                      size="mini"
                      circle
                      @click.stop="removeImage"
                    ></el-button>
                  </div>
                </div>
                <div v-else class="upload-placeholder">
                  <i class="el-icon-picture-outline"></i>
                  <span>拖拽图片或点击上传</span>
                </div>
              </el-upload>
            </div>
          </div>
        </div>

        <!-- 检索配置 -->
        <div class="panel-card config-card">
          <div class="card-header">
            <span class="card-title">
              <i class="el-icon-setting"></i>
              检索配置
            </span>
          </div>
          <div class="card-body">
            <!-- 检索模式 -->
            <div class="config-section">
              <label class="config-label">检索模式</label>
              <div class="mode-selector">
                <div
                  v-for="mode in retrievalModes"
                  :key="mode.value"
                  :class="['mode-item', { active: retrievalMode === mode.value }]"
                  @click="retrievalMode = mode.value"
                >
                  <i :class="mode.icon"></i>
                  <span class="mode-name">{{ mode.label }}</span>
                  <span class="mode-desc">{{ mode.description }}</span>
                </div>
              </div>
            </div>

            <!-- 混合检索权重（仅混合模式显示） -->
            <div v-if="retrievalMode === 'hybrid'" class="config-section">
              <label class="config-label">
                检索权重
                <el-tooltip content="调整向量检索与图谱检索的权重比例" placement="top">
                  <i class="el-icon-question"></i>
                </el-tooltip>
              </label>
              <div class="weight-slider">
                <span class="weight-label">向量</span>
                <el-slider
                  v-model="hybridWeight"
                  :min="0"
                  :max="100"
                  :format-tooltip="val => `向量: ${val}% / 图谱: ${100-val}%`"
                ></el-slider>
                <span class="weight-label">图谱</span>
              </div>
              <div class="weight-values">
                <span>{{ hybridWeight }}%</span>
                <span>{{ 100 - hybridWeight }}%</span>
              </div>
            </div>

            <!-- 返回数量 -->
            <div class="config-section">
              <label class="config-label">返回数量</label>
              <el-input-number
                v-model="topK"
                :min="1"
                :max="50"
                size="small"
              ></el-input-number>
            </div>

            <!-- 相似度阈值 -->
            <div class="config-section">
              <label class="config-label">
                相似度阈值
                <el-tooltip content="仅返回相似度高于此值的结果" placement="top">
                  <i class="el-icon-question"></i>
                </el-tooltip>
              </label>
              <el-slider
                v-model="similarityThreshold"
                :min="0"
                :max="1"
                :step="0.05"
                :format-tooltip="val => `${(val * 100).toFixed(0)}%`"
                show-stops
              ></el-slider>
            </div>

            <!-- 图谱深度（图谱/混合模式显示） -->
            <div v-if="retrievalMode !== 'vector'" class="config-section">
              <label class="config-label">
                图谱探索深度
                <el-tooltip content="从匹配实体向外扩展的跳数" placement="top">
                  <i class="el-icon-question"></i>
                </el-tooltip>
              </label>
              <el-radio-group v-model="graphDepth" size="small">
                <el-radio-button :label="1">1 跳</el-radio-button>
                <el-radio-button :label="2">2 跳</el-radio-button>
                <el-radio-button :label="3">3 跳</el-radio-button>
              </el-radio-group>
            </div>

            <!-- 内容类型过滤 -->
            <div class="config-section">
              <label class="config-label">内容类型</label>
              <el-checkbox-group v-model="contentTypes" size="small">
                <el-checkbox-button label="text">文本</el-checkbox-button>
                <el-checkbox-button label="image">图片</el-checkbox-button>
                <el-checkbox-button label="table">表格</el-checkbox-button>
                <el-checkbox-button label="formula">公式</el-checkbox-button>
              </el-checkbox-group>
            </div>
          </div>
        </div>

        <!-- 执行按钮 -->
        <el-button
          type="primary"
          class="search-btn"
          :loading="searching"
          :disabled="!canSearch"
          @click="executeSearch"
        >
          <i v-if="!searching" class="el-icon-search"></i>
          {{ searching ? '检索中...' : '开始检索' }}
        </el-button>
      </div>

      <!-- 右侧：结果面板 -->
      <div class="result-panel">
        <!-- 结果统计 -->
        <div v-if="searchExecuted" class="result-stats">
          <div class="stat-item">
            <span class="stat-value">{{ searchResults.length }}</span>
            <span class="stat-label">结果数量</span>
          </div>
          <div class="stat-item">
            <span class="stat-value">{{ searchTime }}ms</span>
            <span class="stat-label">检索耗时</span>
          </div>
          <div v-if="retrievalMode !== 'vector'" class="stat-item">
            <span class="stat-value">{{ entityCount }}</span>
            <span class="stat-label">关联实体</span>
          </div>
          <div v-if="retrievalMode !== 'vector'" class="stat-item">
            <span class="stat-value">{{ relationCount }}</span>
            <span class="stat-label">关联关系</span>
          </div>
        </div>

        <!-- 结果列表 -->
        <div class="result-list" v-if="searchExecuted">
          <div v-if="searchResults.length === 0" class="empty-result">
            <i class="el-icon-document-delete"></i>
            <p>未找到匹配的内容</p>
            <span>尝试调整检索参数或更换查询词</span>
          </div>

          <div
            v-for="(result, index) in searchResults"
            :key="result.id"
            :class="['result-item', { expanded: expandedResults.includes(result.id) }]"
          >
            <div class="result-header" @click="toggleResult(result.id)">
              <div class="result-rank">{{ index + 1 }}</div>
              <div class="result-info">
                <div class="result-title">
                  <span class="doc-name">{{ result.docName }}</span>
                  <el-tag
                    v-for="type in result.contentTypes"
                    :key="type"
                    :type="getContentTypeTag(type)"
                    size="mini"
                  >
                    {{ getContentTypeLabel(type) }}
                  </el-tag>
                </div>
                <div class="result-meta">
                  <span class="chunk-info">Chunk #{{ result.chunkIndex }}</span>
                  <span class="page-info" v-if="result.pageNumber">第 {{ result.pageNumber }} 页</span>
                </div>
              </div>
              <div class="result-scores">
                <div class="score-item" v-if="result.vectorScore !== undefined">
                  <span class="score-label">向量</span>
                  <el-progress
                    :percentage="result.vectorScore * 100"
                    :stroke-width="6"
                    :show-text="false"
                    :color="getScoreColor(result.vectorScore)"
                  ></el-progress>
                  <span class="score-value">{{ (result.vectorScore * 100).toFixed(1) }}%</span>
                </div>
                <div class="score-item" v-if="result.graphScore !== undefined">
                  <span class="score-label">图谱</span>
                  <el-progress
                    :percentage="result.graphScore * 100"
                    :stroke-width="6"
                    :show-text="false"
                    :color="getScoreColor(result.graphScore)"
                  ></el-progress>
                  <span class="score-value">{{ (result.graphScore * 100).toFixed(1) }}%</span>
                </div>
                <div class="score-item final" v-if="result.finalScore !== undefined">
                  <span class="score-label">综合</span>
                  <span class="score-value final">{{ (result.finalScore * 100).toFixed(1) }}%</span>
                </div>
              </div>
              <i :class="expandedResults.includes(result.id) ? 'el-icon-arrow-up' : 'el-icon-arrow-down'"></i>
            </div>

            <transition name="expand">
              <div v-show="expandedResults.includes(result.id)" class="result-content">
                <!-- 文本内容 -->
                <div class="content-section" v-if="result.textContent">
                  <div class="section-title">
                    <i class="el-icon-document"></i>
                    文本内容
                  </div>
                  <div class="text-content" v-html="highlightText(result.textContent)"></div>
                </div>

                <!-- 图片内容 -->
                <div class="content-section" v-if="result.images && result.images.length">
                  <div class="section-title">
                    <i class="el-icon-picture"></i>
                    相关图片
                  </div>
                  <div class="image-gallery">
                    <div
                      v-for="(img, imgIndex) in result.images"
                      :key="imgIndex"
                      class="image-item"
                      @click="previewImage(img)"
                    >
                      <img :src="img.url" :alt="img.caption || '图片'" />
                      <span class="image-caption" v-if="img.caption">{{ img.caption }}</span>
                    </div>
                  </div>
                </div>

                <!-- 表格内容 -->
                <div class="content-section" v-if="result.tables && result.tables.length">
                  <div class="section-title">
                    <i class="el-icon-s-grid"></i>
                    相关表格
                  </div>
                  <div class="table-container" v-for="(table, tIndex) in result.tables" :key="tIndex">
                    <div class="table-caption" v-if="table.caption">{{ table.caption }}</div>
                    <div class="table-content" v-html="table.html"></div>
                  </div>
                </div>

                <!-- 公式内容 -->
                <div class="content-section" v-if="result.formulas && result.formulas.length">
                  <div class="section-title">
                    <i class="el-icon-s-operation"></i>
                    相关公式
                  </div>
                  <div class="formula-list">
                    <div v-for="(formula, fIndex) in result.formulas" :key="fIndex" class="formula-item">
                      <span class="formula-latex">{{ formula.latex }}</span>
                      <span class="formula-desc" v-if="formula.description">{{ formula.description }}</span>
                    </div>
                  </div>
                </div>

                <!-- 图谱关联（图谱/混合模式） -->
                <div class="content-section" v-if="result.graphContext && result.graphContext.entities.length">
                  <div class="section-title">
                    <i class="el-icon-share"></i>
                    知识图谱关联
                  </div>
                  <div class="graph-context">
                    <div class="entity-list">
                      <div
                        v-for="entity in result.graphContext.entities"
                        :key="entity.id"
                        class="entity-item"
                      >
                        <el-tag :type="getEntityTypeTag(entity.type)" size="small">
                          {{ entity.type }}
                        </el-tag>
                        <span class="entity-name">{{ entity.name }}</span>
                      </div>
                    </div>
                    <div class="relation-list" v-if="result.graphContext.relations.length">
                      <div
                        v-for="relation in result.graphContext.relations"
                        :key="relation.id"
                        class="relation-item"
                      >
                        <span class="relation-source">{{ relation.source }}</span>
                        <span class="relation-type">{{ relation.type }}</span>
                        <span class="relation-target">{{ relation.target }}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- 操作按钮 -->
                <div class="result-actions">
                  <el-button size="small" icon="el-icon-document" @click="viewDocument(result)">
                    查看原文档
                  </el-button>
                  <el-button size="small" icon="el-icon-copy-document" @click="copyContent(result)">
                    复制内容
                  </el-button>
                  <el-button
                    v-if="result.graphContext"
                    size="small"
                    icon="el-icon-share"
                    @click="exploreGraph(result)"
                  >
                    探索图谱
                  </el-button>
                </div>
              </div>
            </transition>
          </div>
        </div>

        <!-- 未执行检索的占位 -->
        <div v-else class="result-placeholder">
          <div class="placeholder-icon">
            <i class="el-icon-search"></i>
          </div>
          <h3>输入查询内容开始检索</h3>
          <p>支持文本和图片的混合检索，可选择向量、图谱或混合检索模式</p>
          <div class="feature-hints">
            <div class="hint-item">
              <i class="el-icon-cpu"></i>
              <span>向量检索：基于语义相似度匹配</span>
            </div>
            <div class="hint-item">
              <i class="el-icon-share"></i>
              <span>图谱检索：基于知识关联推理</span>
            </div>
            <div class="hint-item">
              <i class="el-icon-s-operation"></i>
              <span>混合检索：结合两者优势</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 图片预览对话框 -->
    <el-dialog
      :visible.sync="imagePreviewVisible"
      :title="previewImageData.caption || '图片预览'"
      width="80%"
      class="image-preview-dialog"
    >
      <div class="preview-container">
        <img :src="previewImageData.url" :alt="previewImageData.caption" />
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { getSpaceDetail, executeRetrieval } from '@/api/multimodalKB';

export default {
  name: 'MultimodalRetrievalTest',

  props: {
    spaceId: {
      type: String,
      default: ''
    }
  },

  data() {
    return {
      spaceName: '测试知识空间',
      connectionStatus: 'connected',

      // 查询输入
      queryText: '',
      queryImage: null,
      queryImageFile: null,

      // 检索配置
      retrievalMode: 'hybrid',
      retrievalModes: [
        {
          value: 'vector',
          label: '向量检索',
          icon: 'el-icon-cpu',
          description: '基于语义相似度'
        },
        {
          value: 'graph',
          label: '图谱检索',
          icon: 'el-icon-share',
          description: '基于知识关联'
        },
        {
          value: 'hybrid',
          label: '混合检索',
          icon: 'el-icon-s-operation',
          description: '综合两者优势'
        }
      ],
      hybridWeight: 60,
      topK: 10,
      similarityThreshold: 0.5,
      graphDepth: 2,
      contentTypes: ['text', 'image', 'table', 'formula'],

      // 检索状态
      searching: false,
      searchExecuted: false,
      searchTime: 0,

      // 检索结果
      searchResults: [],
      expandedResults: [],
      entityCount: 0,
      relationCount: 0,

      // 图片预览
      imagePreviewVisible: false,
      previewImageData: {}
    }
  },

  computed: {
    canSearch() {
      return this.queryText.trim() || this.queryImage
    }
  },

  created() {
    if (this.$route.params.spaceId) {
      this.loadSpaceInfo(this.$route.params.spaceId)
    }
  },

  methods: {
    goBack() {
      this.$router.go(-1)
    },

    async loadSpaceInfo(spaceId) {
      try {
        const res = await getSpaceDetail(spaceId);
        // 适配后端 Result 响应格式: { code: "S000", data: {...} }
        const resData = res.data;
        if (resData && (resData.code === 'S000' || resData.success !== false)) {
          const space = resData.data || resData;
          this.spaceName = space.display_name || space.name || spaceId;
        } else {
          this.spaceName = spaceId;
        }
      } catch (error) {
        console.error('加载空间信息失败:', error);
        this.spaceName = spaceId;
      }
    },

    handleImageUpload(file) {
      const reader = new FileReader()
      reader.onload = (e) => {
        this.queryImage = e.target.result
        this.queryImageFile = file
      }
      reader.readAsDataURL(file)
      return false
    },

    removeImage() {
      this.queryImage = null
      this.queryImageFile = null
    },

    async executeSearch() {
      if (!this.canSearch) return

      this.searching = true
      this.searchExecuted = true
      const startTime = Date.now()

      try {
        const spaceId = this.$route.params.spaceId;
        const res = await executeRetrieval(spaceId, {
          query: this.queryText,
          query_image: this.queryImage,
          mode: this.retrievalMode,
          top_k: this.topK,
          similarity_threshold: this.similarityThreshold,
          hybrid_weight: this.hybridWeight / 100,
          graph_depth: this.graphDepth,
          content_types: this.contentTypes
        });

        // 适配后端 Result 响应格式: { code: "S000", data: {...} }
        const resData = res.data;
        if (resData && (resData.code === 'S000' || resData.success !== false)) {
          const data = resData.data || resData;
          const rawResults = data.results || data.items || data || [];
          const resultList = Array.isArray(rawResults) ? rawResults : [];

          this.searchResults = resultList.map(item => ({
            id: item.id || item.chunk_id,
            docName: item.doc_name || item.document_name || '未知文档',
            chunkIndex: item.chunk_index || item.chunk_id || 0,
            pageNumber: item.page_number || item.page,
            contentTypes: item.content_types || this.inferContentTypes(item),
            vectorScore: item.vector_score || item.similarity,
            graphScore: item.graph_score,
            finalScore: item.final_score || item.score || item.similarity,
            textContent: item.text_content || item.content || item.text,
            images: item.images || [],
            tables: item.tables || [],
            formulas: item.formulas || [],
            graphContext: item.graph_context || {
              entities: item.entities || [],
              relations: item.relations || []
            }
          }));

          // 统计实体和关系数量
          const allEntities = new Set();
          const allRelations = new Set();
          this.searchResults.forEach(r => {
            if (r.graphContext) {
              r.graphContext.entities.forEach(e => allEntities.add(e.id || e.name));
              r.graphContext.relations.forEach(rel => allRelations.add(rel.id));
            }
          });
          this.entityCount = allEntities.size;
          this.relationCount = allRelations.size;

          // 默认展开第一个结果
          if (this.searchResults.length > 0) {
            this.expandedResults = [this.searchResults[0].id];
          }
        } else {
          this.searchResults = [];
          if (resData?.message) {
            this.$message.warning(resData.message);
          }
        }
        this.searchTime = Date.now() - startTime;
      } catch (error) {
        console.error('检索失败:', error);
        this.$message.error('检索失败：' + (error.message || '未知错误'));
        this.searchResults = [];
      } finally {
        this.searching = false
      }
    },

    inferContentTypes(item) {
      const types = [];
      if (item.text_content || item.text || item.content) types.push('text');
      if (item.images && item.images.length) types.push('image');
      if (item.tables && item.tables.length) types.push('table');
      if (item.formulas && item.formulas.length) types.push('formula');
      return types.length ? types : ['text'];
    },

    // 保留 mockSearch 作为后备
    async mockSearch() {
      // 模拟检索延迟
      await new Promise(resolve => setTimeout(resolve, 800))

      // 模拟检索结果
      this.searchResults = [
        {
          id: '1',
          docName: '人工智能技术白皮书.pdf',
          chunkIndex: 12,
          pageNumber: 15,
          contentTypes: ['text', 'image'],
          vectorScore: 0.92,
          graphScore: 0.85,
          finalScore: 0.89,
          textContent: '深度学习是机器学习的一个分支，它使用多层神经网络来学习数据的层次化表示。通过反向传播算法，网络能够自动学习特征表示，从而在图像识别、自然语言处理等任务上取得突破性进展。',
          images: [
            { url: 'https://via.placeholder.com/300x200?text=Neural+Network', caption: '神经网络架构图' }
          ],
          graphContext: {
            entities: [
              { id: 'e1', name: '深度学习', type: '技术' },
              { id: 'e2', name: '神经网络', type: '模型' },
              { id: 'e3', name: '反向传播', type: '算法' }
            ],
            relations: [
              { id: 'r1', source: '深度学习', type: '使用', target: '神经网络' },
              { id: 'r2', source: '神经网络', type: '训练方法', target: '反向传播' }
            ]
          }
        },
        {
          id: '2',
          docName: '机器学习算法手册.pdf',
          chunkIndex: 8,
          pageNumber: 42,
          contentTypes: ['text', 'table', 'formula'],
          vectorScore: 0.88,
          graphScore: 0.78,
          finalScore: 0.84,
          textContent: '卷积神经网络（CNN）是一类专门用于处理具有网格结构数据的神经网络，如图像。其核心思想是通过卷积操作提取局部特征，并通过池化操作降低特征维度。',
          tables: [
            {
              caption: 'CNN 典型结构对比',
              html: '<table><tr><th>网络</th><th>层数</th><th>参数量</th></tr><tr><td>LeNet</td><td>5</td><td>60K</td></tr><tr><td>VGG16</td><td>16</td><td>138M</td></tr></table>'
            }
          ],
          formulas: [
            { latex: 'y = f(W * x + b)', description: '卷积层前向传播公式' }
          ],
          graphContext: {
            entities: [
              { id: 'e4', name: 'CNN', type: '模型' },
              { id: 'e5', name: '卷积操作', type: '算法' },
              { id: 'e6', name: '图像处理', type: '应用' }
            ],
            relations: [
              { id: 'r3', source: 'CNN', type: '核心操作', target: '卷积操作' },
              { id: 'r4', source: 'CNN', type: '应用于', target: '图像处理' }
            ]
          }
        },
        {
          id: '3',
          docName: '数据科学实践指南.pdf',
          chunkIndex: 25,
          pageNumber: 78,
          contentTypes: ['text', 'image'],
          vectorScore: 0.82,
          graphScore: 0.75,
          finalScore: 0.79,
          textContent: '特征工程是机器学习中至关重要的环节，好的特征可以大大简化模型的复杂度并提升性能。常见的特征工程方法包括归一化、标准化、特征选择和特征组合等。',
          images: [
            { url: 'https://via.placeholder.com/300x200?text=Feature+Engineering', caption: '特征工程流程图' }
          ],
          graphContext: {
            entities: [
              { id: 'e7', name: '特征工程', type: '技术' },
              { id: 'e8', name: '归一化', type: '方法' }
            ],
            relations: [
              { id: 'r5', source: '特征工程', type: '包含', target: '归一化' }
            ]
          }
        }
      ]

      // 统计实体和关系数量
      const allEntities = new Set()
      const allRelations = new Set()
      this.searchResults.forEach(r => {
        if (r.graphContext) {
          r.graphContext.entities.forEach(e => allEntities.add(e.id))
          r.graphContext.relations.forEach(rel => allRelations.add(rel.id))
        }
      })
      this.entityCount = allEntities.size
      this.relationCount = allRelations.size

      // 默认展开第一个结果
      if (this.searchResults.length > 0) {
        this.expandedResults = [this.searchResults[0].id]
      }
    },

    toggleResult(id) {
      const index = this.expandedResults.indexOf(id)
      if (index > -1) {
        this.expandedResults.splice(index, 1)
      } else {
        this.expandedResults.push(id)
      }
    },

    highlightText(text) {
      if (!this.queryText) return text
      const keywords = this.queryText.split(/\s+/).filter(k => k.length > 1)
      let result = text
      keywords.forEach(keyword => {
        const regex = new RegExp(`(${keyword})`, 'gi')
        result = result.replace(regex, '<mark>$1</mark>')
      })
      return result
    },

    getContentTypeTag(type) {
      const tags = {
        text: '',
        image: 'success',
        table: 'warning',
        formula: 'danger'
      }
      return tags[type] || ''
    },

    getContentTypeLabel(type) {
      const labels = {
        text: '文本',
        image: '图片',
        table: '表格',
        formula: '公式'
      }
      return labels[type] || type
    },

    getEntityTypeTag(type) {
      const tags = {
        '技术': 'primary',
        '模型': 'success',
        '算法': 'warning',
        '应用': 'info',
        '方法': ''
      }
      return tags[type] || ''
    },

    getScoreColor(score) {
      if (score >= 0.8) return '#67c23a'
      if (score >= 0.6) return '#e6a23c'
      return '#f56c6c'
    },

    previewImage(img) {
      this.previewImageData = img
      this.imagePreviewVisible = true
    },

    viewDocument(result) {
      this.$message.info('查看文档：' + result.docName)
    },

    copyContent(result) {
      const content = result.textContent || ''
      navigator.clipboard.writeText(content).then(() => {
        this.$message.success('内容已复制到剪贴板')
      })
    },

    exploreGraph(result) {
      this.$message.info('探索知识图谱...')
    }
  }
}
</script>

<style lang="scss" scoped>
.multimodal-retrieval-test {
  min-height: 100vh;
  background: linear-gradient(135deg, #f5f7fa 0%, #e4e9f2 100%);
  padding: 24px;

  // 页面头部
  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 24px;
    padding: 16px 24px;
    background: #fff;
    border-radius: 16px;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);

    .header-left {
      display: flex;
      align-items: center;
      gap: 16px;

      .back-btn {
        border: none;
        background: #f5f7fa;
        color: #606266;

        &:hover {
          background: #e8eaed;
          color: #3b82f6;
        }
      }

      .header-info {
        .page-title {
          font-size: 20px;
          font-weight: 600;
          color: #1f2937;
          margin: 0 0 4px 0;
        }

        .space-name {
          font-size: 13px;
          color: #909399;
        }
      }
    }
  }

  // 主体内容
  .main-content {
    display: flex;
    gap: 24px;
    height: calc(100vh - 140px);
  }

  // 左侧查询面板
  .query-panel {
    width: 380px;
    flex-shrink: 0;
    display: flex;
    flex-direction: column;
    gap: 16px;

    .panel-card {
      background: #fff;
      border-radius: 16px;
      box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
      overflow: hidden;

      .card-header {
        padding: 16px 20px;
        border-bottom: 1px solid #f0f2f5;
        background: linear-gradient(135deg, #fafbfc 0%, #f5f7fa 100%);

        .card-title {
          font-size: 15px;
          font-weight: 600;
          color: #1f2937;
          display: flex;
          align-items: center;
          gap: 8px;

          i {
            color: #3b82f6;
          }
        }
      }

      .card-body {
        padding: 20px;
      }
    }

    // 查询输入
    .query-input-card {
      .input-section {
        margin-bottom: 20px;

        &:last-child {
          margin-bottom: 0;
        }

        .input-label {
          display: block;
          font-size: 13px;
          font-weight: 500;
          color: #374151;
          margin-bottom: 8px;

          .label-hint {
            font-weight: 400;
            color: #909399;
          }
        }

        .query-textarea {
          ::v-deep .el-textarea__inner {
            border-radius: 12px;
            border-color: #e5e7eb;
            resize: none;

            &:focus {
              border-color: #3b82f6;
              box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
            }
          }
        }

        .image-uploader {
          ::v-deep .el-upload {
            width: 100%;
          }

          ::v-deep .el-upload-dragger {
            width: 100%;
            height: auto;
            min-height: 120px;
            border-radius: 12px;
            border-color: #e5e7eb;
            background: #fafbfc;

            &:hover {
              border-color: #3b82f6;
            }
          }

          .upload-placeholder {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            padding: 24px;
            color: #909399;

            i {
              font-size: 32px;
              margin-bottom: 8px;
            }

            span {
              font-size: 13px;
            }
          }

          .uploaded-image {
            position: relative;
            padding: 12px;

            img {
              max-width: 100%;
              max-height: 150px;
              border-radius: 8px;
            }

            .image-actions {
              position: absolute;
              top: 8px;
              right: 8px;
            }
          }
        }
      }
    }

    // 配置面板
    .config-card {
      flex: 1;
      overflow-y: auto;

      .config-section {
        margin-bottom: 20px;

        &:last-child {
          margin-bottom: 0;
        }

        .config-label {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 13px;
          font-weight: 500;
          color: #374151;
          margin-bottom: 10px;

          i {
            color: #909399;
            cursor: help;
          }
        }

        // 检索模式选择器
        .mode-selector {
          display: flex;
          flex-direction: column;
          gap: 8px;

          .mode-item {
            display: flex;
            align-items: center;
            gap: 12px;
            padding: 12px 16px;
            border: 2px solid #e5e7eb;
            border-radius: 12px;
            cursor: pointer;
            transition: all 0.2s;

            &:hover {
              border-color: #93c5fd;
              background: #f0f7ff;
            }

            &.active {
              border-color: #3b82f6;
              background: linear-gradient(135deg, #eff6ff 0%, #f0f7ff 100%);

              i {
                color: #3b82f6;
              }

              .mode-name {
                color: #3b82f6;
              }
            }

            i {
              font-size: 20px;
              color: #909399;
            }

            .mode-name {
              font-size: 14px;
              font-weight: 500;
              color: #374151;
            }

            .mode-desc {
              font-size: 12px;
              color: #909399;
              margin-left: auto;
            }
          }
        }

        // 权重滑块
        .weight-slider {
          display: flex;
          align-items: center;
          gap: 12px;

          .weight-label {
            font-size: 12px;
            color: #909399;
            white-space: nowrap;
          }

          .el-slider {
            flex: 1;
          }
        }

        .weight-values {
          display: flex;
          justify-content: space-between;
          margin-top: 4px;
          font-size: 12px;
          color: #3b82f6;
          font-weight: 500;
        }
      }
    }

    // 搜索按钮
    .search-btn {
      width: 100%;
      height: 48px;
      border-radius: 12px;
      font-size: 15px;
      font-weight: 500;
      background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
      border: none;
      box-shadow: 0 4px 16px rgba(59, 130, 246, 0.3);
      transition: all 0.3s;

      &:hover:not(:disabled) {
        transform: translateY(-2px);
        box-shadow: 0 6px 20px rgba(59, 130, 246, 0.4);
      }

      &:disabled {
        opacity: 0.6;
      }
    }
  }

  // 右侧结果面板
  .result-panel {
    flex: 1;
    display: flex;
    flex-direction: column;
    background: #fff;
    border-radius: 16px;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
    overflow: hidden;

    // 结果统计
    .result-stats {
      display: flex;
      gap: 24px;
      padding: 20px 24px;
      background: linear-gradient(135deg, #fafbfc 0%, #f5f7fa 100%);
      border-bottom: 1px solid #f0f2f5;

      .stat-item {
        display: flex;
        flex-direction: column;
        align-items: center;

        .stat-value {
          font-size: 24px;
          font-weight: 700;
          background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .stat-label {
          font-size: 12px;
          color: #909399;
          margin-top: 4px;
        }
      }
    }

    // 结果列表
    .result-list {
      flex: 1;
      overflow-y: auto;
      padding: 16px;

      .empty-result {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        height: 300px;
        color: #909399;

        i {
          font-size: 48px;
          margin-bottom: 16px;
        }

        p {
          font-size: 16px;
          color: #606266;
          margin: 0 0 8px 0;
        }

        span {
          font-size: 13px;
        }
      }

      .result-item {
        margin-bottom: 12px;
        border: 1px solid #e5e7eb;
        border-radius: 12px;
        overflow: hidden;
        transition: all 0.2s;

        &:hover {
          border-color: #93c5fd;
          box-shadow: 0 2px 8px rgba(59, 130, 246, 0.1);
        }

        &.expanded {
          border-color: #3b82f6;
        }

        .result-header {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 16px;
          cursor: pointer;
          background: #fafbfc;

          .result-rank {
            width: 32px;
            height: 32px;
            display: flex;
            align-items: center;
            justify-content: center;
            background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
            color: #fff;
            font-size: 14px;
            font-weight: 600;
            border-radius: 8px;
          }

          .result-info {
            flex: 1;
            min-width: 0;

            .result-title {
              display: flex;
              align-items: center;
              gap: 8px;
              flex-wrap: wrap;

              .doc-name {
                font-size: 14px;
                font-weight: 500;
                color: #1f2937;
              }
            }

            .result-meta {
              display: flex;
              gap: 12px;
              margin-top: 4px;
              font-size: 12px;
              color: #909399;
            }
          }

          .result-scores {
            display: flex;
            flex-direction: column;
            gap: 6px;
            min-width: 140px;

            .score-item {
              display: flex;
              align-items: center;
              gap: 8px;

              .score-label {
                font-size: 11px;
                color: #909399;
                width: 28px;
              }

              .el-progress {
                flex: 1;
              }

              .score-value {
                font-size: 12px;
                font-weight: 500;
                color: #606266;
                width: 40px;
                text-align: right;

                &.final {
                  font-size: 14px;
                  font-weight: 600;
                  background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
                  -webkit-background-clip: text;
                  -webkit-text-fill-color: transparent;
                }
              }
            }
          }

          > i {
            color: #909399;
            transition: transform 0.2s;
          }
        }

        .result-content {
          padding: 16px;
          border-top: 1px solid #f0f2f5;
          background: #fff;

          .content-section {
            margin-bottom: 20px;

            &:last-child {
              margin-bottom: 0;
            }

            .section-title {
              display: flex;
              align-items: center;
              gap: 8px;
              font-size: 13px;
              font-weight: 500;
              color: #374151;
              margin-bottom: 12px;

              i {
                color: #3b82f6;
              }
            }

            .text-content {
              font-size: 14px;
              line-height: 1.7;
              color: #4b5563;
              padding: 12px 16px;
              background: #f9fafb;
              border-radius: 8px;

              ::v-deep mark {
                background: linear-gradient(135deg, #fef08a 0%, #fde047 100%);
                padding: 0 2px;
                border-radius: 2px;
              }
            }

            .image-gallery {
              display: flex;
              gap: 12px;
              flex-wrap: wrap;

              .image-item {
                cursor: pointer;
                transition: transform 0.2s;

                &:hover {
                  transform: scale(1.02);
                }

                img {
                  max-width: 200px;
                  max-height: 150px;
                  border-radius: 8px;
                  border: 1px solid #e5e7eb;
                }

                .image-caption {
                  display: block;
                  font-size: 12px;
                  color: #909399;
                  text-align: center;
                  margin-top: 4px;
                }
              }
            }

            .table-container {
              margin-bottom: 12px;

              .table-caption {
                font-size: 13px;
                color: #606266;
                margin-bottom: 8px;
              }

              .table-content {
                overflow-x: auto;

                ::v-deep table {
                  width: 100%;
                  border-collapse: collapse;
                  font-size: 13px;

                  th, td {
                    padding: 8px 12px;
                    border: 1px solid #e5e7eb;
                    text-align: left;
                  }

                  th {
                    background: #f5f7fa;
                    font-weight: 500;
                    color: #374151;
                  }

                  td {
                    color: #4b5563;
                  }
                }
              }
            }

            .formula-list {
              display: flex;
              flex-direction: column;
              gap: 8px;

              .formula-item {
                padding: 12px 16px;
                background: #f9fafb;
                border-radius: 8px;
                border-left: 3px solid #8b5cf6;

                .formula-latex {
                  font-family: 'Courier New', monospace;
                  font-size: 14px;
                  color: #1f2937;
                }

                .formula-desc {
                  display: block;
                  font-size: 12px;
                  color: #909399;
                  margin-top: 4px;
                }
              }
            }

            .graph-context {
              .entity-list {
                display: flex;
                flex-wrap: wrap;
                gap: 8px;
                margin-bottom: 12px;

                .entity-item {
                  display: flex;
                  align-items: center;
                  gap: 6px;
                  padding: 6px 10px;
                  background: #f5f7fa;
                  border-radius: 6px;

                  .entity-name {
                    font-size: 13px;
                    color: #374151;
                  }
                }
              }

              .relation-list {
                display: flex;
                flex-direction: column;
                gap: 6px;

                .relation-item {
                  display: flex;
                  align-items: center;
                  gap: 8px;
                  font-size: 13px;

                  .relation-source, .relation-target {
                    color: #3b82f6;
                    font-weight: 500;
                  }

                  .relation-type {
                    padding: 2px 8px;
                    background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
                    border-radius: 4px;
                    font-size: 12px;
                    color: #92400e;
                  }
                }
              }
            }
          }

          .result-actions {
            display: flex;
            gap: 8px;
            margin-top: 16px;
            padding-top: 16px;
            border-top: 1px solid #f0f2f5;
          }
        }
      }
    }

    // 占位提示
    .result-placeholder {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 40px;
      color: #909399;

      .placeholder-icon {
        width: 80px;
        height: 80px;
        display: flex;
        align-items: center;
        justify-content: center;
        background: linear-gradient(135deg, #eff6ff 0%, #f5f3ff 100%);
        border-radius: 50%;
        margin-bottom: 24px;

        i {
          font-size: 36px;
          background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
      }

      h3 {
        font-size: 18px;
        font-weight: 600;
        color: #374151;
        margin: 0 0 8px 0;
      }

      p {
        font-size: 14px;
        color: #6b7280;
        margin: 0 0 24px 0;
      }

      .feature-hints {
        display: flex;
        flex-direction: column;
        gap: 12px;

        .hint-item {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 12px 20px;
          background: #f9fafb;
          border-radius: 10px;

          i {
            font-size: 18px;
            color: #3b82f6;
          }

          span {
            font-size: 13px;
            color: #4b5563;
          }
        }
      }
    }
  }

  // 展开动画
  .expand-enter-active, .expand-leave-active {
    transition: all 0.3s ease;
    max-height: 1000px;
    opacity: 1;
  }

  .expand-enter, .expand-leave-to {
    max-height: 0;
    opacity: 0;
    padding-top: 0;
    padding-bottom: 0;
  }

  // 图片预览对话框
  .image-preview-dialog {
    ::v-deep .el-dialog {
      border-radius: 16px;
    }

    .preview-container {
      text-align: center;

      img {
        max-width: 100%;
        max-height: 70vh;
        border-radius: 8px;
      }
    }
  }
}
</style>
