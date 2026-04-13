import React from 'react';
import { Modal, Space, Table, Typography, Select } from 'antd';
import type { DeviceItem } from '../../../types';
import { useStore } from '../../../store';

const { Text } = Typography;

type HistoryRow = {
  key: string;
  type: string;
  startTime: string;
  endTime: string;
  detail: string;
};

type Props = {
  open: boolean;
  item: DeviceItem | null;
  onCancel: () => void;
};

const DeviceItemHistoryModal: React.FC<Props> = ({ open, item, onCancel }) => {
  const { deviceItemEvents } = useStore();
  const [typeFilter, setTypeFilter] = React.useState<'in_use' | 'maintenance' | 'borrowed' | undefined>(undefined);

  React.useEffect(() => {
    if (!open) return;
    setTypeFilter(undefined);
  }, [open, item?.id]);

  const rows = React.useMemo<HistoryRow[]>(() => {
    if (!item) return [];
    const evs = deviceItemEvents
      .filter((e) => e.deviceItemId === item.id)
      .filter((e) => (typeFilter ? e.type === typeFilter : true))
      .slice()
      .sort((a, b) => String(b.startTime).localeCompare(String(a.startTime)));

    if (evs.length > 0) {
      return evs.map((e) => {
        const typeLabel = e.type === 'in_use' ? '使用' : e.type === 'maintenance' ? '维保' : '外借';
        const detail =
          e.type === 'in_use'
            ? e.projectName
              ? `关联项目：${e.projectName}`
              : '-'
            : e.type === 'maintenance'
              ? `维保类型：${e.maintenanceType === 'repair' ? '检修' : e.maintenanceType === 'cleaning' ? '清洁' : '-'}`
              : e.borrowedTo
                ? `外借对象：${e.borrowedTo}`
                : '-';

        return {
          key: e.id,
          type: typeLabel,
          startTime: e.startTime,
          endTime: e.endTime || '-',
          detail,
        };
      });
    }

    const fallback: HistoryRow[] = [];

    if (item.inUseStartTime) {
      fallback.push({
        key: 'in_use',
        type: '使用',
        startTime: item.inUseStartTime,
        endTime: '-',
        detail: item.projectName ? `关联项目：${item.projectName}` : '-',
      });
    }

    if (item.maintenanceStartTime) {
      const m = item.maintenanceType === 'repair' ? '检修' : item.maintenanceType === 'cleaning' ? '清洁' : '-';
      fallback.push({
        key: 'maintenance',
        type: '维保',
        startTime: item.maintenanceStartTime,
        endTime: '-',
        detail: `维保类型：${m}`,
      });
    }

    if (item.borrowedTime) {
      fallback.push({
        key: 'borrowed',
        type: '外借',
        startTime: item.borrowedTime,
        endTime: '-',
        detail: item.borrowedTo ? `外借对象：${item.borrowedTo}` : '-',
      });
    }

    return fallback;
  }, [deviceItemEvents, item, typeFilter]);

  const counts = React.useMemo(() => {
    if (!item) return { inUse: 0, maintenance: 0, borrowed: 0 };
    const evs = deviceItemEvents.filter((e) => e.deviceItemId === item.id);
    return {
      inUse: evs.filter((e) => e.type === 'in_use').length,
      maintenance: evs.filter((e) => e.type === 'maintenance').length,
      borrowed: evs.filter((e) => e.type === 'borrowed').length,
    };
  }, [deviceItemEvents, item]);

  return (
    <Modal
      title="设备历史使用记录"
      open={open}
      onCancel={onCancel}
      footer={null}
      width={860}
      destroyOnClose
    >
      <div style={{ marginBottom: 12 }}>
        <Text type="secondary">设备编号：{item?.code || '-'}</Text>
      </div>

      <div style={{ marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <Select
            placeholder="类型"
            style={{ width: 160 }}
            allowClear
            value={typeFilter}
            onChange={(v) => setTypeFilter(v)}
            options={[
              { label: '使用', value: 'in_use' },
              { label: '维保', value: 'maintenance' },
              { label: '外借', value: 'borrowed' },
            ]}
          />
          <Space size={16} wrap>
            <Text>使用次数：{counts.inUse}</Text>
            <Text>维保次数：{counts.maintenance}</Text>
            <Text>外借次数：{counts.borrowed}</Text>
          </Space>
        </div>
      </div>

      <Table<HistoryRow>
        rowKey="key"
        dataSource={rows}
        pagination={false}
        locale={{ emptyText: '暂无记录' }}
        columns={[
          { title: '类型', dataIndex: 'type', key: 'type', width: 90 },
          { title: '开始时间', dataIndex: 'startTime', key: 'startTime', width: 180 },
          { title: '结束时间', dataIndex: 'endTime', key: 'endTime', width: 120 },
          { title: '说明', dataIndex: 'detail', key: 'detail' },
        ]}
      />
    </Modal>
  );
};

export default DeviceItemHistoryModal;
