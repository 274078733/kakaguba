import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { List, Tag, Input } from 'antd';
import { SearchOutlined, RightOutlined } from '@ant-design/icons';
import { useStore } from '../../store';

const ProjectList: React.FC = () => {
  const navigate = useNavigate();
  const { projects } = useStore();
  const [keyword, setKeyword] = useState('');

  const filteredProjects = projects.filter(p => p.name.includes(keyword));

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
    <div style={{ backgroundColor: '#f8f8f8', minHeight: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '16px', backgroundColor: '#fff', borderBottom: '1px solid #eee' }}>
        <Input 
          placeholder="搜索项目名称" 
          prefix={<SearchOutlined style={{ color: '#ccc' }} />} 
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          style={{ borderRadius: 20, backgroundColor: '#f5f5f5', border: 'none' }}
        />
      </div>

      <div style={{ flex: 1, padding: '16px', overflowY: 'auto' }}>
        {filteredProjects.length === 0 ? (
          <div style={{ textAlign: 'center', color: '#999', marginTop: 40 }}>暂无项目数据</div>
        ) : (
          filteredProjects.map(item => (
            <div 
              key={item.id}
              onClick={() => navigate(`/mobile/project/detail/${item.id}`)}
              style={{
                backgroundColor: '#fff',
                padding: '16px',
                borderRadius: 8,
                marginBottom: 12,
                boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                cursor: 'pointer'
              }}
            >
              <div style={{ flex: 1, marginRight: 16 }}>
                <div style={{ fontSize: 16, fontWeight: 'bold', color: '#333', marginBottom: 8 }}>
                  {item.name}
                </div>
                <div style={{ fontSize: 13, color: '#666', marginBottom: 8 }}>
                  编号：{item.id}
                </div>
                <Tag color={getStatusColor(item.status)}>{getStatusText(item.status)}</Tag>
              </div>
              <RightOutlined style={{ color: '#bfbfbf' }} />
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ProjectList;
