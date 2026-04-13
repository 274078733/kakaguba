import React, { useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Card, List, Result, Tabs } from 'antd';
import { useStore } from '../../store';
import type { DeviceItemStatus } from '../../types';

const statusTabs: Array<{ key: DeviceItemStatus; label: string }> = [
  { key: 'idle', label: '闲置' },
  { key: 'in_use', label: '使用' },
  { key: 'maintenance', label: '维保' },
  { key: 'borrowed', label: '外借' },
];

const DeviceAssetsTypeDetail: React.FC = () => {
  const { typeId } = useParams<{ typeId: string }>();
  const { deviceTypes, deviceItems } = useStore();
  const [activeKey, setActiveKey] = useState<DeviceItemStatus>('idle');

  const deviceType = useMemo(() => deviceTypes.find((x) => x.id === typeId), [deviceTypes, typeId]);

  const rows = useMemo(() => {
    if (!typeId) return [];
    return deviceItems
      .filter((x) => x.deviceTypeId === typeId && x.status === activeKey)
      .sort((a, b) => (a.code > b.code ? 1 : -1));
  }, [activeKey, deviceItems, typeId]);

  if (!typeId || !deviceType) {
    return <Result status="404" title="未找到设备类型" subTitle="请从设备资产列表进入" />;
  }

  return (
    <div style={{ backgroundColor: '#F6F7FB', minHeight: '100%', padding: 16 }}>
      <Card bordered={false} style={{ borderRadius: 12, marginBottom: 12 }} styles={{ body: { padding: 16 } }}>
        <div style={{ fontSize: 16, fontWeight: 700, color: '#1F2329' }}>{deviceType.name}</div>
        <div style={{ marginTop: 8, fontSize: 12, color: '#646A73' }}>存放地点</div>
        <div style={{ marginTop: 4, fontSize: 13, color: '#1F2329' }}>{deviceType.storageLocation || '未设置'}</div>
      </Card>

      <Card bordered={false} style={{ borderRadius: 12 }} styles={{ body: { padding: 0 } }}>
        <Tabs
          activeKey={activeKey}
          onChange={(k) => setActiveKey(k as DeviceItemStatus)}
          tabBarStyle={{ padding: '0 16px', marginBottom: 0 }}
          items={statusTabs.map((t) => ({
            key: t.key,
            label: <span style={{ whiteSpace: 'nowrap' }}>{t.label}</span>,
            children: (
              <List
                dataSource={rows}
                locale={{ emptyText: '暂无设备' }}
                renderItem={(item) => (
                  <List.Item style={{ padding: '14px 16px' }}>
                    <div style={{ fontSize: 14, fontWeight: 600, color: '#1F2329' }}>{item.code}</div>
                  </List.Item>
                )}
              />
            ),
          }))}
        />
      </Card>
    </div>
  );
};

export default DeviceAssetsTypeDetail;

