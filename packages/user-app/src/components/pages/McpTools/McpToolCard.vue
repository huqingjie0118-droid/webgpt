<template>
  <el-card class="mcp-card" shadow="hover">
    <div class="mcp-card__header">
      <el-checkbox
        class="mcp-card__checkbox"
        :value="selected"
        @change="onSelect"
      />
      <div class="mcp-card__title" @click="handleView">
        <div class="mcp-card__avatar" :style="avatarStyle">
          <img v-if="mcpServer.icon" :src="mcpServer.icon" alt="icon" />
          <span v-else>{{ fallbackInitial }}</span>
        </div>
        <div class="mcp-card__meta">
          <div class="mcp-card__name" :title="displayName">
            {{ displayName }}
          </div>
          <div
            v-if="mcpServer.providerName"
            class="mcp-card__provider"
            :title="mcpServer.providerName"
          >
            @ {{ mcpServer.providerName }}
          </div>
        </div>
      </div>
      <div class="mcp-card__actions">
        <el-tag v-if="mcpServer.isQuickMenu" size="mini" type="success">
          快捷菜单
        </el-tag>
        <el-dropdown trigger="click" @command="handleMenuCommand">
          <span class="el-dropdown-link">
            <i class="el-icon-more"></i>
          </span>
          <el-dropdown-menu slot="dropdown">
            <el-dropdown-item command="edit">
              <i class="el-icon-edit"></i>
              编辑
            </el-dropdown-item>
            <el-dropdown-item
              v-if="!mcpServer.isQuickMenu"
              command="quickMenu"
            >
              <i class="el-icon-star-off"></i>
              设为快捷菜单
            </el-dropdown-item>
            <el-dropdown-item divided command="delete">
              <i class="el-icon-delete"></i>
              删除
            </el-dropdown-item>
          </el-dropdown-menu>
        </el-dropdown>
      </div>
    </div>

    <div class="mcp-card__body" @click="handleView">
      <p class="mcp-card__description">
        {{ descriptionText }}
      </p>
      <div
        v-if="connectError"
        class="mcp-card__error"
        :title="connectError"
      >
        <i class="el-icon-warning-outline"></i>
        <span>{{ connectError }}</span>
      </div>
    </div>

    <div class="mcp-card__footer">
      <div class="mcp-card__status">
        <el-tag
          size="mini"
          :type="connectStatus === true ? 'success' : connectStatus === false ? 'danger' : 'info'"
        >
          {{ statusLabel }}
        </el-tag>
        <el-switch
          :value="!mcpServer.isDisabled"
          active-text="启用"
          inactive-text="禁用"
          @change="toggleActive"
        />
      </div>
      <div class="mcp-card__footer-actions">
        <el-button type="text" size="mini" @click.stop="handleView">
          详情
        </el-button>
        <el-button
          type="text"
          size="mini"
          :loading="checking"
          @click.stop="handleCheckConnect"
        >
          测试连接
        </el-button>
      </div>
    </div>
  </el-card>
</template>

<script>
import {
  checkMcpServerConnect,
} from "@shared/request/requestMcp";

