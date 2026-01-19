<template>
  <div class="agent-dashboard" v-loading="loading">
    <!-- 概览统计 -->
    <div class="stats-overview">
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon">
            <i class="el-icon-chat-dot-round"></i>
          </div>
          <div class="stat-content">
            <div class="stat-label">总对话数</div>
            <div class="stat-value">{{ stats.totalConversations }}</div>
            <div class="stat-change" :class="{ positive: stats.conversationGrowth > 0 }">
              <i :class="stats.conversationGrowth > 0 ? 'el-icon-top' : 'el-icon-bottom'"></i>
              {{ Math.abs(stats.conversationGrowth) }}% 较上周
            </div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon">
            <i class="el-icon-user"></i>
          </div>
          <div class="stat-content">
            <div class="stat-label">活跃用户</div>
            <div class="stat-value">{{ stats.activeUsers }}</div>
            <div class="stat-change" :class="{ positive: stats.userGrowth > 0 }">
              <i :class="stats.userGrowth > 0 ? 'el-icon-top' : 'el-icon-bottom'"></i>
              {{ Math.abs(stats.userGrowth) }}% 较上周
            </div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon">
            <i class="el-icon-thumb-up"></i>
          </div>
          <div class="stat-content">
            <div class="stat-label">满意度</div>
            <div class="stat-value">{{ stats.satisfaction }}%</div>
            <div class="stat-change" :class="{ positive: stats.satisfactionChange > 0 }">
              <i :class="stats.satisfactionChange > 0 ? 'el-icon-top' : 'el-icon-bottom'"></i>
              {{ Math.abs(stats.satisfactionChange) }}% 较上周
            </div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon">
            <i class="el-icon-time"></i>
          </div>
          <div class="stat-content">
            <div class="stat-label">平均响应时间</div>
            <div class="stat-value">{{ stats.avgResponseTime }}s</div>
            <div class="stat-change" :class="{ positive: stats.responseTimeChange < 0 }">
              <i :class="stats.responseTimeChange < 0 ? 'el-icon-bottom' : 'el-icon-top'"></i>
              {{ Math.abs(stats.responseTimeChange) }}% 较上周
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 图表区域 -->
    <div class="charts-section">
      <div class="chart-row">
        <!-- 对话趋势图 -->
        <div class="chart-card">
          <div class="chart-header">
            <h3>对话趋势</h3>
            <el-radio-group v-model="conversationPeriod" size="small">
              <el-radio-button label="7d">7天</el-radio-button>
              <el-radio-button label="30d">30天</el-radio-button>
              <el-radio-button label="90d">90天</el-radio-button>
            </el-radio-group>
          </div>
          <div class="chart-content">
            <div ref="conversationChart" class="chart"></div>
          </div>
        </div>

        <!-- 用户分布 -->
        <div class="chart-card">
          <div class="chart-header">
            <h3>用户类型分布</h3>
          </div>
          <div class="chart-content">
            <div ref="userTypeChart" class="chart"></div>
          </div>
        </div>
      </div>

      <div class="chart-row">
        <!-- 反馈统计 -->
        <div class="chart-card">
          <div class="chart-header">
            <h3>用户反馈统计</h3>
          </div>
          <div class="chart-content">
            <div ref="feedbackChart" class="chart"></div>
          </div>
        </div>

        <!-- 热门问题 -->
        <div class="chart-card">
          <div class="chart-header">
            <h3>热门问题</h3>
          </div>
          <div class="chart-content">
            <div class="popular-questions">
              <div
                v-for="(question, index) in popularQuestions"
                :key="index"
                class="question-item"
              >
                <div class="question-rank">{{ index + 1 }}</div>
                <div class="question-content">
                  <div class="question-text">{{ question.text }}</div>
                  <div class="question-count">{{ question.count }} 次询问</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 最近活动 -->
    <div class="recent-activity">
      <div class="activity-card">
        <div class="activity-header">
          <h3>最近活动</h3>
          <el-button type="text" size="small" @click="refreshActivity">
            <i class="el-icon-refresh"></i> 刷新
          </el-button>
        </div>
        <div class="activity-list">
          <div
            v-for="(activity, index) in recentActivities"
            :key="index"
            class="activity-item"
          >
            <div class="activity-avatar">
              <i :class="activity.icon" :style="{ color: activity.color }"></i>
            </div>
            <div class="activity-content">
              <div class="activity-text">{{ activity.text }}</div>
              <div class="activity-time">{{ formatTime(activity.time) }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import * as echarts from 'echarts'

export default {
  name: 'AgentDashboard',

  props: {
    agent: {
      type: Object,
      required: true
    }
  },

  data() {
    return {
      loading: false,
      conversationPeriod: '7d',
      stats: {
        totalConversations: 0,
        conversationGrowth: 0,
        activeUsers: 0,
        userGrowth: 0,
        satisfaction: 0,
        satisfactionChange: 0,
        avgResponseTime: 0,
        responseTimeChange: 0
      },
      popularQuestions: [],
      recentActivities: []
    }
  },

  computed: {
    agentId() {
      return this.agent?.id
    }
  },

  mounted() {
    this.loadDashboardData()
    this.initCharts()
  },

  beforeDestroy() {
    this.destroyCharts()
  },

  watch: {
    conversationPeriod() {
      this.updateConversationChart()
    },

    'agent.id'(newId, oldId) {
      if (newId && newId !== oldId) {
        this.loadDashboardData()
      }
    }
  },

  methods: {
    async loadDashboardData() {
      if (!this.agentId) return

      this.loading = true
      try {
        // 加载统计数据
        await this.loadStatistics()
        // 加载会话记录
        await this.loadChatRecords()
      } catch (error) {
        console.error('加载仪表盘数据失败:', error)
        this.$message.error('加载数据失败')
      } finally {
        this.loading = false
      }
    },

    async loadStatistics() {
      try {
        const { getAgentStatistics } = await import('@shared/api/Agent')

        // 计算日期范围
        const endDate = new Date()
        const startDate = new Date()
        startDate.setDate(endDate.getDate() - 30) // 最近30天

        const params = {
          start_date: startDate.toISOString().split('T')[0],
          end_date: endDate.toISOString().split('T')[0]
        }

        const response = await getAgentStatistics(this.agentId, params)

        if (response.data.success) {
          const data = response.data.data
          this.stats = {
            totalConversations: data.total_conversations || 0,
            conversationGrowth: data.conversation_growth || 0,
            activeUsers: data.active_users || 0,
            userGrowth: data.user_growth || 0,
            satisfaction: data.satisfaction || 0,
            satisfactionChange: data.satisfaction_change || 0,
            avgResponseTime: data.avg_response_time || 0,
            responseTimeChange: data.response_time_change || 0
          }
        }
      } catch (error) {
        console.error('加载统计数据失败:', error)
        // 使用默认数据作为备选
        this.loadDefaultStats()
      }
    },

    async loadChatRecords() {
      try {
        const { getChatRecords } = await import('@shared/api/Agent')

        const response = await getChatRecords(this.agentId, { limit: 10 })

        if (response.data.success) {
          const records = response.data.data || []
          // 转换为活动数据格式
          this.recentActivities = records.map(record => ({
            icon: 'el-icon-chat-dot-round',
            color: '#3b82f6',
            text: `用户发起对话: ${record.title || '无标题'}`,
            time: new Date(record.created_at)
          }))
        }
      } catch (error) {
        console.error('加载对话记录失败:', error)
        // 使用默认数据作为备选
        this.loadDefaultActivities()
      }
    },

    loadDefaultStats() {
      this.stats = {
        totalConversations: this.agent.user_count || 0,
        conversationGrowth: 0,
        activeUsers: Math.floor((this.agent.user_count || 0) * 0.6),
        userGrowth: 0,
        satisfaction: 85,
        satisfactionChange: 0,
        avgResponseTime: 1.5,
        responseTimeChange: 0
      }
    },

    loadDefaultActivities() {
      this.recentActivities = [
        {
          icon: 'el-icon-setting',
          color: '#f59e0b',
          text: '智能体配置已更新',
          time: new Date(this.agent.updated_at || Date.now())
        },
        {
          icon: 'el-icon-plus',
          color: '#10b981',
          text: '智能体创建',
          time: new Date(this.agent.created_at || Date.now())
        }
      ]
    },

    initCharts() {
      this.$nextTick(() => {
        this.initConversationChart()
        this.initUserTypeChart()
        this.initFeedbackChart()
      })
    },

    initConversationChart() {
      const chart = echarts.init(this.$refs.conversationChart)

      const option = {
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            type: 'cross'
          }
        },
        legend: {
          data: ['对话数', '用户数'],
          top: 10
        },
        xAxis: {
          type: 'category',
          data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
        },
        yAxis: [
          {
            type: 'value',
            name: '对话数',
            position: 'left'
          },
          {
            type: 'value',
            name: '用户数',
            position: 'right'
          }
        ],
        series: [
          {
            name: '对话数',
            type: 'line',
            data: [120, 132, 101, 134, 90, 230, 210],
            smooth: true,
            itemStyle: {
              color: '#3b82f6'
            }
          },
          {
            name: '用户数',
            type: 'bar',
            yAxisIndex: 1,
            data: [32, 42, 31, 44, 29, 58, 52],
            itemStyle: {
              color: '#10b981'
            }
          }
        ]
      }

      chart.setOption(option)
      this.conversationChart = chart
    },

    initUserTypeChart() {
      const chart = echarts.init(this.$refs.userTypeChart)

      const option = {
        tooltip: {
          trigger: 'item'
        },
        legend: {
          orient: 'vertical',
          left: 'left'
        },
        series: [
          {
            type: 'pie',
            radius: '50%',
            data: [
              { value: 335, name: '新用户' },
              { value: 310, name: '老用户' },
              { value: 234, name: '活跃用户' },
              { value: 135, name: '流失用户' }
            ],
            emphasis: {
              itemStyle: {
                shadowBlur: 10,
                shadowOffsetX: 0,
                shadowColor: 'rgba(0, 0, 0, 0.5)'
              }
            }
          }
        ]
      }

      chart.setOption(option)
      this.userTypeChart = chart
    },

    initFeedbackChart() {
      const chart = echarts.init(this.$refs.feedbackChart)

      const option = {
        tooltip: {
          trigger: 'item'
        },
        series: [
          {
            type: 'pie',
            radius: ['40%', '70%'],
            avoidLabelOverlap: false,
            label: {
              show: false,
              position: 'center'
            },
            emphasis: {
              label: {
                show: true,
                fontSize: '18',
                fontWeight: 'bold'
              }
            },
            labelLine: {
              show: false
            },
            data: [
              { value: 748, name: '满意', itemStyle: { color: '#10b981' } },
              { value: 158, name: '一般', itemStyle: { color: '#f59e0b' } },
              { value: 42, name: '不满意', itemStyle: { color: '#ef4444' } }
            ]
          }
        ]
      }

      chart.setOption(option)
      this.feedbackChart = chart
    },

    updateConversationChart() {
      if (this.conversationChart) {
        // 根据不同时间段更新数据
        let data, categories

        switch (this.conversationPeriod) {
          case '7d':
            categories = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
            data = [120, 132, 101, 134, 90, 230, 210]
            break
          case '30d':
            categories = Array.from({length: 30}, (_, i) => `${i + 1}日`)
            data = Array.from({length: 30}, () => Math.floor(Math.random() * 200) + 50)
            break
          case '90d':
            categories = Array.from({length: 90}, (_, i) => `${Math.floor(i/7) + 1}周`)
            data = Array.from({length: 90}, () => Math.floor(Math.random() * 300) + 100)
            break
        }

        this.conversationChart.setOption({
          xAxis: {
            data: categories
          },
          series: [
            {
              data: data
            }
          ]
        })
      }
    },

    destroyCharts() {
      if (this.conversationChart) {
        this.conversationChart.dispose()
      }
      if (this.userTypeChart) {
        this.userTypeChart.dispose()
      }
      if (this.feedbackChart) {
        this.feedbackChart.dispose()
      }
    },

    async refreshActivity() {
      try {
        await this.loadChatRecords()
        this.recentActivities.unshift({
          icon: 'el-icon-refresh',
          color: '#3b82f6',
          text: '数据已刷新',
          time: new Date()
        })

        if (this.recentActivities.length > 10) {
          this.recentActivities.pop()
        }

        this.$message.success('活动数据已刷新')
      } catch (error) {
        this.$message.error('刷新失败')
      }
    },

    formatTime(time) {
      const now = new Date()
      const diff = now - time
      const minutes = Math.floor(diff / (1000 * 60))
      const hours = Math.floor(diff / (1000 * 60 * 60))
      const days = Math.floor(diff / (1000 * 60 * 60 * 24))

      if (minutes < 1) return '刚刚'
      if (minutes < 60) return `${minutes}分钟前`
      if (hours < 24) return `${hours}小时前`
      if (days < 7) return `${days}天前`

      return time.toLocaleDateString('zh-CN')
    }
  }
}
</script>

