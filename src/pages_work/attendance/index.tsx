import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Card, DatePicker, List, Tabs, Tag } from 'antd';
import dayjs, { Dayjs } from 'dayjs';
import { useStore } from '../../store';

const AttendanceIndex: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser, mobileAttendanceRecords } = useStore();
  const [month, setMonth] = useState<Dayjs>(dayjs());

  const rows = useMemo(() => {
    const start = month.startOf('month');
    const end = month.endOf('month');

    const recordMap = new Map<string, (typeof mobileAttendanceRecords)[number]>();
    for (const r of mobileAttendanceRecords) {
      if (r.userId !== currentUser.id) continue;
      if (r.type !== 'office') continue;
      const dateKey = dayjs(r.checkTime).format('YYYY-MM-DD');
      if (!recordMap.has(dateKey)) recordMap.set(dateKey, r);
    }

    const list: Array<{
      date: string;
      record?: (typeof mobileAttendanceRecords)[number];
      status: 'normal' | 'late' | 'early' | 'absent' | 'missing';
    }> = [];

    let cur = start;
    while (cur.isBefore(end) || cur.isSame(end, 'day')) {
      const date = cur.format('YYYY-MM-DD');
      const record = recordMap.get(date);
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
      list.push({ date, record, status });
      cur = cur.add(1, 'day');
    }

    return list.reverse();
  }, [currentUser.id, mobileAttendanceRecords, month]);

  const stats = useMemo(() => {
    const r = { normal: 0, late: 0, early: 0, absent: 0, missing: 0 };
    for (const x of rows) {
      r[x.status] += 1;
    }
    return r;
  }, [rows]);

  const countStyle = (count: number) => {
    return { color: count > 0 ? '#ff4d4f' : '#1F2329' };
  };

  const statusColor: Record<string, string> = {
    normal: 'success',
    late: 'warning',
    early: 'warning',
    missing: 'warning',
    absent: 'error',
  };

  const statusText: Record<string, string> = {
    normal: '正常',
    late: '迟到',
    early: '早退',
    missing: '缺卡',
    absent: '缺勤',
  };

  const toMakeup = (date: string, punchType: 'start' | 'end') => {
    navigate(`/mobile/request/makeup?date=${encodeURIComponent(date)}&punchType=${encodeURIComponent(punchType)}`);
  };

  return (
    <div style={{ backgroundColor: '#F6F7FB', minHeight: '100%', padding: 16 }}>
      <Card bordered={false} style={{ borderRadius: 12, marginBottom: 12 }} styles={{ body: { padding: 16 } }}>
        <DatePicker
          picker="month"
          value={month}
          onChange={(v) => {
            if (v) setMonth(v);
          }}
          style={{ width: '100%' }}
          allowClear={false}
        />
      </Card>

      <Card bordered={false} style={{ borderRadius: 12 }} styles={{ body: { padding: 0 } }}>
        <Tabs
          tabBarStyle={{ padding: '0 16px', marginBottom: 0 }}
          items={[
            {
              key: 'stats',
              label: '统计',
              children: (
                <div style={{ padding: 16 }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 10 }}>
                    <div style={{ background: '#fff', borderRadius: 12, padding: 12, border: '1px solid #E6E8EB' }}>
                      <div style={{ fontSize: 12, color: '#646A73' }}>正常</div>
                      <div style={{ fontSize: 18, fontWeight: 700, color: '#1F2329', marginTop: 6 }}>{stats.normal}</div>
                    </div>
                    <div style={{ background: '#fff', borderRadius: 12, padding: 12, border: '1px solid #E6E8EB' }}>
                      <div style={{ fontSize: 12, color: '#646A73' }}>迟到</div>
                      <div style={{ fontSize: 18, fontWeight: 700, marginTop: 6, ...countStyle(stats.late) }}>{stats.late}</div>
                    </div>
                    <div style={{ background: '#fff', borderRadius: 12, padding: 12, border: '1px solid #E6E8EB' }}>
                      <div style={{ fontSize: 12, color: '#646A73' }}>早退</div>
                      <div style={{ fontSize: 18, fontWeight: 700, marginTop: 6, ...countStyle(stats.early) }}>{stats.early}</div>
                    </div>
                    <div style={{ background: '#fff', borderRadius: 12, padding: 12, border: '1px solid #E6E8EB' }}>
                      <div style={{ fontSize: 12, color: '#646A73' }}>缺勤</div>
                      <div style={{ fontSize: 18, fontWeight: 700, marginTop: 6, ...countStyle(stats.absent) }}>{stats.absent}</div>
                    </div>
                  </div>
                </div>
              ),
            },
            {
              key: 'details',
              label: '明细',
              children: (
                <List
                  dataSource={rows}
                  locale={{ emptyText: '暂无记录' }}
                  renderItem={(item) => {
                    const checkInText = item.record?.checkInTime ? dayjs(item.record.checkInTime).format('HH:mm') : '—';
                    const checkOutText = item.record?.checkOutTime ? dayjs(item.record.checkOutTime).format('HH:mm') : '—';

                    const canMakeup = item.status !== 'normal';
                    const defaultPunchType: 'start' | 'end' =
                      item.status === 'early'
                        ? 'end'
                        : !item.record?.checkInTime
                          ? 'start'
                          : !item.record?.checkOutTime
                            ? 'end'
                            : 'start';

                    return (
                      <List.Item style={{ padding: '14px 16px' }}>
                        <div style={{ width: '100%' }}>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                              <div style={{ fontSize: 14, fontWeight: 600, color: '#1F2329' }}>{item.date}</div>
                              <Tag style={{ marginInlineEnd: 0 }} color={statusColor[item.status] || 'default'}>
                                {statusText[item.status] || '—'}
                              </Tag>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                              {canMakeup && (
                                <Button
                                  type="link"
                                  style={{ padding: 0, height: 20 }}
                                  onClick={() => toMakeup(item.date, defaultPunchType)}
                                >
                                  补卡申请
                                </Button>
                              )}
                            </div>
                          </div>
                          <div style={{ marginTop: 8, fontSize: 12, color: '#646A73' }}>
                            上班：{checkInText}，下班：{checkOutText}
                          </div>
                        </div>
                      </List.Item>
                    );
                  }}
                />
              ),
            },
          ]}
        />
      </Card>
    </div>
  );
};

export default AttendanceIndex;
