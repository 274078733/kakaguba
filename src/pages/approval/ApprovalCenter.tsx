import React, { useState } from 'react';
import { Table, Tag, Typography, Space, Button, Tabs, Modal, message, Segmented, Badge, Descriptions, Form, Input } from 'antd';
import { useStore } from '../../store';
import dayjs from 'dayjs';

const { Title } = Typography;
const { Text } = Typography;

type StatusTabKey = 'pending' | 'processing' | 'approved' | 'rejected';
type ApprovalTypeKey = 'leave' | 'compensatory' | 'overtime' | 'makeup';

const ApprovalCenter: React.FC = () => {
  const { leaveRequests, overtimeRequests, makeupCardRequests, updateLeaveRequest, updateOvertimeRequest, updateMakeupCardRequest } = useStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<any>(null);

  const [statusTab, setStatusTab] = useState<StatusTabKey>('pending');
  const [typeKey, setTypeKey] = useState<ApprovalTypeKey>('leave');

  const [approveOpen, setApproveOpen] = useState(false);
  const [approveRecord, setApproveRecord] = useState<any>(null);
  const [approveTypeKey, setApproveTypeKey] = useState<ApprovalTypeKey>('leave');
  const [approveForm] = Form.useForm();

  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectRecord, setRejectRecord] = useState<any>(null);
  const [rejectTypeKey, setRejectTypeKey] = useState<ApprovalTypeKey>('leave');
  const [rejectForm] = Form.useForm();

  const nowText = () => {
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
  };

  const openApprove = (record: any, t: ApprovalTypeKey) => {
    setApproveRecord(record);
    setApproveTypeKey(t);
    approveForm.setFieldsValue({ remark: '' });
    setApproveOpen(true);
  };

  const handleApproveConfirm = () => {
    approveForm.validateFields().then((values) => {
      if (!approveRecord) return;

      const remark = String(values.remark || '').trim();
      const patch: any = {
        status: 'processing',
        approvedAt: nowText(),
        approverName: '张大海',
        approverTitle: '部门经理',
        approvalRemark: remark || undefined,
      };

      if (approveTypeKey === 'leave' || approveTypeKey === 'compensatory') {
        updateLeaveRequest(approveRecord.id, patch);
      } else if (approveTypeKey === 'overtime') {
        updateOvertimeRequest(approveRecord.id, patch);
      } else {
        updateMakeupCardRequest(approveRecord.id, patch);
      }

      message.success('已提交通过，进入审批中');
      setApproveOpen(false);
      setApproveRecord(null);
      approveForm.resetFields();
    });
  };

  const openReject = (record: any, t: ApprovalTypeKey) => {
    setRejectRecord(record);
    setRejectTypeKey(t);
    rejectForm.setFieldsValue({ remark: '' });
    setRejectOpen(true);
  };

  const handleRejectConfirm = () => {
    rejectForm.validateFields().then((values) => {
      if (!rejectRecord) return;

      const remark = String(values.remark || '').trim();
      const patch: any = {
        status: 'rejected',
        rejectedAt: nowText(),
        approverName: '张大海',
        approverTitle: '部门经理',
        approvalRemark: remark || undefined,
      };

      if (rejectTypeKey === 'leave' || rejectTypeKey === 'compensatory') {
        updateLeaveRequest(rejectRecord.id, patch);
      } else if (rejectTypeKey === 'overtime') {
        updateOvertimeRequest(rejectRecord.id, patch);
      } else {
        updateMakeupCardRequest(rejectRecord.id, patch);
      }

      message.error('已驳回');
      setRejectOpen(false);
      setRejectRecord(null);
      rejectForm.resetFields();
    });
  };

  const handleView = (record: any) => {
    setSelectedRecord(record);
    setIsModalOpen(true);
  };

  const getRequestTimeText = (record: any) => {
    if (!record) return '-';
    if (record.startDate) return `${record.startDate} 至 ${record.endDate}`;
    if (record.date && record.startTime && record.endTime) return `${record.date} ${record.startTime} - ${record.endTime}`;
    if (record.date) return record.date;
    return '-';
  };

  const getFlowRows = (record: any) => {
    if (!record) return [];
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    const fmt = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;

    const createdAt = record.createdAt || fmt(new Date(now.getTime() - 1000 * 60 * 60 * 24));
    const managerName = record.approverName || '张大海';
    const managerTitle = record.approverTitle || '部门经理';
    const remark = record.approvalRemark ? `（${record.approvalRemark}）` : '';

    if (record.status === 'pending') {
      return [
        { key: 'submit', name: record.userName, title: '申请人', time: createdAt, note: '提交申请' },
        { key: 'wait', name: managerName, title: managerTitle, time: '-', note: '待审批' },
      ];
    }

    if (record.status === 'processing') {
      return [
        { key: 'submit', name: record.userName, title: '申请人', time: createdAt, note: '提交申请' },
        {
          key: 'approve',
          name: managerName,
          title: managerTitle,
          time: record.approvedAt || fmt(new Date(now.getTime() - 1000 * 60 * 60 * 6)),
          note: `同意${remark}`,
        },
        { key: 'processing', name: '系统', title: '-', time: '-', note: '审批中' },
      ];
    }

    if (record.status === 'approved') {
      return [
        { key: 'submit', name: record.userName, title: '申请人', time: createdAt, note: '提交申请' },
        { key: 'approve', name: managerName, title: managerTitle, time: record.approvedAt || fmt(new Date(now.getTime() - 1000 * 60 * 60 * 6)), note: `同意${remark}` },
      ];
    }

    return [
      { key: 'submit', name: record.userName, title: '申请人', time: createdAt, note: '提交申请' },
      { key: 'reject', name: managerName, title: managerTitle, time: record.rejectedAt || fmt(new Date(now.getTime() - 1000 * 60 * 60 * 6)), note: '不同意：原因不充分' },
    ];
  };

  const leaveColumns = [
    {
      title: '申请人',
      dataIndex: 'userName',
      key: 'userName',
    },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      render: (type: string) => {
        const types: Record<string, string> = {
          annual: '年假',
          sick: '病假',
          personal: '事假',
          compensatory: '调休',
        };
        return <Tag color="blue">{types[type] || type}</Tag>;
      },
    },
    {
      title: '开始日期',
      dataIndex: 'startDate',
      key: 'startDate',
    },
    {
      title: '结束日期',
      dataIndex: 'endDate',
      key: 'endDate',
    },
    {
      title: '原因',
      dataIndex: 'reason',
      key: 'reason',
      ellipsis: true,
    },
    {
      title: '操作',
      key: 'actions',
      render: (_: any, record: any) => (
        <Space size="middle">
          <Button type="link" size="small" onClick={() => handleView(record)}>详情</Button>
          {statusTab === 'pending' && record.status === 'pending' && (
            <>
              <Button type="link" size="small" onClick={() => openApprove(record, typeKey)}>通过</Button>
              <Button type="link" size="small" danger onClick={() => openReject(record, typeKey)}>驳回</Button>
            </>
          )}
        </Space>
      ),
    },
  ];

  const normalLeaveColumns = React.useMemo(() => {
    const riskColumn = {
      title: '风险提示',
      key: 'risk',
      render: (_: any, record: any) => {
        const start = dayjs(record.startDate);
        const end = dayjs(record.endDate);
        if (!start.isValid() || !end.isValid()) return <span>-</span>;

        const hasOverlap = leaveRequests.some((r) => {
          if (r.userId === record.userId) return false;
          if (r.type !== 'compensatory') return false;
          if (r.status === 'rejected' || r.status === 'canceled') return false;

          const rs = dayjs(r.startDate);
          const re = dayjs(r.endDate);
          if (!rs.isValid() || !re.isValid()) return false;

          return !end.isBefore(rs, 'day') && !start.isAfter(re, 'day');
        });

        return hasOverlap ? <Tag color="warning">有重叠</Tag> : <span>无</span>;
      },
    };

    const next: any[] = [];
    for (const c of leaveColumns as any[]) {
      next.push(c);
      if (c.key === 'endDate') next.push(riskColumn);
    }
    return next;
  }, [leaveColumns, leaveRequests]);

  const compensatoryColumns = React.useMemo(() => {
    const riskColumn = {
      title: '风险提示',
      key: 'risk',
      render: (_: any, record: any) => {
        const start = dayjs(record.startDate);
        const end = dayjs(record.endDate);
        if (!start.isValid() || !end.isValid()) return <span>-</span>;

        const hasOverlap = leaveRequests.some((r) => {
          if (r.userId === record.userId) return false;
          if (r.type === 'compensatory') return false;
          if (r.status === 'rejected' || r.status === 'canceled') return false;

          const rs = dayjs(r.startDate);
          const re = dayjs(r.endDate);
          if (!rs.isValid() || !re.isValid()) return false;

          return !end.isBefore(rs, 'day') && !start.isAfter(re, 'day');
        });

        return hasOverlap ? <Tag color="warning">有重叠</Tag> : <span>无</span>;
      },
    };

    const next: any[] = [];
    for (const c of leaveColumns as any[]) {
      next.push(c);
      if (c.key === 'endDate') next.push(riskColumn);
    }
    return next;
  }, [leaveColumns, leaveRequests]);

  const overtimeColumns = [
    {
      title: '申请人',
      dataIndex: 'userName',
      key: 'userName',
    },
    {
      title: '加班日期',
      dataIndex: 'date',
      key: 'date',
    },
    {
      title: '时间段',
      key: 'timeRange',
      render: (_: any, record: any) => `${record.startTime} - ${record.endTime}`,
    },
    {
      title: '时长 (分钟)',
      dataIndex: 'totalMinutes',
      key: 'totalMinutes',
    },
    {
      title: '加班类型',
      dataIndex: 'type',
      key: 'type',
      render: (type: string) => (
        <Tag color={type === 'weekday' ? 'cyan' : 'orange'}>
          {type === 'weekday' ? '工作日加班' : '休息日加班'}
        </Tag>
      ),
    },
    {
      title: '原因',
      dataIndex: 'reason',
      key: 'reason',
      ellipsis: true,
    },
    {
      title: '操作',
      key: 'actions',
      render: (_: any, record: any) => (
        <Space size="middle">
          <Button type="link" size="small" onClick={() => handleView(record)}>详情</Button>
          {statusTab === 'pending' && record.status === 'pending' && (
            <>
              <Button type="link" size="small" onClick={() => openApprove(record, typeKey)}>通过</Button>
              <Button type="link" size="small" danger onClick={() => openReject(record, typeKey)}>驳回</Button>
            </>
          )}
        </Space>
      ),
    },
  ];

  const makeupColumns = [
    {
      title: '申请人',
      dataIndex: 'userName',
      key: 'userName',
    },
    {
      title: '补卡日期',
      dataIndex: 'date',
      key: 'date',
    },
    {
      title: '补卡类型',
      dataIndex: 'punchType',
      key: 'punchType',
      render: (v: string) => {
        if (v === 'start') return <Tag color="blue">上班</Tag>;
        if (v === 'end') return <Tag color="geekblue">下班</Tag>;
        return '-';
      },
    },
    {
      title: '原因',
      dataIndex: 'reason',
      key: 'reason',
      ellipsis: true,
    },
    {
      title: '操作',
      key: 'actions',
      render: (_: any, record: any) => (
        <Space size="middle">
          <Button type="link" size="small" onClick={() => handleView(record)}>详情</Button>
          {statusTab === 'pending' && record.status === 'pending' && (
            <>
              <Button type="link" size="small" onClick={() => openApprove(record, typeKey)}>通过</Button>
              <Button type="link" size="small" danger onClick={() => openReject(record, typeKey)}>驳回</Button>
            </>
          )}
        </Space>
      ),
    },
  ];

  const normalLeaveRequests = leaveRequests.filter((r: any) => r.type !== 'compensatory');
  const compensatoryRequests = leaveRequests.filter((r: any) => r.type === 'compensatory');

  const pendingCountByType = React.useMemo(() => {
    return {
      leave: normalLeaveRequests.filter((x: any) => x.status === 'pending').length,
      compensatory: compensatoryRequests.filter((x: any) => x.status === 'pending').length,
      overtime: overtimeRequests.filter((x: any) => x.status === 'pending').length,
      makeup: makeupCardRequests.filter((x: any) => x.status === 'pending').length,
    };
  }, [compensatoryRequests, makeupCardRequests, normalLeaveRequests, overtimeRequests]);

  const filterByStatus = (list: any[]) => {
    return list.filter((x) => x.status === statusTab);
  };

  const currentList = React.useMemo(() => {
    if (typeKey === 'leave') return filterByStatus(normalLeaveRequests);
    if (typeKey === 'compensatory') return filterByStatus(compensatoryRequests);
    if (typeKey === 'overtime') return filterByStatus(overtimeRequests);
    return filterByStatus(makeupCardRequests);
  }, [compensatoryRequests, makeupCardRequests, normalLeaveRequests, overtimeRequests, statusTab, typeKey]);

  const currentColumns = React.useMemo(() => {
    if (typeKey === 'leave') return normalLeaveColumns;
    if (typeKey === 'compensatory') return compensatoryColumns;
    if (typeKey === 'overtime') return overtimeColumns;
    return makeupColumns;
  }, [compensatoryColumns, makeupColumns, normalLeaveColumns, overtimeColumns, typeKey]);

  return (
    <div>
      <Title level={4} style={{ marginBottom: 24 }}>审批中心</Title>

      <Tabs
        activeKey={typeKey}
        onChange={(k) => setTypeKey(k as ApprovalTypeKey)}
        items={[
          {
            key: 'leave',
            label: (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <span>请假审批</span>
                {pendingCountByType.leave ? (
                  <Badge count={pendingCountByType.leave} overflowCount={99} color="#EF4444" />
                ) : null}
              </span>
            ),
          },
          {
            key: 'compensatory',
            label: (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <span>调休审批</span>
                {pendingCountByType.compensatory ? (
                  <Badge count={pendingCountByType.compensatory} overflowCount={99} color="#EF4444" />
                ) : null}
              </span>
            ),
          },
          {
            key: 'overtime',
            label: (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <span>加班审批</span>
                {pendingCountByType.overtime ? (
                  <Badge count={pendingCountByType.overtime} overflowCount={99} color="#EF4444" />
                ) : null}
              </span>
            ),
          },
          {
            key: 'makeup',
            label: (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <span>补卡审批</span>
                {pendingCountByType.makeup ? (
                  <Badge count={pendingCountByType.makeup} overflowCount={99} color="#EF4444" />
                ) : null}
              </span>
            ),
          },
        ]}
      />

      <div style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <Segmented
            value={statusTab}
            onChange={(v) => setStatusTab(v as StatusTabKey)}
            options={[
              { label: '待审批', value: 'pending' },
              { label: '审批中', value: 'processing' },
              { label: '已通过', value: 'approved' },
              { label: '已驳回', value: 'rejected' },
            ]}
          />

          {typeKey === 'makeup' ? (
            <Text type="secondary">补卡通过后，对应考勤时间自动修改为标准时间</Text>
          ) : (
            <span />
          )}
        </div>
      </div>

      <Table columns={currentColumns as any} dataSource={currentList} rowKey="id" pagination={{ pageSize: 10 }} />

      <Modal
        title="审批详情"
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        footer={null}
        width={880}
      >
        {selectedRecord && (
          <div>
            <Descriptions bordered size="small" column={1} style={{ marginBottom: 16 }}>
              <Descriptions.Item label="申请人">{selectedRecord.userName}</Descriptions.Item>
              <Descriptions.Item label="申请时间">{getRequestTimeText(selectedRecord)}</Descriptions.Item>
              <Descriptions.Item label="申请原因">{selectedRecord.reason}</Descriptions.Item>
            </Descriptions>

            <Typography.Title level={5} style={{ marginTop: 0 }}>审批流转</Typography.Title>
            <Table
              size="small"
              rowKey="key"
              pagination={false}
              dataSource={getFlowRows(selectedRecord)}
              columns={[
                { title: '姓名', dataIndex: 'name', key: 'name', width: 120 },
                { title: '操作时间', dataIndex: 'time', key: 'time', width: 200 },
                { title: '备注说明', dataIndex: 'note', key: 'note' },
              ]}
            />
          </div>
        )}
      </Modal>

      <Modal
        title="通过审批"
        open={approveOpen}
        onCancel={() => {
          setApproveOpen(false);
          setApproveRecord(null);
          approveForm.resetFields();
        }}
        onOk={handleApproveConfirm}
        okText="确定"
        cancelText="取消"
        width={640}
        destroyOnClose
      >
        <Form form={approveForm} layout="vertical" style={{ marginTop: 12 }}>
          <Form.Item label="备注说明" name="remark">
            <Input.TextArea rows={3} placeholder="可填写备注（选填）" />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="驳回审批"
        open={rejectOpen}
        onCancel={() => {
          setRejectOpen(false);
          setRejectRecord(null);
          rejectForm.resetFields();
        }}
        onOk={handleRejectConfirm}
        okText="确定"
        cancelText="取消"
        width={640}
        destroyOnClose
      >
        <Form form={rejectForm} layout="vertical" style={{ marginTop: 12 }}>
          <Form.Item label="备注说明" name="remark">
            <Input.TextArea rows={3} placeholder="可填写备注（选填）" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default ApprovalCenter;
