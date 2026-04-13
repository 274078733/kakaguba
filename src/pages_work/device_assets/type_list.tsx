import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Input, List } from 'antd';
import { useStore } from '../../store';

const DeviceAssetsTypeList: React.FC = () => {
  const navigate = useNavigate();
  const { deviceTypes, deviceItems } = useStore();
  const [keyword, setKeyword] = useState('');

  const rows = useMemo(() => {
    const normalized = keyword.trim().toLowerCase();
    return deviceTypes
      .map((dt) => {
        const available = deviceItems.filter((x) => x.deviceTypeId === dt.id && x.status === 'idle').length;
        return { id: dt.id, name: dt.name, available };
      })
      .filter((r) => (!normalized ? true : r.name.toLowerCase().includes(normalized)))
      .sort((a, b) => b.available - a.available);
  }, [deviceItems, deviceTypes, keyword]);

  return (
    <div style={{ backgroundColor: '#F6F7FB', minHeight: '100%', padding: 16 }}>
      <Card bordered={false} style={{ borderRadius: 12, marginBottom: 12 }} styles={{ body: { padding: 16 } }}>
        <Input
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="搜索设备类型"
          allowClear
        />
      </Card>

      <Card bordered={false} style={{ borderRadius: 12 }} styles={{ body: { padding: 0 } }}>
        <List
          dataSource={rows}
          locale={{ emptyText: '暂无设备类型' }}
          renderItem={(row) => (
            <List.Item
              style={{ padding: '18px 16px', cursor: 'pointer' }}
              onClick={() => navigate(`/mobile/device-assets/type/${encodeURIComponent(row.id)}`)}
            >
              <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: '#1F2329', minWidth: 0 }}>{row.name}</div>
                <div style={{ fontSize: 13, color: '#646A73', flex: 'none', whiteSpace: 'nowrap' }}>{`${row.available} 可用`}</div>
              </div>
            </List.Item>
          )}
        />
      </Card>
    </div>
  );
};

export default DeviceAssetsTypeList;
