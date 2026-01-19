<template>
  <div class="mcp-manager">
    <div class="mcp-manager__toolbar">
      <div class="toolbar-left">
        <el-input
          v-model="searchForm.name"
          placeholder="搜索名称"
          prefix-icon="el-icon-search"
          clearable
          @clear="handleSearch"
          @keyup.enter.native="handleSearch"
        />
        <el-select
          v-model="searchForm.isDisabled"
          placeholder="全部状态"
          clearable
          @change="handleSearch"
        >
          <el-option label="全部状态" :value="null" />
          <el-option label="已启用" :value="false" />
          <el-option label="已禁用" :value="true" />
        </el-select>
      </div>
      <div class="toolbar-right">
        <div class="select-all">
          <el-checkbox
            :value="isAllSelected"
            :indeterminate="isIndeterminate"
            @change="toggleSelectAll"
          >
            已选 {{ selectedCount }}
          </el-checkbox>
        </div>
        <el-button
          type="danger"
          plain
          :disabled="selectedCount === 0"
          @click="handleBatchDelete"
        >
          批量删除
        </el-button>
        <el-button @click="openJsonImport">JSON 导入</el-button>
        <el-button type="primary" @click="openCreate">新增 MCP</el-button>
        <el-button icon="el-icon-refresh" @click="handleRefresh"></el-button>
      </div>
    </div>

    <div v-if="loading" class="mcp-manager__loading">
      <el-skeleton :rows="4" animated />
    </div>

    <el-empty
      v-else-if="!list.length"
      description="暂无MCP配置，点击新增按钮开始创建"
    />

    <el-row v-else :gutter="20" class="mcp-manager__grid">
      <el-col
        v-for="item in list"
        :key="item.id"
        :xs="24"
        :sm="12"
        :md="8"
        :lg="6"
      >
        <mcp-tool-card
          :mcp-server="item"
          :selected="selectedIds.includes(item.id)"
          :update-queue="updateQueue"
          @select="handleSelect"
          @delete="handleDelete"
          @edit="handleEdit"
          @view="handleView"
          @toggle-active="handleToggleActive"
          @quick-menu="handleQuickMenu"
          @consume-update="consumeUpdate"
        />
      </el-col>
    </el-row>

    <div v-if="pagination.total > 0" class="mcp-manager__pagination">
      <el-pagination
        background
        layout="prev, pager, next, sizes, total"
        :current-page="pagination.page"
        :page-size="pagination.size"
        :total="pagination.total"
        :page-sizes="[8, 12, 24, 48]"
        @current-change="handlePageChange"
        @size-change="handleSizeChange"
      />
    </div>

    <mcp-tool-edit-dialog
      :visible.sync="showEditDialog"
      :mcp-id="editingId"
      :mode="editMode"
      @success="handleEditSuccess"
      @close="handleEditClose"
    />

    <mcp-tool-detail-dialog
      :visible.sync="showDetailDialog"
      :mcp-id="detailId"
      @close="handleDetailClose"
      @reconnect="handleDetailReconnect"
    />
  </div>
</template>

<script>
import McpToolCard from "./McpToolCard.vue";
import McpToolEditDialog from "./McpToolEditDialog.vue";
import McpToolDetailDialog from "./McpToolDetailDialog.vue";
import {
  batchDeleteMcpServers,
  deleteMcpServer,
  mcpServerList,
  setQuickMenu,
  updateMcpServer,
} from "@shared/request/requestMcp";

