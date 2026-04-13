import React from 'react';
import { Button, Image, Input, Modal, Space, Table, Tabs, Typography } from 'antd';
import type { DeviceItem, DeviceItemStatus, DeviceType, Project } from '../../../types';
import DeviceItemEditModal from './DeviceItemEditModal';

const { Text, Title } = Typography;

type Props = {
  open: boolean;
  deviceType: DeviceType | null;
  items: DeviceItem[];
  projects: Project[];
  onCancel: () => void;
  onEditType: () => void;
  onUpsertItem: (item: DeviceItem) => void;
};

const STATUS_TABS: Array<{ key: DeviceItemStatus; label: string }> = [
  { key: 'idle', label: '闲置' },
  { key: 'in_use', label: '使用' },
  { key: 'maintenance', label: '维保' },
  { key: 'borrowed', label: '外借' },
  { key: 'scrapped', label: '报废' },
];

const DeviceDetailModal: React.FC<Props> = ({ open, deviceType, items, projects, onCancel, onEditType, onUpsertItem }) => {
  const [activeKey, setActiveKey] = React.useState<DeviceItemStatus>('idle');
  const [keyword, setKeyword] = React.useState('');
  const [itemModalOpen, setItemModalOpen] = React.useState(false);
  const [editingItem, setEditingItem] = React.useState<DeviceItem | null>(null);

  React.useEffect(() => {
    if (!open) return;
    setActiveKey('idle');
    setKeyword('');
    setItemModalOpen(false);
    setEditingItem(null);
  }, [open]);

  const filteredByStatus = React.useMemo(() => {
    const k = keyword.trim();
    return items
      .filter((x) => x.status === activeKey)
      .filter((x) => (!k ? true : x.code.includes(k)));
  }, [activeKey, items, keyword]);

  const existingCodes = React.useMemo(() => {
    return items.map((x) => x.code);
  }, [items]);

  const getColumns = React.useCallback(() => {
    const base: any[] = [
      { title: '设备编号', dataIndex: 'code', key: 'code' },
      { title: '入库时间', dataIndex: 'inboundTime', key: 'inboundTime', width: 170 },
    ];

    if (activeKey === 'maintenance') {
      base.push({
        title: '维保类型',
        dataIndex: 'maintenanceType',
        key: 'maintenanceType',
        width: 120,
        render: (v: string) => (v === 'repair' ? '检修' : v === 'cleaning' ? '清洁' : '-'),
      });
    }

    if (activeKey === 'in_use') {
      base.push({ title: '使用开始时间', dataIndex: 'inUseStartTime', key: 'inUseStartTime', width: 170 });
      base.push({ title: '关联项目', dataIndex: 'projectName', key: 'projectName', render: (v: string) => v || '-' });
    }

    if (activeKey === 'borrowed') {
      base.push({ title: '外借时间', dataIndex: 'borrowedTime', key: 'borrowedTime', width: 170 });
      base.push({ title: '外借对象', dataIndex: 'borrowedTo', key: 'borrowedTo', render: (v: string) => v || '-' });
    }

    if (activeKey === 'scrapped') {
      base.push({ title: '报废时间', dataIndex: 'scrappedTime', key: 'scrappedTime', width: 170 });
      base.push({ title: '备注说明', dataIndex: 'scrapNote', key: 'scrapNote', render: (v: string) => v || '-' });
    }

    base.push({
      title: '操作',
      key: 'actions',
      width: 90,
      render: (_: any, record: DeviceItem) => (
        <Button
          type="link"
          size="small"
          onClick={() => {
            setEditingItem(record);
            setItemModalOpen(true);
          }}
        >
          编辑
        </Button>
      ),
    });

    return base;
  }, [activeKey]);

  const counts = React.useMemo(() => {
    const base: Record<DeviceItemStatus, number> = {
      idle: 0,
      in_use: 0,
      maintenance: 0,
      borrowed: 0,
      scrapped: 0,
    };
    items.forEach((x) => {
      base[x.status] += 1;
    });
    return base;
  }, [items]);

  if (!deviceType) return null;

  return (
    <>
      <Modal
        title="设备详情"
        open={open}
        onCancel={onCancel}
        footer={null}
        width={980}
        destroyOnClose
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
          <Image
            width={48}
            height={48}
            style={{ borderRadius: 6, objectFit: 'cover' }}
            src={deviceType.photoUrl}
            fallback="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='48'%3E%3Crect width='48' height='48' fill='%23EEF2FF'/%3E%3C/svg%3E"
            preview={false}
          />
          <div style={{ flex: 1, minWidth: 0 }}>
            <Title level={5} style={{ margin: 0 }}>{deviceType.name}</Title>
            <Text type="secondary">库存：{counts.idle + counts.in_use + counts.maintenance + counts.borrowed}（不含报废）</Text>
          </div>
          <Space>
            <Button onClick={onEditType}>编辑类型</Button>
          </Space>
        </div>

        <Tabs
          activeKey={activeKey}
          onChange={(k) => setActiveKey(k as DeviceItemStatus)}
          items={STATUS_TABS.map((t) => ({
            key: t.key,
            label: `${t.label}(${counts[t.key]})`,
          }))}
        />

        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, marginBottom: 12 }}>
          <Input
            placeholder="按编号搜索"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            allowClear
            style={{ width: 240 }}
          />
          <Button
            type="primary"
            onClick={() => {
              setEditingItem(null);
              setItemModalOpen(true);
            }}
          >
            新增设备
          </Button>
        </div>

        <Table<DeviceItem>
          rowKey="id"
          size="middle"
          pagination={{ pageSize: 8 }}
          dataSource={filteredByStatus}
          locale={{ emptyText: '暂无数据' }}
          columns={getColumns()}
        />
      </Modal>

      <DeviceItemEditModal
        open={itemModalOpen}
        deviceTypeId={deviceType.id}
        projects={projects}
        existingCodes={existingCodes}
        initialStatus={activeKey}
        item={editingItem}
        onCancel={() => {
          setItemModalOpen(false);
          setEditingItem(null);
        }}
        onSubmit={(v) => {
          onUpsertItem(v);
          setItemModalOpen(false);
          setEditingItem(null);
        }}
      />
    </>
  );
};

export default DeviceDetailModal;
