import React from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button, Card, DatePicker, Form, Input, Modal, TimePicker, message } from 'antd';
import dayjs from 'dayjs';
import { useStore } from '../../store';

const OvertimeForm: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { currentUser, addOvertimeRequest, deleteOvertimeRequest, overtimeRequests, updateOvertimeRequest } = useStore();
  const [form] = Form.useForm();

  const editId = searchParams.get('editId');
  const from = searchParams.get('from');
  const editItem = React.useMemo(() => {
    if (!editId) return undefined;
    return overtimeRequests.find((r) => r.id === editId && r.userId === currentUser.id);
  }, [currentUser.id, editId, overtimeRequests]);

  const toMinutes = (start: string, end: string) => {
    const s = dayjs(`2000-01-01 ${start}`);
    const e = dayjs(`2000-01-01 ${end}`);
    const diff = e.diff(s, 'minute');
    return diff > 0 ? diff : 0;
  };

  return (
    <div style={{ backgroundColor: '#F6F7FB', minHeight: '100%', padding: 16 }}>
      <Card bordered={false} style={{ borderRadius: 12 }} styles={{ body: { padding: 16 } }}>
        <Form
          form={form}
          layout="vertical"
          initialValues={{
            date: editItem ? dayjs(editItem.date) : dayjs(),
            start: editItem ? dayjs(`2000-01-01 ${editItem.startTime}`) : dayjs().hour(18).minute(0).second(0),
            end: editItem ? dayjs(`2000-01-01 ${editItem.endTime}`) : dayjs().hour(20).minute(0).second(0),
            reason: editItem?.reason,
          }}
          onFinish={(values) => {
            const date = dayjs(values.date).format('YYYY-MM-DD');
            const startTime = dayjs(values.start).format('HH:mm');
            const endTime = dayjs(values.end).format('HH:mm');
            const totalMinutes = toMinutes(startTime, endTime);
            if (totalMinutes <= 0) {
              message.warning('结束时间必须晚于开始时间');
              return;
            }
            if (editId && editItem) {
              updateOvertimeRequest(editId, {
                date,
                startTime,
                endTime,
                totalMinutes,
                reason: values.reason,
                status: 'pending',
                reviewedAt: undefined,
                reviewedByName: undefined,
                reviewRemark: undefined,
                canceledAt: undefined,
                canceledByName: undefined,
              });
              message.success('已重新提交加班申请');
              navigate('/mobile/request?tab=my', { replace: true });
              return;
            }

            addOvertimeRequest({
              id: String(Date.now()),
              userId: currentUser.id,
              userName: currentUser.name,
              date,
              startTime,
              endTime,
              totalMinutes,
              type: 'weekday',
              reason: values.reason,
              status: 'pending',
            });
            message.success('已提交加班申请');
            navigate('/mobile/request?tab=my', { replace: true });
          }}
        >
          <Form.Item name="date" label="加班日期" rules={[{ required: true, message: '请选择加班日期' }]}>
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item label="加班时间" required style={{ marginBottom: 8 }}>
            <div style={{ display: 'flex', gap: 10 }}>
              <Form.Item name="start" rules={[{ required: true, message: '请选择开始时间' }]} style={{ flex: 1, marginBottom: 0 }}>
                <TimePicker style={{ width: '100%' }} format="HH:mm" />
              </Form.Item>
              <Form.Item name="end" rules={[{ required: true, message: '请选择结束时间' }]} style={{ flex: 1, marginBottom: 0 }}>
                <TimePicker style={{ width: '100%' }} format="HH:mm" />
              </Form.Item>
            </div>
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
                    deleteOvertimeRequest(editItem.id);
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

export default OvertimeForm;