<style scoped>
.agent-dashboard {
  padding: 24px;
  background: #f8fafc;
  min-height: calc(100vh - 64px);
}

.stats-overview {
  margin-bottom: 24px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
}

.stat-card {
  background: white;
  border-radius: 12px;
  padding: 24px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.stat-icon {
  width: 48px;
  height: 48px;
  background: linear-gradient(135deg, #3b82f6, #1d4ed8);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 20px;
}

.stat-content {
  flex: 1;
}

.stat-label {
  font-size: 14px;
  color: #6b7280;
  margin-bottom: 4px;
}

.stat-value {
  font-size: 24px;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 4px;
}

.stat-change {
  font-size: 12px;
  color: #ef4444;
  display: flex;
  align-items: center;
  gap: 2px;
}

.stat-change.positive {
  color: #10b981;
}

.charts-section {
  margin-bottom: 24px;
}

.chart-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-bottom: 20px;
}

.chart-card {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.chart-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #1f2937;
}

.chart-content {
  height: 300px;
}

.chart {
  width: 100%;
  height: 100%;
}

.popular-questions {
  height: 100%;
  overflow-y: auto;
}

.question-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 0;
  border-bottom: 1px solid #f3f4f6;
}

.question-item:last-child {
  border-bottom: none;
}

.question-rank {
  width: 24px;
  height: 24px;
  background: #3b82f6;
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 600;
  flex-shrink: 0;
}

