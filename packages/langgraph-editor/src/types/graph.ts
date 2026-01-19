/**
 * Graph相关类型定义
 */

export interface GraphConfig {
  id: string;
  graph_name: string;
  description?: string;
  nodes: GraphNode[];
  edges: GraphEdge[];
  entry_node: string;
  state_schema?: Record<string, StateSchemaField>;
  owner?: string;
  is_public?: boolean;
  version?: number;
  gmt_created?: string;
  gmt_modified?: string;
}

export interface GraphNode {
  id: string;
  type: NodeType;
  config?: Record<string, any>;
  position?: { x: number; y: number };
}

export interface GraphEdge {
  from: string;
  to: string;
  condition?: string;
}

export type NodeType =
  | 'input'
  | 'output'
  | 'llm'
  | 'vector_search'
  | 'tool_call'
  | 'conditional'
  | 'merge';

export interface StateSchemaField {
  type: 'string' | 'number' | 'boolean' | 'object' | 'array';
  default?: any;
  required?: boolean;
  description?: string;
}

export interface GraphListRequest {
  graph_name?: string;
  owner?: string;
  is_public?: boolean;
  page?: number;
  page_size?: number;
}

export interface GraphListResponse {
  success: boolean;
  data: {
    graphs: GraphConfig[];
    total: number;
    page: number;
    page_size: number;
  };
}

export interface GraphCreateRequest {
  graph_name: string;
  description?: string;
  nodes: GraphNode[];
  edges: GraphEdge[];
  entry_node: string;
  state_schema?: Record<string, StateSchemaField>;
  owner?: string;
  is_public?: boolean;
}

export interface GraphUpdateRequest extends GraphCreateRequest {
  graph_id: string;
}

export interface GraphDeleteRequest {
  graph_id: string;
}

export interface GraphValidateRequest {
  nodes: GraphNode[];
  edges: GraphEdge[];
  entry_node: string;
}

export interface ValidationResult {
  success: boolean;
  errors?: string[];
  warnings?: string[];
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  msg?: string;
  code?: string;
}
