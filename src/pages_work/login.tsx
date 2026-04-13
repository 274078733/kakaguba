import React from 'react';
import { Button, Form, Input, Typography, message } from 'antd';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store';

const { Title, Text } = Typography;

const MobileLogin: React.FC = () => {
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
      navigate('/mobile/workbench', { replace: true });
    });
  };

  return (
    <div
      style={{
        width: '100vw',
        height: '100vh',
        backgroundColor: '#f5f5f5',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <div
        id="mobile-shell"
        style={{
          width: '100%',
          maxWidth: 414,
          height: '100%',
          maxHeight: 896,
          backgroundColor: '#f8f8f8',
          boxShadow: '0 0 20px rgba(0,0,0,0.1)',
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            height: 44,
            backgroundColor: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderBottom: '1px solid #eee',
            flexShrink: 0,
            fontSize: 17,
            fontWeight: 500,
          }}
        >
          企业内部管理系统登录
        </div>

        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            position: 'relative',
            WebkitOverflowScrolling: 'touch',
            padding: 16,
            background:
              'radial-gradient(900px 360px at 50% -30%, rgba(43,110,242,0.22), rgba(43,110,242,0) 60%), #F6F7FB',
          }}
        >
          <div style={{ paddingTop: 18, paddingBottom: 14 }}>
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: 16,
                background: 'linear-gradient(135deg, #2B6EF2 0%, #00C6FF 100%)',
                boxShadow: '0 10px 20px rgba(43,110,242,0.22)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#fff',
                fontWeight: 800,
                fontSize: 18,
                letterSpacing: 1,
              }}
            >
              OA
            </div>
          </div>

          <div
            style={{
              width: '100%',
              borderRadius: 12,
              border: '1px solid #E6E8EB',
              background: '#FFFFFF',
              boxShadow: '0 6px 18px rgba(0,0,0,0.05)',
              padding: 16,
            }}
          >
            <Title level={4} style={{ marginTop: 0, marginBottom: 6 }}>
              登录
            </Title>
            <Text type="secondary">请输入手机号与密码</Text>

            <Form
              form={form}
              layout="vertical"
              style={{ marginTop: 16 }}
              initialValues={{ phone: '18180886525', password: '123456' }}
            >
              <Form.Item name="phone" label="用户名" rules={[{ required: true, message: '请输入手机号' }]}>
                <Input placeholder="请输入手机号" inputMode="numeric" />
              </Form.Item>
              <Form.Item name="password" label="密码" rules={[{ required: true, message: '请输入密码' }]}>
                <Input.Password placeholder="请输入密码" />
              </Form.Item>
              <Button type="primary" block size="large" style={{ height: 44, borderRadius: 12 }} onClick={handleSubmit}>
                登录
              </Button>
            </Form>
          </div>

          <div style={{ marginTop: 14, fontSize: 12, color: '#86909C', textAlign: 'center' }}>© 企业内部管理系统</div>
        </div>
      </div>
    </div>
  );
};

export default MobileLogin;
