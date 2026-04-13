import React from 'react';
import { Button, Dropdown, Form, Input, Modal, Select, Space, Table, Tabs, Typography } from 'antd';
import type { DeviceItem, DeviceItemStatus, DeviceType, Project } from '../../../types';
import DeviceItemEditModal from './DeviceItemEditModal';
import DeviceItemBasicEditModal from './DeviceItemBasicEditModal';
import DeviceItemHistoryModal from './DeviceItemHistoryModal';

type Props = {
  deviceType: DeviceType | null;
  items: DeviceItem[];
  projects: Project[];
  onUpsertItem: (item: DeviceItem) => void;
  onDeleteItem: (id: string) => void;
};

const { Text } = Typography;

type ListTabKey = 'normal' | 'scrapped';

const statusLabel = (status: DeviceItemStatus) => {
  if (status === 'idle') return '闲置';
  if (status === 'in_use') return '使用';
  if (status === 'maintenance') return '维保';
  if (status === 'borrowed') return '外借';
  return '报废';
};

const DeviceDetailPanel: React.FC<Props> = ({ deviceType, items, projects, onUpsertItem, onDeleteItem }) => {
  const [tabKey, setTabKey] = React.useState<ListTabKey>('normal');
  const [keyword, setKeyword] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState<DeviceItemStatus | undefined>(undefined);
  const [itemModalOpen, setItemModalOpen] = React.useState(false);
  const [editingItem, setEditingItem] = React.useState<DeviceItem | null>(null);

  const [historyOpen, setHistoryOpen] = React.useState(false);
  const [historyItem, setHistoryItem] = React.useState<DeviceItem | null>(null);
  const [basicEditOpen, setBasicEditOpen] = React.useState(false);
  const [basicEditItem, setBasicEditItem] = React.useState<DeviceItem | null>(null);
  const [scrapOpen, setScrapOpen] = React.useState(false);
  const [scrapItem, setScrapItem] = React.useState<DeviceItem | null>(null);
  const [scrapForm] = Form.useForm();

  const [statusOpen, setStatusOpen] = React.useState(false);
  const [statusItem, setStatusItem] = React.useState<DeviceItem | null>(null);
  const [statusForm] = Form.useForm();

  React.useEffect(() => {
    setTabKey('normal');
    setKeyword('');
    setStatusFilter(undefined);
    setItemModalOpen(false);
    setEditingItem(null);
    setHistoryOpen(false);
    setHistoryItem(null);
    setBasicEditOpen(false);
    setBasicEditItem(null);
    setScrapOpen(false);
    setScrapItem(null);
    setStatusOpen(false);
    setStatusItem(null);
  }, [deviceType?.id]);

  const stockTotal = React.useMemo(() => {
    return items.filter((x) => x.status !== 'scrapped').length;
  }, [items]);

  const filteredItems = React.useMemo(() => {
    const k = keyword.trim();
    const base = items.filter((x) => (tabKey === 'scrapped' ? x.status === 'scrapped' : x.status !== 'scrapped'));
    return base.filter((x) => {
      if (k && !x.code.includes(k)) return false;
      if (tabKey === 'normal' && statusFilter) {
        if (x.status !== statusFilter) return false;
      }
      return true;
    });
  }, [items, keyword, statusFilter, tabKey]);

  const existingCodes = React.useMemo(() => {
    return items.map((x) => x.code);
  }, [items]);

  const columns = React.useMemo(() => {
    const cols: any[] = [
      { title: '设备编号', dataIndex: 'code', key: 'code' },
      { title: '入库时间', dataIndex: 'inboundTime', key: 'inboundTime', width: 170 },
      {
        title: '当前状态',
        dataIndex: 'status',
        key: 'status',
        width: 150,
        render: (v: DeviceItemStatus) => (tabKey === 'scrapped' ? '报废' : statusLabel(v)),
      },
      {
        title: '操作',
        key: 'actions',
        width: 220,
        render: (_: any, record: DeviceItem) => {
          const isScrapped = record.status === 'scrapped';

          const actionItems = [
            {
              key: 'edit',
              label: '编辑',
              onClick: () => {
                setBasicEditItem(record);
                setBasicEditOpen(true);
              },
            },
            !isScrapped
              ? {
                key: 'scrap',
                label: <span style={{ color: '#EF4444' }}>报废</span>,
                onClick: () => {
                  setScrapItem(record);
                  scrapForm.setFieldsValue({ scrapNote: '' });
                  setScrapOpen(true);
                },
              }
              : null,
            {
              key: 'delete',
              label: <span style={{ color: '#EF4444' }}>删除</span>,
              onClick: () => {
                Modal.confirm({
                  title: '确认删除该设备吗？',
                  okText: '确定',
                  cancelText: '取消',
                  okButtonProps: { danger: true },
                  onOk: () => onDeleteItem(record.id),
                });
              },
            },
          ].filter(Boolean) as any[];

          return (
            <Space size={8}>
              <Button
                type="link"
                size="small"
                onClick={() => {
                  setHistoryItem(record);
                  setHistoryOpen(true);
                }}
              >
                记录
              </Button>
              {!isScrapped ? (
                <Button
                  type="link"
                  size="small"
                  onClick={() => {
                    setStatusItem(record);
                    statusForm.setFieldsValue({
                      status: record.status,
                      projectId: record.projectId,
                      maintenanceType: record.maintenanceType,
                      borrowedTo: record.borrowedTo,
                    });
                    setStatusOpen(true);
                  }}
                >
                  设置
                </Button>
              ) : null}
              <Dropdown menu={{ items: actionItems }} placement="bottomRight" trigger={['click']}>
                <Button type="link" size="small">更多</Button>
              </Dropdown>
            </Space>
          );
        },
      },
    ];

    return cols;
  }, [onDeleteItem, scrapForm, statusForm, tabKey]);

  if (!deviceType) {
    return <div style={{ padding: 24, color: '#4B5E71' }}>暂无设备类型</div>;
  }

  return (
    <>
      <Tabs
        activeKey={tabKey}
        onChange={(k) => setTabKey(k as ListTabKey)}
        items={[
          { key: 'normal', label: '正常' },
          { key: 'scrapped', label: '报废' },
        ]}
        tabBarExtraContent={<Text type="secondary">库存总量：{stockTotal}</Text>}
      />

      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, marginBottom: 12 }}>
        <Space size={12}>
          <Input
            placeholder="按编号搜索"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            allowClear
            style={{ width: 240 }}
          />
          {tabKey === 'normal' ? (
            <Select
              placeholder="状态"
              style={{ width: 160 }}
              allowClear
              value={statusFilter}
              onChange={(v) => setStatusFilter(v)}
              options={[
                { label: '闲置', value: 'idle' },
                { label: '使用', value: 'in_use' },
                { label: '维保', value: 'maintenance' },
                { label: '外借', value: 'borrowed' },
              ]}
            />
          ) : null}
        </Space>
        {tabKey === 'normal' ? (
          <Button
            type="primary"
            onClick={() => {
              setEditingItem(null);
              setItemModalOpen(true);
            }}
          >
            新增设备
          </Button>
        ) : null}
      </div>

      <Table<DeviceItem>
        rowKey="id"
        size="middle"
        pagination={{ pageSize: 8 }}
        dataSource={filteredItems}
        locale={{ emptyText: '暂无数据' }}
        columns={columns as any}
      />

      <DeviceItemEditModal
        open={itemModalOpen}
        deviceTypeId={deviceType.id}
        projects={projects}
        existingCodes={existingCodes}
        initialStatus={tabKey === 'scrapped' ? 'scrapped' : 'idle'}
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

      <DeviceItemHistoryModal
        open={historyOpen}
        item={historyItem}
        onCancel={() => {
          setHistoryOpen(false);
          setHistoryItem(null);
        }}
      />

      <DeviceItemBasicEditModal
        open={basicEditOpen}
        item={basicEditItem}
        existingCodes={existingCodes}
        onCancel={() => {
          setBasicEditOpen(false);
          setBasicEditItem(null);
        }}
        onSubmit={(patch) => {
          const curr = items.find((x) => x.id === patch.id);
          if (!curr) return;
          onUpsertItem({ ...curr, code: patch.code, inboundTime: patch.inboundTime });
          setBasicEditOpen(false);
          setBasicEditItem(null);
        }}
      />

      <Modal
        title="设置状态"
        open={statusOpen}
        okText="确定"
        cancelText="取消"
        onCancel={() => {
          setStatusOpen(false);
          setStatusItem(null);
          statusForm.resetFields();
        }}
        onOk={() => {
          statusForm.validateFields().then((values) => {
            if (!statusItem) return;

            const status: DeviceItemStatus = values.status;

            const now = new Date();
            const pad = (n: number) => String(n).padStart(2, '0');
            const formatted = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;

            const base: DeviceItem = {
              ...statusItem,
              status,
              inUseStartTime: undefined,
              projectId: undefined,
              projectName: undefined,
              maintenanceType: undefined,
              maintenanceStartTime: undefined,
              borrowedTime: undefined,
              borrowedTo: undefined,
            };

            if (status === 'in_use') {
              base.inUseStartTime = statusItem.inUseStartTime || formatted;
              base.projectId = values.projectId;
              const p = projects.find((x) => x.id === values.projectId);
              base.projectName = p?.name;
            }

            if (status === 'maintenance') {
              base.maintenanceStartTime = statusItem.maintenanceStartTime || formatted;
              base.maintenanceType = values.maintenanceType;
            }

            if (status === 'borrowed') {
              base.borrowedTime = statusItem.borrowedTime || formatted;
              base.borrowedTo = values.borrowedTo;
            }

            onUpsertItem(base);
            setStatusOpen(false);
            setStatusItem(null);
            statusForm.resetFields();
          });
        }}
        width={560}
        destroyOnClose
      >
        <Form form={statusForm} layout="vertical" style={{ marginTop: 12 }}>
          <Form.Item name="status" label="状态" rules={[{ required: true, message: '请选择状态' }]}>
            <Select
              options={[
                { label: '闲置', value: 'idle' },
                { label: '使用', value: 'in_use' },
                { label: '维保', value: 'maintenance' },
                { label: '外借', value: 'borrowed' },
              ]}
            />
          </Form.Item>

          <Form.Item noStyle shouldUpdate={(p, c) => p.status !== c.status}>
            {({ getFieldValue }) => {
              const status: DeviceItemStatus = getFieldValue('status');

              if (status === 'in_use') {
                return (
                  <Form.Item name="projectId" label="关联项目" rules={[{ required: true, message: '请选择关联项目' }]}>
                    <Select
                      showSearch
                      optionFilterProp="label"
                      options={projects.map((p) => ({ label: p.name, value: p.id }))}
                    />
                  </Form.Item>
                );
              }

              if (status === 'maintenance') {
                return (
                  <Form.Item name="maintenanceType" label="维保类型" rules={[{ required: true, message: '请选择维保类型' }]}>
                    <Select
                      options={[
                        { label: '检修', value: 'repair' },
                        { label: '清洁', value: 'cleaning' },
                      ]}
                    />
                  </Form.Item>
                );
              }

              if (status === 'borrowed') {
                return (
                  <Form.Item name="borrowedTo" label="外借对象" rules={[{ required: true, message: '请输入外借对象' }]}>
                    <Input placeholder="例如：合作方-展馆A运营" />
                  </Form.Item>
                );
              }

              return null;
            }}
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="设备报废"
        open={scrapOpen}
        okText="确定"
        cancelText="取消"
        okButtonProps={{ danger: true }}
        onCancel={() => {
          setScrapOpen(false);
          setScrapItem(null);
          scrapForm.resetFields();
        }}
        onOk={() => {
          scrapForm.validateFields().then((values) => {
            if (!scrapItem) return;
            const now = new Date();
            const pad = (n: number) => String(n).padStart(2, '0');
            const formatted = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;

            const updated: DeviceItem = {
              ...scrapItem,
              status: 'scrapped',
              scrappedTime: scrapItem.scrappedTime || formatted,
              scrapNote: values.scrapNote,
            };
            onUpsertItem(updated);
            setScrapOpen(false);
            setScrapItem(null);
            scrapForm.resetFields();
          });
        }}
        width={560}
        destroyOnClose
      >
        <Form form={scrapForm} layout="vertical" style={{ marginTop: 12 }}>
          <Form.Item
            name="scrapNote"
            label="报废备注"
            rules={[{ required: true, message: '请输入报废备注' }]}
          >
            <Input.TextArea rows={3} placeholder="请填写报废原因与备注" />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default DeviceDetailPanel;
