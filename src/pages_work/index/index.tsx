import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Row, Col, Card } from 'antd';
import { 
  ProjectOutlined, 
  TeamOutlined, 
  CheckCircleOutlined, 
  FileDoneOutlined,
  AppstoreOutlined
} from '@ant-design/icons';
import { useStore } from '../../store';

const MobileHome: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser } = useStore();

  const modules = [
    {
      title: '项目',
      icon: <ProjectOutlined style={{ fontSize: 32, color: '#1890ff' }} />,
      path: '/mobile/project'
    },
    {
      title: '人员设备',
      icon: <TeamOutlined style={{ fontSize: 32, color: '#52c41a' }} />,
      path: '/mobile/resource'
    },
    {
      title: '完工确认',
      icon: <CheckCircleOutlined style={{ fontSize: 32, color: '#faad14' }} />,
      path: '/mobile/completion'
    },
    {
      title: '任务完成',
      icon: <FileDoneOutlined style={{ fontSize: 32, color: '#722ed1' }} />,
      path: '/mobile/task'
    }
  ];

  return (
    <div style={{ padding: 16, backgroundColor: '#f8f8f8', minHeight: '100%' }}>
      {/* Header section */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        marginBottom: 24,
        padding: '16px',
        background: 'linear-gradient(135deg, #1890ff 0%, #096dd9 100%)',
        borderRadius: 12,
        color: '#fff'
      }}>
        <div>
          <div style={{ fontSize: 20, fontWeight: 'bold' }}>你好，{currentUser?.name}</div>
          <div style={{ fontSize: 14, opacity: 0.9, marginTop: 4 }}>欢迎使用现场管理系统</div>
        </div>
        <div 
          onClick={() => navigate('/mobile/more')}
          style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center' }}
        >
          <AppstoreOutlined style={{ fontSize: 24 }} />
          <span style={{ fontSize: 12, marginTop: 4 }}>更多</span>
        </div>
      </div>

      {/* Grid Menu */}
      <div style={{ fontSize: 16, fontWeight: 'bold', marginBottom: 16 }}>常用功能</div>
      <Row gutter={[16, 16]}>
        {modules.map((mod, index) => (
          <Col span={12} key={index}>
            <Card 
              hoverable 
              onClick={() => navigate(mod.path)}
              styles={{ body: { padding: 24, display: 'flex', flexDirection: 'column', alignItems: 'center' } }}
              style={{ borderRadius: 12, border: 'none', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}
            >
              {mod.icon}
              <div style={{ marginTop: 12, fontSize: 14, fontWeight: 500, color: '#333' }}>
                {mod.title}
              </div>
            </Card>
          </Col>
        ))}
      </Row>
    </div>
  );
};

export default MobileHome;
