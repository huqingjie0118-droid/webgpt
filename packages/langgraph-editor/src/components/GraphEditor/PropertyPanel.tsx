/**
 * PropertyPanel - 属性配置面板组件
 */

import { Typography, Form, Input, InputNumber, Slider, Select, Empty } from 'antd';
import type { CustomNode } from '@/types/node';
import { useGraphStore } from '@/stores/graphStore';
import './PropertyPanel.css';

const { Title } = Typography;
const { TextArea } = Input;

interface PropertyPanelProps {
  selectedNode: CustomNode | null;
  onNodeUpdate?: (nodeId: string, config: any) => void;
}

const PropertyPanel = ({ selectedNode, onNodeUpdate }: PropertyPanelProps) => {
  const { updateNode } = useGraphStore();

  if (!selectedNode) {
    return (
      <div className="property-panel">
        <Title level={5} style={{ padding: '16px' }}>
          属性配置
        </Title>
        <Empty
          description="请选择一个节点"
          style={{ marginTop: 60 }}
          image={Empty.PRESENTED_IMAGE_SIMPLE}
        />
      </div>
    );
  }

  const handleConfigChange = (key: string, value: any) => {
    const newConfig = { ...selectedNode.data.config, [key]: value };

    // 更新store
    updateNode(selectedNode.id, { config: newConfig });

    // 通知父组件更新
    if (onNodeUpdate) {
      onNodeUpdate(selectedNode.id, newConfig);
    }
  };

  const renderConfigForm = () => {
    const { nodeType, config } = selectedNode.data;

    switch (nodeType) {
      case 'input':
        return (
          <>
            <Form.Item label="输入键名">
              <Input
                value={config.input_key || 'user_input'}
                onChange={(e) => handleConfigChange('input_key', e.target.value)}
                placeholder="状态中存储输入的键名"
              />
            </Form.Item>
          </>
        );

      case 'output':
        return (
          <>
            <Form.Item label="输出键名">
              <Input
                value={config.output_key || 'answer'}
                onChange={(e) => handleConfigChange('output_key', e.target.value)}
                placeholder="从状态中提取输出的键名"
              />
            </Form.Item>
          </>
        );

      case 'llm':
        return (
          <>
            <Form.Item label="模型名称">
              <Input
                value={config.model_name}
                onChange={(e) => handleConfigChange('model_name', e.target.value)}
                placeholder="例如: gpt-3.5-turbo"
              />
            </Form.Item>
            <Form.Item label="Temperature">
              <Slider
                min={0}
                max={1}
                step={0.1}
                value={config.temperature || 0.7}
                onChange={(value) => handleConfigChange('temperature', value)}
                marks={{ 0: '0', 0.5: '0.5', 1: '1' }}
              />
            </Form.Item>
            <Form.Item label="最大Token数">
              <InputNumber
                min={1}
                max={8000}
                value={config.max_tokens || 2000}
                onChange={(value) => handleConfigChange('max_tokens', value)}
                style={{ width: '100%' }}
              />
            </Form.Item>
          </>
        );

      case 'vector_search':
        return (
          <>
            <Form.Item label="知识库">
              <Select
                mode="multiple"
                value={config.knowledge_spaces || []}
                onChange={(value) => handleConfigChange('knowledge_spaces', value)}
                placeholder="选择知识库"
                options={[
                  { label: '知识库1', value: 'kb1' },
                  { label: '知识库2', value: 'kb2' },
                ]}
              />
            </Form.Item>
            <Form.Item label="Top K">
              <InputNumber
                min={1}
                max={20}
                value={config.top_k || 5}
                onChange={(value) => handleConfigChange('top_k', value)}
                style={{ width: '100%' }}
              />
            </Form.Item>
            <Form.Item label="相似度阈值">
              <Slider
                min={0}
                max={1}
                step={0.1}
                value={config.score_threshold || 0.3}
                onChange={(value) => handleConfigChange('score_threshold', value)}
                marks={{ 0: '0', 0.5: '0.5', 1: '1' }}
              />
            </Form.Item>
            <Form.Item label="查询键名">
              <Input
                value={config.query_key || 'user_input'}
                onChange={(e) => handleConfigChange('query_key', e.target.value)}
                placeholder="从状态中获取查询的键名"
              />
            </Form.Item>
          </>
        );

      case 'tool_call':
        return (
          <>
            <Form.Item label="工具名称">
              <Input
                value={config.tool_name}
                onChange={(e) => handleConfigChange('tool_name', e.target.value)}
                placeholder="例如: calculator"
              />
            </Form.Item>
            <Form.Item label="参数映射">
              <TextArea
                value={JSON.stringify(config.param_mapping || {}, null, 2)}
                onChange={(e) => {
                  try {
                    const parsed = JSON.parse(e.target.value);
                    handleConfigChange('param_mapping', parsed);
                  } catch (err) {
                    // 忽略JSON解析错误,等待用户输入完整
                  }
                }}
                rows={4}
                placeholder='{"param1": "state_key1"}'
              />
            </Form.Item>
          </>
        );

      case 'conditional':
        return (
          <>
            <Form.Item label="条件键名">
              <Input
                value={config.condition_key}
                onChange={(e) => handleConfigChange('condition_key', e.target.value)}
                placeholder="从状态中获取的键名"
              />
            </Form.Item>
            <Form.Item label="操作符">
              <Select
                value={config.operator || '=='}
                onChange={(value) => handleConfigChange('operator', value)}
                options={[
                  { label: '等于 (==)', value: '==' },
                  { label: '不等于 (!=)', value: '!=' },
                  { label: '大于 (>)', value: '>' },
                  { label: '小于 (<)', value: '<' },
                  { label: '大于等于 (>=)', value: '>=' },
                  { label: '小于等于 (<=)', value: '<=' },
                  { label: '包含 (in)', value: 'in' },
                  { label: '包含 (contains)', value: 'contains' },
                ]}
              />
            </Form.Item>
            <Form.Item label="比较值">
              <Input
                value={config.value}
                onChange={(e) => handleConfigChange('value', e.target.value)}
                placeholder="比较的值"
              />
            </Form.Item>
          </>
        );

      case 'merge':
        return (
          <>
            <Form.Item label="合并键名">
              <Select
                mode="tags"
                value={config.merge_keys || []}
                onChange={(value) => handleConfigChange('merge_keys', value)}
                placeholder="输入要合并的状态键名"
              />
            </Form.Item>
            <Form.Item label="输出键名">
              <Input
                value={config.output_key || 'merged_output'}
                onChange={(e) => handleConfigChange('output_key', e.target.value)}
                placeholder="合并后存储的键名"
              />
            </Form.Item>
          </>
        );

      default:
        return <Empty description="未知节点类型" />;
    }
  };

  return (
    <div className="property-panel">
      <Title level={5} style={{ padding: '16px' }}>
        属性配置
      </Title>
      <div style={{ padding: '0 16px' }}>
        <Form layout="vertical">
          <Form.Item label="节点ID">
            <Input value={selectedNode.id} disabled />
          </Form.Item>
          <Form.Item label="节点类型">
            <Input value={selectedNode.data.nodeType} disabled />
          </Form.Item>
          {renderConfigForm()}
        </Form>
      </div>
    </div>
  );
};

export default PropertyPanel;
