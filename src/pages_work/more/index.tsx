import React from 'react';
import { useNavigate } from 'react-router-dom';
import { List, Avatar } from 'antd';
import { 
  ProjectOutlined, 
  TeamOutlined, 
  CheckCircleOutlined, 
  FileDoneOutlined,
  RightOutlined
} from '@ant-design/icons';

const MobileMore: React.FC = () => {
  const navigate = useNavigate();

  const data = [
    {
      title: '项目管理',
      description: '查看分配给您的项目列表及详情',
      icon: <ProjectOutlined style={{ color: '#1890ff' }} />,
      path: '/mobile/project'
    },
    {
      title: '人员与设备',
      description: '按项目查看相关人员与设备状态',
      icon: <TeamOutlined style={{ color: '#52c41a' }} />,
      path: '/mobile/resource'
    },
    {
      title: '完工确认',
      description: '提交和确认完工状态',
      icon: <CheckCircleOutlined style={{ color: '#faad14' }} />,
      path: '/mobile/completion'
    },
    {
      title: '任务完成',
      description: '查看任务，拍照上传与备注',
      icon: <FileDoneOutlined style={{ color: '#722ed1' }} />,
      path: '/mobile/task'
    }
  ];

  return (
    <div style={{ backgroundColor: '#f8f8f8', minHeight: '100%', padding: '16px' }}>
      <div style={{ 
        backgroundColor: '#fff', 
        borderRadius: 12, 
        overflow: 'hidden',
        boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
      }}>
        <List
          itemLayout="horizontal"
          dataSource={data}
          renderItem={(item) => (
            <List.Item 
              onClick={() => navigate(item.path)}
              style={{ padding: '16px', cursor: 'pointer', borderBottom: '1px solid #f0f0f0' }}
              actions={[<RightOutlined style={{ color: '#bfbfbf' }} />]}
            >
              <List.Item.Meta
                avatar={
                  <Avatar style={{ backgroundColor: '#f0f5ff' }} icon={item.icon} />
                }
                title={<span style={{ fontSize: 16, fontWeight: 500 }}>{item.title}</span>}
                description={<span style={{ fontSize: 13, color: '#888' }}>{item.description}</span>}
              />
            </List.Item>
          )}
        />
      </div>
    </div>
  );
};

export default MobileMore;
