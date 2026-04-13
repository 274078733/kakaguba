import React, { useState } from 'react';
import { Table, Tag, Typography, Space, Button, Input, Modal, Form, Select, Row, Col, Avatar, message, Tabs, DatePicker, Radio, Dropdown } from 'antd';
import { PlusOutlined, SearchOutlined, UserOutlined } from '@ant-design/icons';
import { useStore } from '../../store';
import { User, UserRole } from '../../types';
import dayjs from 'dayjs';

const { Title, Text } = Typography;

const StaffList: React.FC = () => {
  const { users } = useStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [form] = Form.useForm();

  const [tabKey, setTabKey] = useState<'active' | 'inactive'>('active');
  const [keyword, setKeyword] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState<string | '__none__' | undefined>(undefined);
  const [roleFilter, setRoleFilter] = useState<UserRole | undefined>(undefined);

  const [leaveOpen, setLeaveOpen] = useState(false);
  const [leaveUser, setLeaveUser] = useState<User | null>(null);
  const [leaveDate, setLeaveDate] = useState<dayjs.Dayjs>(dayjs());

  const [restoreOpen, setRestoreOpen] = useState(false);
  const [restoreUser, setRestoreUser] = useState<User | null>(null);
  const [restoreMode, setRestoreMode] = useState<'resume' | 'rehire'>('resume');
  const [rehireDate, setRehireDate] = useState<dayjs.Dayjs>(dayjs());

  const [resetOpen, setResetOpen] = useState(false);
  const [resetUser, setResetUser] = useState<User | null>(null);

  const handleEdit = (user: User) => {
    setEditingUser(user);
    form.setFieldsValue(user);
    setIsModalOpen(true);
  };

  const patchUser = (userId: string, patch: Partial<User>) => {
    const { setUsers, users: allUsers } = useStore.getState();
    setUsers(allUsers.map((u) => (u.id === userId ? { ...u, ...patch } : u)));
  };

  const handleAdd = () => {
    setEditingUser(null);
    form.resetFields();
    setIsModalOpen(true);
  };

  const handleOk = () => {
    form.validateFields().then((values) => {
      const { setUsers, users: allUsers } = useStore.getState();

      if (editingUser) {
        setUsers(allUsers.map((u) => (u.id === editingUser.id ? { ...u, ...values } : u)));
        message.success('修改成功');
        setIsModalOpen(false);
        return;
      }

      const next: User = {
        id: `u_${Date.now()}`,
        name: values.name,
        phone: values.phone,
        department: values.department,
        role: values.role,
        email: values.email || '',
        password: '123456',
        status: 'active',
        joinDate: new Date().toISOString().slice(0, 10),
        leaveDate: undefined,
        remark: values.remark,
      };
      setUsers([next, ...allUsers]);
      message.success('创建成功');
      setIsModalOpen(false);
    });
  };

  const roleMap: Record<UserRole, string> = {
    admin: '系统管理员',
    project_manager: '部门经理',
    task_leader: '任务组长',
    staff: '普通员工',
  };

  const filteredUsers = React.useMemo(() => {
    const k = keyword.trim();
    return users.filter((u) => {
      if (u.status !== tabKey) return false;
      if (k && !(u.name.includes(k) || (u.phone || '').includes(k))) return false;
      if (departmentFilter) {
        if (departmentFilter === '__none__') {
          if (u.department) return false;
        } else {
          if (u.department !== departmentFilter) return false;
        }
      }
      if (roleFilter && u.role !== roleFilter) return false;
      return true;
    });
  }, [departmentFilter, keyword, roleFilter, tabKey, users]);

  const columns = React.useMemo(() => {
    const cols: any[] = [
      {
        title: '姓名',
        dataIndex: 'name',
        key: 'name',
        width: 180,
        render: (text: string, record: User) => (
          <Space>
            <Avatar src={record.avatar} icon={<UserOutlined />} />
            <Text ellipsis style={{ maxWidth: 120, fontWeight: 500 }}>{text}</Text>
          </Space>
        ),
      },
      {
        title: '部门',
        dataIndex: 'department',
        key: 'department',
        width: 110,
        render: (v: string) => v || '-',
      },
      {
        title: '角色',
        dataIndex: 'role',
        key: 'role',
        width: 110,
        render: (role: UserRole) => (
          <Tag color={role === 'admin' ? 'red' : role === 'project_manager' ? 'purple' : 'blue'}>
            {roleMap[role]}
          </Tag>
        ),
      },
      {
        title: '手机号',
        dataIndex: 'phone',
        key: 'phone',
        width: 130,
      },
      {
        title: '入职日期',
        dataIndex: 'joinDate',
        key: 'joinDate',
        width: 110,
      },
    ];

    if (tabKey === 'inactive') {
      cols.push({
        title: '离职时间',
        dataIndex: 'leaveDate',
        key: 'leaveDate',
        width: 110,
        render: (v: string) => v || '-',
      });
    }

    cols.push({
      title: '备注',
      dataIndex: 'remark',
      key: 'remark',
      width: 240,
      ellipsis: true,
      render: (v: string) => v || '-',
    });

    cols.push({
      title: '操作',
      key: 'actions',
      width: 140,
      render: (_: any, record: User) => (
        <Space size="small">
          <Button type="link" size="small" onClick={() => handleEdit(record)}>编辑</Button>
          {record.status === 'active' ? (
            <Button
              type="link"
              size="small"
              danger
              onClick={() => {
                setLeaveUser(record);
                setLeaveDate(dayjs());
                setLeaveOpen(true);
              }}
            >
              离职
            </Button>
          ) : (
            <Button
              type="link"
              size="small"
              danger
              onClick={() => {
                setRestoreUser(record);
                setRestoreMode('resume');
                setRehireDate(dayjs());
                setRestoreOpen(true);
              }}
            >
              恢复
            </Button>
          )}

          <Dropdown
            trigger={['click']}
            placement="bottomRight"
            menu={{
              items: [
                {
                  key: 'reset',
                  label: '重置密码',
                  onClick: () => {
                    setResetUser(record);
                    setResetOpen(true);
                  },
                },
              ],
            }}
          >
            <Button type="link" size="small">更多</Button>
          </Dropdown>
        </Space>
      ),
    });

    return cols;
  }, [handleEdit, roleMap, tabKey]);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <Title level={4} style={{ margin: 0 }}>员工管理</Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
          新增员工
        </Button>
      </div>

      <Tabs
        activeKey={tabKey}
        onChange={(k) => setTabKey(k as 'active' | 'inactive')}
        items={[
          { key: 'active', label: '在职' },
          { key: 'inactive', label: '离职' },
        ]}
      />

      <div style={{ marginBottom: 24 }}>
        <Space wrap size="middle">
          <Input
            placeholder="搜索员工姓名/手机号"
            prefix={<SearchOutlined />}
            style={{ width: 240 }}
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            allowClear
          />
          <Select placeholder="选择部门" style={{ width: 160 }} allowClear value={departmentFilter} onChange={(v) => setDepartmentFilter(v)}>
            <Select.Option value="__none__">未选择</Select.Option>
            <Select.Option value="总经办">总经办</Select.Option>
            <Select.Option value="项目部">项目部</Select.Option>
            <Select.Option value="执行部">执行部</Select.Option>
            <Select.Option value="技术部">技术部</Select.Option>
          </Select>
          <Select placeholder="员工角色" style={{ width: 160 }} allowClear value={roleFilter} onChange={(v) => setRoleFilter(v)}>
            <Select.Option value="admin">系统管理员</Select.Option>
            <Select.Option value="project_manager">部门经理</Select.Option>
            <Select.Option value="task_leader">任务组长</Select.Option>
            <Select.Option value="staff">普通员工</Select.Option>
          </Select>
        </Space>
      </div>

      <Table
        columns={columns}
        dataSource={filteredUsers}
        rowKey="id"
        tableLayout="fixed"
        pagination={{ pageSize: 10 }}
      />

      <Modal
        title="员工离职"
        open={leaveOpen}
        okText="确定"
        cancelText="取消"
        okButtonProps={{ danger: true }}
        onCancel={() => {
          setLeaveOpen(false);
          setLeaveUser(null);
        }}
        onOk={() => {
          if (!leaveUser) return;
          patchUser(leaveUser.id, { status: 'inactive', leaveDate: leaveDate.format('YYYY-MM-DD') });
          message.success('已设置为离职');
          setLeaveOpen(false);
          setLeaveUser(null);
        }}
        width={520}
        destroyOnClose
      >
        <div style={{ marginTop: 12 }}>
          <div style={{ marginBottom: 12, color: '#4B5E71' }}>员工：{leaveUser?.name || '-'}</div>
          <div style={{ marginBottom: 8 }}>离职时间</div>
          <DatePicker value={leaveDate} onChange={(v) => setLeaveDate(v || dayjs())} style={{ width: '100%' }} />
        </div>
      </Modal>

      <Modal
        title="恢复在职"
        open={restoreOpen}
        okText="确定"
        cancelText="取消"
        onCancel={() => {
          setRestoreOpen(false);
          setRestoreUser(null);
        }}
        onOk={() => {
          if (!restoreUser) return;
          Modal.confirm({
            title: '确认执行该操作吗？',
            content: restoreMode === 'resume' ? '将恢复为在职（保留原入职时间）。' : '将重新入职（更新入职时间）。',
            okText: '确认',
            cancelText: '取消',
            onOk: () => {
              if (restoreMode === 'rehire') {
                patchUser(restoreUser.id, { status: 'active', leaveDate: undefined, joinDate: rehireDate.format('YYYY-MM-DD') });
              } else {
                patchUser(restoreUser.id, { status: 'active', leaveDate: undefined });
              }
              message.success('已恢复在职');
              setRestoreOpen(false);
              setRestoreUser(null);
            },
          });
        }}
        width={560}
        destroyOnClose
      >
        <div style={{ marginTop: 12 }}>
          <div style={{ marginBottom: 12, color: '#4B5E71' }}>员工：{restoreUser?.name || '-'}</div>
          <Radio.Group value={restoreMode} onChange={(e) => setRestoreMode(e.target.value)}>
            <Space>
              <Radio value="resume">恢复在职</Radio>
              <Radio value="rehire">重新入职</Radio>
            </Space>
          </Radio.Group>
          {restoreMode === 'rehire' ? (
            <div style={{ marginTop: 12 }}>
              <div style={{ marginBottom: 8 }}>入职时间</div>
              <DatePicker value={rehireDate} onChange={(v) => setRehireDate(v || dayjs())} style={{ width: '100%' }} />
            </div>
          ) : null}
        </div>
      </Modal>

      <Modal
        title="重置密码"
        open={resetOpen}
        onCancel={() => {
          setResetOpen(false);
          setResetUser(null);
        }}
        onOk={() => {
          if (!resetUser) return;
          patchUser(resetUser.id, { password: '123456' });
          message.success('密码已重置为 123456');
          setResetOpen(false);
          setResetUser(null);
        }}
        okText="确认"
        cancelText="取消"
        width={520}
        destroyOnClose
      >
        <div style={{ marginTop: 8 }}>
          <div style={{ marginBottom: 12, color: '#4B5E71' }}>账号（手机号）：{resetUser?.phone || '-'}</div>
          <Text type="secondary">提示：重置后默认密码为 123456</Text>
        </div>
      </Modal>

      <Modal
        title={editingUser ? "编辑员工" : "新增员工"}
        open={isModalOpen}
        onOk={handleOk}
        onCancel={() => setIsModalOpen(false)}
        width={600}
        okText="确定"
        cancelText="取消"
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="name" label="员工姓名" rules={[{ required: true, message: '请输入姓名' }]}>
                <Input placeholder="请输入姓名" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="phone" label="手机号" rules={[{ required: true, message: '请输入手机号' }]}>
                <Input placeholder="请输入手机号" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="department" label="所属部门">
                <Select placeholder="请选择部门">
                  <Select.Option value="总经办">总经办</Select.Option>
                  <Select.Option value="项目部">项目部</Select.Option>
                  <Select.Option value="执行部">执行部</Select.Option>
                  <Select.Option value="技术部">技术部</Select.Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="role" label="角色名称">
                <Select placeholder="请选择角色">
                  <Select.Option value="admin">系统管理员</Select.Option>
                  <Select.Option value="project_manager">部门经理</Select.Option>
                  <Select.Option value="task_leader">任务组长</Select.Option>
                  <Select.Option value="staff">普通员工</Select.Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="email" label="电子邮箱">
            <Input placeholder="请输入邮箱" />
          </Form.Item>
          <Form.Item name="remark" label="备注">
            <Input.TextArea rows={3} placeholder="例如：负责设计，负责展架安装等" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default StaffList;