export default {
  name: "McpToolManager",
  components: {
    McpToolCard,
    McpToolEditDialog,
    McpToolDetailDialog,
  },
  data() {
    return {
      loading: false,
      list: [],
      searchForm: {
        name: "",
        isDisabled: null,
      },
      pagination: {
        page: 1,
        size: 12,
        total: 0,
      },
      selectedIds: [],
      showEditDialog: false,
      editMode: "form",
      editingId: "",
      showDetailDialog: false,
      detailId: "",
      updateQueue: [],
      searchTimer: null,
    };
  },
  computed: {
    selectedCount() {
      return this.selectedIds.length;
    },
    isAllSelected() {
      return this.list.length > 0 && this.selectedIds.length === this.list.length;
    },
    isIndeterminate() {
      return this.selectedIds.length > 0 && this.selectedIds.length < this.list.length;
    },
  },
  watch: {
    "searchForm.name"() {
      this.scheduleSearch();
    },
  },
  mounted() {
    this.fetchList();
  },
  methods: {
    scheduleSearch() {
      clearTimeout(this.searchTimer);
      this.searchTimer = setTimeout(() => {
        this.handleSearch();
      }, 300);
    },
    handleSearch() {
      this.pagination.page = 1;
      this.fetchList();
    },
    async fetchList() {
      this.loading = true;
      try {
        const params = {
          page: this.pagination.page,
          pageSize: this.pagination.size,
          limit: this.pagination.size,
          name: this.searchForm.name?.trim() || undefined,
        };
        if (this.searchForm.isDisabled !== null && this.searchForm.isDisabled !== undefined) {
          params.isDisabled = this.searchForm.isDisabled;
        }
        const response = await mcpServerList(params);
        const { data } = response;
        if (data?.success === false) {
          this.$message.error(data?.msg || "获取列表失败");
          return;
        }
        const payload = data?.data || data?.result || data?.results || data;
        let items = [];
        let total = 0;
        if (Array.isArray(payload?.items)) {
          items = payload.items;
          total = payload.total ?? payload.items.length;
        } else if (Array.isArray(payload?.data)) {
          items = payload.data;
          total = payload.total ?? payload.data.length;
        } else if (Array.isArray(payload?.list)) {
          items = payload.list;
          total = payload.total ?? payload.list.length;
        } else if (Array.isArray(payload)) {
          items = payload;
          total = payload.length;
        }
        this.list = items;
        this.pagination.total = typeof total === "number" ? total : items.length;
        this.selectedIds = this.selectedIds.filter((id) => items.some((item) => item.id === id));
      } catch (error) {
        console.error("fetch mcp list failed", error);
        this.$message.error("获取列表失败");
      } finally {
        this.loading = false;
      }
    },
    handlePageChange(page) {
      this.pagination.page = page;
      this.fetchList();
    },
    handleSizeChange(size) {
      this.pagination.size = size;
      this.pagination.page = 1;
      this.fetchList();
    },
    toggleSelectAll(value) {
      if (value) {
        this.selectedIds = this.list.map((item) => item.id);
      } else {
        this.selectedIds = [];
      }
    },
    handleSelect(item, value) {
      const id = item.id;
      if (!id) return;
      if (value) {
        if (!this.selectedIds.includes(id)) {
          this.selectedIds = [...this.selectedIds, id];
        }
      } else {
        this.selectedIds = this.selectedIds.filter((selected) => selected !== id);
      }
    },
    async handleDelete(item) {
      if (!item?.id) return;
      try {
        await this.$confirm(
          `确定要删除 “${item.alias || item.name || "未命名"}” 吗？`,
          "提示",
          {
            type: "warning",
          }
        );
        await deleteMcpServer(item.id);
        this.$message.success("删除成功");
        this.fetchList();
      } catch (error) {
        if (error !== "cancel") {
          console.error("delete mcp failed", error);
          this.$message.error("删除失败");
        }
      }
    },
    async handleBatchDelete() {
      if (!this.selectedIds.length) return;
      try {
        await this.$confirm(
          `确定要删除选中的 ${this.selectedIds.length} 项吗？`,
          "提示",
          { type: "warning" }
        );
        await batchDeleteMcpServers(this.selectedIds);
        this.$message.success("批量删除成功");
        this.selectedIds = [];
        this.fetchList();
      } catch (error) {
        if (error !== "cancel") {
          console.error("batch delete mcp failed", error);
          this.$message.error("批量删除失败");
        }
      }
    },
    async handleToggleActive(item, isDisabled) {
      if (!item?.id) return;
      try {
        await updateMcpServer(item.id, { isDisabled });
        this.$message.success(isDisabled ? "已禁用" : "已启用");
        this.fetchList();
      } catch (error) {
        console.error("toggle mcp status failed", error);
        this.$message.error("操作失败");
      }
    },
    async handleQuickMenu(item) {
      if (!item?.id) return;
      try {
        await setQuickMenu(item.id);
        this.$message.success("已设置为快捷菜单");
        this.fetchList();
      } catch (error) {
        console.error("set quick menu failed", error);
        this.$message.error("设置失败");
      }
    },
    handleEdit(item) {
      this.editMode = "form";
      this.editingId = item?.id || "";
      this.showEditDialog = true;
    },
    handleView(item) {
      if (!item?.id) return;
      this.detailId = item.id;
      this.showDetailDialog = true;
    },
    openCreate() {
      this.editMode = "form";
      this.editingId = "";
      this.showEditDialog = true;
    },
    openJsonImport() {
      this.editMode = "json";
      this.editingId = "";
      this.showEditDialog = true;
    },
    handleEditSuccess({ ids }) {
      this.fetchList();
      if (Array.isArray(ids) && ids.length) {
        const unique = new Set([...this.updateQueue, ...ids]);
        this.updateQueue = Array.from(unique);
      }
    },
    handleEditClose() {
      this.editMode = "form";
      this.editingId = "";
    },
    handleDetailClose() {
      this.detailId = "";
    },
    handleDetailReconnect() {
      if (this.detailId) {
        const unique = new Set([...this.updateQueue, this.detailId]);
        this.updateQueue = Array.from(unique);
        this.fetchList();
      }
    },
    consumeUpdate(id) {
      if (!id) return;
      this.updateQueue = this.updateQueue.filter((itemId) => itemId !== id);
    },
    handleRefresh() {
      this.fetchList();
    },
  },
};
</script>

<style lang="scss" scoped>
.mcp-manager {
  padding: 16px 20px;
  background: #f3f4f6;
  height: 100%;
  box-sizing: border-box;

  &__toolbar {
    display: flex;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 12px;
    margin-bottom: 16px;
    align-items: center;

    .toolbar-left {
      display: flex;
      gap: 12px;
      min-width: 280px;

      .el-input,
      .el-select {
        width: 220px;
      }
    }

    .toolbar-right {
      display: flex;
      align-items: center;
      gap: 12px;

      .select-all {
        display: flex;
        align-items: center;
      }
    }
  }

  &__grid {
    margin-bottom: 24px;
  }

  &__pagination {
    display: flex;
    justify-content: flex-end;
  }

  &__loading {
    background: #fff;
    border-radius: 12px;
    padding: 24px;
  }
}
</style>
