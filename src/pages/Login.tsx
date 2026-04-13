import React from 'react';
import { Button, Card, Form, Input, Typography, message } from 'antd';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store';

const { Title, Text } = Typography;

const Login: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useStore();
  const [form] = Form.useForm();

  const handleSubmit = () => {
    form.validateFields().then((values) => {
      const ok = login(values.phone, values.password);
      if (!ok) {
        message.error('账号或密码错误');
        return;
      }
      message.success('登录成功');
      navigate('/dashboard', { replace: true });
    });
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#F5F7FA' }}>
      <Card style={{ width: 420, borderRadius: 8 }}>
        <Title level={4} style={{ marginTop: 0, marginBottom: 8 }}>企业OA办公管理系统登录</Title>
        <Text type="secondary">请输入手机号与密码</Text>
        <Form
          form={form}
          layout="vertical"
          style={{ marginTop: 20 }}
          initialValues={{ phone: '18180886525', password: '123456' }}
        >
          <Form.Item name="phone" label="用户名" rules={[{ required: true, message: '请输入手机号' }]}>
            <Input placeholder="请输入手机号" />
          </Form.Item>
          <Form.Item name="password" label="密码" rules={[{ required: true, message: '请输入密码' }]}>
            <Input.Password placeholder="请输入密码" />
          </Form.Item>
          <Button type="primary" block onClick={handleSubmit}>
            登录
          </Button>
        </Form>
      </Card>
    </div>
  );
};

export default Login;
