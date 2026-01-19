/**
 * ExecutionPage - Graph执行页面
 */

import { useParams, useNavigate } from 'react-router-dom';
import { Layout, Button, Typography } from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';
import ExecutionView from '@/components/ExecutionView';

const { Header, Content } = Layout;
const { Title } = Typography;

const ExecutionPage = () => {
  const { graphId } = useParams<{ graphId: string }>();
  const navigate = useNavigate();

  if (!graphId) {
    navigate('/graphs');
    return null;
  }

  return (
    <Layout style={{ height: '100vh' }}>
      <Header
        style={{
          background: '#fff',
          padding: '0 24px',
          borderBottom: '1px solid #e8e8e8',
          display: 'flex',
          alignItems: 'center',
        }}
      >
        <Button
          icon={<ArrowLeftOutlined />}
          onClick={() => navigate('/graphs')}
          style={{ marginRight: 16 }}
        >
          返回列表
        </Button>
        <Title level={4} style={{ margin: 0 }}>
          Graph 执行
        </Title>
      </Header>
      <Content>
        <ExecutionView graphId={graphId} />
      </Content>
    </Layout>
  );
};

export default ExecutionPage;
