/**
 * ExecutionView - Graph执行视图组件
 */

import { useState } from 'react';
import {
  Layout,
  Button,
  Input,
  Card,
  Timeline,
  Tag,
  Empty,
  Space,
  Spin,
} from 'antd';
import {
  PlayCircleOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  LoadingOutlined,
} from '@ant-design/icons';
import { executeApi } from '@/api/execute';
import type { NodeEvent } from '@/types/execution';
import './ExecutionView.css';

const { Content, Sider } = Layout;
const { TextArea } = Input;

interface ExecutionViewProps {
  graphId: string;
  graphName?: string;
}

const ExecutionView = ({ graphId, graphName }: ExecutionViewProps) => {
  const [userInput, setUserInput] = useState('');
  const [executing, setExecuting] = useState(false);
  const [events, setEvents] = useState<NodeEvent[]>([]);
  const [currentNode, setCurrentNode] = useState<string | null>(null);

  const handleExecute = async () => {
    if (!userInput.trim()) {
      return;
    }

    setExecuting(true);
    setEvents([]);
    setCurrentNode(null);

    try {
      const { stream } = await executeApi.executeGraph({
        graph_id: graphId,
        user_input: userInput,
      });

      for await (const event of stream()) {
        setEvents((prev) => [...prev, event]);
        setCurrentNode(event.node_id);

        // 如果节点失败,停止
        if (event.status === 'failed') {
          break;
        }
      }
    } catch (error: any) {
      console.error('Execution error:', error);
      setEvents((prev) => [
        ...prev,
        {
          node_id: '__error__',
          node_type: 'error',
          status: 'failed',
          error: error.message || '执行失败',
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      setExecuting(false);
      setCurrentNode(null);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircleOutlined style={{ color: '#52c41a' }} />;
      case 'failed':
        return <CloseCircleOutlined style={{ color: '#ff4d4f' }} />;
      case 'running':
        return <LoadingOutlined style={{ color: '#1890ff' }} />;
      default:
        return null;
    }
  };

  const getStatusTag = (status: string) => {
    const colorMap: Record<string, string> = {
      completed: 'success',
      failed: 'error',
      running: 'processing',
      pending: 'default',
      skipped: 'warning',
    };
    return <Tag color={colorMap[status] || 'default'}>{status}</Tag>;
  };

  return (
    <Layout className="execution-view">
      <Sider width={350} theme="light" className="execution-input-panel">
        <Card title={`执行 Graph: ${graphName || graphId}`} bordered={false}>
          <Space direction="vertical" style={{ width: '100%' }} size="large">
            <div>
              <label style={{ fontWeight: 500, marginBottom: 8, display: 'block' }}>
                用户输入
              </label>
              <TextArea
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                placeholder="请输入要执行的内容..."
                rows={6}
                disabled={executing}
              />
            </div>
            <Button
              type="primary"
              icon={executing ? <LoadingOutlined /> : <PlayCircleOutlined />}
              onClick={handleExecute}
              disabled={executing || !userInput.trim()}
              block
              size="large"
            >
              {executing ? '执行中...' : '开始执行'}
            </Button>
          </Space>
        </Card>
      </Sider>
      <Content className="execution-log-panel">
        <Card
          title="执行日志"
          bordered={false}
          style={{ height: '100%', overflow: 'auto' }}
        >
          {events.length === 0 ? (
            <Empty
              description="暂无执行日志"
              image={Empty.PRESENTED_IMAGE_SIMPLE}
            />
          ) : (
            <Timeline mode="left">
              {events.map((event, index) => (
                <Timeline.Item
                  key={index}
                  dot={getStatusIcon(event.status)}
                  color={event.status === 'failed' ? 'red' : 'green'}
                >
                  <div className="event-item">
                    <div className="event-header">
                      <Space>
                        <span className="event-node-id">{event.node_id}</span>
                        <Tag>{event.node_type}</Tag>
                        {getStatusTag(event.status)}
                        {event.node_id === currentNode && (
                          <Tag color="blue">执行中</Tag>
                        )}
                      </Space>
                      <span className="event-time">
                        {new Date(event.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                    {event.output && (
                      <div className="event-output">
                        <div className="event-output-label">输出:</div>
                        <pre className="event-output-content">
                          {typeof event.output === 'string'
                            ? event.output
                            : JSON.stringify(event.output, null, 2)}
                        </pre>
                      </div>
                    )}
                    {event.error && (
                      <div className="event-error">
                        <div className="event-error-label">错误:</div>
                        <div className="event-error-content">{event.error}</div>
                      </div>
                    )}
                    {event.metadata && Object.keys(event.metadata).length > 0 && (
                      <div className="event-metadata">
                        <div className="event-metadata-label">元数据:</div>
                        <pre className="event-metadata-content">
                          {JSON.stringify(event.metadata, null, 2)}
                        </pre>
                      </div>
                    )}
                  </div>
                </Timeline.Item>
              ))}
            </Timeline>
          )}
          {executing && (
            <div style={{ textAlign: 'center', padding: '20px' }}>
              <Spin size="large" tip="执行中..." />
            </div>
          )}
        </Card>
      </Content>
    </Layout>
  );
};

export default ExecutionView;
