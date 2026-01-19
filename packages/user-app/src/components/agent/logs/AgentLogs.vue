<template>
  <div class="agent-logs">
    <!-- 过滤器 -->
    <div class="logs-filter">
      <div class="filter-card">
        <div class="filter-row">
          <div class="filter-item">
            <el-select v-model="filters.level" placeholder="日志级别" clearable>
              <el-option label="全部" value="" />
              <el-option label="信息" value="info" />
              <el-option label="警告" value="warning" />
              <el-option label="错误" value="error" />
              <el-option label="调试" value="debug" />
            </el-select>
          </div>

          <div class="filter-item">
            <el-select v-model="filters.source" placeholder="日志来源" clearable>
              <el-option label="全部" value="" />
              <el-option label="用户对话" value="conversation" />
              <el-option label="系统配置" value="system" />
              <el-option label="模型调用" value="model" />
              <el-option label="知识库查询" value="knowledge" />
              <el-option label="工具调用" value="tool" />
            </el-select>
          </div>

          <div class="filter-item">
            <el-date-picker
              v-model="filters.dateRange"
              type="datetimerange"
              range-separator="至"
              start-placeholder="开始时间"
              end-placeholder="结束时间"
              format="yyyy-MM-dd HH:mm:ss"
              value-format="yyyy-MM-dd HH:mm:ss"
            />
          </div>

          <div class="filter-item">
            <el-input
              v-model="filters.keyword"
              placeholder="搜索关键词..."
              clearable
            >
              <i slot="prefix" class="el-input__icon el-icon-search"></i>
            </el-input>
          </div>

          <div class="filter-actions">
            <el-button type="primary" @click="searchLogs" :loading="loading">
              查询
            </el-button>
            <el-button @click="resetFilters">重置</el-button>
            <el-button @click="exportLogs">导出</el-button>
            <el-button @click="refreshLogs" icon="el-icon-refresh">刷新</el-button>
          </div>
        </div>
      </div>
    </div>

    <!-- 日志统计 -->
    <div class="logs-stats">
      <div class="stats-grid">
        <div class="stat-item">
          <div class="stat-icon info">
            <i class="el-icon-info"></i>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ logStats.info }}</div>
            <div class="stat-label">信息</div>
          </div>
        </div>

        <div class="stat-item">
          <div class="stat-icon warning">
            <i class="el-icon-warning"></i>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ logStats.warning }}</div>
            <div class="stat-label">警告</div>
          </div>
        </div>

        <div class="stat-item">
          <div class="stat-icon error">
            <i class="el-icon-close"></i>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ logStats.error }}</div>
            <div class="stat-label">错误</div>
          </div>
        </div>

        <div class="stat-item">
          <div class="stat-icon debug">
            <i class="el-icon-view"></i>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ logStats.debug }}</div>
            <div class="stat-label">调试</div>
          </div>
        </div>
      </div>
    </div>

    <!-- 日志列表 -->
    <div class="logs-content">
      <div class="logs-card">
        <div class="logs-header">
          <h3>日志记录</h3>
          <div class="header-actions">
            <el-switch
              v-model="autoRefresh"
              active-text="自动刷新"
              @change="toggleAutoRefresh"
            />
            <el-button
              type="text"
              :class="{ active: showDetails }"
              @click="showDetails = !showDetails"
            >
              {{ showDetails ? '简洁视图' : '详细视图' }}
            </el-button>
          </div>
        </div>

        <div class="logs-list" ref="logsList">
          <div
            v-for="(log, index) in displayLogs"
            :key="index"
            class="log-item"
            :class="[log.level, { expanded: expandedLogs.includes(index) }]"
            @click="toggleLogExpansion(index)"
          >
            <div class="log-header">
              <div class="log-indicator" :class="log.level"></div>
              <div class="log-time">{{ formatTime(log.timestamp) }}</div>
              <div class="log-level" :class="log.level">{{ getLevelText(log.level) }}</div>
              <div class="log-source">{{ getSourceText(log.source) }}</div>
              <div class="log-message">{{ log.message }}</div>
              <div class="log-expand">
                <i
                  class="el-icon-arrow-down"
                  :class="{ expanded: expandedLogs.includes(index) }"
                ></i>
              </div>
            </div>

            <div v-if="expandedLogs.includes(index)" class="log-details">
              <div v-if="log.userId" class="detail-item">
                <span class="detail-label">用户ID:</span>
                <span class="detail-value">{{ log.userId }}</span>
              </div>

              <div v-if="log.conversationId" class="detail-item">
                <span class="detail-label">对话ID:</span>
                <span class="detail-value">{{ log.conversationId }}</span>
              </div>

              <div v-if="log.requestId" class="detail-item">
                <span class="detail-label">请求ID:</span>
                <span class="detail-value">{{ log.requestId }}</span>
              </div>

              <div v-if="log.duration" class="detail-item">
                <span class="detail-label">耗时:</span>
                <span class="detail-value">{{ log.duration }}ms</span>
              </div>

              <div v-if="log.stackTrace" class="detail-item">
                <span class="detail-label">错误堆栈:</span>
                <pre class="detail-stack">{{ log.stackTrace }}</pre>
              </div>

              <div v-if="log.metadata" class="detail-item">
                <span class="detail-label">元数据:</span>
                <pre class="detail-metadata">{{ JSON.stringify(log.metadata, null, 2) }}</pre>
              </div>

              <div class="detail-actions">
                <el-button size="mini" type="text" @click.stop="copyLog(log)">
                  复制日志
                </el-button>
                <el-button
                  v-if="log.conversationId"
                  size="mini"
                  type="text"
                  @click.stop="viewConversation(log.conversationId)"
                >
                  查看对话
                </el-button>
                <el-button
                  v-if="log.level === 'error'"
                  size="mini"
                  type="text"
                  @click.stop="reportError(log)"
                >
                  报告错误
                </el-button>
              </div>
            </div>
          </div>

          <!-- 加载更多 -->
          <div v-if="hasMore" class="load-more">
            <el-button @click="loadMore" :loading="loadingMore">
              加载更多
            </el-button>
          </div>

          <!-- 空状态 -->
          <div v-if="!loading && displayLogs.length === 0" class="empty-state">
            <div class="empty-icon">
              <i class="el-icon-document"></i>
            </div>
            <div class="empty-text">
              <h3>暂无日志记录</h3>
              <p>当前筛选条件下没有找到相关的日志记录</p>
            </div>
          </div>
        </div>

        <!-- 加载状态 -->
        <div v-if="loading" class="loading-state">
          <el-loading text="正在加载日志..." />
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'AgentLogs',

  props: {
    agentId: {
      type: String,
      required: true
    }
  },

  data() {
    return {
      loading: false,
      loadingMore: false,
      autoRefresh: false,
      autoRefreshTimer: null,
      showDetails: false,
      expandedLogs: [],
      hasMore: true,
      currentPage: 1,
      pageSize: 50,

      filters: {
        level: '',
        source: '',
        dateRange: [],
        keyword: ''
      },

      logStats: {
        info: 1245,
        warning: 89,
        error: 12,
        debug: 567
      },

      logs: [],
      displayLogs: []
    }
  },

  mounted() {
    this.loadLogs()
    this.generateMockLogs()
  },

  beforeDestroy() {
    this.clearAutoRefresh()
  },

  methods: {
    async loadLogs() {
      this.loading = true
      try {
        // 模拟API调用
        await new Promise(resolve => setTimeout(resolve, 1000))

        this.generateMockLogs()
        this.applyFilters()
      } catch (error) {
        this.$message.error('加载日志失败')
        console.error('加载日志失败:', error)
      } finally {
        this.loading = false
      }
    },

    generateMockLogs() {
      const levels = ['info', 'warning', 'error', 'debug']
      const sources = ['conversation', 'system', 'model', 'knowledge', 'tool']
      const messages = [
        '用户开始新对话',
        '模型响应生成完成',
        '知识库查询执行',
        '配置更新成功',
        '用户反馈提交',
        '错误: 模型调用超时',
        '警告: 内存使用率过高',
        '调试: 请求参数验证',
        '工具调用执行',
        '对话历史保存'
      ]

      this.logs = Array.from({ length: 200 }, (_, i) => {
        const level = levels[Math.floor(Math.random() * levels.length)]
        const source = sources[Math.floor(Math.random() * sources.length)]
        const message = messages[Math.floor(Math.random() * messages.length)]

        return {
          id: i + 1,
          timestamp: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000),
          level,
          source,
          message,
          userId: Math.random() > 0.3 ? `user_${Math.floor(Math.random() * 1000)}` : null,
          conversationId: Math.random() > 0.5 ? `conv_${Math.floor(Math.random() * 1000)}` : null,
          requestId: `req_${Math.floor(Math.random() * 10000)}`,
          duration: Math.floor(Math.random() * 5000),
          stackTrace: level === 'error' && Math.random() > 0.5 ?
            `Error: Sample error\n    at function1 (file1.js:10:5)\n    at function2 (file2.js:20:10)` : null,
          metadata: Math.random() > 0.7 ? {
            userAgent: 'Mozilla/5.0...',
            ip: '192.168.1.1',
            version: '1.0.0'
          } : null
        }
      })
    },

    applyFilters() {
      let filtered = [...this.logs]

      // 级别过滤
      if (this.filters.level) {
        filtered = filtered.filter(log => log.level === this.filters.level)
      }

      // 来源过滤
      if (this.filters.source) {
        filtered = filtered.filter(log => log.source === this.filters.source)
      }

      // 时间过滤
      if (this.filters.dateRange && this.filters.dateRange.length === 2) {
        const [start, end] = this.filters.dateRange
        filtered = filtered.filter(log => {
          const logTime = new Date(log.timestamp)
          return logTime >= new Date(start) && logTime <= new Date(end)
        })
      }

      // 关键词过滤
      if (this.filters.keyword) {
        const keyword = this.filters.keyword.toLowerCase()
        filtered = filtered.filter(log =>
          log.message.toLowerCase().includes(keyword) ||
          (log.userId && log.userId.toLowerCase().includes(keyword)) ||
          (log.conversationId && log.conversationId.toLowerCase().includes(keyword))
        )
      }

      // 按时间倒序排列
      filtered.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))

      this.displayLogs = filtered.slice(0, this.currentPage * this.pageSize)
      this.hasMore = filtered.length > this.displayLogs.length
    },

    searchLogs() {
      this.currentPage = 1
      this.expandedLogs = []
      this.applyFilters()
    },

    resetFilters() {
      this.filters = {
        level: '',
        source: '',
        dateRange: [],
        keyword: ''
      }
      this.searchLogs()
    },

    refreshLogs() {
      this.loadLogs()
    },

    loadMore() {
      this.loadingMore = true
      setTimeout(() => {
        this.currentPage++
        this.applyFilters()
        this.loadingMore = false
      }, 500)
    },

    toggleAutoRefresh(enabled) {
      if (enabled) {
        this.autoRefreshTimer = setInterval(() => {
          this.refreshLogs()
        }, 10000) // 每10秒刷新
      } else {
        this.clearAutoRefresh()
      }
    },

    clearAutoRefresh() {
      if (this.autoRefreshTimer) {
        clearInterval(this.autoRefreshTimer)
        this.autoRefreshTimer = null
      }
    },

    toggleLogExpansion(index) {
      const expandedIndex = this.expandedLogs.indexOf(index)
      if (expandedIndex > -1) {
        this.expandedLogs.splice(expandedIndex, 1)
      } else {
        this.expandedLogs.push(index)
      }
    },

    getLevelText(level) {
      const texts = {
        info: '信息',
        warning: '警告',
        error: '错误',
        debug: '调试'
      }
      return texts[level] || level
    },

    getSourceText(source) {
      const texts = {
        conversation: '用户对话',
        system: '系统配置',
        model: '模型调用',
        knowledge: '知识库查询',
        tool: '工具调用'
      }
      return texts[source] || source
    },

    formatTime(timestamp) {
      return new Date(timestamp).toLocaleString('zh-CN')
    },

    async copyLog(log) {
      const logText = JSON.stringify(log, null, 2)
      try {
        await navigator.clipboard.writeText(logText)
        this.$message.success('日志已复制到剪贴板')
      } catch (error) {
        this.$message.error('复制失败')
      }
    },

    viewConversation(conversationId) {
      this.$message.info(`查看对话: ${conversationId}`)
      // 这里可以跳转到对话详情页
    },

    reportError(log) {
      this.$message.info(`报告错误: ${log.id}`)
      // 这里可以打开错误报告对话框
    },

    exportLogs() {
      // 导出当前显示的日志
      const csv = this.convertToCSV(this.displayLogs)
      this.downloadCSV(csv, `agent-logs-${this.agentId}.csv`)
    },

    convertToCSV(logs) {
      const headers = ['时间', '级别', '来源', '消息', '用户ID', '对话ID', '请求ID', '耗时']
      const rows = logs.map(log => [
        this.formatTime(log.timestamp),
        this.getLevelText(log.level),
        this.getSourceText(log.source),
        log.message,
        log.userId || '',
        log.conversationId || '',
        log.requestId || '',
        log.duration ? `${log.duration}ms` : ''
      ])

      return [headers, ...rows].map(row =>
        row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')
      ).join('\n')
    },

    downloadCSV(csv, filename) {
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
      const link = document.createElement('a')
      link.href = URL.createObjectURL(blob)
      link.download = filename
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      this.$message.success('日志已导出')
    }
  }
}
</script>

