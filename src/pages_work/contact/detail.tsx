import React, { useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { Avatar, Button, Card, message } from 'antd';
import { PhoneOutlined } from '@ant-design/icons';
import { useStore } from '../../store';
import type { UserRole } from '../../types';

const ContactDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { users } = useStore();

  const roleMap: Record<UserRole, string> = {
    admin: '系统管理员',
    project_manager: '部门经理',
    task_leader: '任务组长',
    staff: '普通员工',
  };

  const user = useMemo(() => users.find((u) => u.id === id), [id, users]);
  const roleLabel = useMemo(() => {
    const role = user?.role as UserRole | undefined;
    if (!role) return '—';
    return roleMap[role] || '—';
  }, [user?.role]);

  return (
    <div style={{ backgroundColor: '#F6F7FB', minHeight: '100%', padding: 16 }}>
      <Card bordered={false} style={{ borderRadius: 12 }} styles={{ body: { padding: 16 } }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Avatar src={user?.avatar} size={56} style={{ backgroundColor: '#2B6EF2' }}>{(user?.name || '').slice(0, 1)}</Avatar>
          <div>
            <div style={{ fontSize: 18, fontWeight: 700, color: '#1F2329' }}>{user?.name || '联系人'}</div>
            <div style={{ fontSize: 12, color: '#646A73', marginTop: 6 }}>{user?.department || ''}</div>
          </div>
        </div>

        <div style={{ marginTop: 16, fontSize: 14, color: '#1F2329', lineHeight: 1.8 }}>
          <div>角色：{roleLabel}</div>
          <div style={{ marginTop: 12 }}>手机号：{user?.phone || '—'}</div>
          <div style={{ marginTop: 12 }}>备注：{user?.remark || '—'}</div>
        </div>

        {user?.phone && (
          <Button
            block
            type="primary"
            style={{ marginTop: 16, height: 44, borderRadius: 12, backgroundColor: '#20B26B', borderColor: '#20B26B' }}
            icon={<PhoneOutlined />}
            onClick={async () => {
              const phone = (user.phone || '').trim();
              if (!phone) {
                message.warning('暂无手机号');
                return;
              }
              window.location.href = `tel:${phone}`;
            }}
          >
            拨打手机号
          </Button>
        )}
      </Card>
    </div>
  );
};

export default ContactDetail;
