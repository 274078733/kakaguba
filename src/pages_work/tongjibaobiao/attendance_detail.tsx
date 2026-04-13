import React, { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Card, List, Result, Tag } from 'antd';
import dayjs from 'dayjs';
import { useStore } from '../../store';

type DetailType = 'late' | 'early' | 'absent' | 'overtime';

const MobileTongJiBaoBiaoAttendanceDetail: React.FC = () => {
  const [searchParams] = useSearchParams();
  const type = searchParams.get('type') as DetailType | null;
  const month = searchParams.get('month');
  const date = searchParams.get('date');

  const { users, mobileAttendanceRecords, overtimeRequests } = useStore();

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

  const title = useMemo(() => {
    if (type === 'late') return '迟到明细';
    if (type === 'early') return '早退明细';
    if (type === 'absent') return '缺勤明细';
    if (type === 'overtime') return '加班明细';
    return '考勤明细';
  }, [type]);

  const activeUsers = useMemo(() => users.filter((u) => u.status === 'active' && u.role !== 'admin'), [users]);

  const rows = useMemo(() => {
    if (!type || !range) return [] as any[];

    if (type === 'overtime') {
      const list = overtimeRequests
        .filter((r) => r.status !== 'canceled' && r.status !== 'rejected')
        .filter((r) => {
          const d = dayjs(r.date);
          if (!d.isValid()) return false;
          return (d.isAfter(range.start) || d.isSame(range.start, 'day')) && (d.isBefore(range.end) || d.isSame(range.end, 'day'));
        })
        .slice()
        .sort((a, b) => a.date.localeCompare(b.date));

      return list.map((r) => ({
        key: r.id,
        userName: r.userName,
        date: r.date,
        time: `${r.startTime}-${r.endTime}`,
        minutes: r.totalMinutes,
        status: r.status,
      }));
    }

    const recordMap = new Map<string, (typeof mobileAttendanceRecords)[number]>();
    for (const r of mobileAttendanceRecords) {
      if (r.type !== 'office') continue;
      const dateKey = dayjs(r.checkTime).format('YYYY-MM-DD');
      recordMap.set(`${r.userId}_${dateKey}`, r);
    }

    const out: Array<{ key: string; userName: string; date: string; checkIn: string; checkOut: string; tag: string }> = [];

    for (const u of activeUsers) {
      let cur = range.start;
      while (cur.isBefore(range.end) || cur.isSame(range.end, 'day')) {
        const d = cur.format('YYYY-MM-DD');
        const record = recordMap.get(`${u.id}_${d}`);
        const status: 'normal' | 'late' | 'early' | 'absent' | 'missing' = !record
          ? 'absent'
          : !record.checkInTime || !record.checkOutTime
            ? 'missing'
            : (() => {
              const checkIn = dayjs(record.checkInTime || record.checkTime);
              if (checkIn.isValid()) {
                const absentCutoff = checkIn.startOf('day').hour(9).minute(30).second(0);
                const lateCutoff = checkIn.startOf('day').hour(9).minute(10).second(0);
                if (checkIn.isAfter(absentCutoff)) return 'absent';
                if (checkIn.isAfter(lateCutoff)) return 'late';
              }
              const checkOut = dayjs(record.checkOutTime);
              if (checkOut.isValid()) {
                const earlyCutoff = checkOut.startOf('day').hour(18).minute(0).second(0);
                if (checkOut.isBefore(earlyCutoff)) return 'early';
              }
              return 'normal';
            })();

        if (status === type) {
          const checkIn = record?.checkInTime ? dayjs(record.checkInTime).format('HH:mm') : '-';
          const checkOut = record?.checkOutTime ? dayjs(record.checkOutTime).format('HH:mm') : '-';
          out.push({
            key: `${u.id}_${d}`,
            userName: u.name,
            date: d,
            checkIn,
            checkOut,
            tag: status === 'late' ? '迟到' : status === 'early' ? '早退' : '缺勤',
          });
        }

        cur = cur.add(1, 'day');
      }
    }

    return out.sort((a, b) => a.date.localeCompare(b.date));
  }, [activeUsers, mobileAttendanceRecords, overtimeRequests, range, type]);

  if (!type || !range) {
    return <Result status="404" title="缺少参数" subTitle="请从统计报表进入" />;
  }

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
          renderItem={(r: any) => (
            <List.Item style={{ padding: '14px 16px' }}>
              <div style={{ width: '100%' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                    <div style={{ fontSize: 14, fontWeight: 600, color: '#1F2329' }}>{r.userName}</div>
                    <div style={{ fontSize: 12, color: '#646A73' }}>{r.date}</div>
                  </div>
                  {type === 'overtime' ? (
                    <Tag style={{ marginInlineEnd: 0 }} color="processing">
                      加班
                    </Tag>
                  ) : (
                    <Tag style={{ marginInlineEnd: 0 }} color={type === 'absent' ? 'error' : 'warning'}>
                      {r.tag}
                    </Tag>
                  )}
                </div>
                {type === 'overtime' ? (
                  <div style={{ marginTop: 8, fontSize: 12, color: '#646A73' }}>{`时间：${r.time}  时长：${Math.round((r.minutes || 0) / 60)}小时${(r.minutes || 0) % 60}分钟`}</div>
                ) : (
                  <div style={{ marginTop: 8, fontSize: 12, color: '#646A73' }}>{`上班：${r.checkIn}  下班：${r.checkOut}`}</div>
                )}
              </div>
            </List.Item>
          )}
        />
      </Card>
    </div>
  );
};

export default MobileTongJiBaoBiaoAttendanceDetail;

