import React from 'react';
import { Button, Card, Empty, Form, Input, Space, Typography, message } from 'antd';
import { useNavigate, useParams } from 'react-router-dom';
import { useStore } from '../../store';

const { Title } = Typography;

const NoticeEdit: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { notices, updateNotice } = useStore();
  const [form] = Form.useForm();

  const notice = React.useMemo(() => notices.find((n) => n.id === id), [id, notices]);

  React.useEffect(() => {
    if (!notice) return;
    form.setFieldsValue({ title: notice.title, content: notice.content });
  }, [form, notice]);

  if (!notice) {
    return (
      <Card>
        <Empty description="公告不存在或已删除" />
        <div style={{ marginTop: 16 }}>
          <Button onClick={() => navigate('/notices')}>返回列表</Button>
        </div>
      </Card>
    );
  }

  const save = () => {
    form.validateFields().then((values) => {
      updateNotice(notice.id, {
        title: values.title,
        content: values.content,
        updatedAt: new Date().toISOString(),
      });
      message.success('公告已保存');
      navigate(`/notices/${notice.id}`);
    });
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <Title level={5} style={{ margin: 0 }}>编辑公告</Title>
        <Space>
          <Button onClick={() => navigate(-1)}>取消</Button>
          <Button type="primary" onClick={save}>保存</Button>
        </Space>
      </div>

      <Card>
        <Form form={form} layout="vertical" style={{ marginTop: 8 }}>
          <Form.Item name="title" label="标题" rules={[{ required: true, message: '请输入标题' }]}>
            <Input placeholder="请输入公告标题" maxLength={200} />
          </Form.Item>
          <Form.Item name="content" label="内容" rules={[{ required: true, message: '请输入内容' }]}>
            <Input.TextArea placeholder="请输入公告内容" rows={10} />
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};

export default NoticeEdit;

