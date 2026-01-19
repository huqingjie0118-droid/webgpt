/**
 * 节点相关类型定义
 */

import { Node as ReactFlowNode, Edge as ReactFlowEdge } from 'reactflow';

export interface NodeConfig {
  // 通用配置
  label?: string;
  description?: string;

  // InputNode配置
  input_key?: string;

  // OutputNode配置
  output_key?: string;

  // LLMNode配置
  model_name?: string;
  temperature?: number;
  max_tokens?: number;

  // VectorSearchNode配置
  knowledge_spaces?: string[];
  top_k?: number;
  score_threshold?: number;
  query_key?: string;

  // ToolCallNode配置
  tool_name?: string;
  param_mapping?: Record<string, string>;

  // ConditionalNode配置
  condition_key?: string;
  operator?: ComparisonOperator;
  value?: any;

  // MergeNode配置
  merge_keys?: string[];
  output_key?: string;
}

export type ComparisonOperator =
  | '=='
  | '!='
  | '>'
  | '<'
  | '>='
  | '<='
  | 'in'
  | 'contains';

export interface CustomNodeData {
  label: string;
  config: NodeConfig;
  nodeType: string;
}

export type CustomNode = ReactFlowNode<CustomNodeData>;
export type CustomEdge = ReactFlowEdge;

export interface NodeCategory {
  key: string;
  label: string;
  nodes: NodeTemplate[];
}

export interface NodeTemplate {
  type: string;
  label: string;
  icon: string;
  description: string;
  defaultConfig: NodeConfig;
}

export const NODE_TEMPLATES: NodeTemplate[] = [
  {
    type: 'input',
    label: '输入节点',
    icon: 'inbox',
    description: '接收用户输入并设置到状态中',
    defaultConfig: {
      input_key: 'user_input',
    },
  },
  {
    type: 'output',
    label: '输出节点',
    icon: 'export',
    description: '从状态中提取输出内容',
    defaultConfig: {
      output_key: 'answer',
    },
  },
  {
    type: 'llm',
    label: 'LLM调用',
    icon: 'robot',
    description: '调用大语言模型生成回复',
    defaultConfig: {
      temperature: 0.7,
      max_tokens: 2000,
    },
  },
  {
    type: 'vector_search',
    label: '向量检索',
    icon: 'search',
    description: '在知识库中进行向量检索',
    defaultConfig: {
      knowledge_spaces: [],
      top_k: 5,
      score_threshold: 0.3,
      query_key: 'user_input',
    },
  },
  {
    type: 'tool_call',
    label: '工具调用',
    icon: 'tool',
    description: '调用外部工具或函数',
    defaultConfig: {
      tool_name: '',
      param_mapping: {},
    },
  },
  {
    type: 'conditional',
    label: '条件分支',
    icon: 'branches',
    description: '根据条件决定下一个执行的节点',
    defaultConfig: {
      operator: '==',
    },
  },
  {
    type: 'merge',
    label: '合并节点',
    icon: 'merge',
    description: '合并多个分支的输出',
    defaultConfig: {
      merge_keys: [],
      output_key: 'merged_output',
    },
  },
];

export const NODE_CATEGORIES: NodeCategory[] = [
  {
    key: 'io',
    label: '输入输出',
    nodes: NODE_TEMPLATES.filter((n) => ['input', 'output'].includes(n.type)),
  },
  {
    key: 'process',
    label: '处理节点',
    nodes: NODE_TEMPLATES.filter((n) =>
      ['llm', 'vector_search', 'tool_call'].includes(n.type)
    ),
  },
  {
    key: 'control',
    label: '控制节点',
    nodes: NODE_TEMPLATES.filter((n) =>
      ['conditional', 'merge'].includes(n.type)
    ),
  },
];
