<template>
  <div class="knowledge-base-selector">
    <el-select
      v-model="selectedValues"
      placeholder="请选择知识库"
      :multiple="multiple"
      :clearable="true"
      style="width: 100%"
      @change="handleChange"
      :loading="loading"
    >
      <el-option
        v-for="kb in displayKnowledgeBases"
        :key="kb.name"
        :label="kb.display_name || kb.name"
        :value="kb.name"
      >
        <div class="kb-option" :class="{ 'is-auto': kb.name === 'Auto' }">
          <span class="kb-name">{{ kb.display_name || kb.name }}</span>
          <span class="kb-desc" v-if="kb.desc">{{ kb.desc }}</span>
          <el-tag
            size="mini"
            :type="kb.name === 'Auto' ? 'primary' : getSecrecyTagType(kb.secrecy)"
            class="kb-secrecy"
          >
            {{ kb.name === 'Auto' ? '推荐' : getSecrecyLabel(kb.secrecy) }}
          </el-tag>
        </div>
      </el-option>
    </el-select>

    <!-- 已选择的知识库展示 -->
    <div v-if="selectedValues.length > 0" class="selected-knowledge-bases">
      <div class="selected-header">已选择的知识库:</div>
      <div class="selected-list">
        <el-tag
          v-for="kbName in selectedValues"
          :key="kbName"
          closable
          @close="removeKnowledgeBase(kbName)"
          class="selected-tag"
        >
          {{ getKnowledgeBaseDisplayName(kbName) }}
        </el-tag>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'KnowledgeBaseSelector',
  props: {
    value: {
      type: [String, Array],
      default: () => []
    },
    knowledgeBases: {
      type: Array,
      default: () => []
    },
    multiple: {
      type: Boolean,
      default: false
    },
    loading: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      selectedValues: this.multiple ? (Array.isArray(this.value) ? this.value : []) : this.value
    };
  },
  computed: {
    // 在知识库列表前添加 Auto 选项
    displayKnowledgeBases() {
      const autoOption = {
        name: 'Auto',
        display_name: 'Auto（自动选择）',
        desc: '根据问题内容自动匹配最合适的知识库',
        secrecy: 'public'
      };
      return [autoOption, ...this.knowledgeBases];
    }
  },
  watch: {
    value(newVal) {
      this.selectedValues = this.multiple ? (Array.isArray(newVal) ? newVal : []) : newVal;
    }
  },
  methods: {
    handleChange(value) {
      // Auto 模式与其他知识库互斥逻辑
      if (this.multiple && Array.isArray(value)) {
        // 如果清空了所有选择
        if (value.length === 0) {
          this.selectedValues = [];
          this.$emit('input', []);
          this.$emit('change', []);
          return;
        }

        // 获取最后一次选择的值（用户刚刚点击的那个选项）
        const lastSelected = value[value.length - 1];

        if (lastSelected === 'Auto') {
          // 如果选择了 Auto，移除其他所有选择，只保留 Auto
          console.log('[KnowledgeBaseSelector] 选择了 Auto 模式，清除其他知识库选择');
          this.selectedValues = ['Auto'];
          this.$emit('input', ['Auto']);
          this.$emit('change', ['Auto']);
          return;
        } else if (value.includes('Auto')) {
          // 如果选择了其他知识库，且列表中有 Auto，则移除 Auto
          console.log('[KnowledgeBaseSelector] 选择了具体知识库，移除 Auto 模式');
          const filteredValue = value.filter(item => item !== 'Auto');
          this.selectedValues = filteredValue;
          this.$emit('input', filteredValue);
          this.$emit('change', filteredValue);
          return;
        }
      }

      // 默认处理（单选或没有互斥逻辑）
      this.selectedValues = value;
      this.$emit('input', value);
      this.$emit('change', value);
    },

    removeKnowledgeBase(kbName) {
      if (this.multiple) {
        const index = this.selectedValues.indexOf(kbName);
        if (index > -1) {
          const newValues = [...this.selectedValues];
          newValues.splice(index, 1);

          // 如果移除的是最后一个知识库（变为空），不需要特殊处理
          // 因为资源检索场景可能允许空选择
          this.handleChange(newValues);
        }
      } else {
        this.selectedValues = '';
        this.handleChange('');
      }
    },

    getKnowledgeBaseDisplayName(kbName) {
      // 先在扩展列表中查找（包含 Auto 选项）
      const kb = this.displayKnowledgeBases.find(item => item.name === kbName);
      return kb ? (kb.display_name || kb.name) : kbName;
    },

    getSecrecyLabel(secrecy) {
      const secrecyMap = {
        'public': '公开',
        'internal': '内部',
        'confidential': '机密',
        'secret': '秘密',
        'top_secret': '绝密'
      };
      return secrecyMap[secrecy] || '未知';
    },

    getSecrecyTagType(secrecy) {
      const typeMap = {
        'public': 'success',
        'internal': 'info',
        'confidential': 'warning',
        'secret': 'danger',
        'top_secret': 'danger'
      };
      return typeMap[secrecy] || 'info';
    }
  }
};
</script>

<style lang="scss" scoped>
.knowledge-base-selector {
  .kb-option {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 2px 0;

    .kb-name {
      font-weight: 500;
      color: #303133;
    }

    .kb-desc {
      flex: 1;
      margin-left: 8px;
      color: #909399;
      font-size: 12px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .kb-secrecy {
      margin-left: 8px;
    }

    // Auto 选项的特殊样式
    &.is-auto {
      .kb-name {
        color: #409eff;
        font-weight: 600;
      }
      .kb-desc {
        color: #79bbff;
        font-style: italic;
      }
    }
  }

  .selected-knowledge-bases {
    margin-top: 12px;

    .selected-header {
      font-size: 12px;
      color: #606266;
      margin-bottom: 6px;
    }

    .selected-list {
      .selected-tag {
        margin-right: 8px;
        margin-bottom: 6px;
      }
    }
  }
}

// 响应式设计
@media (max-width: 768px) {
  .knowledge-base-selector {
    .kb-option {
      flex-direction: column;
      align-items: flex-start;

      .kb-desc {
        margin-left: 0;
        margin-top: 4px;
      }

      .kb-secrecy {
        margin-left: 0;
        margin-top: 4px;
      }
    }
  }
}
</style>