<style scoped>
.agent-logs {
  padding: 24px;
  background: #f8fafc;
  min-height: calc(100vh - 64px);
}

.logs-filter {
  margin-bottom: 20px;
}

.filter-card {
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.filter-row {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}

.filter-item {
  min-width: 200px;
}

.filter-actions {
  display: flex;
  gap: 8px;
  margin-left: auto;
}

.logs-stats {
  margin-bottom: 20px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}

.stat-item {
  background: white;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 20px;
}

.stat-icon.info {
  background: #3b82f6;
}

.stat-icon.warning {
  background: #f59e0b;
}

.stat-icon.error {
  background: #ef4444;
}

.stat-icon.debug {
  background: #8b5cf6;
}

.stat-content {
  flex: 1;
}

.stat-value {
  font-size: 24px;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  color: #6b7280;
}

.logs-content {
  margin-bottom: 24px;
}

.logs-card {
  background: white;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.logs-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid #f3f4f6;
}

.logs-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #1f2937;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 16px;
}

.header-actions .el-button.active {
  color: #3b82f6;
}

.logs-list {
  max-height: 600px;
  overflow-y: auto;
}

.log-item {
  border-bottom: 1px solid #f3f4f6;
  cursor: pointer;
  transition: all 0.3s ease;
}

.log-item:hover {
  background: #f9fafb;
}

