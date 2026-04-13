import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Tabs, List, Tag, Select } from 'antd';
import { useStore } from '../../store';

const { Option } = Select;

const ResourceIndex: React.FC = () => {
  const [searchParams] = useSearchParams();
  const projectIdParam = searchParams.get('projectId');
  
  const { projects, users, deviceItems, deviceTypes } = useStore();
  const [activeProject, setActiveProject] = useState<string | undefined>(projectIdParam || undefined);

  // If no active project, but projects exist, default to the first one (for demo)
  if (!activeProject && projects.length > 0) {
    setActiveProject(projects[0].id);
  }

  const handleProjectChange = (value: string) => {
    setActiveProject(value);
  };

  const getEquipmentStatusColor = (status: string) => {
    switch(status) {
      case 'idle': return 'default';
      case 'in_use': return 'processing';
      case 'maintenance': return 'warning';
      case 'borrowed': return 'processing';
      case 'scrapped': return 'error';
      default: return 'default';
    }
  };

  const getEquipmentStatusText = (status: string) => {
    switch(status) {
      case 'idle': return '闲置';
      case 'in_use': return '使用中';
      case 'maintenance': return '维修中';
      case 'borrowed': return '借用中';
      case 'scrapped': return '已报废';
      default: return '未知';
    }
  };

  // Mock filtering staff by project (since we don't have project-staff relation in mock data, we just show all or random)
  // For realism, let's just show all staff as "Project Staff" for now
  const projectStaff = users.slice(0, 5); 
  
  // Mock filtering equipment by project
  const projectEquipment = deviceItems.slice(0, 3);

  const StaffTab = () => (
    <List
      itemLayout="horizontal"
      dataSource={projectStaff}
      renderItem={item => (
        <List.Item style={{ padding: '16px', backgroundColor: '#fff', marginBottom: 8, borderRadius: 8 }}>
          <List.Item.Meta
            title={<span style={{ fontWeight: 500 }}>{item.name}</span>}
            description={
              <div style={{ marginTop: 8 }}>
                <div>部门: {item.department || '无'}</div>
                <div>电话: {item.phone || '无'}</div>
                <div>角色: {item.role}</div>
              </div>
            }
          />
        </List.Item>
      )}
    />
  );

  const EquipmentTab = () => (
    <List
      itemLayout="horizontal"
      dataSource={projectEquipment}
      renderItem={item => {
        const typeInfo = deviceTypes.find(t => t.id === item.deviceTypeId);
        return (
          <List.Item style={{ padding: '16px', backgroundColor: '#fff', marginBottom: 8, borderRadius: 8 }}>
            <List.Item.Meta
              title={<span style={{ fontWeight: 500 }}>{typeInfo?.name || '未知设备'}</span>}
              description={
                <div style={{ marginTop: 8 }}>
                  <div>编号: {item.code}</div>
                  <div>位置: {typeInfo?.storageLocation || '未知'}</div>
                  <div style={{ marginTop: 8 }}>
                    <Tag color={getEquipmentStatusColor(item.status)}>
                      {getEquipmentStatusText(item.status)}
                    </Tag>
                  </div>
                </div>
              }
            />
          </List.Item>
        );
      }}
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
          {projects.map(p => (
            <Option key={p.id} value={p.id}>{p.name}</Option>
          ))}
        </Select>
      </div>
      
      <div style={{ flex: 1, padding: '0 16px', overflowY: 'auto' }}>
        {!activeProject ? (
          <div style={{ textAlign: 'center', color: '#999', marginTop: 40 }}>请先选择一个项目</div>
        ) : (
          <Tabs 
            defaultActiveKey="staff" 
            items={[
              { key: 'staff', label: '项目人员', children: <StaffTab /> },
              { key: 'equipment', label: '项目设备', children: <EquipmentTab /> }
            ]}
          />
        )}
      </div>
    </div>
  );
};

export default ResourceIndex;
