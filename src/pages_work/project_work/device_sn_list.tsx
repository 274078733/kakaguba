import React, { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Button, Card, List, Result, message } from 'antd';
import { useStore } from '../../store';

const DeviceSnList: React.FC = () => {
  const [searchParams] = useSearchParams();
  const projectId = searchParams.get('projectId');
  const deviceTypeId = searchParams.get('deviceTypeId');
  const { projects, deviceTypes, deviceItems, deleteDeviceItem } = useStore();

  const project = projects.find((p) => p.id === projectId);
  const deviceType = deviceTypes.find((d) => d.id === deviceTypeId);

  const items = useMemo(() => {
    if (!projectId || !deviceTypeId) return [];
    return deviceItems
      .filter((x) => x.projectId === projectId && x.deviceTypeId === deviceTypeId)
      .sort((a, b) => (a.code > b.code ? 1 : -1));
  }, [deviceItems, deviceTypeId, projectId]);

  if (!projectId || !deviceTypeId || !project) {
    return <Result status="404" title="未找到设备信息" subTitle="请从设备列表进入" />;
  }

  return (
    <div style={{ backgroundColor: '#F6F7FB', minHeight: '100%', padding: 16 }}>
      <Card bordered={false} style={{ borderRadius: 12, marginBottom: 12 }} styles={{ body: { padding: 16 } }}>
        <div style={{ fontSize: 16, fontWeight: 700, color: '#1F2329' }}>{deviceType?.name || '设备编号'}</div>
        <div style={{ marginTop: 6, fontSize: 12, color: '#646A73' }}>{project.name}</div>
      </Card>

      <Card bordered={false} style={{ borderRadius: 12 }} styles={{ body: { padding: 0 } }}>
        <List
          dataSource={items}
          locale={{ emptyText: '暂无编号信息' }}
          renderItem={(item) => (
            <List.Item
              style={{ padding: '14px 16px' }}
              actions={[
                <Button
                  key="delete"
                  type="link"
                  danger
                  onClick={() => {
                    deleteDeviceItem(item.id);
                    message.success('已删除');
                  }}
                >
                  删除
                </Button>,
              ]}
            >
              <div style={{ width: '100%', fontSize: 14, fontWeight: 600, color: '#1F2329' }}>{item.code}</div>
            </List.Item>
          )}
        />
      </Card>
    </div>
  );
};

export default DeviceSnList;
