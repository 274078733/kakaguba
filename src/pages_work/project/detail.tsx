import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button, Card, Descriptions, Result, Tag } from 'antd';
import { FileDoneOutlined } from '@ant-design/icons';
import { useStore } from '../../store';

const ProjectDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { projects } = useStore();

  const project = projects.find(p => p.id === id);

  if (!project) {
    return <Result status="404" title="未找到该项目" subTitle="该项目可能已被删除" />;
  }

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'pending': return 'default';
      case 'active': return 'processing';
      case 'completed': return 'success';
      case 'cancelled': return 'error';
      default: return 'default';
    }
  };

  const getStatusText = (status: string) => {
    switch(status) {
      case 'pending': return '未开始';
      case 'active': return '进行中';
      case 'completed': return '已完成';
      case 'cancelled': return '已取消';
      default: return '未知';
    }
  };

  return (
    <div style={{ backgroundColor: '#F6F7FB', minHeight: '100%', padding: 16 }}>
      <Card bordered={false} style={{ borderRadius: 12, marginBottom: 12 }} styles={{ body: { padding: 16 } }}>
        <div style={{ fontSize: 18, fontWeight: 700, color: '#1F2329' }}>{project.name}</div>
        <div style={{ marginTop: 8, fontSize: 12, color: '#646A73' }}>负责人：{project.managerName}</div>
        <Descriptions column={1} labelStyle={{ color: '#646A73' }} contentStyle={{ color: '#1F2329' }} style={{ marginTop: 12 }}>
          <Descriptions.Item label="项目编号">{project.id}</Descriptions.Item>
          <Descriptions.Item label="开始时间">{project.startTime}</Descriptions.Item>
          <Descriptions.Item label="结束时间">{project.endTime}</Descriptions.Item>
          <Descriptions.Item label="项目状态">
            <Tag color={getStatusColor(project.status)}>{getStatusText(project.status)}</Tag>
          </Descriptions.Item>
          <Descriptions.Item label="描述备注">{project.description || '暂无描述'}</Descriptions.Item>
        </Descriptions>
      </Card>

      <Button
        type="primary"
        block
        size="large"
        icon={<FileDoneOutlined />}
        onClick={() => navigate(`/mobile/task?projectId=${id}`)}
        style={{ height: 44, borderRadius: 12 }}
      >
        查看关联任务
      </Button>
    </div>
  );
};

export default ProjectDetail;
