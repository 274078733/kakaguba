import React from 'react';
import { DatePicker, Form, Input, Modal } from 'antd';
import dayjs from 'dayjs';
import type { DeviceItem, DeviceItemStatus, Project } from '../../../types';

type Props = {
  open: boolean;
  deviceTypeId: string;
  projects: Project[];
  existingCodes: string[];
  initialStatus: DeviceItemStatus;
  item: DeviceItem | null;
  onCancel: () => void;
  onSubmit: (item: DeviceItem) => void;
};

const formatDt = (v: dayjs.Dayjs) => v.format('YYYY-MM-DD HH:mm:ss');

const DeviceItemEditModal: React.FC<Props> = ({
  open,
  deviceTypeId,
  projects: _projects,
  existingCodes,
  initialStatus,
  item,
  onCancel,
  onSubmit,
}) => {
  const [form] = Form.useForm();

  React.useEffect(() => {
    if (!open) return;
    const defaultInbound = dayjs();
    form.setFieldsValue({
      code: item?.code,
      inboundTime: item?.inboundTime ? dayjs(item.inboundTime) : defaultInbound,
    });
  }, [form, initialStatus, item, open]);

  const handleOk = () => {
    form.validateFields().then((values) => {
      const inboundTime = formatDt(values.inboundTime);
      const base: DeviceItem = {
        id: item?.id || `di_${Date.now()}`,
        deviceTypeId,
        code: values.code,
        inboundTime,
        status: item?.status || initialStatus,
      };

      onSubmit(base);
      form.resetFields();
    });
  };

  const currentCode = item?.code;

  return (
    <Modal
      title={item ? '编辑设备条目' : '新增设备条目'}
      open={open}
      onOk={handleOk}
      onCancel={() => {
        form.resetFields();
        onCancel();
      }}
      okText="保存"
      cancelText="取消"
      width={560}
      destroyOnClose
    >
      <Form form={form} layout="vertical" style={{ marginTop: 12 }}>
        <Form.Item
          name="code"
          label="设备编号"
          rules={[
            { required: true, message: '请输入设备编号' },
            {
              validator: async (_, value: string) => {
                const v = String(value || '').trim();
                if (!v) return;
                const exists = existingCodes.includes(v) && v !== currentCode;
                if (exists) throw new Error('该编号已存在');
              },
            },
          ]}
        >
          <Input placeholder="例如：LED-55-A1-006" />
        </Form.Item>

        <Form.Item name="inboundTime" label="入库时间" rules={[{ required: true, message: '请选择入库时间' }]}>
          <DatePicker showTime style={{ width: '100%' }} />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default DeviceItemEditModal;
