<template>
  <div class="langgraph-manage">
    <!-- 页面头部 -->
    <div class="page-header">
      <h2>LangGraph工作流管理</h2>
      <el-button
        type="primary"
        icon="el-icon-plus"
        @click="createNewGraph"
      >
        创建工作流
      </el-button>
    </div>

    <!-- 搜索和筛选 -->
    <div class="search-bar">
      <el-input
        v-model="searchKeyword"
        placeholder="搜索工作流名称"
        prefix-icon="el-icon-search"
        clearable
        @input="handleSearch"
        style="width: 300px; margin-right: 12px;"
      ></el-input>

      <el-select
        v-model="filterOwner"
        placeholder="所有者"
        clearable
        @change="handleSearch"
        style="width: 200px;"
      >
        <el-option label="全部" value=""></el-option>
        <el-option label="我的" :value="currentUser"></el-option>
      </el-select>
    </div>

    <!-- 工作流列表 -->
    <div class="graph-list">
      <el-table
        v-loading="loading"
        :data="filteredGraphList"
        stripe
        style="width: 100%"
      >
        <el-table-column prop="graph_name" label="工作流名称" min-width="200">
          <template slot-scope="scope">
            <div class="graph-name">
              <i class="el-icon-s-operation"></i>
              {{ scope.row.graph_name }}
            </div>
          </template>
        </el-table-column>

        <el-table-column prop="description" label="描述" min-width="250">
          <template slot-scope="scope">
            <span class="description">{{ scope.row.description || '-' }}</span>
          </template>
        </el-table-column>

        <el-table-column prop="nodes" label="节点数" width="100" align="center">
          <template slot-scope="scope">
            <el-tag size="small">{{ getNodeCount(scope.row) }}</el-tag>
          </template>
        </el-table-column>

        <el-table-column prop="owner" label="所有者" width="120"></el-table-column>

        <el-table-column prop="updated_at" label="更新时间" width="180">
          <template slot-scope="scope">
            {{ formatDate(scope.row.updated_at) }}
          </template>
        </el-table-column>

        <el-table-column label="操作" width="280" fixed="right">
          <template slot-scope="scope">
            <el-button
              type="text"
              size="small"
              icon="el-icon-edit"
              @click="editGraph(scope.row)"
            >
              编辑
            </el-button>
            <el-button
              type="text"
              size="small"
              icon="el-icon-view"
              @click="viewGraph(scope.row)"
            >
              查看
            </el-button>
            <el-button
              type="text"
              size="small"
              icon="el-icon-video-play"
              @click="executeGraph(scope.row)"
            >
              执行
            </el-button>
            <el-button
              type="text"
              size="small"
              icon="el-icon-delete"
              style="color: #f56c6c;"
              @click="deleteGraph(scope.row)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <el-pagination
        v-if="total > pageSize"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page="currentPage"
        :page-sizes="[10, 20, 50, 100]"
        :page-size="pageSize"
        :total="total"
        layout="total, sizes, prev, pager, next, jumper"
        style="margin-top: 20px; text-align: right;"
      >
      </el-pagination>
    </div>

    <!-- 空状态 -->
    <div v-if="!loading && filteredGraphList.length === 0" class="empty-state">
      <i class="el-icon-document"></i>
      <p>暂无工作流</p>
      <el-button type="primary" @click="createNewGraph">创建第一个工作流</el-button>
    </div>
  </div>
</template>

<script>
import axios from 'axios';
import moment from 'moment';

