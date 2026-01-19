/**
 * Toolbar - 工具栏组件
 */

import { useNavigate } from 'react-router-dom';
import { Layout, Button, Space, Typography } from 'antd';
import {
  SaveOutlined,
  ArrowLeftOutlined,
  PlayCircleOutlined,
} from '@ant-design/icons';

const { Header } = Layout;
const { Title } = Typography;

interface ToolbarProps {
  onSave: () => void;
  graphName?: string;
}

const Toolbar = ({ onSave, graphName }: ToolbarProps) => {
  const navigate = useNavigate();

  const handleBack = () => {
    navigate('/graphs');
  };

  return (
    <Header
      style={{
        background: '#fff',
        padding: '0 24px',
        borderBottom: '1px solid #e8e8e8',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}
    >
      <Space>
        <Button icon={<ArrowLeftOutlined />} onClick={handleBack}>
          返回
        </Button>
        <Title level={4} style={{ margin: 0 }}>
          {graphName || '新建 Graph'}
        </Title>
      </Space>
      <Space>
        <Button icon={<PlayCircleOutlined />} disabled>
          执行测试
        </Button>
        <Button type="primary" icon={<SaveOutlined />} onClick={onSave}>
          保存
        </Button>
      </Space>
    </Header>
  );
};

export default Toolbar;
