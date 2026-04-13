import React from 'react';
import { DatePicker, Input, Space, Table, Tag, Typography, Select } from 'antd';
import dayjs, { Dayjs } from 'dayjs';
import { useStore } from '../../store';
import type { AttendanceRecord, OvertimeRequest } from '../../types';

const { Title } = Typography;

type OvertimeRow = {
  id: string;
  userId: string;
  userName: string;
  date: string;
  startTime: string;
  endTime: string;
  totalMinutes: number;
  overtimeType: OvertimeRequest['type'];
  location: string;
  projectName?: string;
};

const toHours = (minutes: number) => {
  return Math.round((minutes / 60) * 10) / 10;
};

const OvertimeManagement: React.FC = () => {
  const { overtimeRequests, attendanceRecords, users } = useStore();

  const [month, setMonth] = React.useState<Dayjs>(dayjs());
  const [date, setDate] = React.useState<Dayjs | null>(null);
  const [keyword, setKeyword] = React.useState('');
  const [overtimeType, setOvertimeType] = React.useState<OvertimeRequest['type'] | undefined>(undefined);

  const activeUserIds = React.useMemo(() => {
    return new Set(users.filter((u) => u.status === 'active').map((u) => u.id));
  }, [users]);

  const rows = React.useMemo<OvertimeRow[]>(() => {
    const byUserDate = new Map<string, AttendanceRecord>();
    attendanceRecords.forEach((r) => {
      const t = dayjs(r.checkInTime || r.checkTime);
      if (!t.isValid()) return;
      const key = `${r.userId}__${t.format('YYYY-MM-DD')}__${r.type}`;
      byUserDate.set(key, r);
    });

    return overtimeRequests.filter((r) => activeUserIds.has(r.userId)).map((r: OvertimeRequest) => {
      const key = `${r.userId}__${r.date}__overtime`;
      const matched = byUserDate.get(key);

      return {
        id: r.id,
        userId: r.userId,
        userName: r.userName,
        date: r.date,
        startTime: r.startTime,
        endTime: r.endTime,
        totalMinutes: r.totalMinutes,
        overtimeType: r.type,
        location: matched?.location || '-',
        projectName: matched?.projectName,
      };
    });
  }, [activeUserIds, attendanceRecords, overtimeRequests]);

  const filteredRows = React.useMemo(() => {
    const k = keyword.trim();
    return rows.filter((r) => {
      const d = dayjs(r.date);
      if (!d.isValid()) return false;
      if (!d.isSame(month, 'month')) return false;
      if (date && !d.isSame(date, 'day')) return false;
      if (k && !r.userName.includes(k)) return false;
      if (overtimeType && r.overtimeType !== overtimeType) return false;
      return true;
    });
  }, [date, keyword, month, overtimeType, rows]);

  const columns = [
    {
      title: '员工姓名',
      dataIndex: 'userName',
      key: 'userName',
      sorter: (a: OvertimeRow, b: OvertimeRow) => a.userName.localeCompare(b.userName),
    },
    {
      title: '日期',
      dataIndex: 'date',
      key: 'date',
      sorter: (a: OvertimeRow, b: OvertimeRow) => dayjs(a.date).valueOf() - dayjs(b.date).valueOf(),
    },
    {
      title: '开始时间',
      dataIndex: 'startTime',
      key: 'startTime',
    },
    {
      title: '结束时间',
      dataIndex: 'endTime',
      key: 'endTime',
    },
    {
      title: '加班时长(小时)',
      dataIndex: 'totalMinutes',
      key: 'totalMinutes',
      render: (v: number) => toHours(v),
      sorter: (a: OvertimeRow, b: OvertimeRow) => a.totalMinutes - b.totalMinutes,
    },
    {
      title: '加班类型',
      dataIndex: 'overtimeType',
      key: 'overtimeType',
      render: (type: OvertimeRequest['type']) => {
        const map: Record<OvertimeRequest['type'], { color: string; label: string }> = {
          weekday: { color: 'blue', label: '工作日加班' },
          weekend: { color: 'orange', label: '休息日加班' },
          holiday: { color: 'red', label: '节假日加班' },
        };
        const s = map[type];
        return <Tag color={s.color}>{s.label}</Tag>;
      },
    },
    {
      title: '打卡地点',
      dataIndex: 'location',
      key: 'location',
    },
    {
      title: '关联项目',
      dataIndex: 'projectName',
      key: 'projectName',
      render: (v: string) => v || '-',
    },
  ];

  return (
    <div>
      <Title level={4} style={{ marginBottom: 24 }}>加班管理</Title>

      <div style={{ marginBottom: 24 }}>
        <Space wrap size="middle">
          <DatePicker
            picker="month"
            value={month}
            onChange={(v) => setMonth(v || dayjs())}
            style={{ width: 160 }}
            allowClear={false}
          />
          <DatePicker
            value={date}
            onChange={(v) => setDate(v)}
            style={{ width: 160 }}
            placeholder="选择日期"
            disabledDate={(current) => !!current && !current.isSame(month, 'month')}
            allowClear
          />
          <Input
            placeholder="搜索员工"
            style={{ width: 220 }}
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            allowClear
          />
          <Select
            placeholder="加班类型"
            style={{ width: 160 }}
            allowClear
            value={overtimeType}
            onChange={(v) => setOvertimeType(v)}
            options={[
              { label: '工作日加班', value: 'weekday' },
              { label: '休息日加班', value: 'weekend' },
              { label: '节假日加班', value: 'holiday' },
            ]}
          />
        </Space>
      </div>

      <Table
        columns={columns as any}
        dataSource={filteredRows}
        rowKey="id"
        pagination={{ pageSize: 10 }}
      />
    </div>
  );
};

export default OvertimeManagement;
