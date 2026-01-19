/**
 * GraphEditor - Graph可视化编辑器主组件
 */

import { useCallback, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  addEdge,
  useNodesState,
  useEdgesState,
  Connection,
  Edge,
  NodeDragHandler,
  OnConnect,
  ReactFlowProvider,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { Layout, message, Modal, Form, Input } from 'antd';
import Toolbar from './Toolbar';
import NodePanel from './NodePanel';
import PropertyPanel from './PropertyPanel';
import { useGraphStore } from '@/stores/graphStore';
import {
  convertToReactFlowNodes,
  convertToReactFlowEdges,
  convertFromReactFlowNodes,
  convertFromReactFlowEdges,
  generateNodeId,
} from '@/utils/graphConversion';
import type { CustomNode, CustomNodeData } from '@/types/node';
import type { NodeType } from '@/types/graph';
import './GraphEditor.css';

const { Sider, Content } = Layout;

interface GraphEditorProps {
  graphId?: string;
  mode?: 'create' | 'edit';
}

const GraphEditorInner = ({ graphId, mode = 'create' }: GraphEditorProps) => {
  const navigate = useNavigate();
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const [reactFlowInstance, setReactFlowInstance] = useState<any>(null);
  const [selectedNode, setSelectedNode] = useState<CustomNode | null>(null);

  const { graphConfig, createGraph, updateGraph, addNode, addEdge: addGraphEdge, deleteNode, deleteEdge } =
    useGraphStore();

  // React Flow节点和边状态
  const [nodes, setNodes, onNodesChange] = useNodesState<CustomNodeData>(
    graphConfig ? convertToReactFlowNodes(graphConfig.nodes) : []
  );
  const [edges, setEdges, onEdgesChange] = useEdgesState(
    graphConfig ? convertToReactFlowEdges(graphConfig.edges) : []
  );

  // 连接节点
  const onConnect: OnConnect = useCallback(
    (params: Connection) => {
      if (!params.source || !params.target) return;

      setEdges((eds) => addEdge({ ...params, animated: true }, eds));

      // 同步到store
      addGraphEdge({
        from: params.source,
        to: params.target,
      });
    },
    [setEdges, addGraphEdge]
  );

  // 处理节点拖拽到画布
  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();

      const type = event.dataTransfer.getData('application/reactflow') as NodeType;
      if (!type || !reactFlowWrapper.current || !reactFlowInstance) {
        return;
      }

      const reactFlowBounds = reactFlowWrapper.current.getBoundingClientRect();
      const position = reactFlowInstance.project({
        x: event.clientX - reactFlowBounds.left,
        y: event.clientY - reactFlowBounds.top,
      });

      const nodeId = generateNodeId(type);
      const newNode: CustomNode = {
        id: nodeId,
        type,
        position,
        data: {
          label: nodeId,
          config: {},
          nodeType: type,
        },
      };

      setNodes((nds) => nds.concat(newNode));

      // 同步到store
      addNode({
        id: nodeId,
        type,
        config: {},
        position,
      });
    },
    [reactFlowInstance, setNodes, addNode]
  );

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  // 节点选中
  const onNodeClick = useCallback(
    (_: React.MouseEvent, node: CustomNode) => {
      setSelectedNode(node);
    },
    []
  );

  // 删除节点
  const onNodesDelete = useCallback(
    (deletedNodes: CustomNode[]) => {
      deletedNodes.forEach((node) => {
        deleteNode(node.id);
        // 如果删除的是选中的节点,清除选中状态
        if (selectedNode?.id === node.id) {
          setSelectedNode(null);
        }
      });
      message.success(`已删除 ${deletedNodes.length} 个节点`);
    },
    [deleteNode, selectedNode]
  );

  // 删除边
  const onEdgesDelete = useCallback(
    (deletedEdges: Edge[]) => {
      deletedEdges.forEach((edge) => {
        deleteEdge(edge.source, edge.target);
      });
      message.success(`已删除 ${deletedEdges.length} 条连线`);
    },
    [deleteEdge]
  );

  // 保存Graph
  const handleSave = useCallback(async () => {
    if (!graphConfig && mode === 'edit') {
      message.error('Graph配置未加载');
      return;
    }

    // 检查是否有节点
    if (nodes.length === 0) {
      message.warning('请至少添加一个节点');
      return;
    }

    // 检查入口节点
    if (!graphConfig?.entry_node && nodes.length > 0) {
      message.warning('请设置入口节点');
      return;
    }

    try {
      const graphNodes = convertFromReactFlowNodes(nodes);
      const graphEdges = convertFromReactFlowEdges(edges);

      if (mode === 'create') {
        // 创建模式: 弹出对话框输入Graph名称
        Modal.confirm({
          title: '创建 Graph',
          content: (
            <Form layout="vertical">
              <Form.Item label="Graph 名称" required>
                <Input
                  id="graph-name-input"
                  placeholder="请输入 Graph 名称"
                  autoFocus
                />
              </Form.Item>
              <Form.Item label="描述">
                <Input.TextArea
                  id="graph-desc-input"
                  placeholder="请输入描述(可选)"
                  rows={3}
                />
              </Form.Item>
            </Form>
          ),
          onOk: async () => {
            const graphName = (
              document.getElementById('graph-name-input') as HTMLInputElement
            )?.value;
            const description = (
              document.getElementById('graph-desc-input') as HTMLTextAreaElement
            )?.value;

            if (!graphName) {
              message.error('请输入 Graph 名称');
              return Promise.reject();
            }

            const newGraph = await createGraph({
              graph_name: graphName,
              description,
              nodes: graphNodes,
              edges: graphEdges,
              entry_node: nodes[0].id, // 默认第一个节点为入口
            });

            message.success('创建成功');
            navigate(`/graphs/${newGraph.id}/edit`);
          },
        });
      } else {
        // 编辑模式: 直接更新
        await updateGraph({
          nodes: graphNodes,
          edges: graphEdges,
        });
        message.success('保存成功');
      }
    } catch (error: any) {
      message.error(error.message || '保存失败');
    }
  }, [nodes, edges, graphConfig, mode, createGraph, updateGraph, navigate]);

  return (
    <Layout className="graph-editor">
      <Toolbar onSave={handleSave} graphName={graphConfig?.graph_name} />
      <Layout>
        <Sider width={250} theme="light" className="node-panel-sider">
          <NodePanel />
        </Sider>
        <Content className="graph-canvas">
          <div ref={reactFlowWrapper} style={{ width: '100%', height: '100%' }}>
            <ReactFlow
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onConnect={onConnect}
              onNodesDelete={onNodesDelete}
              onEdgesDelete={onEdgesDelete}
              onDrop={onDrop}
              onDragOver={onDragOver}
              onNodeClick={onNodeClick}
              onInit={setReactFlowInstance}
              deleteKeyCode="Delete"
              fitView
            >
              <Background />
              <Controls />
              <MiniMap />
            </ReactFlow>
          </div>
        </Content>
        <Sider width={300} theme="light" className="property-panel-sider">
          <PropertyPanel selectedNode={selectedNode} />
        </Sider>
      </Layout>
    </Layout>
  );
};

const GraphEditor = (props: GraphEditorProps) => (
  <ReactFlowProvider>
    <GraphEditorInner {...props} />
  </ReactFlowProvider>
);

export default GraphEditor;
