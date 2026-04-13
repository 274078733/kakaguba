import React from 'react';
import { Button, Card, Empty, Space, Tabs, Tag, Typography } from 'antd';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useStore } from '../../store';
import { Project } from '../../types';
import ProjectBaseInfoCard from './components/ProjectBaseInfoCard';
import ProjectEquipmentTab from './components/ProjectEquipmentTab';
import ProjectExceptionFeedbackTab from './components/ProjectExceptionFeedbackTab';
import ProjectMembersTab from './components/ProjectMembersTab';
import ProjectTaskExecutionsTab from './components/ProjectTaskExecutionsTab';

const { Title } = Typography;

const ProjectDetail: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  const { projects, users } = useStore();
  const project = React.useMemo(() => projects.find((p) => p.id === String(id)), [id, projects]);

  const handleBack = () => {
    navigate('/project/list');
  };

  const statusTag = (status: Project['status']) => {
    const color = status === 'active' ? 'processing' : status === 'completed' ? 'success' : status === 'cancelled' ? 'default' : 'warning';
    const label = status === 'active' ? '进行中' : status === 'completed' ? '已完结' : status === 'cancelled' ? '已取消' : '待开始';
    return <Tag color={color}>{label}</Tag>;
  };

  if (!project) {
    return (
      <div>
        <Space style={{ marginBottom: 16 }}>
          <Button icon={<ArrowLeft size={16} />} onClick={handleBack}>
            返回
          </Button>
        </Space>
        <Card>
          <Empty description="未找到该项目" />
        </Card>
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <Space size={12}>
          <Button icon={<ArrowLeft size={16} />} onClick={handleBack}>
            返回
          </Button>
          <div>
            <Title level={4} style={{ margin: 0 }}>
              {project.name}
            </Title>
          </div>
        </Space>
        <Space size={8}>
          {statusTag(project.status)}
          <Tag color={project.completionConfirmed ? 'success' : 'warning'}>
            {project.completionConfirmed ? '已完工确认' : '未完工确认'}
          </Tag>
        </Space>
      </div>

      <div style={{ marginBottom: 12 }}>
        <ProjectBaseInfoCard project={project} />
      </div>

      <Tabs
        defaultActiveKey="tasks"
        items={[
          {
            key: 'tasks',
            label: '任务执行',
            children: <ProjectTaskExecutionsTab projectId={project.id} taskExecutions={project.taskExecutions || []} users={users} />,
          },
          {
            key: 'members',
            label: '参与人员',
            children: <ProjectMembersTab projectId={project.id} members={project.members || []} users={users} />,
          },
          {
            key: 'equipment',
            label: '使用设备',
            children: <ProjectEquipmentTab projectId={project.id} />,
          },
          {
            key: 'exceptions',
            label: '异常反馈',
            children: (
              <ProjectExceptionFeedbackTab
                projectId={project.id}
                legacy={{ note: project.exceptionNote, photos: project.exceptionPhotos, time: project.exceptionTime, byId: project.managerId, byName: project.managerName }}
                feedbacks={project.exceptionFeedbacks || []}
              />
            ),
          },
        ]}
      />
    </div>
  );
};

export default ProjectDetail;
