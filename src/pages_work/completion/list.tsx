import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Tabs, List, Tag, Select } from 'antd';
import { useStore } from '../../store';

const { Option } = Select;

const CompletionList: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const projectIdParam = searchParams.get('projectId');
  
  const { projects, mobileCompletions } = useStore() as any;
  const [activeProject, setActiveProject] = useState<string | undefined>(projectIdParam || undefined);

  if (!activeProject && projects.length > 0) {
    setActiveProject(projects[0].id);
  }

  const completions = mobileCompletions || [];
  const currentCompletions = completions.filter((c: any) => c.projectId === activeProject);
  
  const pendingItems = currentCompletions.filter((c: any) => c.status === 'pending');
  const confirmedItems = currentCompletions.filter((c: any) => c.status === 'confirmed');

  const handleProjectChange = (value: string) => {
    setActiveProject(value);
  };

  const renderList = (data: any[]) => (
    <List
      itemLayout="horizontal"
      dataSource={data}
      renderItem={item => (
        <List.Item 
          onClick={() => navigate(`/mobile/completion/detail/${item.id}`)}
          style={{ padding: '16px', backgroundColor: '#fff', marginBottom: 8, borderRadius: 8, cursor: 'pointer' }}
        >
          <List.Item.Meta
            title={<span style={{ fontWeight: 500, fontSize: 16 }}>{item.title}</span>}
            description={
              <div style={{ marginTop: 8 }}>
                <div style={{ color: '#666', fontSize: 13 }}>发起人：{item.creatorName || '系统'}</div>
                <div style={{ color: '#666', fontSize: 13, marginTop: 4 }}>发起时间：{item.createdAt}</div>
                <div style={{ marginTop: 8 }}>
                  <Tag color={item.status === 'pending' ? 'processing' : 'success'}>
                    {item.status === 'pending' ? '待确认' : '已确认'}
                  </Tag>
                </div>
              </div>
            }
          />
        </List.Item>
      )}
    />
  );

  return (
    <div style={{ backgroundColor: '#f8f8f8', minHeight: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '16px', backgroundColor: '#fff', borderBottom: '1px solid #eee' }}>
        <Select 
          style={{ width: '100%' }} 
          placeholder="请选择项目" 
          value={activeProject} 
          onChange={handleProjectChange}
        >
          <Option value="">全部完工确认</Option>
          {projects.map(p => (
            <Option key={p.id} value={p.id}>{p.name}</Option>
          ))}
        </Select>
      </div>

      <div style={{ flex: 1, padding: '0 16px', overflowY: 'auto' }}>
        <Tabs 
          defaultActiveKey="pending" 
          items={[
            { key: 'pending', label: `待确认 (${pendingItems.length})`, children: renderList(pendingItems) },
            { key: 'confirmed', label: `已确认 (${confirmedItems.length})`, children: renderList(confirmedItems) }
          ]}
        />
      </div>
    </div>
  );
};

export default CompletionList;
