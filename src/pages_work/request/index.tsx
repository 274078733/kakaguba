import React, { useMemo } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Card, List, Tabs, Tag } from 'antd';
import { useStore } from '../../store';

type RequestRecordKind = 'leave' | 'compoff' | 'overtime' | 'makeup';

type RequestRecordItem = {
  id: string;
  kind: RequestRecordKind;
  title: string;
  subtitle: string;
  status: string;
  userId: string;
  userName: string;
};

const RequestIndex: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const { currentUser, leaveRequests, makeupCardRequests, overtimeRequests } = useStore();

  const tabParam = searchParams.get('tab');
  const activeTab: 'my' | 'others' = tabParam === 'others' ? 'others' : 'my';

  const allRecords = useMemo(() => {
    const statusOrder = (s: string) => {
      if (s === 'pending') return 0;
      if (s === 'processing') return 1;
      if (s === 'approved') return 2;
      if (s === 'rejected') return 3;
      if (s === 'canceled') return 4;
      return 9;
    };

    const toNum = (v: string) => {
      const n = Number(v);
      return Number.isFinite(n) ? n : 0;
    };

    const fromLeave = leaveRequests
      .slice()
      .map<RequestRecordItem>((r) => {
        const kind: RequestRecordKind = r.type === 'compensatory' ? 'compoff' : 'leave';
        return {
          id: r.id,
          kind,
          title: r.type === 'compensatory' ? '调休申请' : '请假申请',
          subtitle: `时间：${r.startDate} ~ ${r.endDate}`,
          status: r.status,
          userId: r.userId,
          userName: r.userName,
        };
      });

    const fromOvertime = overtimeRequests
      .slice()
      .map<RequestRecordItem>((r) => ({
        id: r.id,
        kind: 'overtime',
        title: '加班申请',
        subtitle: `时间：${r.date} ${r.startTime} ~ ${r.endTime}`,
        status: r.status,
        userId: r.userId,
        userName: r.userName,
      }));

    const fromMakeup = makeupCardRequests
      .slice()
      .map<RequestRecordItem>((r) => ({
        id: r.id,
        kind: 'makeup',
        title: `补卡申请（${(r.punchType || 'start') === 'start' ? '上班' : '下班'}）`,
        subtitle: `日期：${r.date}`,
        status: r.status,
        userId: r.userId,
        userName: r.userName,
      }));

    return [...fromLeave, ...fromOvertime, ...fromMakeup]
      .sort((a, b) => {
        const sa = statusOrder(a.status);
        const sb = statusOrder(b.status);
        if (sa !== sb) return sa - sb;
        return toNum(b.id) - toNum(a.id);
      });
  }, [leaveRequests, makeupCardRequests, overtimeRequests]);

  const toType = (type: RequestRecordKind) => {
    if (type === 'leave') return '/mobile/request/leave';
    if (type === 'compoff') return '/mobile/request/compoff';
    if (type === 'overtime') return '/mobile/request/overtime';
    return '/mobile/request/makeup';
  };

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

  return (
    <div style={{ backgroundColor: '#F6F7FB', minHeight: '100%', padding: 16 }}>
      <Card bordered={false} style={{ borderRadius: 12 }} styles={{ body: { padding: 0 } }}>
        <Tabs
          activeKey={activeTab}
          onChange={(k) => {
            setSearchParams((prev) => {
              const next = new URLSearchParams(prev);
              next.set('tab', k);
              return next;
            });
          }}
          tabBarStyle={{ padding: '0 16px', marginBottom: 0 }}
          tabBarExtraContent={
            <div style={{ fontSize: 12, color: '#8F959E', paddingRight: 16, whiteSpace: 'nowrap' }}>只显示近1年数据</div>
          }
          items={[
            {
              key: 'my',
              label: '我的申请',
              children: (
                <List
                  dataSource={allRecords.filter((r) => r.userId === currentUser.id)}
                  locale={{ emptyText: '暂无我的申请' }}
                  renderItem={(item) => (
                    <List.Item
                      style={{ padding: '14px 16px', cursor: 'pointer' }}
                      onClick={() => {
                        if (item.status === 'canceled') {
                          const from = `${location.pathname}${location.search}`;
                          navigate(`${toType(item.kind as any)}?editId=${encodeURIComponent(item.id)}&from=${encodeURIComponent(from)}`);
                          return;
                        }
                        navigate(`/mobile/request/detail/${item.kind}/${item.id}`);
                      }}
                    >
                      <List.Item.Meta
                        title={
                          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                            <div style={{ fontSize: 14, fontWeight: 600, color: '#1F2329' }}>{item.title}</div>
                            <Tag color={statusColor[item.status] || 'default'}>{statusText[item.status] || '未知'}</Tag>
                          </div>
                        }
                        description={<div style={{ marginTop: 6, fontSize: 12, color: '#646A73' }}>{item.subtitle}</div>}
                      />
                    </List.Item>
                  )}
                />
              ),
            },
            {
              key: 'others',
              label: '我的审批',
              children: (
                <List
                  dataSource={allRecords.filter(
                    (r) => r.userId !== currentUser.id && (r.status === 'pending' || r.status === 'processing')
                  )}
                  locale={{ emptyText: '暂无待我审批' }}
                  renderItem={(item) => (
                    <List.Item
                      style={{ padding: '14px 16px', cursor: 'pointer' }}
                      onClick={() => navigate(`/mobile/request/detail/${item.kind}/${item.id}`)}
                    >
                      <List.Item.Meta
                        title={
                          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                            <div style={{ fontSize: 14, fontWeight: 600, color: '#1F2329' }}>{item.title}</div>
                            <Tag color={statusColor[item.status] || 'default'}>{statusText[item.status] || '未知'}</Tag>
                          </div>
                        }
                        description={
                          <div style={{ marginTop: 6, fontSize: 12, color: '#646A73' }}>
                            申请人：{item.userName}，{item.subtitle}
                          </div>
                        }
                      />
                    </List.Item>
                  )}
                />
              ),
            },
          ]}
        />
      </Card>
    </div>
  );
};

export default RequestIndex;