export default {
  name: "McpToolCard",
  props: {
    mcpServer: {
      type: Object,
      required: true,
    },
    selected: {
      type: Boolean,
      default: false,
    },
    updateQueue: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      checking: false,
      connectStatus: this.normalizeConnect(this.mcpServer.connectable),
      connectError: this.mcpServer.connectError || "",
    };
  },
  computed: {
    displayName() {
      return this.mcpServer.alias || this.mcpServer.name || "未命名MCP";
    },
    descriptionText() {
      const desc = this.mcpServer.description || "暂无描述";
      return desc.length > 90 ? `${desc.slice(0, 90)}...` : desc;
    },
    statusLabel() {
      if (this.connectStatus === true) return "连接正常";
      if (this.connectStatus === false) return "连接异常";
      return "待检测";
    },
    fallbackInitial() {
      const source = this.displayName.trim();
      return source ? source.slice(0, 1).toUpperCase() : "M";
    },
    avatarStyle() {
      if (this.mcpServer.icon) {
        return {};
      }
      const palette = ["#6366f1", "#0ea5e9", "#f97316", "#10b981"];
      const index = this.fallbackInitial.charCodeAt(0) % palette.length;
      return { backgroundColor: palette[index] };
    },
  },
  watch: {
    "mcpServer.connectable"(val) {
      this.connectStatus = this.normalizeConnect(val);
    },
    "mcpServer.connectError"(val) {
      this.connectError = val || "";
    },
    updateQueue: {
      immediate: true,
      handler(queue) {
        if (Array.isArray(queue) && queue.includes(this.mcpServer.id)) {
          this.handleCheckConnect().finally(() => {
            this.$emit("consume-update", this.mcpServer.id);
          });
        }
      },
    },
  },
  methods: {
    normalizeConnect(value) {
      if (value === true) return true;
      if (value === false) return false;
      return null;
    },
    onSelect(val) {
      this.$emit("select", this.mcpServer, val);
    },
    handleView() {
      this.$emit("view", this.mcpServer);
    },
    handleMenuCommand(command) {
      switch (command) {
        case "edit":
          this.$emit("edit", this.mcpServer);
          break;
        case "quickMenu":
          this.$emit("quick-menu", this.mcpServer);
          break;
        case "delete":
          this.$emit("delete", this.mcpServer);
          break;
        default:
          break;
      }
    },
    toggleActive(value) {
      const isDisabled = !value;
      this.$emit("toggle-active", this.mcpServer, isDisabled);
    },
    async handleCheckConnect() {
      if (!this.mcpServer.id) {
        return;
      }
      this.checking = true;
      try {
        const response = await checkMcpServerConnect(this.mcpServer.id);
        const { data } = response;
        const result = data?.data || data;
        if (data?.success === false) {
          this.$message.error(data?.msg || "连接检测失败");
          return;
        }
        const connectable = result?.connectable;
        this.connectStatus = this.normalizeConnect(connectable);

        // 只在连接失败时才设置错误信息，成功时清空错误
        if (connectable) {
          this.connectError = "";  // 清空错误信息
          this.$message.success(result?.message || "连接正常");
        } else if (connectable === false) {
          this.connectError = result?.error || result?.message || "连接异常";
          this.$message.warning(result?.message || "连接异常");
        } else {
          // connectable 为 undefined 或其他值时，视为未知状态
          this.connectError = result?.error || "";
        }
      } catch (error) {
        console.error("check mcp connection failed", error);
        this.$message.error("连接检测失败");
        this.connectStatus = false;
      } finally {
        this.checking = false;
      }
    },
  },
};
</script>

<style lang="scss" scoped>
.mcp-card {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  height: 100%;
  cursor: default;

  &__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 8px;
  }

  &__checkbox {
    margin-right: 8px;
  }

  &__title {
    display: flex;
    align-items: center;
    flex: 1;
    min-width: 0;
    cursor: pointer;
  }

  &__avatar {
    width: 48px;
    height: 48px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    color: #fff;
    font-size: 20px;
    font-weight: 600;
    margin-right: 12px;

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }

  &__meta {
    flex: 1;
    min-width: 0;
  }

  &__name {
    font-weight: 600;
    font-size: 16px;
    color: #1f2937;
    line-height: 20px;
    margin-bottom: 4px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  &__provider {
    font-size: 12px;
    color: #6b7280;
  }

  &__actions {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  &__body {
    flex: 1;
    margin-bottom: 12px;
  }

  &__description {
    font-size: 13px;
    line-height: 20px;
    color: #4b5563;
    height: 40px;
    overflow: hidden;
  }

  &__error {
    margin-top: 8px;
    display: flex;
    align-items: center;
    font-size: 12px;
    color: #dc2626;
    gap: 4px;

    i {
      font-size: 14px;
    }
  }

  &__footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-top: 1px solid #f3f4f6;
    padding-top: 12px;
  }

  &__status {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  &__footer-actions {
    display: flex;
    align-items: center;
    gap: 8px;
  }
}
</style>