.log-item:last-child {
  border-bottom: none;
}

.log-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 24px;
}

.log-indicator {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}

.log-indicator.info {
  background: #3b82f6;
}

.log-indicator.warning {
  background: #f59e0b;
}

.log-indicator.error {
  background: #ef4444;
}

.log-indicator.debug {
  background: #8b5cf6;
}

.log-time {
  min-width: 160px;
  font-size: 12px;
  color: #6b7280;
  font-family: monospace;
}

.log-level {
  min-width: 60px;
  font-size: 12px;
  font-weight: 500;
  padding: 2px 8px;
  border-radius: 12px;
}

.log-level.info {
  background: #dbeafe;
  color: #1e40af;
}

.log-level.warning {
  background: #fef3c7;
  color: #92400e;
}

.log-level.error {
  background: #fee2e2;
  color: #dc2626;
}

.log-level.debug {
  background: #ede9fe;
  color: #7c3aed;
}

.log-source {
  min-width: 100px;
  font-size: 12px;
  color: #6b7280;
  background: #f3f4f6;
  padding: 2px 8px;
  border-radius: 4px;
}

.log-message {
  flex: 1;
  font-size: 14px;
  color: #1f2937;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.log-expand {
  color: #9ca3af;
  transition: transform 0.3s ease;
}

