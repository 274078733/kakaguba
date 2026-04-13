import React from 'react';
import { Button, Card, Empty, Form, Image, Input, List, Modal, Popconfirm, Space, Typography, Upload, message } from 'antd';
import type { UploadFile } from 'antd/es/upload/interface';
import { Plus, Trash2, X } from 'lucide-react';
import { useStore } from '../../../store';
import { ProjectExceptionFeedback } from '../../../types';

const { Text, Paragraph } = Typography;

type Legacy = {
  note?: string;
  photos?: string[];
  time?: string;
  byId: string;
  byName: string;
};

type Props = {
  projectId: string;
  legacy: Legacy;
  feedbacks: ProjectExceptionFeedback[];
};

function buildLegacyFeedback(projectId: string, legacy: Legacy): ProjectExceptionFeedback | null {
  if (!legacy.note && (!legacy.photos || legacy.photos.length === 0)) return null;
  return {
    id: `legacy_${projectId}`,
    content: legacy.note || '-',
    photos: legacy.photos || [],
    createdAt: legacy.time || '-',
    createdById: legacy.byId,
    createdByName: legacy.byName,
  };
}

const ProjectExceptionFeedbackTab: React.FC<Props> = ({ projectId, legacy, feedbacks }) => {
  const { addProjectExceptionFeedback, clearProjectLegacyException, removeProjectExceptionFeedback, removeProjectExceptionFeedbackPhoto } = useStore();

  const [open, setOpen] = React.useState(false);
  const [form] = Form.useForm();
  const [fileList, setFileList] = React.useState<UploadFile[]>([]);
  const [saving, setSaving] = React.useState(false);

  const fileToDataUrl = React.useCallback(
    (file: File) =>
      new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('read_failed'));
        reader.readAsDataURL(file);
      }),
    []
  );

  const merged = React.useMemo(() => {
    const legacyItem = buildLegacyFeedback(projectId, legacy);
    const list = [...feedbacks];
    if (legacyItem) list.push(legacyItem);
    return list.sort((a, b) => (a.createdAt > b.createdAt ? -1 : a.createdAt < b.createdAt ? 1 : 0));
  }, [feedbacks, legacy, projectId]);

  return (
    <Card>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <Text strong>异常反馈</Text>
        <Button type="primary" icon={<Plus size={16} />} onClick={() => setOpen(true)}>
          新增异常反馈
        </Button>
      </div>

      {merged.length === 0 ? (
        <Empty description="暂无异常反馈" />
      ) : (
        <List
          dataSource={merged}
          itemLayout="vertical"
          renderItem={(fb) => (
            <List.Item>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'flex-start' }}>
                <Space size={8} wrap>
                  <Text strong>{fb.createdByName}</Text>
                  <Text type="secondary">{fb.createdAt}</Text>
                </Space>

                <Popconfirm
                  title="确认删除这条异常反馈？"
                  okText="删除"
                  cancelText="取消"
                  okButtonProps={{ danger: true }}
                  onConfirm={() => {
                    if (fb.id.startsWith('legacy_')) {
                      clearProjectLegacyException(projectId);
                    } else {
                      removeProjectExceptionFeedback(projectId, fb.id);
                    }
                    message.success('已删除异常反馈');
                  }}
                >
                  <Button type="link" danger icon={<Trash2 size={16} />} />
                </Popconfirm>
              </div>
              <Paragraph style={{ marginTop: 8, marginBottom: 0 }}>{fb.content}</Paragraph>

              {fb.photos && fb.photos.length > 0 && (
                <div style={{ marginTop: 12 }}>
                  <Image.PreviewGroup>
                    <Space wrap size={[12, 12]}>
                      {fb.photos.map((url, idx) => (
                        <div
                          key={`${fb.id}_${idx}`}
                          style={{ position: 'relative', width: 120, height: 120, borderRadius: 8, overflow: 'hidden', border: '1px solid #CBD5E1' }}
                        >
                          <Image width={120} height={120} src={url} style={{ objectFit: 'cover' }} />
                          {!fb.id.startsWith('legacy_') && (
                            <Popconfirm
                              title="确认删除这张照片？"
                              okText="删除"
                              cancelText="取消"
                              okButtonProps={{ danger: true }}
                              onConfirm={() => {
                                removeProjectExceptionFeedbackPhoto(projectId, fb.id, url);
                                message.success('已删除照片');
                              }}
                            >
                              <Button
                                type="text"
                                size="small"
                                icon={<X size={14} />}
                                style={{ position: 'absolute', top: 2, right: 2, background: 'rgba(255,255,255,0.9)' }}
                              />
                            </Popconfirm>
                          )}
                        </div>
                      ))}
                    </Space>
                  </Image.PreviewGroup>
                </div>
              )}
            </List.Item>
          )}
        />
      )}

      <Modal
        title="新增异常反馈"
        open={open}
        okText="确认"
        cancelText="取消"
        confirmLoading={saving}
        onCancel={() => {
          setOpen(false);
          form.resetFields();
          setFileList([]);
        }}
        onOk={async () => {
          try {
            setSaving(true);
            const values = await form.validateFields();

            const existingUrls = fileList
              .map((f) => (typeof f.url === 'string' ? f.url : undefined))
              .filter(Boolean) as string[];
            const newFiles = fileList.map((f) => f.originFileObj).filter(Boolean) as File[];
            const photos = [...existingUrls, ...(await Promise.all(newFiles.map((f) => fileToDataUrl(f))))];

            addProjectExceptionFeedback(projectId, { content: values.content, photos });
            message.success('已新增异常反馈');
            setOpen(false);
            form.resetFields();
            setFileList([]);
          } finally {
            setSaving(false);
          }
        }}
      >
        <Form form={form} layout="vertical" style={{ marginTop: 8 }}>
          <Form.Item name="content" label="反馈内容" rules={[{ required: true, message: '请输入反馈内容' }]}>
            <Input.TextArea rows={4} placeholder="请输入异常描述" />
          </Form.Item>
          <Form.Item label="照片（可选）">
            <Upload
              listType="picture-card"
              fileList={fileList}
              accept="image/*"
              beforeUpload={() => false}
              onChange={({ fileList: next }) => setFileList(next.slice(0, 6))}
            >
              {fileList.length >= 6 ? null : <div style={{ fontSize: 12 }}>上传</div>}
            </Upload>
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
};

export default ProjectExceptionFeedbackTab;
