<template>
  <div class="search-bar">
    <div class="search-input-container">
      <el-input
        v-model="localValue"
        placeholder="请输入要检索的知识内容..."
        @keyup.enter.native="performSearch"
        size="medium"
        clearable
      >
        <el-button
          slot="append"
          icon="el-icon-search"
          @click="performSearch"
          class="search-btn"
        ></el-button>
      </el-input>

      <el-button
        type="primary"
        @click="toggleAdvancedSearch"
        class="advanced-search-btn"
      >
        <i :class="showAdvancedSearch ? 'el-icon-arrow-up' : 'el-icon-arrow-down'"></i>
        {{ showAdvancedSearch ? '收起设置' : '检索设置' }}
      </el-button>
    </div>
    
    <!-- 知识检索设置面板 -->
    <div v-show="showAdvancedSearch" class="advanced-search-panel">
      <el-form
        :model="searchSettings"
        label-width="120px"
        class="advanced-search-form"
      >
        <el-form-item label="检索类型">
          <el-radio-group v-model="searchSettings.searchType">
            <el-radio label="similarity">相似度检索</el-radio>
            <el-radio label="title">标题检索</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="知识库选择">
          <knowledge-base-selector
            v-model="searchSettings.selectedKnowledgeBases"
            :knowledge-bases="knowledgeBases"
            multiple
            @change="onKnowledgeBaseChange"
          />
        </el-form-item>

        <el-form-item label="返回结果数量">
          <el-input-number
            v-model="searchSettings.topK"
            :min="1"
            :max="100"
            size="small"
            style="width: 120px"
          ></el-input-number>
          <span class="help-text">（默认25条）</span>
        </el-form-item>

        <el-form-item label="相似度阈值" v-if="searchSettings.searchType === 'similarity'">
          <el-slider
            v-model="searchSettings.scoreThreshold"
            :min="0"
            :max="1"
            :step="0.1"
            show-input
            style="width: 300px"
          ></el-slider>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="applySearchSettings">应用设置</el-button>
          <el-button @click="resetSearchSettings">重置</el-button>
          <el-button @click="showAdvancedSearch = false">取消</el-button>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<script>
import KnowledgeBaseSelector from './KnowledgeBaseSelector.vue';
import { mapState, mapActions } from 'vuex';

