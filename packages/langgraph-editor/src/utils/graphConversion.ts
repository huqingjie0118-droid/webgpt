/**
 * Graph数据转换工具
 *
 * 用于在后端GraphConfig格式和React Flow数据格式之间转换
 */

import { Node, Edge } from 'reactflow';
import type { GraphNode, GraphEdge } from '@/types/graph';
import type { CustomNode, CustomNodeData } from '@/types/node';
import { NODE_TEMPLATES } from '@/types/node';

/**
 * 将后端GraphNode转换为React Flow Node
 */
export const convertToReactFlowNodes = (nodes: GraphNode[]): CustomNode[] => {
  return nodes.map((node) => {
    const template = NODE_TEMPLATES.find((t) => t.type === node.type);

    return {
      id: node.id,
      type: node.type,
      position: node.position || { x: 0, y: 0 },
      data: {
        label: node.id,
        config: node.config || template?.defaultConfig || {},
        nodeType: node.type,
      } as CustomNodeData,
    };
  });
};

/**
 * 将后端GraphEdge转换为React Flow Edge
 */
export const convertToReactFlowEdges = (edges: GraphEdge[]): Edge[] => {
  return edges.map((edge, index) => ({
    id: `edge-${edge.from}-${edge.to}-${index}`,
    source: edge.from,
    target: edge.to,
    animated: true,
    label: edge.condition,
  }));
};

/**
 * 将React Flow Node转换为后端GraphNode
 */
export const convertFromReactFlowNodes = (nodes: CustomNode[]): GraphNode[] => {
  return nodes.map((node) => ({
    id: node.id,
    type: node.data.nodeType as any,
    config: node.data.config,
    position: node.position,
  }));
};

/**
 * 将React Flow Edge转换为后端GraphEdge
 */
export const convertFromReactFlowEdges = (edges: Edge[]): GraphEdge[] => {
  return edges.map((edge) => ({
    from: edge.source,
    to: edge.target,
    condition: edge.label as string | undefined,
  }));
};

/**
 * 生成唯一的节点ID
 */
export const generateNodeId = (type: string): string => {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 1000);
  return `${type}_${timestamp}_${random}`;
};

/**
 * 验证节点ID唯一性
 */
export const validateNodeId = (
  nodeId: string,
  existingNodes: Node[]
): boolean => {
  return !existingNodes.some((n) => n.id === nodeId);
};

/**
 * 验证Graph配置完整性
 */
export const validateGraphConfig = (nodes: GraphNode[], edges: GraphEdge[], entryNode: string): {
  valid: boolean;
  errors: string[];
} => {
  const errors: string[] = [];

  // 检查节点列表
  if (!nodes || nodes.length === 0) {
    errors.push('Graph必须包含至少一个节点');
  }

  // 检查入口节点
  if (!entryNode) {
    errors.push('必须指定入口节点');
  } else if (!nodes.some((n) => n.id === entryNode)) {
    errors.push(`入口节点'${entryNode}'不存在`);
  }

  // 检查节点ID唯一性
  const nodeIds = nodes.map((n) => n.id);
  const duplicateIds = nodeIds.filter(
    (id, index) => nodeIds.indexOf(id) !== index
  );
  if (duplicateIds.length > 0) {
    errors.push(`存在重复的节点ID: ${duplicateIds.join(', ')}`);
  }

  // 检查边的有效性
  edges.forEach((edge, index) => {
    if (!edge.from || !edge.to) {
      errors.push(`边${index}缺少from或to字段`);
    } else {
      if (!nodeIds.includes(edge.from)) {
        errors.push(`边${index}的from节点'${edge.from}'不存在`);
      }
      if (!nodeIds.includes(edge.to)) {
        errors.push(`边${index}的to节点'${edge.to}'不存在`);
      }
    }
  });

  // 检查是否有孤立节点(除了入口节点)
  const connectedNodes = new Set<string>();
  connectedNodes.add(entryNode);
  edges.forEach((edge) => {
    connectedNodes.add(edge.from);
    connectedNodes.add(edge.to);
  });

  const isolatedNodes = nodeIds.filter((id) => !connectedNodes.has(id));
  if (isolatedNodes.length > 0) {
    errors.push(`存在孤立节点: ${isolatedNodes.join(', ')}`);
  }

  return {
    valid: errors.length === 0,
    errors,
  };
};

/**
 * 格式化时间戳
 */
export const formatTimestamp = (timestamp: string): string => {
  const date = new Date(timestamp);
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
};

/**
 * 格式化JSON
 */
export const formatJSON = (obj: any): string => {
  return JSON.stringify(obj, null, 2);
};
