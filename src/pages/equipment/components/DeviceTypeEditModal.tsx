import React from 'react';
import { Button, Form, Image, Input, Modal, Upload } from 'antd';
import type { DeviceType } from '../../../types';

type Props = {
  open: boolean;
  deviceType: DeviceType | null;
  onCancel: () => void;
  onSubmit: (values: { name: string; photoUrl?: string; storageLocation?: string }) => void;
};

const DeviceTypeEditModal: React.FC<Props> = ({ open, deviceType, onCancel, onSubmit }) => {
  const [form] = Form.useForm();

  React.useEffect(() => {
    if (!open) return;
    form.setFieldsValue({
      name: deviceType?.name,
      photoUrl: deviceType?.photoUrl,
      storageLocation: deviceType?.storageLocation,
    });
  }, [deviceType, form, open]);

  const handleOk = () => {
    form.validateFields().then((values) => {
      onSubmit(values);
      form.resetFields();
    });
  };

  const handleSelectImage = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      form.setFieldsValue({ photoUrl: String(reader.result || '') });
    };
    reader.readAsDataURL(file);
  };

  return (
    <Modal
      title={deviceType ? '编辑设备类型' : '新增设备类型'}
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
        <Form.Item name="name" label="设备名称" rules={[{ required: true, message: '请输入设备名称' }]}>
          <Input placeholder="请输入设备名称" />
        </Form.Item>
        <Form.Item name="storageLocation" label="存放地点">
          <Input placeholder="例如：仓库A-1区" />
        </Form.Item>
        <Form.Item shouldUpdate noStyle>
          {() => {
            const photoUrl = form.getFieldValue('photoUrl') as string | undefined;
            return (
              <Form.Item name="photoUrl" label="设备图片">
                <div>
                  {photoUrl ? (
                    <div style={{ marginBottom: 12 }}>
                      <Image
                        width={96}
                        height={96}
                        style={{ borderRadius: 8, objectFit: 'cover' }}
                        src={photoUrl}
                        fallback="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='96' height='96'%3E%3Crect width='96' height='96' fill='%23EEF2FF'/%3E%3C/svg%3E"
                        preview={false}
                      />
                    </div>
                  ) : null}

                  <Upload
                    accept="image/*"
                    showUploadList={false}
                    beforeUpload={(file) => {
                      handleSelectImage(file as File);
                      return false;
                    }}
                  >
                    <Button>上传图片</Button>
                  </Upload>
                  {photoUrl ? (
                    <Button type="link" onClick={() => form.setFieldsValue({ photoUrl: undefined })}>
                      移除图片
                    </Button>
                  ) : null}
                </div>
              </Form.Item>
            );
          }}
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default DeviceTypeEditModal;
