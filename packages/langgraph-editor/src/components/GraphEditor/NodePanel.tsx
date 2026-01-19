/**
 * NodePanel - 节点面板组件
 */

import { Typography, Collapse, Card } from 'antd';
import {
  InboxOutlined,
  ExportOutlined,
  RobotOutlined,
  SearchOutlined,
  ToolOutlined,
  BranchesOutlined,
  MergeOutlined,
} from '@ant-design/icons';
import { NODE_CATEGORIES } from '@/types/node';
import type { NodeType } from '@/types/graph';
import './NodePanel.css';

const { Title } = Typography;
const { Panel } = Collapse;

const iconMap: Record<string, React.ReactNode> = {
  inbox: <InboxOutlined />,
  export: <ExportOutlined />,
  robot: <RobotOutlined />,
  search: <SearchOutlined />,
  tool: <ToolOutlined />,
  branches: <BranchesOutlined />,
  merge: <MergeOutlined />,
};

const NodePanel = () => {
  const onDragStart = (event: React.DragEvent, nodeType: NodeType) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.effectAllowed = 'move';
  };

  return (
    <div className="node-panel">
      <Title level={5} style={{ padding: '16px 16px 0' }}>
        节点库
      </Title>
      <Collapse
        defaultActiveKey={NODE_CATEGORIES.map((c) => c.key)}
        ghost
        style={{ padding: '8px' }}
      >
        {NODE_CATEGORIES.map((category) => (
          <Panel header={category.label} key={category.key}>
            <div className="node-list">
              {category.nodes.map((node) => (
                <Card
                  key={node.type}
                  className="node-card"
                  size="small"
                  draggable
                  onDragStart={(e) => onDragStart(e, node.type as NodeType)}
                  hoverable
                >
                  <div className="node-card-content">
                    <div className="node-icon">{iconMap[node.icon]}</div>
                    <div className="node-info">
                      <div className="node-label">{node.label}</div>
                      <div className="node-description">{node.description}</div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </Panel>
        ))}
      </Collapse>
    </div>
  );
};

export default NodePanel;
