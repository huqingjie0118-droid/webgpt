<template>
  <div class="filter-panel">
    <div class="filter-header">
      <h3>检索筛选</h3>
      <el-button type="text" @click="resetFilters">重置</el-button>
    </div>
    
    <div class="filter-content">
      <!-- 检索结果排序 -->
      <div class="filter-group">
        <div class="filter-title">结果排序</div>
        <el-radio-group
          v-model="localFilterOptions.sortBy"
          @change="handleFilterChange"
          class="filter-radio-group"
        >
          <el-radio label="score">相似度</el-radio>
          <el-radio label="time">时间</el-radio>
        </el-radio-group>
      </div>

      <!-- 相似度阈值 -->
      <div class="filter-group" v-if="localFilterOptions.searchType === 'similarity'">
        <div class="filter-title">相似度阈值</div>
        <div class="score-threshold-container">
          <el-slider
            v-model="localFilterOptions.scoreThreshold"
            :min="0"
            :max="1"
            :step="0.1"
            @change="handleFilterChange"
            show-input
            :show-input-controls="false"
          />
          <div class="threshold-help">只显示相似度高于此值的结果</div>
        </div>
      </div>

 
    </div>
  </div>
</template>

<script>
export default {
  name: 'FilterPanel',
  props: {
    filterOptions: {
      type: Object,
      default: () => ({
        sortBy: 'score',
        scoreThreshold: 0.3,
        docTypes: [],
        secrecyLevels: [],
        dateRange: [],
        searchType: 'similarity'
      })
    }
  },
  data() {
    return {
      localFilterOptions: {
        sortBy: 'score',
        scoreThreshold: 0.3,
        docTypes: [],
        secrecyLevels: [],
        dateRange: [],
        searchType: 'similarity',
        ...this.filterOptions
      },
      docTypes: [
        { value: 'PDF', label: 'PDF文档' },
        { value: 'WORD', label: 'Word文档' },
        { value: 'EXCEL', label: 'Excel文档' },
        { value: 'POWERPOINT', label: 'PowerPoint' },
        { value: 'TEXT', label: '文本文件' },
        { value: 'MARKDOWN', label: 'Markdown' }
      ],
      secrecyLevels: [
        { value: 'public', label: '公开' },
        { value: 'internal', label: '内部' },
        { value: 'confidential', label: '机密' },
        { value: 'secret', label: '秘密' },
        { value: 'top_secret', label: '绝密' }
      ]
    };
  },
  watch: {
    filterOptions: {
      handler(newVal) {
        this.localFilterOptions = { ...newVal };
      },
      deep: true
    }
  },
  methods: {
    handleFilterChange() {
      this.$emit('filter-change', { ...this.localFilterOptions });
    },
    
    resetFilters() {
      this.localFilterOptions = {
        sortBy: 'score',
        scoreThreshold: 0.3,
        docTypes: [],
        secrecyLevels: [],
        dateRange: [],
        searchType: this.localFilterOptions.searchType
      };
      this.handleFilterChange();
    }
  }
};
</script>

<style lang="scss" scoped>
.filter-panel {
  border: 1px solid #e4e7ed;
  border-radius: 6px;
  background-color: #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  
  .filter-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 15px;
    border-bottom: 1px solid #ebeef5;
    
    h3 {
      margin: 0;
      font-size: 16px;
      font-weight: 600;
    }
  }
  
  .filter-content {
    padding: 15px;
    
    .filter-group {
      margin-bottom: 20px;
      
      &:last-child {
        margin-bottom: 0;
      }
      
      .filter-title {
        font-size: 14px;
        font-weight: 500;
        margin-bottom: 10px;
        color: #606266;
      }
      
      .filter-checkbox-group {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }

      .filter-radio-group {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }

      .filter-checkbox {
        margin-right: 0;
      }

      .score-threshold-container {
        .el-slider {
          margin-bottom: 10px;
        }

        .threshold-help {
          font-size: 12px;
          color: #909399;
          line-height: 1.4;
        }
      }
    }
  }
}
</style>