export default {
  name: 'SearchBar',
  components: {
    KnowledgeBaseSelector
  },
  props: {
    value: {
      type: String,
      default: ''
    },
    knowledgeBases: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      localValue: this.value,
      showAdvancedSearch: true, // 默认展开
      searchSettings: {
        searchType: 'similarity', // similarity | title
        selectedKnowledgeBases: [],
        topK: 25,
        scoreThreshold: 0.3,
        resourceGrades: []
      },
      secrecyLevels: [
        { label: '公开', value: 'public' },
        { label: '内部', value: 'internal' },
        { label: '机密', value: 'confidential' },
        { label: '秘密', value: 'secret' },
        { label: '绝密', value: 'top_secret' }
      ]
    };
  },
  mounted() {
    // 加载用户允许的资源等级
    this.loadUserResourceGrades();
    // 加载缓存的搜索设置
    this.loadCachedSettings();
  },
  watch: {
    value(newVal) {
      this.localValue = newVal;
    },
    localValue(newVal) {
      this.$emit('input', newVal);
    },
    searchSettings: {
      handler() {
        // 当设置变化时保存到缓存
        this.saveSettingsToCache();
      },
      deep: true
    }
  },
  methods: {
    performSearch() {
      if (!this.localValue.trim()) {
        this.$message.warning('请输入检索关键词');
        return;
      }

      if (this.searchSettings.selectedKnowledgeBases.length === 0) {
        this.$message.warning('请选择至少一个知识库');
        return;
      }

      // 保存到缓存
      this.saveSettingsToCache();

      const searchParams = {
        query: this.localValue.trim(),
        ...this.searchSettings
      };

      this.$emit('search', searchParams);
    },

    toggleAdvancedSearch() {
      this.showAdvancedSearch = !this.showAdvancedSearch;
    },

    applySearchSettings() {
      // 保存设置到缓存
      this.saveSettingsToCache();
      this.performSearch();
      this.showAdvancedSearch = false;
    },

    resetSearchSettings() {
      this.searchSettings = {
        searchType: 'similarity',
        selectedKnowledgeBases: [],
        topK: 25,
        scoreThreshold: 0.3,
        resourceGrades: []
      };
    },

    onKnowledgeBaseChange(selectedBases) {
      this.searchSettings.selectedKnowledgeBases = selectedBases;
    },

    loadUserResourceGrades() {
      try {
        const userAllowResourceGrades = JSON.parse(
          localStorage.getItem('userAllowResourceGradesChat') || '[]'
        );
        if (Array.isArray(userAllowResourceGrades) && userAllowResourceGrades.length > 0) {
          this.searchSettings.resourceGrades = userAllowResourceGrades;
        }
      } catch (error) {
        console.warn('加载用户资源等级失败:', error);
        this.searchSettings.resourceGrades = [];
      }
    },

    // 加载缓存的搜索设置
    loadCachedSettings() {
      try {
        const cachedSettings = JSON.parse(
          localStorage.getItem('resourceSearchSettings') || '{}'
        );
        const cachedQuery = localStorage.getItem('resourceSearchQuery') || '';

        if (Object.keys(cachedSettings).length > 0) {
          this.searchSettings = {
            ...this.searchSettings,
            ...cachedSettings
          };
        }

        if (cachedQuery) {
          this.localValue = cachedQuery;
          this.$emit('input', cachedQuery);
        }
      } catch (error) {
        console.warn('加载缓存设置失败:', error);
      }
    },

    // 保存搜索设置到缓存
    saveSettingsToCache() {
      try {
        localStorage.setItem('resourceSearchSettings', JSON.stringify(this.searchSettings));
        localStorage.setItem('resourceSearchQuery', this.localValue);
      } catch (error) {
        console.warn('保存设置到缓存失败:', error);
      }
    }
  }
};
</script>

<style lang="scss" scoped>
.search-bar {
  .search-input-container {
    display: flex;
    gap: 10px;
    align-items: center;

    .el-input {
      flex: 1;
    }

    .search-btn {
      flex-shrink: 0;
      min-width: 120px;
      border-color: transparent;
      background-color: #2972ff;
      color: #fff;
      border-top: 0;
      border-bottom: 0;
      transition: all 0.3s ease;

      i {
        margin-right: 4px;
        transition: transform 0.3s ease;
      }

      &:hover {
        background-color: #5a9fd4;
      }
    }

    .advanced-search-btn {
      flex-shrink: 0;
      min-width: 120px;
      transition: all 0.3s ease;

      i {
        margin-right: 4px;
        transition: transform 0.3s ease;
      }

      &:hover {
        background-color: #5a9fd4;
      }
    }
  }

  .advanced-search-panel {
    margin-top: 20px;
    padding: 20px;
    border: 1px solid #e4e7ed;
    border-radius: 6px;
    background-color: #fafafa;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);

    .advanced-search-form {
      .el-form-item {
        margin-bottom: 18px;

        .help-text {
          margin-left: 10px;
          color: #909399;
          font-size: 12px;
        }
      }

      .el-radio-group {
        .el-radio {
          margin-right: 20px;
        }
      }
    }
  }
}

@media (max-width: 768px) {
  .search-bar {
    .search-input-container {
      flex-direction: column;

      .advanced-search-btn {
        width: 100%;
      }
    }

    .advanced-search-panel {
      .advanced-search-form {
        .el-form-item {
          .el-slider {
            width: 100% !important;
          }
        }
      }
    }
  }
}
</style>