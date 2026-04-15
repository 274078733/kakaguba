import React from 'react';
import { Tabs, Form, Input, TimePicker, InputNumber, Switch, Table, Button, Space, Tag, Typography, Row, Col, Select, message, DatePicker, Modal, Checkbox } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { useLocation, useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { useStore } from '../../store';

const { Title, Text } = Typography;

const AttendanceSettings = () => (
  <Form
    layout="vertical"
    onFinish={() => message.success('考勤设置已保存')}
    initialValues={{
      weekday: {
        checkInTime: dayjs('09:00', 'HH:mm'),
        checkOutTime: dayjs('18:00', 'HH:mm'),
        lateToleranceMinutes: 15,
      },
      holiday: {
        checkInTime: dayjs('09:00', 'HH:mm'),
        checkOutTime: dayjs('18:00', 'HH:mm'),
        lateToleranceMinutes: 15,
      },
      punchRangeMeters: 500,
    }}
  >
    <div style={{ fontSize: 14, fontWeight: 600, color: '#1F2329', marginBottom: 12 }}>工作日打卡</div>
    <Row gutter={16}>
      <Col span={6}>
        <Form.Item name={['weekday', 'checkInTime']} label="上班打卡时间">
          <TimePicker format="HH:mm" style={{ width: '100%' }} />
        </Form.Item>
      </Col>
      <Col span={6}>
        <Form.Item name={['weekday', 'checkOutTime']} label="下班打卡时间">
          <TimePicker format="HH:mm" style={{ width: '100%' }} />
        </Form.Item>
      </Col>
      <Col span={6}>
        <Form.Item name={['weekday', 'lateToleranceMinutes']} label="迟到允许偏差 (分钟)">
          <InputNumber min={0} style={{ width: '100%' }} />
        </Form.Item>
      </Col>
    </Row>

    <div style={{ fontSize: 14, fontWeight: 600, color: '#1F2329', margin: '8px 0 12px' }}>节假日打卡</div>
    <Row gutter={16}>
      <Col span={6}>
        <Form.Item name={['holiday', 'checkInTime']} label="上班打卡时间">
          <TimePicker format="HH:mm" style={{ width: '100%' }} />
        </Form.Item>
      </Col>
      <Col span={6}>
        <Form.Item name={['holiday', 'checkOutTime']} label="下班打卡时间">
          <TimePicker format="HH:mm" style={{ width: '100%' }} />
        </Form.Item>
      </Col>
      <Col span={6}>
        <Form.Item name={['holiday', 'lateToleranceMinutes']} label="迟到允许偏差 (分钟)">
          <InputNumber min={0} style={{ width: '100%' }} />
        </Form.Item>
      </Col>
    </Row>

    <div style={{ fontSize: 14, fontWeight: 600, color: '#1F2329', margin: '8px 0 12px' }}>通用设置</div>
    <Form.Item label="日常考勤打卡范围 (米)" name="punchRangeMeters">
      <InputNumber min={50} style={{ width: 200 }} />
    </Form.Item>
    <Button type="primary" htmlType="submit">保存考勤设置</Button>
  </Form>
);


const OvertimeSettings = () => (
  <Form layout="vertical" onFinish={() => message.success('加班设置已保存')}>
    <Row gutter={24}>
      <Col span={12}>
        <Form.Item label="工作日加班费标准 (元/小时)" initialValue={50}>
          <InputNumber min={0} style={{ width: '100%' }} />
        </Form.Item>
      </Col>
      <Col span={12}>
        <Form.Item label="休息日加班费标准 (元/天)" initialValue={80}>
          <InputNumber min={0} style={{ width: '100%' }} />
        </Form.Item>
      </Col>
    </Row>
    <Row gutter={24}>
      <Col span={12}>
        <Form.Item label="法定节假日加班费标准 (元/天)" initialValue={100}>
          <InputNumber min={0} style={{ width: '100%' }} />
        </Form.Item>
      </Col>
      <Col span={12}>
        <Form.Item label="计算加班时长最小单位 (分钟)" initialValue={30}>
          <InputNumber min={1} style={{ width: '100%' }} />
        </Form.Item>
      </Col>
    </Row>
    <Row gutter={24}>
      <Col span={12}>
        <Form.Item label="加班间隔下班最小时长 (分钟)" initialValue={30}>
          <InputNumber min={0} style={{ width: '100%' }} />
        </Form.Item>
      </Col>
    </Row>
    <Button type="primary" htmlType="submit">保存加班设置</Button>
  </Form>
);

const LeaveSettings: React.FC = () => (
  <Form
    layout="vertical"
    onFinish={() => message.success('调休设置已保存')}
    initialValues={{
      expiryMonths: 6,
      expireStartDate: dayjs().startOf('month'),
      expireHandling: 'pay_day',
      overtimePayAmount: 100,
    }}
  >
    <Form.Item label="加班时长兑换调休比例">
      <Space>
        <span>加班满</span>
        <InputNumber defaultValue={8} />
        <span>小时 兑换</span>
        <InputNumber defaultValue={1} />
        <span>天调休</span>
      </Space>
    </Form.Item>
    <Row gutter={24}>
      <Col span={12}>
        <Form.Item name="expiryMonths" label="调休有效期 (月)">
          <InputNumber min={1} max={24} style={{ width: '100%' }} />
        </Form.Item>
      </Col>
      <Col span={12}>
        <Form.Item name="expireStartDate" label="开始计算日期">
          <DatePicker style={{ width: '100%' }} />
        </Form.Item>
      </Col>
    </Row>
    <Form.Item name="expireHandling" label="逾期未调休处理方式" initialValue="pay_day">
      <Select style={{ width: 220 }}>
        <Select.Option value="pay_day">自动按天折算</Select.Option>
        <Select.Option value="pay_hour">自动按小时折算</Select.Option>
        <Select.Option value="expire">自动过期清零</Select.Option>
      </Select>
    </Form.Item>
    <Form.Item noStyle shouldUpdate={(prev, curr) => prev.expireHandling !== curr.expireHandling}>
      {({ getFieldValue }) =>
        getFieldValue('expireHandling') === 'pay_day' ? (
          <Form.Item name="overtimePayAmount" label="折算加班费金额 (元/天)">
            <InputNumber min={0} style={{ width: 220 }} />
          </Form.Item>
        ) : getFieldValue('expireHandling') === 'pay_hour' ? (
          <Form.Item name="overtimePayAmount" label="折算加班费金额 (元/小时)">
            <InputNumber min={0} style={{ width: 220 }} />
          </Form.Item>
        ) : null
      }
    </Form.Item>
    <Button type="primary" htmlType="submit">
      保存调休设置
    </Button>
  </Form>
);

const OtherRulesSettings: React.FC = () => {
  const { annualLeaveEnabled, setAnnualLeaveEnabled } = useStore();

  return (
    <Form
      layout="vertical"
      initialValues={{ annualLeaveEnabled }}
      onFinish={(values) => {
        setAnnualLeaveEnabled(Boolean(values.annualLeaveEnabled));
        message.success('其他规则已保存');
      }}
    >
      <Form.Item label="年假开关" name="annualLeaveEnabled" valuePropName="checked">
        <Switch />
      </Form.Item>
      <Text type="secondary">如果关闭年假，则前台小程序请假申请不可选择年假。</Text>
      <div style={{ height: 12 }} />
      <Button type="primary" htmlType="submit">
        保存其他规则
      </Button>
    </Form>
  );
};

type ApprovalFlowRow = {
  id: string;
  type: string;
  rule: string;
  enabled: boolean;
  levels: Array<{
    id: string;
    kind: 'role' | 'user';
    role?: string;
    userId?: string;
    minDays: number;
  }>;
};

const ApprovalFlowSettings: React.FC = () => {
  const { users, departments } = useStore();
  const [form] = Form.useForm();
  const [open, setOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<ApprovalFlowRow | null>(null);

  const userOptions = React.useMemo(() => {
    return users
      .filter((u) => u.status === 'active')
      .map((u) => ({ label: `${u.name}${u.department ? `（${u.department}）` : ''}`, value: u.id }));
  }, [users]);

  const roleOptions = React.useMemo(() => {
    const set = new Set<string>();
    (departments || []).forEach((d) => {
      const v = String(d.leaderRoleName || '').trim();
      if (v) set.add(v);
    });
    return Array.from(set)
      .sort((a, b) => a.localeCompare(b))
      .map((v) => ({ label: v, value: v }));
  }, [departments]);

  const getUserLabel = React.useCallback(
    (userId?: string) => {
      if (!userId) return '';
      const u = users.find((x) => x.id === userId);
      return u ? `${u.name}${u.department ? `（${u.department}）` : ''}` : '';
    },
    [users]
  );

  const getRoleLabel = React.useCallback((role?: string) => String(role || ''), []);

  const ruleFromLevels = React.useCallback(
    (levels: ApprovalFlowRow['levels']) => {
      if (!levels || levels.length === 0) return '-';
      return levels
        .slice()
        .sort((a, b) => a.minDays - b.minDays)
        .map((l) => {
          const who = l.kind === 'role' ? getRoleLabel(l.role) : getUserLabel(l.userId);
          if (!l.minDays || l.minDays <= 0) return `${who || '-'}`;
          return `${who || '-'}（≥${l.minDays}天）`;
        })
        .join(' -> ');
    },
    [getRoleLabel, getUserLabel]
  );

  const [rows, setRows] = React.useState<ApprovalFlowRow[]>([
    {
      id: '1',
      type: '请假审批',
      rule: '≤ 3天：部门经理；> 3天：总经理',
      enabled: true,
      levels: [
        { id: 'l1', kind: 'role', role: '部门经理', minDays: 0 },
        { id: 'l2', kind: 'role', role: '系统管理员', minDays: 4 },
      ],
    },
    {
      id: '2',
      type: '调休审批',
      rule: '部门经理审批',
      enabled: true,
      levels: [{ id: 'l1', kind: 'role', role: '部门经理', minDays: 0 }],
    },
    {
      id: '3',
      type: '加班审批',
      rule: '组长初审 -> 部门经理终审',
      enabled: true,
      levels: [
        { id: 'l1', kind: 'role', role: '任务组长', minDays: 0 },
        { id: 'l2', kind: 'role', role: '部门经理', minDays: 0 },
      ],
    },
    {
      id: '4',
      type: '补卡审批',
      rule: '部门经理审批',
      enabled: true,
      levels: [{ id: 'l1', kind: 'role', role: '部门经理', minDays: 0 }],
    },
  ]);

  const openEditor = (row: ApprovalFlowRow) => {
    setEditing(row);
    form.setFieldsValue({
      rule: row.rule || ruleFromLevels(row.levels),
      levels: row.levels.length
        ? row.levels
        : [{ id: `l_${Date.now()}`, kind: 'role', role: '部门经理', userId: undefined, minDays: 0 }],
    });
    setOpen(true);
  };

  const save = () => {
    form.validateFields().then((values) => {
      if (!editing) return;
      const next: ApprovalFlowRow = {
        ...editing,
        levels: values.levels,
        rule: ruleFromLevels(values.levels),
      };
      setRows(rows.map((r) => (r.id === editing.id ? next : r)));
      message.success('审批流程已保存');
      setOpen(false);
      setEditing(null);
    });
  };

  return (
    <div>
      <Table
        pagination={false}
        rowKey="id"
        dataSource={rows}
        columns={[
          { title: '业务类型', dataIndex: 'type', key: 'type' },
          {
            title: '审批规则',
            dataIndex: 'rule',
            key: 'rule',
            render: (_: any, record: ApprovalFlowRow) => {
              return record.enabled ? record.rule || ruleFromLevels(record.levels) : '停用：该申请类型前端不可见';
            },
          },
          {
            title: '启用状态',
            dataIndex: 'enabled',
            key: 'enabled',
            width: 110,
            render: (v: boolean, record: ApprovalFlowRow) => (
              <Switch
                checked={v}
                onChange={(checked) => {
                  setRows(rows.map((r) => (r.id === record.id ? { ...r, enabled: checked } : r)));
                  message.success(checked ? '已启用流程' : '已停用流程');
                }}
              />
            ),
          },
          {
            title: '操作',
            key: 'actions',
            width: 120,
            render: (_: any, record: ApprovalFlowRow) => (
              <Button type="link" size="small" onClick={() => openEditor(record)}>
                配置流程
              </Button>
            ),
          },
        ]}
      />

      <Modal
        title="配置审批流程"
        open={open}
        onCancel={() => {
          setOpen(false);
          setEditing(null);
          form.resetFields();
        }}
        onOk={save}
        okText="保存"
        cancelText="取消"
        width={860}
        destroyOnClose
      >
        <Form form={form} layout="vertical" style={{ marginTop: 12 }}>
          <div style={{ marginBottom: 12, color: '#4B5E71' }}>
            业务类型：<Text strong>{editing?.type || '-'}</Text>
          </div>

          <Row gutter={16}>
            <Col span={24}>
              <Form.List name="levels" rules={[{
                validator: async (_, value) => {
                  if (!value || value.length === 0) throw new Error('请至少添加 1 级审批人');
                  if (value.length > 5) throw new Error('最多支持 5 级审批人');
                }
              }]}
              >
                {(fields, { add, remove }, { errors }) => (
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                      <div style={{ fontWeight: 600 }}>审批人设置</div>
                      <Button
                        type="link"
                        size="small"
                        onClick={() => {
                          if (fields.length >= 5) return;
                          add({ id: `l_${Date.now()}`, kind: 'role', role: '部门经理', userId: undefined, minDays: 0 });
                        }}
                        disabled={fields.length >= 5}
                      >
                        添加审批人
                      </Button>
                    </div>

                    {fields.map((field, idx) => (
                      <div key={field.key} style={{ display: 'flex', gap: 12, alignItems: 'flex-start', marginBottom: 12 }}>
                        <div style={{ width: 92, paddingTop: 6, color: '#4B5E71' }}>审批人{idx + 1}</div>

                        <Form.Item name={[field.name, 'kind']} initialValue="role" style={{ width: 180, marginBottom: 0 }}>
                          <Select
                            options={[
                              { label: '选择部门负责人岗位名称', value: 'role' },
                              { label: '选择人员', value: 'user' },
                            ]}
                          />
                        </Form.Item>

                        <Form.Item noStyle shouldUpdate={(p, c) => p.levels?.[idx]?.kind !== c.levels?.[idx]?.kind}>
                          {() => {
                            const kind = form.getFieldValue(['levels', idx, 'kind']);
                            if (kind === 'user') {
                              return (
                                <Form.Item
                                  name={[field.name, 'userId']}
                                  rules={[{ required: true, message: '请选择人员' }]}
                                  style={{ width: 260, marginBottom: 0 }}
                                >
                                  <Select options={userOptions} placeholder="请选择审批人员" />
                                </Form.Item>
                              );
                            }

                            return (
                              <Form.Item
                                name={[field.name, 'role']}
                                rules={[{ required: true, message: '请选择部门负责人岗位名称' }]}
                                style={{ width: 260, marginBottom: 0 }}
                              >
                                <Select options={roleOptions} placeholder="请选择部门负责人岗位名称" />
                              </Form.Item>
                            );
                          }}
                        </Form.Item>

                        <Form.Item
                          name={[field.name, 'minDays']}
                          style={{ width: 140, marginBottom: 0 }}
                          rules={[{ required: true, message: '请输入天数' }]}
                          initialValue={0}
                        >
                          <InputNumber
                            min={0}
                            precision={0}
                            style={{ width: '100%' }}
                            addonBefore="≥"
                            addonAfter="天"
                          />
                        </Form.Item>

                        <Button
                          type="link"
                          size="small"
                          danger
                          onClick={() => remove(field.name)}
                          disabled={fields.length <= 1}
                        >
                          删除
                        </Button>
                      </div>
                    ))}

                    <Form.ErrorList errors={errors} />
                  </div>
                )}
              </Form.List>
            </Col>
          </Row>

          <Form.Item label="审批规则说明">
            <Form.Item noStyle shouldUpdate>
              {() => (
                <Input.TextArea rows={3} value={ruleFromLevels(form.getFieldValue('levels') || [])} readOnly />
              )}
            </Form.Item>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

type PermissionKey =
  | 'dashboard'
  | 'project'
  | 'attendance_records'
  | 'attendance_leave'
  | 'attendance_field'
  | 'attendance_overtime'
  | 'equipment'
  | 'staff'
  | 'approval'
  | 'settings';

type FrontPermissionKey =
  | 'front_project_create'
  | 'front_project_completion_confirm'
  | 'front_project_add_task'
  | 'front_project_add_equipment'
  | 'front_device_assets';

type RoleRow = {
  id: string;
  roleName: string;
  count: number;
  backendPermissionKeys: PermissionKey[];
  frontendPermissionKeys: FrontPermissionKey[];
};

const RoleSettings: React.FC = () => {
  const backendPermissionOptions: Array<{ label: string; value: PermissionKey }> = [
    { label: '概览', value: 'dashboard' },
    { label: '项目管理', value: 'project' },
    { label: '考勤打卡', value: 'attendance_records' },
    { label: '请假管理', value: 'attendance_leave' },
    { label: '调休管理', value: 'attendance_field' },
    { label: '加班管理', value: 'attendance_overtime' },
    { label: '设备资产', value: 'equipment' },
    { label: '员工管理', value: 'staff' },
    { label: '审批中心', value: 'approval' },
    { label: '系统设置', value: 'settings' },
  ];

  const frontendPermissionOptions: Array<{ label: string; value: FrontPermissionKey }> = [
    { label: '项目创建', value: 'front_project_create' },
    { label: '完工确认', value: 'front_project_completion_confirm' },
    { label: '添加任务', value: 'front_project_add_task' },
    { label: '添加设备', value: 'front_project_add_equipment' },
    { label: '设备资产', value: 'front_device_assets' },
  ];

  const [rows, setRows] = React.useState<RoleRow[]>([
    {
      id: '1',
      roleName: '系统管理员',
      count: 1,
      backendPermissionKeys: backendPermissionOptions.map((x) => x.value),
      frontendPermissionKeys: frontendPermissionOptions.map((x) => x.value),
    },
    {
      id: '2',
      roleName: '部门经理',
      count: 5,
      backendPermissionKeys: ['project', 'equipment', 'attendance_records', 'attendance_leave', 'attendance_field', 'attendance_overtime', 'approval'],
      frontendPermissionKeys: [
        'front_project_create',
        'front_project_completion_confirm',
        'front_project_add_task',
        'front_project_add_equipment',
      ],
    },
    {
      id: '3',
      roleName: '任务组长',
      count: 12,
      backendPermissionKeys: ['project', 'attendance_records', 'attendance_overtime', 'approval'],
      frontendPermissionKeys: [
        'front_project_completion_confirm',
        'front_project_add_task',
        'front_project_add_equipment',
      ],
    },
    {
      id: '4',
      roleName: '普通员工',
      count: 86,
      backendPermissionKeys: ['attendance_records'],
      frontendPermissionKeys: [],
    },
  ]);

  const [addOpen, setAddOpen] = React.useState(false);
  const [permOpen, setPermOpen] = React.useState(false);
  const [editingRole, setEditingRole] = React.useState<RoleRow | null>(null);
  const [addForm] = Form.useForm();
  const [permForm] = Form.useForm();

  const backendText = React.useCallback(
    (backend: PermissionKey[]) => {
      if (!backend || backend.length === 0) return '-';
      const bm = new Map(backendPermissionOptions.map((x) => [x.value, x.label] as const));
      return backend.map((k) => bm.get(k) || k).join('、');
    },
    [backendPermissionOptions]
  );

  const frontendText = React.useCallback(
    (frontend: FrontPermissionKey[]) => {
      if (!frontend || frontend.length === 0) return '-';
      const fm = new Map(frontendPermissionOptions.map((x) => [x.value, x.label] as const));
      return frontend.map((k) => fm.get(k) || k).join('、');
    },
    [frontendPermissionOptions]
  );

  const openAdd = () => {
    addForm.resetFields();
    addForm.setFieldsValue({ roleName: '', backendPermissionKeys: [], frontendPermissionKeys: [] });
    setAddOpen(true);
  };

  const saveAdd = () => {
    addForm.validateFields().then((values) => {
      const next: RoleRow = {
        id: `role_${Date.now()}`,
        roleName: values.roleName,
        count: 0,
        backendPermissionKeys: values.backendPermissionKeys || [],
        frontendPermissionKeys: values.frontendPermissionKeys || [],
      };
      setRows([next, ...rows]);
      message.success('角色已新增');
      setAddOpen(false);
      addForm.resetFields();
    });
  };

  const openPerm = (row: RoleRow) => {
    setEditingRole(row);
    permForm.setFieldsValue({ backendPermissionKeys: row.backendPermissionKeys, frontendPermissionKeys: row.frontendPermissionKeys });
    setPermOpen(true);
  };

  const savePerm = () => {
    permForm.validateFields().then((values) => {
      if (!editingRole) return;
      setRows(
        rows.map((r) =>
          r.id === editingRole.id
            ? { ...r, backendPermissionKeys: values.backendPermissionKeys || [], frontendPermissionKeys: values.frontendPermissionKeys || [] }
            : r
        )
      );
      message.success('权限已更新');
      setPermOpen(false);
      setEditingRole(null);
      permForm.resetFields();
    });
  };

  const removeRole = (row: RoleRow) => {
    if (row.id === '1' || row.roleName === '系统管理员') {
      message.warning('系统管理员为内置角色，不能删除');
      return;
    }
    Modal.confirm({
      title: '删除角色',
      content: `确认删除角色：${row.roleName} 吗？`,
      okText: '下一步',
      cancelText: '取消',
      okButtonProps: { danger: true },
      onOk: () => {
        Modal.confirm({
          title: '再次确认删除',
          content: '删除后该角色将不可恢复。确认继续？',
          okText: '确定删除',
          cancelText: '取消',
          okButtonProps: { danger: true },
          onOk: () => {
            setRows(rows.filter((r) => r.id !== row.id));
            message.success(`角色 ${row.roleName} 已删除`);
          },
        });
      },
    });
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <Title level={5} style={{ margin: 0 }}>角色与权限管理</Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={openAdd}>
          新增角色
        </Button>
      </div>
      <Table
        pagination={false}
        rowKey="id"
        dataSource={rows}
        columns={[
          { title: '角色名称', dataIndex: 'roleName', key: 'roleName' },
          { title: '关联人数', dataIndex: 'count', key: 'count', width: 110 },
          {
            title: '后台权限',
            key: 'backendPermissions',
            render: (_: any, record: RoleRow) =>
              record.id === '1' || record.roleName === '系统管理员' ? '全部' : backendText(record.backendPermissionKeys),
          },
          {
            title: '前台权限',
            key: 'frontendPermissions',
            render: (_: any, record: RoleRow) =>
              record.id === '1' || record.roleName === '系统管理员' ? '全部' : frontendText(record.frontendPermissionKeys),
          },
          {
            title: '操作',
            key: 'actions',
            width: 160,
            render: (_: any, record: RoleRow) => (
              <Space>
                <Button
                  type="link"
                  size="small"
                  disabled={record.id === '1' || record.roleName === '系统管理员'}
                  onClick={() => openPerm(record)}
                >
                  权限
                </Button>
                <Button
                  type="link"
                  size="small"
                  danger
                  disabled={record.id === '1' || record.roleName === '系统管理员'}
                  onClick={() => removeRole(record)}
                >
                  删除
                </Button>
              </Space>
            ),
          },
        ]}
      />

      <Modal
        title="新增角色"
        open={addOpen}
        onCancel={() => {
          setAddOpen(false);
          addForm.resetFields();
        }}
        onOk={saveAdd}
        okText="保存"
        cancelText="取消"
        width={720}
        destroyOnClose
      >
        <Form form={addForm} layout="vertical" style={{ marginTop: 12 }}>
          <Form.Item name="roleName" label="角色名称" rules={[{ required: true, message: '请输入角色名称' }]}>
            <Input placeholder="例如：财务" />
          </Form.Item>
          <Tabs
            items={[
              {
                key: 'backend',
                label: '后台权限',
                children: (
                  <Form.Item name="backendPermissionKeys" label="后台权限" style={{ marginBottom: 0 }}>
                    <Checkbox.Group options={backendPermissionOptions} />
                  </Form.Item>
                ),
              },
              {
                key: 'frontend',
                label: '前台权限',
                children: (
                  <Form.Item name="frontendPermissionKeys" label="前台权限" style={{ marginBottom: 0 }}>
                    <Checkbox.Group options={frontendPermissionOptions} />
                  </Form.Item>
                ),
              },
            ]}
          />
        </Form>
      </Modal>

      <Modal
        title="配置权限"
        open={permOpen}
        onCancel={() => {
          setPermOpen(false);
          setEditingRole(null);
          permForm.resetFields();
        }}
        onOk={savePerm}
        okText="保存"
        cancelText="取消"
        width={720}
        destroyOnClose
      >
        <div style={{ marginBottom: 12, color: '#4B5E71' }}>角色：{editingRole?.roleName || '-'}</div>
        <Form form={permForm} layout="vertical">
          <Tabs
            items={[
              {
                key: 'backend',
                label: '后台权限',
                children: (
                  <Form.Item name="backendPermissionKeys" label="后台权限" style={{ marginBottom: 0 }}>
                    <Checkbox.Group options={backendPermissionOptions} />
                  </Form.Item>
                ),
              },
              {
                key: 'frontend',
                label: '前台权限',
                children: (
                  <Form.Item name="frontendPermissionKeys" label="前台权限" style={{ marginBottom: 0 }}>
                    <Checkbox.Group options={frontendPermissionOptions} />
                  </Form.Item>
                ),
              },
            ]}
          />
        </Form>
      </Modal>
    </div>
  );
};

type DepartmentRow = {
  id: string;
  name: string;
  leaderId?: string;
  leaderRoleName: string;
  parentId?: string;
};

const DepartmentSettings: React.FC = () => {
  const { users, setUsers, departments, setDepartments } = useStore();

  const rows = departments;

  const [open, setOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<DepartmentRow | null>(null);
  const [form] = Form.useForm();

  const childrenByParentId = React.useMemo(() => {
    const map = new Map<string | undefined, DepartmentRow[]>();
    rows.forEach((r) => {
      const list = map.get(r.parentId) || [];
      list.push(r);
      map.set(r.parentId, list);
    });
    return map;
  }, [rows]);

  const getDescendantIds = React.useCallback(
    (rootId: string) => {
      const acc: string[] = [];
      const visit = (parentId: string) => {
        const children = childrenByParentId.get(parentId) || [];
        children.forEach((c) => {
          acc.push(c.id);
          visit(c.id);
        });
      };
      visit(rootId);
      return acc;
    },
    [childrenByParentId]
  );

  const leaderOptions = React.useMemo(() => {
    return users
      .filter((u) => u.status === 'active')
      .filter((u) => u.role !== 'admin')
      .map((u) => ({ label: `${u.name}${u.department ? `（${u.department}）` : ''}`, value: u.id }));
  }, [users]);

  const countByDepartment = React.useMemo(() => {
    const map = new Map<string, number>();
    users
      .filter((u) => u.status === 'active')
      .filter((u) => u.role !== 'admin')
      .forEach((u) => {
        const k = u.department;
        if (!k) return;
        map.set(k, (map.get(k) || 0) + 1);
      });
    return map;
  }, [users]);

  const deptTotalCountById = React.useMemo(() => {
    const byId = new Map<string, DepartmentRow>();
    rows.forEach((r) => byId.set(r.id, r));

    const memo = new Map<string, number>();
    const calc = (id: string): number => {
      const cached = memo.get(id);
      if (cached !== undefined) return cached;
      const dept = byId.get(id);
      if (!dept) return 0;
      const self = countByDepartment.get(dept.name) || 0;
      const children = childrenByParentId.get(id) || [];
      const total = self + children.reduce((acc, c) => acc + calc(c.id), 0);
      memo.set(id, total);
      return total;
    };

    const out = new Map<string, number>();
    rows.forEach((r) => out.set(r.id, calc(r.id)));
    return out;
  }, [childrenByParentId, countByDepartment, rows]);

  const treeData = React.useMemo(() => {
    const toNode = (r: DepartmentRow): any => {
      const children = childrenByParentId.get(r.id) || [];
      return {
        ...r,
        children: children.length ? children.map(toNode) : undefined,
      };
    };

    const roots = (childrenByParentId.get(undefined) || []).slice();
    roots.sort((a, b) => a.name.localeCompare(b.name));
    return roots.map(toNode);
  }, [childrenByParentId]);

  const leaderName = React.useCallback(
    (leaderId?: string) => {
      if (!leaderId) return '-';
      const u = users.find((x) => x.id === leaderId);
      return u?.name || '-';
    },
    [users]
  );

  const openAdd = () => {
    setEditing(null);
    form.resetFields();
    form.setFieldsValue({ leaderRoleName: '部门经理' });
    setOpen(true);
  };

  const openAddChild = (parent: DepartmentRow) => {
    if (parent.parentId) {
      message.warning('二级部门下不可再新增子部门');
      return;
    }
    setEditing(null);
    form.resetFields();
    form.setFieldsValue({ leaderRoleName: parent.leaderRoleName || '部门经理', parentId: parent.id });
    setOpen(true);
  };

  const openEdit = (row: DepartmentRow) => {
    setEditing(row);
    form.setFieldsValue({ name: row.name, leaderId: row.leaderId, leaderRoleName: row.leaderRoleName, parentId: row.parentId });
    setOpen(true);
  };

  const save = () => {
    form.validateFields().then((values) => {
      const parentId: string | undefined = values.parentId;

      if (parentId) {
        const parent = rows.find((r) => r.id === parentId);
        if (parent?.parentId) {
          message.warning('上级部门只能选择一级部门');
          return;
        }
      }

      if (editing && parentId) {
        const descendants = new Set(getDescendantIds(editing.id));
        if (descendants.has(parentId)) {
          message.warning('不能选择当前部门的下级部门作为上级');
          return;
        }
      }

      const next: DepartmentRow = {
        id: editing?.id || `dep_${Date.now()}`,
        name: values.name,
        leaderId: values.leaderId,
        leaderRoleName: values.leaderRoleName,
        parentId,
      };

      if (editing && editing.name !== next.name) {
        setUsers(
          users.map((u) => {
            if (u.department !== editing.name) return u;
            return { ...u, department: next.name };
          })
        );
      }

      if (editing) {
        setDepartments(rows.map((r) => (r.id === editing.id ? next : r)));
        message.success('部门已更新');
      } else {
        setDepartments([next, ...rows]);
        message.success('部门已新增');
      }

      setOpen(false);
      setEditing(null);
      form.resetFields();
    });
  };

  const remove = (row: DepartmentRow) => {
    const ids = [row.id, ...getDescendantIds(row.id)];
    const names = rows.filter((r) => ids.includes(r.id)).map((r) => r.name);
    const deptCount = deptTotalCountById.get(row.id) || 0;
    Modal.confirm({
      title: '确认删除该部门吗？',
      content: deptCount > 0 ? `部门：${row.name}（当前人数：${deptCount}）\n删除后，这些员工的部门将被清空。` : `部门：${row.name}`,
      okText: '确定删除',
      cancelText: '取消',
      okButtonProps: { danger: true },
      onOk: () => {
        setDepartments(rows.filter((r) => !ids.includes(r.id)));
        if (deptCount > 0) {
          setUsers(users.map((u) => (u.department && names.includes(u.department) ? { ...u, department: undefined } : u)));
        }
        message.success(`部门 ${row.name} 已删除`);
      },
    });
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <Title level={5} style={{ margin: 0 }}>部门架构设置</Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={openAdd}>
          新增部门
        </Button>
      </div>
      <Table
        pagination={false}
        rowKey="id"
        dataSource={treeData}
        tableLayout="fixed"
        expandable={{ defaultExpandAllRows: true }}
        columns={[
          {
            title: '部门名称',
            dataIndex: 'name',
            key: 'name',
            width: '20%',
            render: (v: string, record: DepartmentRow) => (record.parentId ? v : <span style={{ fontWeight: 700 }}>{v}</span>),
          },
          {
            title: '部门层级',
            key: 'level',
            width: '10%',
            render: (_: any, record: DepartmentRow) => (record.parentId ? '2级' : '1级'),
          },
          {
            title: '负责人',
            dataIndex: 'leaderId',
            key: 'leaderId',
            width: '20%',
            render: (v: string | undefined) => leaderName(v),
          },
          {
            title: '负责人岗位名称',
            dataIndex: 'leaderRoleName',
            key: 'leaderRoleName',
            width: '20%',
            render: (v: string) => v || '-',
          },
          {
            title: '部门人数',
            dataIndex: 'name',
            key: 'count',
            width: '20%',
            render: (_: any, record: DepartmentRow) => deptTotalCountById.get(record.id) || 0,
          },
          {
            title: '操作',
            key: 'actions',
            width: '20%',
            render: (_: any, record: DepartmentRow) => (
              <Space wrap>
                {!record.parentId ? (
                  <Button type="link" size="small" onClick={() => openAddChild(record)}>
                    新增子部门
                  </Button>
                ) : null}
                <Button type="link" size="small" onClick={() => openEdit(record)}>编辑</Button>
                <Button type="link" size="small" danger onClick={() => remove(record)}>删除</Button>
              </Space>
            ),
          },
        ]}
      />

      <Modal
        title={editing ? '编辑部门' : '新增部门'}
        open={open}
        onCancel={() => {
          setOpen(false);
          setEditing(null);
          form.resetFields();
        }}
        onOk={save}
        okText="保存"
        cancelText="取消"
        width={600}
        destroyOnClose
      >
        <Form form={form} layout="vertical" style={{ marginTop: 12 }}>
          <Form.Item name="parentId" label="上级部门">
            <Select
              allowClear
              options={rows
                .filter((r) => {
                  if (r.parentId) return false;
                  if (editing && r.id === editing.id) return false;
                  if (editing) {
                    const descendants = new Set(getDescendantIds(editing.id));
                    if (descendants.has(r.id)) return false;
                  }
                  return true;
                })
                .map((r) => ({ label: r.name, value: r.id }))}
              placeholder="不选择则为一级部门"
            />
          </Form.Item>
          <Form.Item
            name="name"
            label="部门名称"
            rules={[
              { required: true, message: '请输入部门名称' },
              {
                validator: async (_, value: string) => {
                  const v = String(value || '').trim();
                  if (!v) return;
                  const exists = rows.some((r) => r.name === v && r.id !== editing?.id);
                  if (exists) throw new Error('该部门名称已存在');
                },
              },
            ]}
          >
            <Input placeholder="例如：执行部" />
          </Form.Item>
          <Form.Item name="leaderId" label="负责人">
            <Select options={leaderOptions} placeholder="请选择员工" />
          </Form.Item>
          <Form.Item
            name="leaderRoleName"
            label="负责人岗位名称"
            rules={[{ required: true, message: '请输入负责人岗位名称' }]}
            initialValue="部门经理"
          >
            <Input placeholder="例如：部门经理 / 任务组长" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

const Settings: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const activeTab = location.pathname.split('/').pop() || 'attendance';

  const items = [
    { key: 'attendance', label: '考勤规则', children: <AttendanceSettings /> },
    { key: 'overtime', label: '加班规则', children: <OvertimeSettings /> },
    { key: 'leave', label: '调休规则', children: <LeaveSettings /> },
    { key: 'other', label: '其他规则', children: <OtherRulesSettings /> },
    { key: 'departments', label: '部门设置', children: <DepartmentSettings /> },
    { key: 'approval', label: '审批流程', children: <ApprovalFlowSettings /> },
    { key: 'roles', label: '角色权限', children: <RoleSettings /> },
  ];

  return (
    <div>
      <Title level={4} style={{ marginBottom: 24 }}>系统设置</Title>
      <Tabs
        activeKey={activeTab}
        onChange={(key) => navigate(`/settings/${key}`)}
        items={items}
        style={{ marginTop: -8 }}
      />
    </div>
  );
};

export default Settings;
