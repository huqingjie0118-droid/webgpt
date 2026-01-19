/**
 * Graph编辑器页面
 */

import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Layout, message } from 'antd';
import GraphEditor from '@/components/GraphEditor';
import { useGraphStore } from '@/stores/graphStore';

const { Content } = Layout;

interface GraphEditorPageProps {
  mode: 'create' | 'edit';
}

const GraphEditorPage = ({ mode }: GraphEditorPageProps) => {
  const { graphId } = useParams<{ graphId: string }>();
  const navigate = useNavigate();
  const { loadGraph, reset } = useGraphStore();

  useEffect(() => {
    if (mode === 'edit' && graphId) {
      // 编辑模式: 加载Graph配置
      loadGraph(graphId).catch((error) => {
        message.error('加载 Graph 失败: ' + error.message);
        navigate('/graphs');
      });
    } else if (mode === 'create') {
      // 创建模式: 重置状态
      reset();
    }

    return () => {
      // 离开页面时重置状态
      reset();
    };
  }, [mode, graphId]);

  return (
    <Layout style={{ height: '100vh' }}>
      <Content>
        <GraphEditor graphId={graphId} mode={mode} />
      </Content>
    </Layout>
  );
};

export default GraphEditorPage;
