import React from 'react';
import { Button, DatePicker, Dropdown, Form, Input, Modal, Select, Space, Table, Tag, Typography, message } from 'antd';
import dayjs from 'dayjs';
import { useStore } from '../../store';
import type { Notice } from '../../types';

const { Paragraph, Text, Title } = Typography;

const NoticesList: React.FC = () => {
  const { notices, addNotice, updateNotice, publishNotice, revokeNotice, deleteNotice } = useStore();

  const [statusFilter, setStatusFilter] = React.useState<'published' | 'unpublished' | undefined>(undefined);
  const [dateRange, setDateRange] = React.useState<[dayjs.Dayjs, dayjs.Dayjs] | null>(null);

  const [detailOpen, setDetailOpen] = React.useState(false);
  const [detailNotice, setDetailNotice] = React.useState<Notice | null>(null);

  const [editOpen, setEditOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Notice | null>(null);
  const [form] = Form.useForm();

  const nowText = () => {
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
  };

  const confirmTwice = React.useCallback(
    (opts: {
      title1: string;
      content1: string;
      title2: string;
      content2: string;
      ok2: string;
      onOk: () => void;
    }) => {
      Modal.confirm({
        title: opts.title1,
        content: opts.content1,
        okText: '下一步',
        cancelText: '取消',
        okButtonProps: { danger: true },
        onOk: () => {
          Modal.confirm({
            title: opts.title2,
            content: opts.content2,
            okText: opts.ok2,
            cancelText: '取消',
            okButtonProps: { danger: true },
            onOk: opts.onOk,
          });
        },
      });
    },
    []
  );

  const openCreate = () => {
    setEditing(null);
    form.resetFields();
    form.setFieldsValue({ title: '', content: '' });
    setEditOpen(true);
  };

  const openEdit = (n: Notice) => {
    setEditing(n);
    form.setFieldsValue({ title: n.title, content: n.content });
    setEditOpen(true);
  };

  const saveDraft = () => {
    form.validateFields().then((values) => {
      const updatedAt = nowText();
      if (editing) {
        updateNotice(editing.id, {
          title: values.title,
          content: values.content,
          status: 'unpublished',
          updatedAt,
        });
        message.success('已保存为未发布');
      } else {
        addNotice({
          id: `n_${Date.now()}`,
          title: values.title,
          content: values.content,
          status: 'unpublished',
          publishedAt: undefined,
          updatedAt,
        });
        message.success('已保存为未发布');
      }
      setEditOpen(false);
      setEditing(null);
      form.resetFields();
    });
  };

  const saveAndPublish = () => {
    form.validateFields().then((values) => {
      const at = nowText();
      if (editing) {
        updateNotice(editing.id, {
          title: values.title,
          content: values.content,
          status: 'published',
          publishedAt: at,
          updatedAt: at,
        });
        message.success('已保存并发布');
      } else {
        addNotice({
          id: `n_${Date.now()}`,
          title: values.title,
          content: values.content,
          status: 'published',
          publishedAt: at,
          updatedAt: at,
        });
        message.success('已保存并发布');
      }
      setEditOpen(false);
      setEditing(null);
      form.resetFields();
    });
  };

  const handleRevoke = React.useCallback(
    (n: Notice) => {
      if (n.status === 'unpublished') return;
      confirmTwice({
        title1: '撤回公告',
        content1: `确认撤回公告：${n.title} 吗？`,
        title2: '再次确认撤回',
        content2: '撤回后公告将变为未发布。确认继续？',
        ok2: '确定撤回',
        onOk: () => {
          revokeNotice(n.id);
          message.success('公告已撤回为未发布');
        },
      });
    },
    [confirmTwice, revokeNotice]
  );

  const handleDelete = React.useCallback(
    (n: Notice) => {
      confirmTwice({
        title1: '删除公告',
        content1: `确认删除公告：${n.title} 吗？`,
        title2: '再次确认删除',
        content2: '删除后该公告将不可恢复。确认继续？',
        ok2: '确定删除',
        onOk: () => {
          deleteNotice(n.id);
          message.success('公告已删除');
        },
      });
    },
    [confirmTwice, deleteNotice]
  );

  const dataSource = React.useMemo(() => {
    const list = notices.slice();
    const filtered = list
      .filter((n) => (statusFilter ? n.status === statusFilter : true))
      .filter((n) => {
        if (!dateRange) return true;
        if (!n.publishedAt) return false;
        const d = dayjs(n.publishedAt, 'YYYY-MM-DD HH:mm');
        if (!d.isValid()) return false;
        const [s, e] = dateRange;
        return !(d.isBefore(s.startOf('day')) || d.isAfter(e.endOf('day')));
      });

    return filtered.sort((a, b) => {
      const ta = a.publishedAt ? dayjs(a.publishedAt, 'YYYY-MM-DD HH:mm').valueOf() : 0;
      const tb = b.publishedAt ? dayjs(b.publishedAt, 'YYYY-MM-DD HH:mm').valueOf() : 0;
      return tb - ta;
    });
  }, [dateRange, notices, statusFilter]);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <Title level={4} style={{ margin: 0 }}>通知公告</Title>
        <Button type="primary" onClick={openCreate}>新增通知公告</Button>
      </div>

      <div style={{ marginBottom: 16 }}>
        <Space wrap size="middle">
          <Select
            placeholder="状态"
            style={{ width: 160 }}
            allowClear
            value={statusFilter}
            onChange={(v) => setStatusFilter(v)}
            options={[
              { label: '已发布', value: 'published' },
              { label: '未发布', value: 'unpublished' },
            ]}
          />
          <DatePicker.RangePicker value={dateRange} onChange={(v) => setDateRange(v as any)} style={{ width: 280 }} allowClear />
        </Space>
      </div>

      <Table
        pagination={{ pageSize: 10 }}
        rowKey="id"
        dataSource={dataSource}
        tableLayout="fixed"
        columns={[
          {
            title: '标题',
            dataIndex: 'title',
            key: 'title',
            width: '22%',
            render: (v: string, record: Notice) => (
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <Text strong ellipsis style={{ maxWidth: 240 }}>{v}</Text>
              </div>
            ),
          },
          {
            title: '内容',
            dataIndex: 'content',
            key: 'content',
            width: '46%',
            render: (v: string) => (
              <Paragraph style={{ margin: 0 }} ellipsis={{ rows: 2 }}>
                {v}
              </Paragraph>
            ),
          },
          {
            title: '状态',
            dataIndex: 'status',
            key: 'status',
            width: '12%',
            render: (v: Notice['status']) => (v === 'published' ? <Tag color="blue">已发布</Tag> : <Tag>未发布</Tag>),
          },
          {
            title: '发布时间',
            dataIndex: 'publishedAt',
            key: 'publishedAt',
            width: '14%',
            render: (v: string | undefined) => v || '-',
          },
          {
            title: '操作',
            key: 'actions',
            width: '18%',
            render: (_: any, record: Notice) => (
              <Space wrap>
                <Button
                  type="link"
                  size="small"
                  onClick={() => {
                    setDetailNotice(record);
                    setDetailOpen(true);
                  }}
                >
                  详情
                </Button>

                <Dropdown
                  trigger={['click']}
                  placement="bottomRight"
                  menu={{
                    items: [
                      {
                        key: 'edit',
                        label: '编辑',
                        onClick: () => openEdit(record),
                      },
                      record.status === 'unpublished'
                        ? {
                            key: 'publish',
                            label: '发布',
                            onClick: () => {
                              publishNotice(record.id);
                              message.success('已发布');
                            },
                          }
                        : null,
                      record.status === 'published'
                        ? {
                            key: 'revoke',
                            label: '撤回',
                            onClick: () => handleRevoke(record),
                          }
                        : null,
                      {
                        key: 'delete',
                        label: <span style={{ color: '#EF4444' }}>删除</span>,
                        onClick: () => handleDelete(record),
                      },
                    ].filter(Boolean) as any[],
                  }}
                >
                  <Button type="link" size="small">更多</Button>
                </Dropdown>
              </Space>
            ),
          },
        ]}
      />

      <Modal
        title="公告详情"
        open={detailOpen}
        onCancel={() => {
          setDetailOpen(false);
          setDetailNotice(null);
        }}
        footer={null}
        width={900}
        destroyOnClose
      >
        <div style={{ marginTop: 8, height: 520, overflow: 'auto', paddingRight: 8 }}>
          <div style={{ marginBottom: 12 }}>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <Text strong style={{ fontSize: 16 }}>{detailNotice?.title || '-'}</Text>
              {detailNotice?.status === 'published' ? <Tag color="blue">已发布</Tag> : <Tag>未发布</Tag>}
            </div>
            <div style={{ marginTop: 6 }}>
              <Text type="secondary">发布时间：{detailNotice?.publishedAt || '-'}</Text>
            </div>
          </div>
          <Paragraph style={{ whiteSpace: 'pre-wrap', marginBottom: 0 }}>{detailNotice?.content || '-'}</Paragraph>
        </div>
      </Modal>

      <Modal
        title={editing ? '编辑通知公告' : '新增通知公告'}
        open={editOpen}
        onCancel={() => {
          setEditOpen(false);
          setEditing(null);
          form.resetFields();
        }}
        width={900}
        destroyOnClose
        footer={[
          <Button
            key="cancel"
            onClick={() => {
              setEditOpen(false);
              setEditing(null);
              form.resetFields();
            }}
          >
            取消
          </Button>,
          <Button key="save" onClick={saveDraft}>
            保存
          </Button>,
          <Button key="publish" type="primary" onClick={saveAndPublish}>
            保存并发布
          </Button>,
        ]}
      >
        <Form form={form} layout="vertical" style={{ marginTop: 12 }}>
          <Form.Item name="title" label="标题" rules={[{ required: true, message: '请输入标题' }]}>
            <Input maxLength={200} placeholder="请输入公告标题" />
          </Form.Item>
          <Form.Item name="content" label="内容" rules={[{ required: true, message: '请输入内容' }]}>
            <Input.TextArea rows={10} placeholder="请输入公告内容" />
          </Form.Item>
          <Text type="secondary">提示：点击“保存”将保存为未发布；点击“保存并发布”将立即发布。</Text>
        </Form>
      </Modal>
    </div>
  );
};

export default NoticesList;
