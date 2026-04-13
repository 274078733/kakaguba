import React from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button, Card, DatePicker, Form, Input, Modal, Select, message } from 'antd';
import dayjs from 'dayjs';
import { useStore } from '../../store';

const MakeupForm: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { currentUser, createMakeupCardRequest, deleteMakeupCardRequest, makeupCardRequests, updateMakeupCardRequest } = useStore();
  const [form] = Form.useForm();

  const presetDate = searchParams.get('date');
  const presetPunchType = searchParams.get('punchType') as 'start' | 'end' | null;

  const editId = searchParams.get('editId');
  const from = searchParams.get('from');
  const editItem = React.useMemo(() => {
    if (!editId) return undefined;
    return makeupCardRequests.find((r) => r.id === editId && r.userId === currentUser.id);
  }, [currentUser.id, editId, makeupCardRequests]);

  return (
    <div style={{ backgroundColor: '#F6F7FB', minHeight: '100%', padding: 16 }}>
      <Card bordered={false} style={{ borderRadius: 12 }} styles={{ body: { padding: 16 } }}>
        <Form
          form={form}
          layout="vertical"
          initialValues={{
            date: editItem ? dayjs(editItem.date) : presetDate ? dayjs(presetDate) : undefined,
            punchType:
              editItem?.punchType || (presetPunchType === 'start' || presetPunchType === 'end' ? presetPunchType : undefined),
            reason: editItem?.reason,
          }}
          onFinish={(values) => {
            const date = dayjs(values.date).format('YYYY-MM-DD');
            if (editId && editItem) {
              updateMakeupCardRequest(editId, {
                date,
                punchType: values.punchType,
                reason: values.reason,
                status: 'pending',
                reviewedAt: undefined,
                reviewedByName: undefined,
                reviewRemark: undefined,
                canceledAt: undefined,
                canceledByName: undefined,
              });
              message.success('已重新提交补卡申请');
              navigate('/mobile/request?tab=my', { replace: true });
              return;
            }

            createMakeupCardRequest({ date, punchType: values.punchType, reason: values.reason });
            message.success('已提交补卡申请');
            navigate('/mobile/request?tab=my', { replace: true });
          }}
        >
          <Form.Item
            name="date"
            label="补卡日期"
            extra={<span style={{ color: '#8F959E' }}>只能选择可补卡日期。</span>}
            rules={[{ required: true, message: '请选择补卡日期' }]}
          >
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item name="punchType" label="补卡类型" rules={[{ required: true, message: '请选择补卡类型' }]}>
            <Select
              placeholder="请选择"
              options={[
                { value: 'start', label: '上班补卡' },
                { value: 'end', label: '下班补卡' },
              ]}
            />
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
                    deleteMakeupCardRequest(editItem.id);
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

export default MakeupForm;
