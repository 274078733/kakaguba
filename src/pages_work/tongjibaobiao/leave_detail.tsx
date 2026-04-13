import React, { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Card, List, Result, Tag } from 'antd';
import dayjs from 'dayjs';
import { useStore } from '../../store';
import { LeaveRequest } from '../../types';

type LeaveType = LeaveRequest['type'];

const leaveTypeText: Record<LeaveType, string> = {
  compensatory: '调休',
  annual: '年假',
  sick: '病假',
  personal: '事假',
};

const MobileTongJiBaoBiaoLeaveDetail: React.FC = () => {
  const [searchParams] = useSearchParams();
  const type = searchParams.get('type') as LeaveType | null;
  const month = searchParams.get('month');
  const date = searchParams.get('date');

  const { leaveRequests } = useStore();

  const range = useMemo(() => {
    if (date) {
      const d = dayjs(date);
      if (!d.isValid()) return null;
      return { start: d.startOf('day'), end: d.endOf('day') };
    }
    if (month) {
      const m = dayjs(`${month}-01`);
      if (!m.isValid()) return null;
      return { start: m.startOf('month'), end: m.endOf('month') };
    }
    const now = dayjs();
    return { start: now.startOf('month'), end: now.endOf('month') };
  }, [date, month]);

  const rows = useMemo(() => {
    if (!type || !range) return [];
    const overlap = (s: string, e: string) => {
      const ss = dayjs(s);
      const ee = dayjs(e);
      if (!ss.isValid() || !ee.isValid()) return false;
      return !(ee.isBefore(range.start, 'day') || ss.isAfter(range.end, 'day'));
    };
    return leaveRequests
      .filter((r) => r.type === type)
      .filter((r) => r.status !== 'canceled' && r.status !== 'rejected')
      .filter((r) => overlap(r.startDate, r.endDate))
      .slice()
      .sort((a, b) => a.startDate.localeCompare(b.startDate));
  }, [leaveRequests, range, type]);

  if (!type || !range) {
    return <Result status="404" title="缺少参数" subTitle="请从统计报表进入" />;
  }

  const title = `${leaveTypeText[type] || '请假'}明细`;

  return (
    <div style={{ backgroundColor: '#F6F7FB', minHeight: '100%', padding: 16 }}>
      <Card bordered={false} style={{ borderRadius: 12, marginBottom: 12 }} styles={{ body: { padding: 16 } }}>
        <div style={{ fontSize: 16, fontWeight: 700, color: '#1F2329' }}>{title}</div>
        <div style={{ marginTop: 6, fontSize: 12, color: '#646A73' }}>{`范围：${range.start.format('YYYY-MM-DD')} 至 ${range.end.format('YYYY-MM-DD')}`}</div>
        <div style={{ marginTop: 6, fontSize: 12, color: '#646A73' }}>{`数量：${rows.length}`}</div>
      </Card>

      <Card bordered={false} style={{ borderRadius: 12 }} styles={{ body: { padding: 0 } }}>
        <List
          dataSource={rows}
          locale={{ emptyText: '暂无数据' }}
          renderItem={(r) => (
            <List.Item style={{ padding: '14px 16px' }}>
              <div style={{ width: '100%' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                  <div style={{ fontSize: 14, fontWeight: 600, color: '#1F2329' }}>{r.userName}</div>
                  <Tag style={{ marginInlineEnd: 0 }} color="processing">
                    {leaveTypeText[r.type]}
                  </Tag>
                </div>
                <div style={{ marginTop: 8, fontSize: 12, color: '#646A73' }}>{`日期：${r.startDate} - ${r.endDate}`}</div>
              </div>
            </List.Item>
          )}
        />
      </Card>
    </div>
  );
};

export default MobileTongJiBaoBiaoLeaveDetail;

