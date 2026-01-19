/**
 * Graph状态管理
 */

import { create } from 'zustand';
import type { GraphConfig, GraphNode, GraphEdge } from '@/types/graph';
import { graphApi } from '@/api/graph';

interface GraphStore {
  // 状态
  graphConfig: GraphConfig | null;
  loading: boolean;
  error: string | null;

  // 操作
  setGraphConfig: (config: GraphConfig | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;

  // API调用
  loadGraph: (graphId: string) => Promise<void>;
  createGraph: (data: Partial<GraphConfig>) => Promise<GraphConfig>;
  updateGraph: (updates: Partial<GraphConfig>) => Promise<void>;
  deleteGraph: (graphId: string) => Promise<void>;
  validateGraph: () => Promise<{ valid: boolean; errors?: string[] }>;

  // 节点操作
  addNode: (node: GraphNode) => void;
  updateNode: (nodeId: string, updates: Partial<GraphNode>) => void;
  deleteNode: (nodeId: string) => void;

  // 边操作
  addEdge: (edge: GraphEdge) => void;
  deleteEdge: (from: string, to: string) => void;

  // 重置
  reset: () => void;
}

const initialState = {
  graphConfig: null,
  loading: false,
  error: null,
};

export const useGraphStore = create<GraphStore>((set, get) => ({
  ...initialState,

  setGraphConfig: (config) => set({ graphConfig: config }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),

  loadGraph: async (graphId: string) => {
    set({ loading: true, error: null });
    try {
      const config = await graphApi.getGraph(graphId);
      set({ graphConfig: config, loading: false });
    } catch (error: any) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  createGraph: async (data: Partial<GraphConfig>) => {
    set({ loading: true, error: null });
    try {
      const config = await graphApi.createGraph({
        graph_name: data.graph_name!,
        nodes: data.nodes || [],
        edges: data.edges || [],
        entry_node: data.entry_node!,
        description: data.description,
        state_schema: data.state_schema,
        owner: data.owner,
        is_public: data.is_public,
      });
      set({ graphConfig: config, loading: false });
      return config;
    } catch (error: any) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  updateGraph: async (updates: Partial<GraphConfig>) => {
    const { graphConfig } = get();
    if (!graphConfig) {
      throw new Error('No graph config loaded');
    }

    set({ loading: true, error: null });
    try {
      const updatedConfig = await graphApi.updateGraph({
        graph_id: graphConfig.id,
        graph_name: updates.graph_name || graphConfig.graph_name,
        nodes: updates.nodes || graphConfig.nodes,
        edges: updates.edges || graphConfig.edges,
        entry_node: updates.entry_node || graphConfig.entry_node,
        description: updates.description,
        state_schema: updates.state_schema,
      });
      set({ graphConfig: updatedConfig, loading: false });
    } catch (error: any) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  deleteGraph: async (graphId: string) => {
    set({ loading: true, error: null });
    try {
      await graphApi.deleteGraph({ graph_id: graphId });
      set({ graphConfig: null, loading: false });
    } catch (error: any) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  validateGraph: async () => {
    const { graphConfig } = get();
    if (!graphConfig) {
      return { valid: false, errors: ['No graph config loaded'] };
    }

    try {
      const result = await graphApi.validateGraph({
        nodes: graphConfig.nodes,
        edges: graphConfig.edges,
        entry_node: graphConfig.entry_node,
      });
      return { valid: result.success, errors: result.errors };
    } catch (error: any) {
      return { valid: false, errors: [error.message] };
    }
  },

  addNode: (node: GraphNode) => {
    const { graphConfig } = get();
    if (!graphConfig) return;

    set({
      graphConfig: {
        ...graphConfig,
        nodes: [...graphConfig.nodes, node],
      },
    });
  },

  updateNode: (nodeId: string, updates: Partial<GraphNode>) => {
    const { graphConfig } = get();
    if (!graphConfig) return;

    set({
      graphConfig: {
        ...graphConfig,
        nodes: graphConfig.nodes.map((n) =>
          n.id === nodeId ? { ...n, ...updates } : n
        ),
      },
    });
  },

  deleteNode: (nodeId: string) => {
    const { graphConfig } = get();
    if (!graphConfig) return;

    set({
      graphConfig: {
        ...graphConfig,
        nodes: graphConfig.nodes.filter((n) => n.id !== nodeId),
        edges: graphConfig.edges.filter(
          (e) => e.from !== nodeId && e.to !== nodeId
        ),
      },
    });
  },

  addEdge: (edge: GraphEdge) => {
    const { graphConfig } = get();
    if (!graphConfig) return;

    // 检查是否已存在相同的边
    const exists = graphConfig.edges.some(
      (e) => e.from === edge.from && e.to === edge.to
    );
    if (exists) return;

    set({
      graphConfig: {
        ...graphConfig,
        edges: [...graphConfig.edges, edge],
      },
    });
  },

  deleteEdge: (from: string, to: string) => {
    const { graphConfig } = get();
    if (!graphConfig) return;

    set({
      graphConfig: {
        ...graphConfig,
        edges: graphConfig.edges.filter(
          (e) => !(e.from === from && e.to === to)
        ),
      },
    });
  },

  reset: () => set(initialState),
}));
