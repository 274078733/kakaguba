import React, { useMemo, useState } from 'react';
import { Card, DatePicker, List, Tag } from 'antd';
import dayjs, { Dayjs } from 'dayjs';
import { useStore } from '../../store';

const { RangePicker } = DatePicker;

const AttendanceHistory: React.FC = () => {
  const { currentUser, mobileAttendanceRecords } = useStore();
  const [range, setRange] = useState<[Dayjs, Dayjs]>([dayjs().add(-6, 'day'), dayjs()]);

  const data = useMemo(() => {
    const [start, end] = range;
    const startAt = start.startOf('day');
    const endAt = end.endOf('day');

    return mobileAttendanceRecords
      .filter((r) => r.userId === currentUser.id && r.type === 'office')
      .filter((r) => {
        const t = dayjs(r.checkTime);
        return t.isAfter(startAt) && t.isBefore(endAt);
      })
      .sort((a, b) => (a.checkTime > b.checkTime ? -1 : 1));
  }, [currentUser.id, mobileAttendanceRecords, range]);

  const statusColor: Record<string, string> = {
    normal: 'success',
    late: 'warning',
    early: 'warning',
    absent: 'error',
  };

  const statusText: Record<string, string> = {
    normal: '正常',
    late: '迟到',
    early: '早退',
    absent: '缺勤',
  };

  return (
    <div style={{ backgroundColor: '#F6F7FB', minHeight: '100%', padding: 16 }}>
      <Card bordered={false} style={{ borderRadius: 12, marginBottom: 12 }} styles={{ body: { padding: 16 } }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: '#1F2329', marginBottom: 10 }}>筛选时间范围</div>
        <RangePicker
          value={range}
          onChange={(v) => {
            if (v && v[0] && v[1]) setRange([v[0], v[1]]);
          }}
          style={{ width: '100%' }}
        />
      </Card>

      <Card bordered={false} style={{ borderRadius: 12 }} styles={{ body: { padding: 0 } }}>
        <List
          dataSource={data}
          locale={{ emptyText: '暂无记录' }}
          renderItem={(item) => (
            <List.Item style={{ padding: '14px 16px' }}>
              <List.Item.Meta
                title={
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                    <div style={{ fontSize: 14, fontWeight: 600, color: '#1F2329' }}>{dayjs(item.checkTime).format('YYYY-MM-DD')}</div>
                    <Tag color={statusColor[item.status] || 'default'}>{statusText[item.status] || '未知'}</Tag>
                  </div>
                }
                description={
                  <div style={{ fontSize: 12, color: '#646A73', marginTop: 6 }}>
                    上班：{item.checkInTime ? dayjs(item.checkInTime).format('HH:mm:ss') : '—'}，下班：{item.checkOutTime ? dayjs(item.checkOutTime).format('HH:mm:ss') : '—'}
                  </div>
                }
              />
            </List.Item>
          )}
        />
      </Card>
    </div>
  );
};

export default AttendanceHistory;
