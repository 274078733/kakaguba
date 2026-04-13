import React from 'react';
import { Button, Card, Empty, Form, List, Modal, Select, Tag, Typography, message } from 'antd';
import { Plus, X } from 'lucide-react';
import { useStore } from '../../../store';

const { Text } = Typography;

type Props = {
  projectId: string;
};

const ProjectEquipmentTab: React.FC<Props> = ({ projectId }) => {
  const { projects, deviceTypes, deviceItems, assignDeviceItemsToProject, unassignDeviceItemFromProject } = useStore();

  const project = React.useMemo(() => projects.find((p) => p.id === projectId), [projectId, projects]);
  const assignedItems = React.useMemo(() => deviceItems.filter((it) => it.projectId === projectId), [deviceItems, projectId]);

  const countsByTypeId = React.useMemo(() => {
    const map = new Map<string, number>();
    assignedItems.forEach((it) => map.set(it.deviceTypeId, (map.get(it.deviceTypeId) || 0) + 1));
    return map;
  }, [assignedItems]);

  const firstTypeId = React.useMemo(() => {
    const used = deviceTypes.find((t) => countsByTypeId.get(t.id));
    return used?.id || deviceTypes[0]?.id;
  }, [countsByTypeId, deviceTypes]);

  const [activeTypeId, setActiveTypeId] = React.useState<string | undefined>(firstTypeId);

  React.useEffect(() => {
    if (!activeTypeId) {
      setActiveTypeId(firstTypeId);
      return;
    }
    const exists = deviceTypes.some((t) => t.id === activeTypeId);
    if (!exists) setActiveTypeId(firstTypeId);
  }, [activeTypeId, deviceTypes, firstTypeId]);

  const activeType = React.useMemo(() => deviceTypes.find((t) => t.id === activeTypeId), [activeTypeId, deviceTypes]);
  const activeItems = React.useMemo(
    () => assignedItems.filter((it) => it.deviceTypeId === activeTypeId),
    [activeTypeId, assignedItems]
  );

  const [open, setOpen] = React.useState(false);
  const [form] = Form.useForm();
  const watchedTypeId = Form.useWatch('deviceTypeId', form) as string | undefined;

  const availableOptions = React.useMemo(() => {
    const typeId = watchedTypeId;
    if (!typeId) return [];
    return deviceItems
      .filter((it) => it.deviceTypeId === typeId && it.status === 'idle')
      .map((it) => ({ label: it.code, value: it.id }));
  }, [deviceItems, watchedTypeId]);

  return (
    <Card>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <Text strong>使用设备</Text>
        <Button
          type="primary"
          icon={<Plus size={16} />}
          onClick={() => {
            setOpen(true);
            form.setFieldsValue({ deviceTypeId: activeTypeId });
          }}
        >
          新增使用设备
        </Button>
      </div>

      <div style={{ display: 'flex', gap: 12, minHeight: 360 }}>
        <div style={{ width: 240, border: '1px solid #d0d0d0', borderRadius: 8, overflow: 'hidden', background: '#fff' }}>
          <div style={{ padding: '10px 12px', borderBottom: '1px solid #d0d0d0', background: '#fff' }}>
            <Text type="secondary">设备类型</Text>
          </div>
          <List
            size="small"
            dataSource={deviceTypes}
            renderItem={(t) => {
              const selected = t.id === activeTypeId;
              const count = countsByTypeId.get(t.id) || 0;
              return (
                <List.Item
                  style={{
                    cursor: 'pointer',
                    padding: '10px 12px',
                    background: selected ? '#e6f4ff' : undefined,
                    borderBlockEnd: '1px solid #f0f0f0',
                  }}
                  onClick={() => setActiveTypeId(t.id)}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
                    <Text>{t.name}</Text>
                    <Tag color={count ? 'processing' : 'default'}>{count}</Tag>
                  </div>
                </List.Item>
              );
            }}
            locale={{ emptyText: '暂无设备类型' }}
          />
        </div>

        <div style={{ flex: 1, border: '1px solid #d0d0d0', borderRadius: 8, overflow: 'hidden', background: '#fff' }}>
          <div style={{ padding: '10px 12px', borderBottom: '1px solid #d0d0d0', background: '#fff' }}>
            <Text type="secondary">{activeType ? `${activeType.name}（编号设备）` : '编号设备'}</Text>
          </div>

          {!activeTypeId ? (
            <div style={{ padding: 16 }}>
              <Empty description="请选择左侧设备类型" />
            </div>
          ) : activeItems.length === 0 ? (
            <div style={{ padding: 16 }}>
              <Empty description="暂无分配设备" />
            </div>
          ) : (
            <div style={{ padding: 12 }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                {activeItems.map((it) => (
                  <div
                    key={it.id}
                    style={{
                      position: 'relative',
                      padding: '10px 36px 10px 12px',
                      border: '1px solid #d0d0d0',
                      borderRadius: 10,
                      background: '#fff',
                      minWidth: 160,
                    }}
                  >
                    <Text strong>{it.code}</Text>
                    <Button
                      type="text"
                      size="small"
                      icon={<X size={14} />}
                      style={{ position: 'absolute', top: 2, right: 2 }}
                      onClick={() => {
                        unassignDeviceItemFromProject(it.id);
                        message.success('已移除设备');
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <Modal
        title="新增使用设备"
        open={open}
        okText="确认"
        cancelText="取消"
        onCancel={() => {
          setOpen(false);
          form.resetFields();
        }}
        onOk={() => {
          form.validateFields().then((values) => {
            const ids = (values.deviceItemIds || []) as string[];
            if (!ids.length) return;
            assignDeviceItemsToProject(projectId, ids);
            message.success('已新增使用设备');
            setOpen(false);
            form.resetFields();
          });
        }}
      >
        <Form form={form} layout="vertical" style={{ marginTop: 8 }}>
          <Form.Item name="deviceTypeId" label="设备类型" rules={[{ required: true, message: '请选择设备类型' }]}>
            <Select
              placeholder="请选择设备类型"
              options={deviceTypes.map((d) => ({ label: d.name, value: d.id }))}
              onChange={() => form.setFieldValue('deviceItemIds', [])}
            />
          </Form.Item>
          <Form.Item
            name="deviceItemIds"
            label="设备编号"
            rules={[{ required: true, message: '请选择设备编号' }]}
            extra={project ? `仅展示“闲置”设备，分配后将标记为“使用中”（项目：${project.name}）` : '仅展示“闲置”设备'}
          >
            <Select
              mode="multiple"
              placeholder="请选择设备编号"
              options={availableOptions}
              showSearch
              filterOption={(input, option) => String(option?.label || '').toLowerCase().includes(input.toLowerCase())}
            />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
};

export default ProjectEquipmentTab;
