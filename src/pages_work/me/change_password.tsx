import React from 'react';
import { Button, Card, Form, Input, message } from 'antd';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../../store';

const ChangePassword: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser, updateUserPassword } = useStore();
  const [form] = Form.useForm();

  return (
    <div style={{ backgroundColor: '#F6F7FB', minHeight: '100%', padding: 16 }}>
      <Card bordered={false} style={{ borderRadius: 12 }} styles={{ body: { padding: 16 } }}>
        <Form
          form={form}
          layout="vertical"
          onFinish={(values) => {
            const oldPassword = String(values.oldPassword || '');
            const newPassword = String(values.newPassword || '');
            const confirmPassword = String(values.confirmPassword || '');

            if (oldPassword !== String(currentUser.password || '')) {
              message.error('原密码不正确');
              return;
            }

            if (newPassword.length < 6) {
              message.error('新密码至少 6 位');
              return;
            }

            if (newPassword !== confirmPassword) {
              message.error('两次输入的新密码不一致');
              return;
            }

            updateUserPassword(currentUser.id, newPassword);
            message.success('密码已修改');
            navigate('/mobile/me', { replace: true });
          }}
        >
          <Form.Item name="oldPassword" label="原密码" rules={[{ required: true, message: '请输入原密码' }]}>
            <Input.Password placeholder="请输入原密码" />
          </Form.Item>
          <Form.Item name="newPassword" label="新密码" rules={[{ required: true, message: '请输入新密码' }]}>
            <Input.Password placeholder="请输入新密码" />
          </Form.Item>
          <Form.Item name="confirmPassword" label="重复新密码" rules={[{ required: true, message: '请再次输入新密码' }]}>
            <Input.Password placeholder="请再次输入新密码" />
          </Form.Item>

          <Button type="primary" block htmlType="submit" style={{ height: 44, borderRadius: 12 }}>
            确认修改
          </Button>
        </Form>
      </Card>
    </div>
  );
};

export default ChangePassword;