export default {
  name: 'LangGraphManage',
  data() {
    return {
      loading: false,
      graphList: [],
      filteredGraphList: [],
      searchKeyword: '',
      filterOwner: '',
      currentPage: 1,
      pageSize: 20,
      total: 0,
      currentUser: '', // 从localStorage或vuex获取
    };
  },
  mounted() {
    this.currentUser = localStorage.getItem('username') || 'user1';
    this.fetchGraphList();
  },
  methods: {
    async fetchGraphList() {
      this.loading = true;
      try {
        // ✅ 获取 JWT token 用于身份认证
        const token = localStorage.getItem('token');

        const response = await axios.post('/api/langgraph/graph/list', {
          owner: this.filterOwner || undefined,
          page: this.currentPage,
          page_size: this.pageSize,
        }, {
          headers: {
            'Authorization': `Bearer ${token}` // ✅ 添加 JWT 认证
          }
        });

        if (response.data.success) {
          this.graphList = response.data.data.graphs || [];
          this.total = response.data.data.total || 0;
          this.handleSearch();
        } else {
          this.$message.error(response.data.err_msg || '获取工作流列表失败');
        }
      } catch (error) {
        console.error('获取工作流列表失败:', error);
        this.$message.error('获取工作流列表失败');
      } finally {
        this.loading = false;
      }
    },

    handleSearch() {
      let filtered = [...this.graphList];

      // 搜索过滤
      if (this.searchKeyword) {
        const keyword = this.searchKeyword.toLowerCase();
        filtered = filtered.filter((graph) =>
          graph.graph_name.toLowerCase().includes(keyword) ||
          (graph.description && graph.description.toLowerCase().includes(keyword))
        );
      }

      this.filteredGraphList = filtered;
    },

    handleSizeChange(val) {
      this.pageSize = val;
      this.fetchGraphList();
    },

    handleCurrentChange(val) {
      this.currentPage = val;
      this.fetchGraphList();
    },

    createNewGraph() {
      // 跳转到编辑器页面(创建模式)
      this.$router.push({
        path: '/langGraphEditor',
        query: { mode: 'create' },
      });
    },

    editGraph(graph) {
      // 跳转到编辑器页面(编辑模式)
      this.$router.push({
        path: '/langGraphEditor',
        query: {
          graphId: graph.id,
          mode: 'edit',
        },
      });
    },

    viewGraph(graph) {
      // 跳转到编辑器页面(只读模式)
      this.$router.push({
        path: '/langGraphEditor',
        query: {
          graphId: graph.id,
          mode: 'view',
        },
      });
    },

    executeGraph(graph) {
      // 跳转到编辑器页面(执行模式)
      this.$router.push({
        path: '/langGraphEditor',
        query: {
          graphId: graph.id,
          mode: 'execute',
        },
      });
    },

    deleteGraph(graph) {
      this.$confirm(
        `确定要删除工作流 "${graph.graph_name}" 吗？删除后无法恢复。`,
        '确认删除',
        {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning',
        }
      )
        .then(async () => {
          try {
            // ✅ 获取 JWT token 用于身份认证
            const token = localStorage.getItem('token');

            const response = await axios.post('/api/langgraph/graph/delete', {
              graph_id: graph.id,
            }, {
              headers: {
                'Authorization': `Bearer ${token}` // ✅ 添加 JWT 认证
              }
            });

            if (response.data.success) {
              this.$message.success('删除成功');
              this.fetchGraphList();
            } else {
              this.$message.error(response.data.err_msg || '删除失败');
            }
          } catch (error) {
            console.error('删除工作流失败:', error);
            this.$message.error('删除失败');
          }
        })
        .catch(() => {
          // 用户取消
        });
    },

    getNodeCount(graph) {
      return graph.nodes ? graph.nodes.length : 0;
    },

    formatDate(dateString) {
      if (!dateString) return '-';
      return moment(dateString).format('YYYY-MM-DD HH:mm:ss');
    },
  },
};
</script>

<style scoped lang="scss">
.langgraph-manage {
  padding: 20px;
  background-color: #f5f5f5;
  min-height: 100%;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;

  h2 {
    margin: 0;
    font-size: 24px;
    color: #303133;
  }
}

.search-bar {
  margin-bottom: 20px;
  padding: 16px;
  background-color: #fff;
  border-radius: 4px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.graph-list {
  background-color: #fff;
  padding: 16px;
  border-radius: 4px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.graph-name {
  display: flex;
  align-items: center;
  gap: 8px;

  i {
    color: #409eff;
  }
}

.description {
  color: #909399;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
}

.empty-state {
  text-align: center;
  padding: 80px 20px;
  background-color: #fff;
  border-radius: 4px;

  i {
    font-size: 80px;
    color: #dcdfe6;
    margin-bottom: 20px;
  }

  p {
    font-size: 16px;
    color: #909399;
    margin-bottom: 20px;
  }
}
</style>
