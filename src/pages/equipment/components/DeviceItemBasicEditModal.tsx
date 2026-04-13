import React from 'react';
import { DatePicker, Form, Input, Modal } from 'antd';
import dayjs from 'dayjs';
import type { DeviceItem } from '../../../types';

type Props = {
  open: boolean;
  item: DeviceItem | null;
  existingCodes: string[];
  onCancel: () => void;
  onSubmit: (patch: Pick<DeviceItem, 'id' | 'code' | 'inboundTime'>) => void;
};

const formatDt = (v: dayjs.Dayjs) => v.format('YYYY-MM-DD HH:mm:ss');

const DeviceItemBasicEditModal: React.FC<Props> = ({ open, item, existingCodes, onCancel, onSubmit }) => {
  const [form] = Form.useForm();

  React.useEffect(() => {
    if (!open) return;
    form.setFieldsValue({
      code: item?.code,
      inboundTime: item?.inboundTime ? dayjs(item.inboundTime) : dayjs(),
    });
  }, [form, item, open]);

  const currentCode = item?.code;

  const handleOk = () => {
    form.validateFields().then((values) => {
      onSubmit({
        id: item!.id,
        code: values.code,
        inboundTime: formatDt(values.inboundTime),
      });
      form.resetFields();
    });
  };

  return (
    <Modal
      title="编辑设备"
      open={open}
      onOk={handleOk}
      onCancel={() => {
        form.resetFields();
        onCancel();
      }}
      okText="保存"
      cancelText="取消"
      width={520}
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

export default DeviceItemBasicEditModal;
