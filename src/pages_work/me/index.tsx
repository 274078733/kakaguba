import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Avatar, Button, Card, List, Modal, message } from 'antd';
import { RightOutlined } from '@ant-design/icons';
import { useStore } from '../../store';

const MeIndex: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser, logout } = useStore();

  const getMobileContainer = () => {
    return document.getElementById('mobile-shell') || document.body;
  };

  return (
    <div style={{ backgroundColor: '#F6F7FB', minHeight: '100%', padding: 16 }}>
      <Card bordered={false} style={{ borderRadius: 12, marginBottom: 12 }} styles={{ body: { padding: 16 } }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Avatar src={currentUser.avatar} size={56} style={{ backgroundColor: '#2B6EF2' }}>{(currentUser.name || '').slice(0, 1)}</Avatar>
          <div>
            <div style={{ fontSize: 18, fontWeight: 700, color: '#1F2329' }}>{currentUser.name}</div>
            <div style={{ fontSize: 12, color: '#646A73', marginTop: 6 }}>{currentUser.department || ''}</div>
          </div>
        </div>
      </Card>

      <Card bordered={false} style={{ borderRadius: 12, marginBottom: 12 }} styles={{ body: { padding: 0 } }}>
        <List
          dataSource={[
            { key: 'profile', title: '个人信息', onClick: () => navigate('/mobile/me/edit') },
            { key: 'project_create', title: '创建项目', onClick: () => navigate('/mobile/me/project-create') },
            {
              key: 'clear_cache',
              title: '清空缓存',
              onClick: async () => {
                try {
                  localStorage.clear();
                  sessionStorage.clear();

                  if ('caches' in window) {
                    const keys = await caches.keys();
                    await Promise.all(keys.map((k) => caches.delete(k)));
                  }

                  if ('serviceWorker' in navigator) {
                    const regs = await navigator.serviceWorker.getRegistrations();
                    await Promise.all(regs.map((r) => r.unregister()));
                  }

                  message.success('已清空缓存');
                } catch {
                  message.error('清空缓存失败，请重试');
                }
              },
            },
          ]}
          renderItem={(item) => (
            <List.Item
              style={{ padding: '14px 16px', cursor: 'pointer' }}
              onClick={item.onClick}
              actions={[<RightOutlined style={{ color: '#A8ADB4' }} />]}
            >
              <List.Item.Meta title={<span style={{ fontSize: 14, fontWeight: 600, color: '#1F2329' }}>{item.title}</span>} />
            </List.Item>
          )}
        />
      </Card>

      <Button
        danger
        block
        size="large"
        style={{ height: 44, borderRadius: 12 }}
        onClick={() => {
          Modal.confirm({
            title: '确认退出登录？',
            okText: '退出',
            cancelText: '取消',
            getContainer: getMobileContainer,
            onOk: () => {
              logout();
              navigate('/mobile/login', { replace: true });
            },
          });
        }}
      >
        退出登录
      </Button>
    </div>
  );
};

export default MeIndex;
