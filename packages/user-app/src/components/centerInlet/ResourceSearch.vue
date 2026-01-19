<template>
  <div class="resource-search">
    <!-- 面包屑导航 -->
    <div class="breadcrumb">
      <el-breadcrumb separator="/">
        <el-breadcrumb-item :to="{ path: '/' }">首页</el-breadcrumb-item>
        <el-breadcrumb-item>资源检索</el-breadcrumb-item>
      </el-breadcrumb>
    </div>
    
    <div class="resource-search-container">
      <!-- 搜索栏 -->
      <search-bar
        @search="handleSearch"
        @advanced-search="handleAdvancedSearch"
        v-model="searchQuery"
        :knowledge-bases="knowledgeSpaces"
      />
      
      <div class="main-content">
        <!-- 筛选面板 -->
        <filter-panel 
          :filter-options="filterOptions"
          @filter-change="handleFilterChange"
          class="filter-panel"
        />
        
        <div class="content-area">
          <!-- 知识检索结果列表 -->
          <resource-list
            :resources="searchResults"
            :loading="loading"
            :total="total"
            :current-page="currentPage"
            :page-size="pageSize"
            :search-type="searchSettings.searchType"
            :search-keyword="searchQuery"
            :show-pagination="false"
            @page-change="handlePageChange"
            @view-detail="handleViewDetail"
            v-if="!currentResource"
          />
          
          <!-- 资源详情 -->
          <resource-detail 
            :resource="currentResource"
            @back="handleBackToList"
            v-else
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import SearchBar from './ResourceSearch/SearchBar.vue';
import FilterPanel from './ResourceSearch/FilterPanel.vue';
import ResourceList from './ResourceSearch/ResourceList.vue';
import ResourceDetail from './ResourceSearch/ResourceDetail.vue';
import { mapState, mapActions } from 'vuex';

export default {
  name: 'ResourceSearch',
  components: {
    SearchBar,
    FilterPanel,
    ResourceList,
    ResourceDetail
  },
  data() {
    return {
      searchQuery: '',
      currentResource: null
    };
  },
  computed: {
    ...mapState('resourceSearch', [
      'searchResults',
      'loading',
      'total',
      'currentPage',
      'pageSize',
      'filterOptions',
      'searchSettings',
      'knowledgeSpaces'
    ])
  },
  created() {
    // 初始化数据
    this.initResourceSearch();
    // 获取知识库列表
    this.fetchKnowledgeSpaces();
  },
  methods: {
    ...mapActions('resourceSearch', [
      'initResourceSearch',
      'performKnowledgeSearch',
      'changePage',
      'updateFilterOptions',
      'updateSearchSettings',
      'fetchKnowledgeSpaces'
    ]),

    handleSearch(searchParams) {
      this.searchQuery = searchParams.query;
      // 更新搜索设置
      this.updateSearchSettings({
        searchType: searchParams.searchType,
        selectedKnowledgeBases: searchParams.selectedKnowledgeBases,
        topK: searchParams.topK,
        scoreThreshold: searchParams.scoreThreshold,
        resourceGrades: searchParams.resourceGrades
      });
      // 执行知识检索
      this.performKnowledgeSearch(searchParams);
    },
    
    handleAdvancedSearch(searchParams) {
      this.handleSearch(searchParams);
    },

    handleFilterChange(filters) {
      this.updateFilterOptions(filters);
      // 如果已经有检索查询，重新执行检索
      if (this.searchQuery) {
        const searchParams = {
          query: this.searchQuery,
          ...this.searchSettings,
          ...filters
        };
        this.performKnowledgeSearch(searchParams);
      }
    },
    
    handlePageChange(page) {
      this.changePage(page);
      // 重新执行检索
      const searchParams = {
        query: this.searchQuery,
        ...this.searchSettings,
        ...this.filterOptions
      };
      this.performKnowledgeSearch(searchParams);
    },
    
    handleViewDetail(resource) {
      this.currentResource = resource;
    },
    
    handleBackToList() {
      this.currentResource = null;
    }
  }
};
</script>

<style lang="scss" scoped>
.resource-search {
  height: 100%;
  display: flex;
  flex-direction: column;
  
  .breadcrumb {
    padding: 10px 20px;
    background-color: #f5f5f5;
  }
  
  .resource-search-container {
    flex: 1;
    display: flex;
    flex-direction: column;
    padding: 20px;
    box-sizing: border-box;
  }
  
  .main-content {
    flex: 1;
    display: flex;
    gap: 20px;
    margin-top: 20px;
  }
  
  .filter-panel {
    width: 250px;
    flex-shrink: 0;
  }
  
  .content-area {
    flex: 1;
    min-width: 0;
  }
}

// 响应式设计
@media (max-width: 768px) {
  .resource-search {
    .main-content {
      flex-direction: column;
    }
    
    .filter-panel {
      width: 100%;
    }
  }
}
</style>