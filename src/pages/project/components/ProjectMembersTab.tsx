import React from 'react';
import { Avatar, Button, Card, Empty, Form, Modal, Select, Typography, message } from 'antd';
import { Plus, X } from 'lucide-react';
import { useStore } from '../../../store';
import { User } from '../../../types';

const { Text } = Typography;

type Props = {
  projectId: string;
  members: Array<{ id: string; name: string; role: string }>;
  users: User[];
};

const ProjectMembersTab: React.FC<Props> = ({ projectId, members, users }) => {
  const { addProjectMembers, removeProjectMember } = useStore();

  const [open, setOpen] = React.useState(false);
  const [form] = Form.useForm();

  const activeUsers = React.useMemo(() => users.filter((u) => u.status === 'active'), [users]);
  const usersById = React.useMemo(() => new Map(users.map((u) => [u.id, u])), [users]);
  const memberIdSet = React.useMemo(() => new Set(members.map((m) => m.id)), [members]);
  const addableUsers = React.useMemo(() => activeUsers.filter((u) => !memberIdSet.has(u.id)), [activeUsers, memberIdSet]);

  return (
    <Card>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <Text strong>参与人员</Text>
        <Button type="primary" icon={<Plus size={16} />} onClick={() => setOpen(true)}>
          新增参与人员
        </Button>
      </div>

      {members.length === 0 ? (
        <Empty description="暂无分配人员" />
      ) : (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
          {members.map((m) => {
            const u = usersById.get(m.id);
            return (
              <div
                key={m.id}
                style={{
                  position: 'relative',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '10px 36px 10px 12px',
                  border: '1px solid #d0d0d0',
                  borderRadius: 10,
                  background: '#fff',
                  width: 200,
                  boxSizing: 'border-box',
                }}
              >
                <Avatar src={u?.avatar} size={32}>
                  {m.name?.slice(-2)}
                </Avatar>
                <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.2 }}>
                  <Text strong>{m.name}</Text>
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    {m.role}
                  </Text>
                </div>
                <Button
                  type="text"
                  size="small"
                  icon={<X size={14} />}
                  style={{ position: 'absolute', top: 2, right: 2 }}
                  onClick={() => {
                    removeProjectMember(projectId, m.id);
                    message.success('已移除参与人员');
                  }}
                />
              </div>
            );
          })}
        </div>
      )}

      <Modal
        title="新增参与人员"
        open={open}
        okText="确认"
        cancelText="取消"
        onCancel={() => {
          setOpen(false);
          form.resetFields();
        }}
        onOk={() => {
          form.validateFields().then((values) => {
            addProjectMembers(projectId, values.userIds || []);
            message.success('已新增参与人员');
            setOpen(false);
            form.resetFields();
          });
        }}
      >
        <Form form={form} layout="vertical" style={{ marginTop: 8 }}>
          <Form.Item name="userIds" label="选择人员" rules={[{ required: true, message: '请选择人员' }]}>
            <Select
              mode="multiple"
              placeholder="请选择参与人员"
              options={addableUsers.map((u) => ({ label: `${u.name}${u.department ? `（${u.department}）` : ''}`, value: u.id }))}
            />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
};

export default ProjectMembersTab;
