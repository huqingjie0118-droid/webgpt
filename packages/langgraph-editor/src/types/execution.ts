/**
 * 执行相关类型定义
 */

export interface ExecutionRequest {
  graph_id: string;
  user_input: string;
}

export interface NodeEvent {
  node_id: string;
  node_type: string;
  status: NodeStatus;
  output?: any;
  error?: string;
  metadata?: Record<string, any>;
  timestamp: string;
}

export type NodeStatus =
  | 'pending'
  | 'running'
  | 'completed'
  | 'failed'
  | 'skipped';

export interface ExecutionState {
  status: 'idle' | 'running' | 'completed' | 'failed';
  current_node?: string;
  events: NodeEvent[];
  start_time?: string;
  end_time?: string;
  error?: string;
}

export interface ExecutionSummary {
  graph_name: string;
  entry_node: string;
  total_nodes: number;
  final_state: Record<string, any>;
  state_history: Record<string, any>[];
  metadata: Record<string, any>;
}

export interface StreamEvent {
  type: 'node_event' | 'state_update' | 'summary' | 'end';
  data: NodeEvent | ExecutionSummary | string;
}
