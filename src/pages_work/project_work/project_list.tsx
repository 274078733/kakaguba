import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Input, List, Tag } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import { useStore } from '../../store';

const statusColor: Record<string, string> = {
  pending: 'default',
  active: 'processing',
  completed: 'success',
  cancelled: 'error',
};

const statusText: Record<string, string> = {
  pending: '未开始',
  active: '进行中',
  completed: '已完成',
  cancelled: '已取消',
};

const ProjectWorkList: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser, projects } = useStore();
  const [keyword, setKeyword] = useState('');

  const myProjects = useMemo(() => {
    return projects
      .filter((p) => p.managerId === currentUser.id || p.members?.some((m) => m.id === currentUser.id))
      .filter((p) => (keyword ? p.name.includes(keyword) : true));
  }, [currentUser.id, keyword, projects]);

  return (
    <div style={{ backgroundColor: '#F6F7FB', minHeight: '100%', padding: 16 }}>
      <Card bordered={false} style={{ borderRadius: 12, marginBottom: 12 }} styles={{ body: { padding: 16 } }}>
        <Input
          placeholder="搜索项目名称"
          prefix={<SearchOutlined style={{ color: '#B8BCC4' }} />}
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          allowClear
          style={{ borderRadius: 20, backgroundColor: '#F5F7FA', border: 'none' }}
        />
      </Card>

      <Card bordered={false} style={{ borderRadius: 12 }} styles={{ body: { padding: 0 } }}>
        <List
          dataSource={myProjects}
          locale={{ emptyText: '暂无你参与的项目' }}
          renderItem={(item) => (
            <List.Item
              style={{ padding: '14px 16px', cursor: 'pointer' }}
              onClick={() => navigate(`/mobile/project-work/detail/${item.id}`)}
            >
              <List.Item.Meta
                title={
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                    <div style={{ fontSize: 14, fontWeight: 600, color: '#1F2329' }}>{item.name}</div>
                    <Tag color={statusColor[item.status] || 'default'}>{statusText[item.status] || '未知'}</Tag>
                  </div>
                }
                description={
                  <div style={{ marginTop: 6, fontSize: 12, color: '#646A73' }}>
                    <div>{`${item.startTime} ~ ${item.endTime}`}</div>
                    <div style={{ marginTop: 4, display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <span>{`负责人：${item.managerName}`}</span>
                      <Tag color={item.completionConfirmed ? 'success' : 'default'} style={{ marginInlineEnd: 0 }}>
                        {item.completionConfirmed ? '已完工确认' : '未完工确认'}
                      </Tag>
                    </div>
                  </div>
                }
              />
            </List.Item>
          )}
        />
      </Card>
    </div>
  );
};

export default ProjectWorkList;
