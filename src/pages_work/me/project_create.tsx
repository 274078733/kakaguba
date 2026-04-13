import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Card, DatePicker, Form, Input, Select, Typography, message } from 'antd';
import { RightOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { useStore } from '../../store';
import type { ProjectLocation } from '../../types';

const { RangePicker } = DatePicker;
const { Text } = Typography;

type LocationFieldProps = {
  value?: ProjectLocation[];
  onChange?: (v: ProjectLocation[]) => void;
  onPick: () => void;
};

const LocationField: React.FC<LocationFieldProps> = ({ value, onPick }) => {
  const list = value ?? [];
  const has = list.length > 0;
  const first = list[0];

  return (
    <div
      onClick={onPick}
      style={{
        height: 44,
        borderRadius: 12,
        border: '1px solid #E5E6EB',
        background: '#fff',
        padding: '0 12px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        cursor: 'pointer',
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
        <Text style={{ fontSize: 14, color: '#1F2329' }}>{has ? `已选${list.length}个地点` : '请选择'}</Text>
        {has && (
          <Text type="secondary" style={{ fontSize: 12 }} ellipsis>
            {first?.address || ''}
          </Text>
        )}
      </div>
      <RightOutlined style={{ color: '#A8ADB4' }} />
    </div>
  );
};

const ProjectCreate: React.FC = () => {
  const navigate = useNavigate();
  const { users, createProject, projectCreateDraft, setProjectCreateDraft, clearProjectCreateDraft } = useStore();
  const [form] = Form.useForm();

  React.useEffect(() => {
    const draft = projectCreateDraft;
    if (!draft) return;
    const next: any = {};
    if (draft.name !== undefined) next.name = draft.name;
    if (draft.managerId !== undefined) next.managerId = draft.managerId;
    if (draft.range !== undefined) next.range = draft.range;
    if (draft.locations !== undefined) next.locations = draft.locations;
    if (draft.description !== undefined) next.description = draft.description;
    form.setFieldsValue(next);
  }, [form, projectCreateDraft]);

  const openLocationPicker = () => {
    setProjectCreateDraft(form.getFieldsValue());
    navigate('/mobile/me/location-picker');
  };

  return (
    <div style={{ backgroundColor: '#F6F7FB', minHeight: '100%', padding: 16 }}>
      <Card bordered={false} style={{ borderRadius: 12 }} styles={{ body: { padding: 16 } }}>
        <Form
          form={form}
          layout="vertical"
          initialValues={{
            name: projectCreateDraft.name,
            managerId: projectCreateDraft.managerId,
            range: projectCreateDraft.range ?? [dayjs(), dayjs().add(7, 'day')],
            locations: projectCreateDraft.locations ?? [],
            description: projectCreateDraft.description,
          }}
          onValuesChange={(_, allValues) => {
            setProjectCreateDraft(allValues);
          }}
          onFinish={(values) => {
            const startTime = dayjs(values.range?.[0]).format('YYYY-MM-DD');
            const endTime = dayjs(values.range?.[1]).format('YYYY-MM-DD');

            const picked: ProjectLocation[] = Array.isArray(values.locations) ? values.locations : [];
            const locations = picked.map((x) => x.address).filter(Boolean);
            createProject({
              name: values.name,
              managerId: values.managerId,
              startTime,
              endTime,
              locations,
              description: values.description || '',
            });
            message.success('已创建项目');
            clearProjectCreateDraft();
            navigate('/mobile/project-work', { replace: true });
          }}
        >
          <Form.Item name="name" label="项目名称" rules={[{ required: true, message: '请输入项目名称' }]}>
            <Input placeholder="请输入" />
          </Form.Item>

          <Form.Item name="managerId" label="项目负责人" rules={[{ required: true, message: '请选择项目负责人' }]}>
            <Select
              placeholder="请选择"
              options={users.map((u) => ({ value: u.id, label: u.name }))}
              showSearch
              optionFilterProp="label"
            />
          </Form.Item>

          <Form.Item name="range" label="起止日期" rules={[{ required: true, message: '请选择起止日期' }]}>
            <RangePicker style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item
            name="locations"
            label="项目地点"
            rules={[
              {
                validator: async (_, v) => {
                  if (Array.isArray(v) && v.length > 0) return;
                  throw new Error('请选择项目地点');
                },
              },
            ]}
          >
            <LocationField onPick={openLocationPicker} />
          </Form.Item>

          <Form.Item name="description" label="项目描述">
            <Input.TextArea rows={4} placeholder="请输入项目描述" />
          </Form.Item>

          <Button type="primary" block size="large" htmlType="submit" style={{ height: 44, borderRadius: 12 }}>
            创建项目
          </Button>

          <Button
            block
            size="large"
            style={{ height: 44, borderRadius: 12, marginTop: 10 }}
            onClick={() => navigate('/mobile/me', { replace: true })}
          >
            返回
          </Button>
        </Form>
      </Card>
    </div>
  );
};

export default ProjectCreate;
