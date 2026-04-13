import React from 'react';
import { Button, Card, Empty, Form, Image, Input, List, Modal, Popconfirm, Select, Space, Table, Tag, Typography, message } from 'antd';
import dayjs from 'dayjs';
import { Plus } from 'lucide-react';
import { useStore } from '../../../store';
import { ProjectTaskCompletionEntry, ProjectTaskExecution, ProjectTaskGroup, User } from '../../../types';


const { Text } = Typography;

type Props = {
  projectId: string;
  taskExecutions: ProjectTaskExecution[];
  users: User[];
};

const ProjectTaskExecutionsTab: React.FC<Props> = ({ projectId, taskExecutions, users }) => {
  const {
    addProjectTaskExecution,
    addProjectTaskGroup,
    projects,
    removeProjectTaskCompletionEntry,
    removeProjectTaskExecution,
    removeProjectTaskGroup,
    updateProjectTaskExecution,
    updateProjectTaskGroup,
  } = useStore();

  const [open, setOpen] = React.useState(false);
  const [form] = Form.useForm();

  const [editOpen, setEditOpen] = React.useState(false);
  const [editingTask, setEditingTask] = React.useState<ProjectTaskExecution | null>(null);
  const [editForm] = Form.useForm();

  const [groupOpen, setGroupOpen] = React.useState(false);
  const [groupEditing, setGroupEditing] = React.useState<ProjectTaskGroup | null>(null);
  const [groupForm] = Form.useForm();

  const [detailOpen, setDetailOpen] = React.useState(false);
  const [activeTask, setActiveTask] = React.useState<ProjectTaskExecution | null>(null);

  const activeUsers = React.useMemo(() => users.filter((u) => u.status === 'active'), [users]);
  const usersById = React.useMemo(() => new Map(users.map((u) => [u.id, u])), [users]);
  const completionStatusLabel = (v: ProjectTaskExecution['status']) => (v === 'completed' ? '已完成' : '未完成');

  const project = React.useMemo(() => projects.find((p) => p.id === projectId), [projectId, projects]);
  const taskGroups = React.useMemo(() => (project?.taskGroups || []) as ProjectTaskGroup[], [project?.taskGroups]);
  const taskGroupsById = React.useMemo(() => new Map(taskGroups.map((g) => [g.id, g])), [taskGroups]);
  const groupOptions = React.useMemo(
    () => taskGroups.map((g) => ({ label: `${g.name}（组长：${g.leaderName}）`, value: g.id })),
    [taskGroups]
  );

  React.useEffect(() => {
    if (!detailOpen || !activeTask) return;
    const latest = taskExecutions.find((t) => t.id === activeTask.id);
    if (!latest) return;
    const latestLen = latest.completionEntries?.length || 0;
    const currentLen = activeTask.completionEntries?.length || 0;
    if (latest.status !== activeTask.status || latest.completedTime !== activeTask.completedTime || latestLen !== currentLen) {
      setActiveTask(latest);
    }
  }, [activeTask, detailOpen, taskExecutions]);

  return (
    <Card>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <Text strong>任务执行</Text>
        <Space size={8}>
          <Button
            onClick={() => {
              setGroupEditing(null);
              groupForm.resetFields();
              setGroupOpen(true);
            }}
          >
            任务分组设置
          </Button>
          <Button type="primary" icon={<Plus size={16} />} onClick={() => setOpen(true)}>
            新增任务执行
          </Button>
        </Space>
      </div>

      <Table<ProjectTaskExecution>
        size="middle"
        rowKey="id"
        pagination={{ pageSize: 8, showSizeChanger: true, pageSizeOptions: [8, 16, 30, 50], showQuickJumper: true }}
        dataSource={taskExecutions}
        locale={{ emptyText: '暂无任务执行记录' }}
        columns={[
          {
            title: '任务名称',
            dataIndex: 'taskName',
            key: 'taskName',
            render: (v: string) => <Text strong>{v}</Text>,
          },
          {
            title: '分组',
            dataIndex: 'groupName',
            key: 'groupName',
            width: 140,
            render: (v: string | undefined) => (v ? <Text>{v}</Text> : <Text type="secondary">-</Text>),
          },
          {
            title: '任务负责人',
            dataIndex: 'executorName',
            key: 'executorName',
            width: 140,
            render: (v: string) => <Text>{v}</Text>,
          },
          {
            title: '任务成员',
            dataIndex: 'memberNames',
            key: 'memberNames',
            width: 320,
            render: (v: string[] | undefined) => {
              if (!v || v.length === 0) return <Text type="secondary">-</Text>;
              return (
                <Space wrap size={[6, 6]}>
                  {v.map((name) => (
                    <Tag key={name}>{name}</Tag>
                  ))}
                </Space>
              );
            },
          },
          {
            title: '任务完成情况',
            dataIndex: 'status',
            key: 'status',
            width: 140,
            render: (v: ProjectTaskExecution['status']) => (
              <Tag color={v === 'completed' ? 'success' : 'default'}>{completionStatusLabel(v)}</Tag>
            ),
          },
          {
            title: '操作',
            key: 'actions',
            width: 220,
            render: (_: any, r: ProjectTaskExecution) => (
              <Space size={8}>
                <Button
                  size="small"
                  type="link"
                  onClick={() => {
                    setActiveTask(r);
                    setDetailOpen(true);
                  }}
                >
                  完成详情
                </Button>
                <Button
                  size="small"
                  type="link"
                  onClick={() => {
                    setEditingTask(r);
                    editForm.setFieldsValue({
                      taskName: r.taskName,
                      groupId: r.groupId,
                      executorId: r.executorId,
                      memberIds: r.memberIds || [],
                    });
                    setEditOpen(true);
                  }}
                >
                  编辑
                </Button>
                <Popconfirm
                  title="确认删除该任务？"
                  okText="删除"
                  cancelText="取消"
                  okButtonProps={{ danger: true }}
                  onConfirm={() => {
                    removeProjectTaskExecution(projectId, r.id);
                    message.success('已删除任务');
                  }}
                >
                  <Button size="small" type="link" danger>
                    删除
                  </Button>
                </Popconfirm>
                <Button
                  size="small"
                  type="link"
                  disabled={r.status === 'completed'}
                  onClick={() => {
                    updateProjectTaskExecution(projectId, r.id, {
                      status: 'completed',
                      completedTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
                    });
                    message.success('已标记完成');
                  }}
                >
                  完成
                </Button>
              </Space>
            ),
          },
        ]}
      />

      <Modal
        title="新增任务执行"
        open={open}
        okText="确认"
        cancelText="取消"
        bodyStyle={{ maxHeight: '70vh', overflowY: 'auto' }}
        onCancel={() => {
          setOpen(false);
          form.resetFields();
        }}
        onOk={() => {
          form.validateFields().then((values) => {
            const groupId = values.groupId ? String(values.groupId) : undefined;
            const groupName = groupId ? taskGroupsById.get(groupId)?.name : undefined;
            addProjectTaskExecution(projectId, {
              taskName: values.taskName,
              groupId,
              groupName,
              executorId: values.executorId,
              memberIds: values.memberIds || [],
              photos: [],
            });
            message.success('已新增任务执行');
            setOpen(false);
            form.resetFields();
          });
        }}
      >
        <Form form={form} layout="vertical" style={{ marginTop: 8 }}>
          <Form.Item name="taskName" label="任务名称" rules={[{ required: true, message: '请输入任务名称' }]}>
            <Input placeholder="请输入任务名称" />
          </Form.Item>
          <Form.Item name="groupId" label="任务分组（可选）">
            <Select placeholder="请选择任务分组" options={groupOptions} allowClear />
          </Form.Item>
          <Form.Item name="executorId" label="任务负责人" rules={[{ required: true, message: '请选择任务负责人' }]}>
            <Select
              placeholder="请选择任务负责人"
              options={activeUsers.map((u) => ({ label: `${u.name}${u.department ? `（${u.department}）` : ''}`, value: u.id }))}
            />
          </Form.Item>
          <Form.Item name="memberIds" label="任务成员（可选）">
            <Select
              mode="multiple"
              placeholder="可选择多个成员"
              options={activeUsers.map((u) => ({ label: `${u.name}${u.department ? `（${u.department}）` : ''}`, value: u.id }))}
            />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="编辑任务执行"
        open={editOpen}
        okText="保存"
        cancelText="取消"
        onCancel={() => {
          setEditOpen(false);
          setEditingTask(null);
          editForm.resetFields();
        }}
        onOk={() => {
          if (!editingTask) return;
          editForm.validateFields().then((values) => {
            const executorId = String(values.executorId);
            const memberIds = (values.memberIds || []) as string[];
            const executorName = usersById.get(executorId)?.name || editingTask.executorName;
            const memberNames = memberIds.map((id) => usersById.get(id)?.name).filter(Boolean) as string[];

            const groupId = values.groupId ? String(values.groupId) : undefined;
            const groupName = groupId ? taskGroupsById.get(groupId)?.name : undefined;

            updateProjectTaskExecution(projectId, editingTask.id, {
              taskName: String(values.taskName || '').trim(),
              groupId,
              groupName,
              executorId,
              executorName,
              memberIds,
              memberNames,
            });

            message.success('已保存');
            setEditOpen(false);
            setEditingTask(null);
            editForm.resetFields();
          });
        }}
      >
        <Form form={editForm} layout="vertical" style={{ marginTop: 8 }}>
          <Form.Item name="taskName" label="任务名称" rules={[{ required: true, message: '请输入任务名称' }]}>
            <Input placeholder="请输入任务名称" />
          </Form.Item>
          <Form.Item name="groupId" label="任务分组（可选）">
            <Select placeholder="请选择任务分组" options={groupOptions} allowClear />
          </Form.Item>
          <Form.Item name="executorId" label="任务负责人" rules={[{ required: true, message: '请选择任务负责人' }]}>
            <Select
              placeholder="请选择任务负责人"
              options={activeUsers.map((u) => ({ label: `${u.name}${u.department ? `（${u.department}）` : ''}`, value: u.id }))}
            />
          </Form.Item>
          <Form.Item name="memberIds" label="任务成员（可选）">
            <Select
              mode="multiple"
              placeholder="可选择多个成员"
              options={activeUsers.map((u) => ({ label: `${u.name}${u.department ? `（${u.department}）` : ''}`, value: u.id }))}
            />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="任务分组设置"
        open={groupOpen}
        footer={null}
        onCancel={() => {
          setGroupOpen(false);
          setGroupEditing(null);
          groupForm.resetFields();
        }}
      >
        <Form
          form={groupForm}
          layout="vertical"
          style={{ marginTop: 8 }}
          initialValues={{ name: '', leaderId: undefined }}
          onFinish={(values) => {
            const name = String(values.name || '').trim();
            const leaderId = String(values.leaderId || '');
            if (!name || !leaderId) return;

            if (groupEditing) {
              updateProjectTaskGroup(projectId, groupEditing.id, { name, leaderId });
              message.success('已保存分组');
            } else {
              addProjectTaskGroup(projectId, { name, leaderId });
              message.success('已新增分组');
            }

            setGroupEditing(null);
            groupForm.resetFields();
          }}
        >
          <Space size={12} style={{ width: '100%' }}>
            <Form.Item name="name" label="分组名称" rules={[{ required: true, message: '请输入分组名称' }]} style={{ flex: 1 }}>
              <Input placeholder="例如：安保 / 设计 / 维修 / 布展" />
            </Form.Item>
            <Form.Item name="leaderId" label="组长" rules={[{ required: true, message: '请选择组长' }]} style={{ width: 220 }}>
              <Select
                placeholder="请选择组长"
                options={activeUsers.map((u) => ({ label: u.name, value: u.id }))}
              />
            </Form.Item>
            <Form.Item label=" " style={{ width: 88 }}>
              <Button type="primary" htmlType="submit" style={{ width: '100%' }}>
                {groupEditing ? '保存' : '新增'}
              </Button>
            </Form.Item>
          </Space>
        </Form>

        <Table<ProjectTaskGroup>
          size="small"
          rowKey="id"
          pagination={false}
          dataSource={taskGroups}
          locale={{ emptyText: '暂无分组' }}
          columns={[
            { title: '分组名称', dataIndex: 'name', key: 'name' },
            { title: '组长', dataIndex: 'leaderName', key: 'leaderName', width: 120 },
            {
              title: '操作',
              key: 'actions',
              width: 140,
              render: (_: any, g: ProjectTaskGroup) => (
                <Space size={8}>
                  <Button
                    size="small"
                    type="link"
                    onClick={() => {
                      setGroupEditing(g);
                      groupForm.setFieldsValue({ name: g.name, leaderId: g.leaderId });
                    }}
                  >
                    编辑
                  </Button>
                  <Popconfirm
                    title="确认删除该分组？"
                    okText="删除"
                    cancelText="取消"
                    okButtonProps={{ danger: true }}
                    onConfirm={() => {
                      removeProjectTaskGroup(projectId, g.id);
                      message.success('已删除分组');
                      if (groupEditing?.id === g.id) {
                        setGroupEditing(null);
                        groupForm.resetFields();
                      }
                    }}
                  >
                    <Button size="small" type="link" danger>
                      删除
                    </Button>
                  </Popconfirm>
                </Space>
              ),
            },
          ]}
        />
      </Modal>

      <Modal
        title="完成详情"
        open={detailOpen}
        footer={null}
        onCancel={() => {
          setDetailOpen(false);
          setActiveTask(null);
        }}
      >
        {!activeTask ? (
          <Empty description="未选择任务" />
        ) : (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <Space size={16} wrap>
                <div>
                  <Text type="secondary">任务：</Text>
                  <Text strong>{activeTask.taskName}</Text>
                </div>
                <div>
                  <Text type="secondary">负责人：</Text>
                  <Text>{activeTask.executorName}</Text>
                </div>
                <div>
                  <Text type="secondary">状态：</Text>
                  <Text>{completionStatusLabel(activeTask.status)}</Text>
                </div>
              </Space>
            </div>

            <Text strong>完成记录</Text>
            <div style={{ height: 8 }} />
            {(activeTask.completionEntries || []).length === 0 ? (
              <Empty description="暂无完成记录" />
            ) : (
              <List<ProjectTaskCompletionEntry>
                dataSource={activeTask.completionEntries || []}
                renderItem={(it) => (
                  <List.Item
                    actions={[
                      <Popconfirm
                        key="remove"
                        title="确认删除这条完成记录？"
                        okText="删除"
                        cancelText="取消"
                        okButtonProps={{ danger: true }}
                        onConfirm={() => {
                          removeProjectTaskCompletionEntry(projectId, activeTask.id, it.id);
                          message.success('已删除完成记录');
                        }}
                      >
                        <Button type="link" danger>
                          删除
                        </Button>
                      </Popconfirm>,
                    ]}
                  >
                    <div style={{ width: '100%' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                        <Space size={8} wrap>
                          <Text>{it.submitterName}</Text>
                          <Text type="secondary">{it.createdAt}</Text>
                        </Space>
                      </div>
                      {it.remark ? (
                        <div style={{ marginTop: 6 }}>
                          <Text>{it.remark}</Text>
                        </div>
                      ) : null}
                      {it.photos && it.photos.length > 0 ? (
                        <div style={{ marginTop: 8 }}>
                          <Image.PreviewGroup>
                            <Space wrap size={[8, 8]}>
                              {it.photos.map((p) => (
                                <Image
                                  key={p}
                                  width={72}
                                  height={72}
                                  src={p}
                                  style={{ objectFit: 'cover', borderRadius: 8, border: '1px solid #CBD5E1' }}
                                />
                              ))}
                            </Space>
                          </Image.PreviewGroup>
                        </div>
                      ) : null}
                    </div>
                  </List.Item>
                )}
              />
            )}
          </div>
        )}
      </Modal>
    </Card>
  );
};

export default ProjectTaskExecutionsTab;
