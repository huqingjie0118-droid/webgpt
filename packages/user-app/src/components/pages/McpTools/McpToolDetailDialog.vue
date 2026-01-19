<template>
  <el-dialog
    :visible="visible"
    title="MCP 服务详情"
    width="720px"
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <div v-loading="loading">
      <div class="detail-header">
        <div class="detail-header__left">
          <div class="detail-avatar" :style="avatarStyle">
            <img v-if="detail.icon" :src="detail.icon" alt="icon" />
            <span v-else>{{ fallbackInitial }}</span>
          </div>
          <div>
            <div class="detail-name" :title="detail.name">
              {{ detail.name || '未命名MCP' }}
            </div>
            <el-tag v-if="detail.isQuickMenu" size="mini" type="success">
              快捷菜单
            </el-tag>
          </div>
        </div>
        <el-button
          v-if="detail.type === 'system' && detail.connectable === false"
          type="primary"
          plain
          size="mini"
          :loading="checking"
          @click="handleReconnect"
        >
          重新检测连接
        </el-button>
      </div>

      <el-descriptions :column="2" border size="small">
        <el-descriptions-item label="服务地址" :span="2">
          <a :href="detail.url" target="_blank" rel="noopener" v-if="detail.url">
            {{ detail.url }}
          </a>
          <span v-else>-</span>
        </el-descriptions-item>
        <el-descriptions-item label="供应商">
          {{ detail.providerName || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="供应商链接">
          <a
            v-if="detail.providerUrl"
            :href="detail.providerUrl"
            target="_blank"
            rel="noopener"
          >
            {{ detail.providerUrl }}
          </a>
          <span v-else>-</span>
        </el-descriptions-item>
        <el-descriptions-item label="排序权重">
          {{ detail.sortOrder != null ? detail.sortOrder : '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="超时时间">
          {{ detail.timeout != null ? `${detail.timeout} s` : '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="detail.isDisabled ? 'info' : 'success'" size="mini">
            {{ detail.isDisabled ? '已禁用' : '已启用' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="连接状态">
          <el-tag :type="detail.connectable ? 'success' : 'danger'" size="mini">
            {{ detail.connectable ? '连接正常' : '连接异常' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="快捷菜单">
          <el-tag :type="detail.isQuickMenu ? 'success' : 'info'" size="mini">
            {{ detail.isQuickMenu ? '已加入' : '未加入' }}
          </el-tag>
        </el-descriptions-item>
      </el-descriptions>

      <div class="detail-section">
        <div class="detail-section__title">描述</div>
        <p class="detail-section__content">
          {{ detail.description || '暂无描述' }}
        </p>
      </div>

      <div class="detail-section" v-if="connectError">
        <div class="detail-section__title">连接错误信息</div>
        <p class="detail-section__content detail-section__content--error">
          {{ connectError }}
        </p>
      </div>

      <div class="detail-section" v-if="Array.isArray(detail.tools) && detail.tools.length">
        <div class="detail-section__title">已注册工具</div>
        <el-timeline>
          <el-timeline-item
            v-for="tool in detail.tools"
            :key="tool.id"
            :timestamp="tool.updatedAt || tool.createdAt"
            placement="top"
          >
            <div class="tool-item">
              <div class="tool-item__name">{{ tool.name }}</div>
              <div class="tool-item__desc">{{ tool.description || '暂无描述' }}</div>
            </div>
          </el-timeline-item>
        </el-timeline>
      </div>
    </div>

    <span slot="footer" class="dialog-footer">
      <el-button @click="handleClose">关闭</el-button>
    </span>
  </el-dialog>
</template>

<script>
import {
  checkMcpServerConnect,
  mcpServerDetail,
} from "@shared/request/requestMcp";

export default {
  name: "McpToolDetailDialog",
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    mcpId: {
      type: [String, Number],
      default: "",
    },
  },
  data() {
    return {
      loading: false,
      checking: false,
      detail: {
        name: "",
        icon: "",
        description: "",
        url: "",
        providerName: "",
        providerUrl: "",
        sortOrder: 0,
        timeout: 60,
        isDisabled: false,
        connectable: null,
        connectError: "",
        tools: [],
        isQuickMenu: false,
        type: "user",
      },
    };
  },
  computed: {
    fallbackInitial() {
      const name = (this.detail.alias || this.detail.name || "MCP").trim();
      return name ? name.slice(0, 1).toUpperCase() : "M";
    },
    avatarStyle() {
      if (this.detail.icon) {
        return {};
      }
      const palette = ["#6366f1", "#0ea5e9", "#f97316", "#10b981"];
      const index = this.fallbackInitial.charCodeAt(0) % palette.length;
      return { backgroundColor: palette[index] };
    },
    connectError() {
      return this.detail.connectError || "";
    },
  },
  watch: {
    visible(value) {
      if (value && this.mcpId) {
        this.fetchDetail();
      }
    },
    mcpId(value) {
      if (this.visible && value) {
        this.fetchDetail();
      }
    },
  },
  methods: {
    async fetchDetail() {
      this.loading = true;
      try {
        const response = await mcpServerDetail(this.mcpId);
        const { data } = response;
        if (data?.success === false) {
          this.$message.error(data?.msg || "获取详情失败");
          return;
        }
        const detail = data?.data || data?.result || data?.results || data;
        if (!detail) return;
        this.detail = {
          ...this.detail,
          ...detail,
        };
      } catch (error) {
        console.error("fetch mcp detail failed", error);
        this.$message.error("获取详情失败");
      } finally {
        this.loading = false;
      }
    },
    async handleReconnect() {
      if (!this.mcpId) return;
      this.checking = true;
      try {
        const response = await checkMcpServerConnect(this.mcpId);
        const { data } = response;
        if (data?.success === false) {
          this.$message.error(data?.msg || "连接检测失败");
          return;
        }
        const result = data?.data || data;
        if (result?.connectable) {
          this.$message.success(result?.message || "连接成功");
        } else {
          this.$message.warning(result?.message || "连接异常");
        }
        await this.fetchDetail();
        this.$emit("reconnect");
      } catch (error) {
        console.error("check mcp connect failed", error);
        this.$message.error("连接检测失败");
      } finally {
        this.checking = false;
      }
    },
    handleClose() {
      this.$emit("update:visible", false);
      this.$emit("close");
    },
  },
};
</script>

<style lang="scss" scoped>
.detail-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;

  &__left {
    display: flex;
    align-items: center;
    gap: 12px;
  }
}

.detail-avatar {
  width: 56px;
  height: 56px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  color: #fff;
  font-size: 24px;
  font-weight: 600;
  background-color: #6366f1;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}

.detail-name {
  font-size: 18px;
  font-weight: 600;
  color: #111827;
  line-height: 24px;
}

.detail-section {
  margin-top: 16px;

  &__title {
    font-size: 14px;
    font-weight: 600;
    margin-bottom: 8px;
    color: #1f2937;
  }

  &__content {
    font-size: 13px;
    line-height: 20px;
    color: #4b5563;
    background: #f9fafb;
    border-radius: 8px;
    padding: 12px;

    &--error {
      color: #dc2626;
      background: #fef2f2;
    }
  }
}

.tool-item {
  &__name {
    font-weight: 600;
    font-size: 14px;
    margin-bottom: 4px;
  }

  &__desc {
    font-size: 13px;
    color: #6b7280;
  }
}
</style>