.log-expand i.expanded {
  transform: rotate(180deg);
}

.log-details {
  padding: 16px 24px;
  background: #f9fafb;
  border-top: 1px solid #e5e7eb;
}

.detail-item {
  display: flex;
  margin-bottom: 8px;
  font-size: 14px;
}

.detail-label {
  min-width: 80px;
  color: #6b7280;
  font-weight: 500;
}

.detail-value {
  color: #1f2937;
  font-family: monospace;
}

.detail-stack,
.detail-metadata {
  background: #f3f4f6;
  padding: 8px;
  border-radius: 4px;
  font-size: 12px;
  color: #374151;
  margin-top: 4px;
  overflow-x: auto;
}

.detail-actions {
  margin-top: 12px;
  display: flex;
  gap: 8px;
}

.load-more {
  padding: 20px;
  text-align: center;
}

.empty-state {
  padding: 60px 20px;
  text-align: center;
}

.empty-icon {
  font-size: 48px;
  color: #d1d5db;
  margin-bottom: 16px;
}

.empty-text h3 {
  margin: 0 0 8px 0;
  font-size: 16px;
  font-weight: 500;
  color: #374151;
}

.empty-text p {
  margin: 0;
  font-size: 14px;
  color: #6b7280;
}

.loading-state {
  padding: 40px;
}

/* 滚动条样式 */
.logs-list::-webkit-scrollbar {
  width: 6px;
}

.logs-list::-webkit-scrollbar-track {
  background: #f1f5f9;
}

.logs-list::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 3px;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .filter-row {
    flex-direction: column;
    align-items: stretch;
  }

  .filter-actions {
    margin-left: 0;
    margin-top: 16px;
  }
}

@media (max-width: 768px) {
  .agent-logs {
    padding: 16px;
  }

  .stats-grid {
    grid-template-columns: 1fr;
  }

  .log-header {
    flex-wrap: wrap;
    gap: 8px;
    padding: 12px 16px;
  }

  .log-time {
    min-width: auto;
  }

  .log-level {
    min-width: auto;
  }

  .log-source {
    min-width: auto;
  }

  .logs-header {
    flex-direction: column;
    gap: 12px;
    align-items: stretch;
  }

  .header-actions {
    justify-content: space-between;
  }
}
</style>