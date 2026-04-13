import React, { useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button, Card, Input, Modal, Tag, message } from 'antd';
import dayjs from 'dayjs';
import { useStore } from '../../store';

const RequestDetail: React.FC = () => {
  const navigate = useNavigate();
  const { kind, id } = useParams<{ kind: 'leave' | 'compoff' | 'overtime' | 'makeup'; id: string }>();
  const {
    currentUser,
    leaveRequests,
    makeupCardRequests,
    overtimeRequests,
    cancelLeaveRequest,
    cancelMakeupCardRequest,
    cancelOvertimeRequest,
    updateLeaveRequest,
    updateOvertimeRequest,
    updateMakeupCardRequest,
  } = useStore();

  const getMobileContainer = () => {
    return document.getElementById('mobile-shell') || document.body;
  };

  const leaveData = useMemo(() => {
    if (!id) return undefined;
    return leaveRequests.find((r) => r.id === id);
  }, [id, leaveRequests]);

  const makeupData = useMemo(() => {
    if (!id) return undefined;
    return makeupCardRequests.find((r) => r.id === id);
  }, [id, makeupCardRequests]);

  const overtimeData = useMemo(() => {
    if (!id) return undefined;
    return overtimeRequests.find((r) => r.id === id);
  }, [id, overtimeRequests]);

  if (!kind || !id) {
    return (
      <div style={{ backgroundColor: '#F6F7FB', minHeight: '100%', padding: 16 }}>
        <Card bordered={false} style={{ borderRadius: 12 }} styles={{ body: { padding: 16 } }}>
          <div style={{ fontSize: 14, color: '#646A73' }}>未找到该申请</div>
        </Card>
      </div>
    );
  }

  const statusColor: Record<string, string> = {
    pending: 'default',
    processing: 'processing',
    approved: 'success',
    rejected: 'error',
    canceled: 'default',
  };

  const statusText: Record<string, string> = {
    pending: '待审批',
    processing: '审批中',
    approved: '已通过',
    rejected: '已驳回',
    canceled: '已撤销',
  };

  const renderFlowTable = (payload: {
    status: string;
    submitterName: string;
    approverName: string;
    baseDate: string;
    reviewedAt?: string;
    reviewRemark?: string;
  }) => {
    const fmt = (v: string) => {
      const t = dayjs(v);
      return t.isValid() ? t.format('YYYY-MM-DD HH:mm') : v;
    };

    const submitAt = `${payload.baseDate} 09:05:00`;
    const reviewAt = payload.reviewedAt || `${payload.baseDate} 11:20:00`;

    const rows: Array<{ name: string; time: string; remark: string }> = [
      { name: payload.submitterName, time: fmt(submitAt), remark: '提交申请' },
    ];

    if (payload.status === 'approved') {
      rows.push({
        name: payload.approverName,
        time: fmt(reviewAt),
        remark: payload.reviewRemark ? `已通过：${payload.reviewRemark}` : '已通过：同意',
      });
    } else if (payload.status === 'rejected') {
      rows.push({
        name: payload.approverName,
        time: fmt(reviewAt),
        remark: payload.reviewRemark ? `已驳回：${payload.reviewRemark}` : '已驳回：原因不充分',
      });
    } else if (payload.status === 'processing' && payload.reviewedAt) {
      rows.push({
        name: payload.approverName,
        time: fmt(reviewAt),
        remark: payload.reviewRemark ? `已通过（流转中）：${payload.reviewRemark}` : '已通过（流转中）',
      });
      rows.push({ name: '王经理', time: '—', remark: '待审批' });
    } else {
      rows.push({ name: payload.approverName, time: '—', remark: statusText[payload.status] || '待审批' });
    }

    return (
      <div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '90px 140px 1fr',
            gap: 12,
            padding: '10px 0',
            borderBottom: '1px solid #E6E8EB',
            fontSize: 12,
            color: '#646A73',
            fontWeight: 600,
          }}
        >
          <div>姓名</div>
          <div>操作时间</div>
          <div>备注说明</div>
        </div>
        {rows.map((r, idx) => (
          <div
            key={`${r.name}-${idx}`}
            style={{
              display: 'grid',
              gridTemplateColumns: '90px 140px 1fr',
              gap: 12,
              padding: '12px 0',
              borderBottom: idx === rows.length - 1 ? 'none' : '1px solid #F0F0F0',
              fontSize: 13,
              color: '#1F2329',
            }}
          >
            <div>{r.name}</div>
            <div style={{ color: '#646A73' }}>{r.time}</div>
            <div style={{ color: '#646A73' }}>{r.remark}</div>
          </div>
        ))}
      </div>
    );
  };

  const canReview = (status: string, submitterId: string) => {
    return submitterId !== currentUser.id && status === 'pending';
  };

  const approve = (kind: 'leave' | 'compoff' | 'overtime' | 'makeup', id: string) => {
    const now = dayjs().format('YYYY-MM-DD HH:mm:ss');
    let remark = '';
    Modal.confirm({
      title: '通过申请',
      content: (
        <Input.TextArea
          rows={3}
          placeholder="备注说明（可选）"
          onChange={(e) => {
            remark = e.target.value;
          }}
        />
      ),
      okText: '通过',
      cancelText: '取消',
      getContainer: getMobileContainer,
      onOk: () => {
        const patch = { status: 'approved' as const, reviewedAt: now, reviewedByName: currentUser.name, reviewRemark: remark };
        if (kind === 'overtime') updateOvertimeRequest(id, patch);
        else if (kind === 'makeup') updateMakeupCardRequest(id, patch);
        else updateLeaveRequest(id, patch);
        message.success('已通过');
        navigate('/mobile/request?tab=others', { replace: true });
      },
    });
  };

  const reject = (kind: 'leave' | 'compoff' | 'overtime' | 'makeup', id: string) => {
    const now = dayjs().format('YYYY-MM-DD HH:mm:ss');
    let remark = '';
    Modal.confirm({
      title: '驳回申请',
      content: (
        <Input.TextArea
          rows={3}
          placeholder="请输入驳回原因（必填）"
          onChange={(e) => {
            remark = e.target.value;
          }}
        />
      ),
      okText: '驳回',
      okButtonProps: { danger: true },
      cancelText: '取消',
      getContainer: getMobileContainer,
      onOk: () => {
        if (!remark.trim()) {
          message.warning('请输入驳回原因');
          return Promise.reject();
        }
        const patch = { status: 'rejected' as const, reviewedAt: now, reviewedByName: currentUser.name, reviewRemark: remark };
        if (kind === 'overtime') updateOvertimeRequest(id, patch);
        else if (kind === 'makeup') updateMakeupCardRequest(id, patch);
        else updateLeaveRequest(id, patch);
        message.success('已驳回');
        navigate('/mobile/request?tab=others', { replace: true });
      },
    });
  };

  if (kind === 'makeup') {
    const data = makeupData;
    if (!data) {
      return (
        <div style={{ backgroundColor: '#F6F7FB', minHeight: '100%', padding: 16 }}>
          <Card bordered={false} style={{ borderRadius: 12 }} styles={{ body: { padding: 16 } }}>
            <div style={{ fontSize: 14, color: '#646A73' }}>未找到该申请</div>
          </Card>
        </div>
      );
    }

    const canCancel = data.userId === currentUser.id && (data.status === 'pending' || data.status === 'processing');
    const title = `补卡申请（${(data.punchType || 'start') === 'start' ? '上班' : '下班'}）`;

    return (
      <div style={{ backgroundColor: '#F6F7FB', minHeight: '100%', padding: 16 }}>
        <Card bordered={false} style={{ borderRadius: 12, marginBottom: 12 }} styles={{ body: { padding: 16 } }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
            <div style={{ fontSize: 16, fontWeight: 600, color: '#1F2329' }}>{title}</div>
            <Tag color={statusColor[data.status] || 'default'}>{statusText[data.status] || '未知'}</Tag>
          </div>
          <div style={{ marginTop: 12, fontSize: 13, color: '#1F2329' }}>
            <div>申请人：{data.userName}</div>
            <div>补卡日期：{data.date}</div>
            <div style={{ marginTop: 6 }}>原因：{data.reason}</div>
          </div>
        </Card>

        <Card bordered={false} style={{ borderRadius: 12, marginBottom: 12 }} styles={{ body: { padding: 16 } }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: '#1F2329', marginBottom: 10 }}>审批流转记录</div>
          {renderFlowTable({
            status: data.status,
            submitterName: data.userName,
            approverName: data.reviewedByName || currentUser.name,
            baseDate: data.date,
            reviewedAt: data.reviewedAt,
            reviewRemark: data.reviewRemark,
          })}
        </Card>

        {canCancel && (
          <Button
            danger
            block
            size="large"
            style={{ height: 44, borderRadius: 12 }}
            onClick={() => {
              Modal.confirm({
                title: '确认撤销申请？',
                content: '仅待审批/审批中的申请允许撤销。',
                okText: '撤销',
                cancelText: '取消',
                getContainer: getMobileContainer,
                onOk: () => {
                  cancelMakeupCardRequest(id);
                  message.success('已撤销');
                  navigate('/mobile/request?tab=my', { replace: true });
                },
              });
            }}
          >
            撤销申请
          </Button>
        )}

        {canReview(data.status, data.userId) && (
          <div style={{ position: 'sticky', bottom: 0, paddingTop: 8 }}>
            <div style={{ display: 'flex', gap: 10 }}>
              <Button
                type="primary"
                block
                size="large"
                style={{ height: 44, borderRadius: 12 }}
                onClick={() => approve('makeup', id)}
              >
                通过
              </Button>
              <Button
                danger
                block
                size="large"
                style={{ height: 44, borderRadius: 12 }}
                onClick={() => reject('makeup', id)}
              >
                驳回
              </Button>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (kind === 'overtime') {
    const data = overtimeData;
    if (!data) {
      return (
        <div style={{ backgroundColor: '#F6F7FB', minHeight: '100%', padding: 16 }}>
          <Card bordered={false} style={{ borderRadius: 12 }} styles={{ body: { padding: 16 } }}>
            <div style={{ fontSize: 14, color: '#646A73' }}>未找到该申请</div>
          </Card>
        </div>
      );
    }

    const canCancel = data.userId === currentUser.id && (data.status === 'pending' || data.status === 'processing');
    const title = '加班申请';
    return (
      <div style={{ backgroundColor: '#F6F7FB', minHeight: '100%', padding: 16 }}>
        <Card bordered={false} style={{ borderRadius: 12, marginBottom: 12 }} styles={{ body: { padding: 16 } }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
            <div style={{ fontSize: 16, fontWeight: 600, color: '#1F2329' }}>{title}</div>
            <Tag color={statusColor[data.status] || 'default'}>{statusText[data.status] || '未知'}</Tag>
          </div>
          <div style={{ marginTop: 12, fontSize: 13, color: '#1F2329' }}>
            <div>申请人：{data.userName}</div>
            <div style={{ marginTop: 6 }}>时间：{data.date} {data.startTime} ~ {data.endTime}</div>
            <div style={{ marginTop: 6 }}>原因：{data.reason}</div>
          </div>
        </Card>

        <Card bordered={false} style={{ borderRadius: 12 }} styles={{ body: { padding: 16 } }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: '#1F2329', marginBottom: 10 }}>审批流转记录</div>
          {renderFlowTable({
            status: data.status,
            submitterName: data.userName,
            approverName: data.reviewedByName || currentUser.name,
            baseDate: data.date,
            reviewedAt: data.reviewedAt,
            reviewRemark: data.reviewRemark,
          })}
        </Card>

        {canCancel && (
          <Button
            danger
            block
            size="large"
            style={{ height: 44, borderRadius: 12, marginTop: 12 }}
            onClick={() => {
              Modal.confirm({
                title: '确认撤销申请？',
                content: '仅待审批/审批中的申请允许撤销。',
                okText: '撤销',
                cancelText: '取消',
                getContainer: getMobileContainer,
                onOk: () => {
                  cancelOvertimeRequest(id);
                  message.success('已撤销');
                  navigate('/mobile/request?tab=my', { replace: true });
                },
              });
            }}
          >
            撤销申请
          </Button>
        )}

        {canReview(data.status, data.userId) && (
          <div style={{ position: 'sticky', bottom: 0, paddingTop: 8 }}>
            <div style={{ display: 'flex', gap: 10 }}>
              <Button
                type="primary"
                block
                size="large"
                style={{ height: 44, borderRadius: 12 }}
                onClick={() => approve('overtime', id)}
              >
                通过
              </Button>
              <Button
                danger
                block
                size="large"
                style={{ height: 44, borderRadius: 12 }}
                onClick={() => reject('overtime', id)}
              >
                驳回
              </Button>
            </div>
          </div>
        )}
      </div>
    );
  }

  const data = leaveData;
  if (!data) {
    return (
      <div style={{ backgroundColor: '#F6F7FB', minHeight: '100%', padding: 16 }}>
        <Card bordered={false} style={{ borderRadius: 12 }} styles={{ body: { padding: 16 } }}>
          <div style={{ fontSize: 14, color: '#646A73' }}>未找到该申请</div>
        </Card>
      </div>
    );
  }

  if (kind === 'compoff' && data.type !== 'compensatory') {
    return (
      <div style={{ backgroundColor: '#F6F7FB', minHeight: '100%', padding: 16 }}>
        <Card bordered={false} style={{ borderRadius: 12 }} styles={{ body: { padding: 16 } }}>
          <div style={{ fontSize: 14, color: '#646A73' }}>未找到该申请</div>
        </Card>
      </div>
    );
  }

  if (kind === 'leave' && data.type === 'compensatory') {
    return (
      <div style={{ backgroundColor: '#F6F7FB', minHeight: '100%', padding: 16 }}>
        <Card bordered={false} style={{ borderRadius: 12 }} styles={{ body: { padding: 16 } }}>
          <div style={{ fontSize: 14, color: '#646A73' }}>未找到该申请</div>
        </Card>
      </div>
    );
  }

  const canCancel = data.userId === currentUser.id && (data.status === 'pending' || data.status === 'processing');
  const title = kind === 'compoff' || data.type === 'compensatory' ? '调休申请' : '请假申请';

  return (
    <div style={{ backgroundColor: '#F6F7FB', minHeight: '100%', padding: 16 }}>
      <Card bordered={false} style={{ borderRadius: 12, marginBottom: 12 }} styles={{ body: { padding: 16 } }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
          <div style={{ fontSize: 16, fontWeight: 600, color: '#1F2329' }}>{title}</div>
          <Tag color={statusColor[data.status] || 'default'}>{statusText[data.status] || '未知'}</Tag>
        </div>
        <div style={{ marginTop: 12, fontSize: 13, color: '#1F2329' }}>
          <div>申请人：{data.userName}</div>
          <div>时间：{data.startDate} ~ {data.endDate}</div>
          <div style={{ marginTop: 6 }}>原因：{data.reason}</div>
        </div>
      </Card>

      <Card bordered={false} style={{ borderRadius: 12, marginBottom: 12 }} styles={{ body: { padding: 16 } }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: '#1F2329', marginBottom: 10 }}>审批流转记录</div>
        {renderFlowTable({
          status: data.status,
          submitterName: data.userName,
          approverName: data.reviewedByName || currentUser.name,
          baseDate: data.startDate,
          reviewedAt: data.reviewedAt,
          reviewRemark: data.reviewRemark,
        })}
      </Card>

      {canCancel && (
        <Button
          danger
          block
          size="large"
          style={{ height: 44, borderRadius: 12 }}
          onClick={() => {
            Modal.confirm({
              title: '确认撤销申请？',
              content: '仅待审批/审批中的申请允许撤销。',
              okText: '撤销',
              cancelText: '取消',
              getContainer: getMobileContainer,
              onOk: () => {
                cancelLeaveRequest(id);
                message.success('已撤销');
                navigate('/mobile/request?tab=my', { replace: true });
              },
            });
          }}
        >
          撤销申请
        </Button>
      )}

      {canReview(data.status, data.userId) && (
        <div style={{ position: 'sticky', bottom: 0, paddingTop: 8 }}>
          <div style={{ display: 'flex', gap: 10 }}>
            <Button
              type="primary"
              block
              size="large"
              style={{ height: 44, borderRadius: 12 }}
              onClick={() => approve(kind, id)}
            >
              通过
            </Button>
            <Button
              danger
              block
              size="large"
              style={{ height: 44, borderRadius: 12 }}
              onClick={() => reject(kind, id)}
            >
              驳回
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default RequestDetail;
