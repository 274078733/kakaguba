import React, { useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Card, List, Result } from 'antd';
import { useStore } from '../../store';

const DeviceList: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const projectId = searchParams.get('projectId');
  const { projects, deviceTypes, deviceItems } = useStore();

  const project = projects.find((p) => p.id === projectId);

  const deviceTypeItems = useMemo(() => {
    if (!projectId) return [];
    const inProject = deviceItems.filter((x) => x.projectId === projectId);
    const grouped = new Map<string, number>();
    for (const item of inProject) grouped.set(item.deviceTypeId, (grouped.get(item.deviceTypeId) || 0) + 1);
    return Array.from(grouped.entries())
      .map(([deviceTypeId, count]) => {
        const dt = deviceTypes.find((x) => x.id === deviceTypeId);
        return { deviceTypeId, name: dt?.name || '未知设备类型', count };
      })
      .sort((a, b) => b.count - a.count);
  }, [deviceItems, deviceTypes, projectId]);

  if (!projectId || !project) {
    return <Result status="404" title="未找到项目" subTitle="请从项目详情进入" />;
  }

  return (
    <div style={{ backgroundColor: '#F6F7FB', minHeight: '100%', padding: 16 }}>
      <Card bordered={false} style={{ borderRadius: 12, marginBottom: 12 }} styles={{ body: { padding: 16 } }}>
        <div style={{ fontSize: 16, fontWeight: 700, color: '#1F2329' }}>设备列表</div>
        <div style={{ marginTop: 6, fontSize: 12, color: '#646A73' }}>{project.name}</div>
      </Card>

      <Card bordered={false} style={{ borderRadius: 12 }} styles={{ body: { padding: 0 } }}>
        <List
          dataSource={deviceTypeItems}
          locale={{ emptyText: '暂无设备' }}
          renderItem={(item) => (
            <List.Item
              style={{ padding: '14px 16px', cursor: 'pointer' }}
              onClick={() =>
                navigate(
                  `/mobile/project-work/device-sn-list?projectId=${encodeURIComponent(projectId)}&deviceTypeId=${encodeURIComponent(
                    item.deviceTypeId
                  )}`
                )
              }
            >
              <List.Item.Meta
                title={<div style={{ fontSize: 14, fontWeight: 600, color: '#1F2329' }}>{item.name}</div>}
                description={<div style={{ marginTop: 6, fontSize: 12, color: '#646A73' }}>{`${item.count} 台`}</div>}
              />
            </List.Item>
          )}
        />
      </Card>
    </div>
  );
};

export default DeviceList;