.question-content {
  flex: 1;
}

.question-text {
  font-size: 14px;
  color: #1f2937;
  margin-bottom: 2px;
}

.question-count {
  font-size: 12px;
  color: #6b7280;
}

.recent-activity {
  margin-bottom: 24px;
}

.activity-card {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.activity-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.activity-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #1f2937;
}

.activity-list {
  max-height: 400px;
  overflow-y: auto;
}

.activity-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 0;
  border-bottom: 1px solid #f3f4f6;
}

.activity-item:last-child {
  border-bottom: none;
}

.activity-avatar {
  width: 36px;
  height: 36px;
  background: #f3f4f6;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  flex-shrink: 0;
}

.activity-content {
  flex: 1;
}

.activity-text {
  font-size: 14px;
  color: #1f2937;
  margin-bottom: 2px;
}

.activity-time {
  font-size: 12px;
  color: #6b7280;
}

/* 滚动条样式 */
.popular-questions::-webkit-scrollbar,
.activity-list::-webkit-scrollbar {
  width: 4px;
}

.popular-questions::-webkit-scrollbar-track,
.activity-list::-webkit-scrollbar-track {
  background: #f1f5f9;
}

.popular-questions::-webkit-scrollbar-thumb,
.activity-list::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 2px;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .chart-row {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .agent-dashboard {
    padding: 16px;
  }

  .stats-grid {
    grid-template-columns: 1fr;
  }

  .stat-card {
    padding: 16px;
  }

  .chart-card {
    padding: 16px;
  }

  .chart-content {
    height: 250px;
  }
}
</style>