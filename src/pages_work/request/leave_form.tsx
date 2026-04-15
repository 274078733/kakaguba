import React from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button, Card, DatePicker, Form, Input, Modal, Select, message } from 'antd';
import dayjs from 'dayjs';
import { useStore } from '../../store';

const { RangePicker } = DatePicker;

const LeaveForm: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { currentUser, users, createLeaveRequest, deleteLeaveRequest, leaveRequests, updateLeaveRequest, annualLeaveEnabled } = useStore();
  const [form] = Form.useForm();

  const editId = searchParams.get('editId');
  const from = searchParams.get('from');
  const editItem = React.useMemo(() => {
    if (!editId) return undefined;
    return leaveRequests.find((r) => r.id === editId && r.userId === currentUser.id && r.type !== 'compensatory');
  }, [currentUser.id, editId, leaveRequests]);

  const leaveTypeOptions = React.useMemo(() => {
    const base = [
      { value: 'sick', label: '病假' },
      { value: 'personal', label: '事假' },
    ];
    if (annualLeaveEnabled) return [{ value: 'annual', label: '年假' }, ...base];
    if (editItem?.type === 'annual') return [{ value: 'annual', label: '年假（已关闭）', disabled: true }, ...base];
    return base;
  }, [annualLeaveEnabled, editItem?.type]);

  return (
    <div style={{ backgroundColor: '#F6F7FB', minHeight: '100%', padding: 16 }}>
      <Card bordered={false} style={{ borderRadius: 12 }} styles={{ body: { padding: 16 } }}>
        <Form
          form={form}
          layout="vertical"
          initialValues={
            editItem
              ? {
                leaveType: editItem.type,
                range: [dayjs(editItem.startDate), dayjs(editItem.endDate)],
                reason: editItem.reason,
              }
              : undefined
          }
          onFinish={(values) => {
            const startDate = dayjs(values.range[0]).format('YYYY-MM-DD');
            const endDate = dayjs(values.range[1]).format('YYYY-MM-DD');

            if (!annualLeaveEnabled && values.leaveType === 'annual' && editItem?.type !== 'annual') {
              message.error('年假已关闭，无法选择年假');
              return;
            }

            if (editId && editItem) {
              updateLeaveRequest(editId, {
                startDate,
                endDate,
                type: values.leaveType,
                reason: values.reason,
                status: 'pending',
                reviewedAt: undefined,
                reviewedByName: undefined,
                reviewRemark: undefined,
                canceledAt: undefined,
                canceledByName: undefined,
              });
              message.success('已重新提交请假申请');
              navigate('/mobile/request?tab=my', { replace: true });
              return;
            }

            createLeaveRequest({ startDate, endDate, type: values.leaveType, reason: values.reason });
            message.success('已提交请假申请');
            navigate('/mobile/request?tab=my', { replace: true });
          }}
        >
          <Form.Item name="leaveType" label="请假类型" rules={[{ required: true, message: '请选择请假类型' }]}>
            <Select
              placeholder="请选择"
              options={leaveTypeOptions as any}
            />
          </Form.Item>

          <Form.Item name="range" label="请假时间" rules={[{ required: true, message: '请选择请假时间' }]}>
            <RangePicker style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item name="reason" label="原因说明" rules={[{ required: true, message: '请输入原因说明' }]}>
            <Input.TextArea rows={4} placeholder="请输入原因" />
          </Form.Item>

          <Button type="primary" block size="large" htmlType="submit" style={{ height: 44, borderRadius: 12 }}>
            {editItem ? '重新提交' : '提交申请'}
          </Button>

          {editItem && (
            <Button
              danger
              block
              size="large"
              style={{ height: 44, borderRadius: 12, marginTop: 10 }}
              onClick={() => {
                Modal.confirm({
                  title: '确认删除申请？',
                  content: '删除后不可恢复。',
                  okText: '删除',
                  okButtonProps: { danger: true },
                  cancelText: '取消',
                  onOk: () => {
                    deleteLeaveRequest(editItem.id);
                    message.success('已删除');
                    navigate('/mobile/request?tab=my', { replace: true });
                  },
                });
              }}
            >
              删除
            </Button>
          )}

          <Button
            block
            size="large"
            style={{ height: 44, borderRadius: 12, marginTop: 10 }}
            onClick={() => navigate(from || '/mobile/request', { replace: true })}
          >
            返回审批中心
          </Button>
        </Form>
      </Card>
    </div>
  );
};

export default LeaveForm;
