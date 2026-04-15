import React from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button, Card, DatePicker, Form, Input, Modal, message } from 'antd';
import dayjs from 'dayjs';
import { useStore } from '../../store';

const { RangePicker } = DatePicker;

const CompOffForm: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { currentUser, users, createLeaveRequest, deleteLeaveRequest, leaveRequests, updateLeaveRequest, overtimeRequests } = useStore();
  const [form] = Form.useForm();

  const overtimeSummary = React.useMemo(() => {
    const isValid = (status?: string) => status !== 'canceled' && status !== 'rejected';
    const my = overtimeRequests.filter((r) => r.userId === currentUser.id).filter((r) => isValid(r.status));
    const sumMinutes = (type: 'weekday' | 'weekend' | 'holiday') => my.filter((r) => r.type === type).reduce((acc, r) => acc + (r.totalMinutes || 0), 0);
    const weekdayMinutes = sumMinutes('weekday');
    const weekendMinutes = sumMinutes('weekend');
    const holidayMinutes = sumMinutes('holiday');

    const hours = (m: number) => {
      const v = Math.round((m / 60) * 10) / 10;
      return Number.isInteger(v) ? String(v) : String(v);
    };
    const days = (m: number) => {
      const v = Math.round((m / (8 * 60)) * 10) / 10;
      return Number.isInteger(v) ? String(v) : String(v);
    };

    return {
      weekdayHours: hours(weekdayMinutes),
      weekendDays: days(weekendMinutes),
      holidayDays: days(holidayMinutes),
    };
  }, [currentUser.id, overtimeRequests]);

  const availableCompOffHours = React.useMemo(() => {
    const HOURS_PER_DAY = 8;
    const u = users.find((x) => x.id === currentUser.id);
    const annualDays = u?.annualLeaveDays ?? currentUser.annualLeaveDays ?? 0;
    return annualDays * HOURS_PER_DAY;
  }, [currentUser.annualLeaveDays, currentUser.id, users]);

  const editId = searchParams.get('editId');
  const from = searchParams.get('from');
  const editItem = React.useMemo(() => {
    if (!editId) return undefined;
    return leaveRequests.find((r) => r.id === editId && r.userId === currentUser.id && r.type === 'compensatory');
  }, [currentUser.id, editId, leaveRequests]);

  return (
    <div style={{ backgroundColor: '#F6F7FB', minHeight: '100%', padding: 16 }}>
      <Card bordered={false} style={{ borderRadius: 12, marginBottom: 12 }} styles={{ body: { padding: 16 } }}>
        <div style={{ fontSize: 12, color: '#646A73' }}>加班统计</div>
        <div style={{ marginTop: 10, display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
          <div style={{ background: '#fff', borderRadius: 12, padding: 12, border: '1px solid #E6E8EB' }}>
            <div style={{ fontSize: 12, color: '#646A73' }}>工作日加班</div>
            <div style={{ marginTop: 6, fontSize: 16, fontWeight: 700, color: '#1F2329' }}>{overtimeSummary.weekdayHours} 小时</div>
          </div>
          <div style={{ background: '#fff', borderRadius: 12, padding: 12, border: '1px solid #E6E8EB' }}>
            <div style={{ fontSize: 12, color: '#646A73' }}>休息日加班</div>
            <div style={{ marginTop: 6, fontSize: 16, fontWeight: 700, color: '#1F2329' }}>{overtimeSummary.weekendDays} 天</div>
          </div>
          <div style={{ background: '#fff', borderRadius: 12, padding: 12, border: '1px solid #E6E8EB' }}>
            <div style={{ fontSize: 12, color: '#646A73' }}>节假日加班</div>
            <div style={{ marginTop: 6, fontSize: 16, fontWeight: 700, color: '#1F2329' }}>{overtimeSummary.holidayDays} 天</div>
          </div>
        </div>
      </Card>

      <Card bordered={false} style={{ borderRadius: 12, marginBottom: 12 }} styles={{ body: { padding: 16 } }}>
        <div style={{ fontSize: 12, color: '#646A73' }}>可用调休小时数总计</div>
        <div style={{ marginTop: 6, fontSize: 18, fontWeight: 700, color: '#1F2329' }}>{availableCompOffHours} 小时</div>
      </Card>

      <Card bordered={false} style={{ borderRadius: 12 }} styles={{ body: { padding: 16 } }}>
        <Form
          form={form}
          layout="vertical"
          initialValues={
            editItem
              ? {
                range: [dayjs(editItem.startDate), dayjs(editItem.endDate)],
                reason: editItem.reason,
              }
              : undefined
          }
          onFinish={(values) => {
            const startDate = dayjs(values.range[0]).format('YYYY-MM-DD');
            const endDate = dayjs(values.range[1]).format('YYYY-MM-DD');
            if (editId && editItem) {
              updateLeaveRequest(editId, {
                startDate,
                endDate,
                type: 'compensatory',
                reason: values.reason,
                status: 'pending',
                reviewedAt: undefined,
                reviewedByName: undefined,
                reviewRemark: undefined,
                canceledAt: undefined,
                canceledByName: undefined,
              });
              message.success('已重新提交调休申请');
              navigate('/mobile/request?tab=my', { replace: true });
              return;
            }

            createLeaveRequest({ startDate, endDate, type: 'compensatory', reason: values.reason });
            message.success('已提交调休申请');
            navigate('/mobile/request?tab=my', { replace: true });
          }}
        >
          <Form.Item name="range" label="调休时间" rules={[{ required: true, message: '请选择调休时间' }]}>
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

export default CompOffForm;
