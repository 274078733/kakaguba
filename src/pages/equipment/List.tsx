import React from 'react';
import { Button, Card, Dropdown, Image, Input, Popconfirm, Space, Typography, message } from 'antd';
import { MoreOutlined, PlusOutlined } from '@ant-design/icons';
import { useStore } from '../../store';
import type { DeviceItem, DeviceType } from '../../types';
import DeviceDetailPanel from './components/DeviceDetailPanel';
import DeviceTypeEditModal from './components/DeviceTypeEditModal';

const { Title } = Typography;

type SummaryRow = {
  id: string;
  name: string;
  photoUrl?: string;
  storageLocation?: string;
  total: number;
  idle: number;
  inUse: number;
  maintenance: number;
};

const EquipmentList: React.FC = () => {
  const { deviceTypes, deviceItems, projects, setDeviceTypes, setDeviceItems, updateDeviceType, upsertDeviceItem } = useStore();

  const [keyword, setKeyword] = React.useState('');
  const [selectedTypeId, setSelectedTypeId] = React.useState<string | null>(null);
  const [typeModalOpen, setTypeModalOpen] = React.useState(false);
  const [editingType, setEditingType] = React.useState<DeviceType | null>(null);

  React.useEffect(() => {
    if (selectedTypeId && deviceTypes.some((t) => t.id === selectedTypeId)) return;
    setSelectedTypeId(deviceTypes[0]?.id || null);
  }, [deviceTypes, selectedTypeId]);

  const rows = React.useMemo<SummaryRow[]>(() => {
    const map = new Map<string, SummaryRow>();

    deviceTypes.forEach((t) => {
      map.set(t.id, {
        id: t.id,
        name: t.name,
        photoUrl: t.photoUrl,
        storageLocation: t.storageLocation,
        total: 0,
        idle: 0,
        inUse: 0,
        maintenance: 0,
      });
    });

    deviceItems.forEach((it) => {
      const r = map.get(it.deviceTypeId);
      if (!r) return;
      if (it.status !== 'scrapped') r.total += 1;
      if (it.status === 'idle') r.idle += 1;
      if (it.status === 'in_use') r.inUse += 1;
      if (it.status === 'maintenance') r.maintenance += 1;
    });

    return Array.from(map.values());
  }, [deviceItems, deviceTypes]);

  const filteredRows = React.useMemo(() => {
    const k = keyword.trim();
    if (!k) return rows;
    return rows.filter((r) => r.name.includes(k));
  }, [keyword, rows]);

  const selectedType = React.useMemo(() => {
    if (!selectedTypeId) return null;
    return deviceTypes.find((t) => t.id === selectedTypeId) || null;
  }, [deviceTypes, selectedTypeId]);

  const selectedItems = React.useMemo(() => {
    if (!selectedTypeId) return [];
    return deviceItems.filter((x) => x.deviceTypeId === selectedTypeId);
  }, [deviceItems, selectedTypeId]);

  const handleCreateType = () => {
    setEditingType(null);
    setTypeModalOpen(true);
  };

  const handleSubmitType = (values: { name: string; photoUrl?: string; storageLocation?: string }) => {
    if (editingType) {
      updateDeviceType(editingType.id, { name: values.name, photoUrl: values.photoUrl, storageLocation: values.storageLocation });
      message.success('设备类型已更新');
      setTypeModalOpen(false);
      return;
    }

    const next: DeviceType = {
      id: `dt_${Date.now()}`,
      name: values.name,
      photoUrl: values.photoUrl,
      storageLocation: values.storageLocation,
    };
    setDeviceTypes([next, ...deviceTypes]);
    message.success('设备类型已新增');
    setTypeModalOpen(false);
  };

  const handleUpsertItem = (item: DeviceItem) => {
    upsertDeviceItem(item);
    message.success('设备条目已保存');
  };

  const handleDeleteItem = (id: string) => {
    setDeviceItems(deviceItems.filter((x) => x.id !== id));
    message.success('设备条目已删除');
  };

  const handleDeleteType = (id: string) => {
    setDeviceTypes(deviceTypes.filter((t) => t.id !== id));
    setDeviceItems(deviceItems.filter((x) => x.deviceTypeId !== id));
    message.success('设备类型已删除');
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <Title level={4} style={{ margin: 0 }}>设备管理</Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleCreateType}>
          新增设备类型
        </Button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '360px 1fr', gap: 16 }}>
        <div style={{ border: '1px solid #CBD5E1', borderRadius: 8, padding: 12, background: '#FFFFFF' }}>
          <Space direction="vertical" size={12} style={{ width: '100%' }}>
            <Input
              placeholder="搜索设备名称"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              allowClear
            />
            {filteredRows.map((r) => {
              const selected = r.id === selectedTypeId;

              return (
                <Card
                  key={r.id}
                  size="small"
                  hoverable
                  onClick={() => setSelectedTypeId(r.id)}
                  style={{
                    border: selected ? '1px solid #007AFF' : '1px solid #CBD5E1',
                    background: selected ? 'rgba(0, 122, 255, 0.03)' : '#FFFFFF',
                  }}
                  styles={{ body: { padding: 12 } }}
                >
                  <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                    <Image
                      width={44}
                      height={44}
                      style={{ borderRadius: 8, objectFit: 'cover', flex: '0 0 auto' }}
                      src={r.photoUrl}
                      fallback="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='44' height='44'%3E%3Crect width='44' height='44' fill='%23EEF2FF'/%3E%3C/svg%3E"
                      preview={false}
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
                        <div style={{ color: '#1A2B3C', fontWeight: 700, lineHeight: '20px' }}>{r.name}</div>
                        <Dropdown
                          trigger={['click']}
                          menu={{
                            items: [
                              {
                                key: 'edit',
                                label: '编辑',
                                onClick: (e) => {
                                  e.domEvent.stopPropagation();
                                  const t = deviceTypes.find((x) => x.id === r.id) || null;
                                  setEditingType(t);
                                  setTypeModalOpen(true);
                                },
                              },
                              {
                                key: 'delete',
                                label: (
                                  <Popconfirm
                                    title="确认删除该设备类型吗？"
                                    description="删除后将同时移除该类型下的设备清单。"
                                    okText="确定"
                                    cancelText="取消"
                                    okButtonProps={{ danger: true }}
                                    onConfirm={(e) => {
                                      e?.stopPropagation();
                                      handleDeleteType(r.id);
                                    }}
                                  >
                                    <span style={{ color: '#EF4444' }} onClick={(e) => e.stopPropagation()}>
                                      删除
                                    </span>
                                  </Popconfirm>
                                ),
                              },
                            ],
                          }}
                        >
                          <Button type="text" size="small" icon={<MoreOutlined />} onClick={(e) => e.stopPropagation()} />
                        </Dropdown>
                      </div>
                      <div style={{ marginTop: 3, color: '#4B5E71', fontSize: 12, lineHeight: '18px' }}>
                        存放地点：{r.storageLocation || '-'}
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </Space>
        </div>

        <div style={{ border: '1px solid #CBD5E1', borderRadius: 8, padding: 16, background: '#FFFFFF' }}>
          <DeviceDetailPanel
            deviceType={selectedType}
            items={selectedItems}
            projects={projects}
            onUpsertItem={handleUpsertItem}
            onDeleteItem={handleDeleteItem}
          />
        </div>
      </div>

      <DeviceTypeEditModal
        open={typeModalOpen}
        deviceType={editingType}
        onCancel={() => {
          setTypeModalOpen(false);
          setEditingType(null);
        }}
        onSubmit={handleSubmitType}
      />
    </div>
  );
};

export default EquipmentList;
