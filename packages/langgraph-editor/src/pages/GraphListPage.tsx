/**
 * Graph列表页面
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Layout,
  Card,
  Button,
  Table,
  Space,
  Modal,
  message,
  Input,
  Tag,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  PlayCircleOutlined,
} from '@ant-design/icons';
import useSWR from 'swr';
import { graphApi } from '@/api/graph';
import type { GraphConfig } from '@/types/graph';
import { formatTimestamp } from '@/utils/graphConversion';

const { Header, Content } = Layout;
const { Search } = Input;

const GraphListPage = () => {
  const navigate = useNavigate();
  const [searchText, setSearchText] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);

  // 使用SWR获取Graph列表
  const { data, error, isLoading, mutate } = useSWR(
    ['graphs', searchText, page, pageSize],
    () =>
      graphApi.listGraphs({
        graph_name: searchText || undefined,
        page,
        page_size: pageSize,
      })
  );

  const handleCreate = () => {
    navigate('/graphs/create');
  };

  const handleEdit = (graphId: string) => {
    navigate(`/graphs/${graphId}/edit`);
  };

  const handleDelete = (graph: GraphConfig) => {
    Modal.confirm({
      title: '确认删除',
      content: `确定要删除 Graph "${graph.graph_name}" 吗？此操作不可恢复。`,
      okText: '删除',
      okType: 'danger',
      cancelText: '取消',
      onOk: async () => {
        try {
          await graphApi.deleteGraph({ graph_id: graph.id });
          message.success('删除成功');
          mutate(); // 刷新列表
        } catch (error: any) {
          message.error(error.message || '删除失败');
        }
      },
    });
  };

  const handleSearch = (value: string) => {
    setSearchText(value);
    setPage(1);
  };

  const columns = [
    {
      title: 'Graph名称',
      dataIndex: 'graph_name',
      key: 'graph_name',
      width: 200,
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
    },
    {
      title: '节点数',
      key: 'nodes',
      width: 100,
      render: (_: any, record: GraphConfig) => record.nodes.length,
    },
    {
      title: '入口节点',
      dataIndex: 'entry_node',
      key: 'entry_node',
      width: 150,
    },
    {
      title: '可见性',
      key: 'is_public',
      width: 100,
      render: (_: any, record: GraphConfig) => (
        <Tag color={record.is_public ? 'green' : 'default'}>
          {record.is_public ? '公开' : '私有'}
        </Tag>
      ),
    },
    {
      title: '创建时间',
      dataIndex: 'gmt_created',
      key: 'gmt_created',
      width: 180,
      render: (time: string) => (time ? formatTimestamp(time) : '-'),
    },
    {
      title: '操作',
      key: 'actions',
      width: 200,
      render: (_: any, record: GraphConfig) => (
        <Space>
          <Button
            type="link"
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record.id)}
          >
            编辑
          </Button>
          <Button
            type="link"
            size="small"
            icon={<PlayCircleOutlined />}
            onClick={() => navigate(`/graphs/${record.id}/execute`)}
          >
            执行
          </Button>
          <Button
            type="link"
            size="small"
            danger
            icon={<DeleteOutlined />}
            onClick={() => handleDelete(record)}
          >
            删除
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <Layout style={{ height: '100vh' }}>
      <Header style={{ background: '#fff', padding: '0 24px' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            height: '100%',
          }}
        >
          <h1 style={{ margin: 0, fontSize: 20 }}>LangGraph 可视化编辑器</h1>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
            创建 Graph
          </Button>
        </div>
      </Header>
      <Content style={{ padding: 24, overflow: 'auto' }}>
        <Card>
          <Space direction="vertical" style={{ width: '100%' }} size="large">
            <Search
              placeholder="搜索 Graph 名称"
              allowClear
              enterButton="搜索"
              size="large"
              onSearch={handleSearch}
              style={{ maxWidth: 500 }}
            />
            <Table
              columns={columns}
              dataSource={data?.graphs || []}
              rowKey="id"
              loading={isLoading}
              pagination={{
                current: page,
                pageSize,
                total: data?.total || 0,
                onChange: (newPage) => setPage(newPage),
                showSizeChanger: false,
                showTotal: (total) => `共 ${total} 个 Graph`,
              }}
            />
          </Space>
        </Card>
      </Content>
    </Layout>
  );
};

export default GraphListPage;
