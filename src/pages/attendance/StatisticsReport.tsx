import React from 'react';
import { Button, Card, DatePicker, Space, Table, Typography, message } from 'antd';
import dayjs, { Dayjs } from 'dayjs';
import { useLocation, useNavigate } from 'react-router-dom';
import { useStore } from '../../store';

type StatRow = {
  userId: string;
  userName: string;
  lateCount: number;
  earlyCount: number;
  absentCount: number;
  leaveCount: number;
  compoffCount: number;
  overtimeCount: number;
};

type Summary = Omit<StatRow, 'userId' | 'userName'>;

const { Title } = Typography;

const AttendanceStatisticsReport: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { attendanceRecords, leaveRequests, users } = useStore();

  const initialMonth = React.useMemo(() => {
    const params = new URLSearchParams(location.search);
    const monthParam = params.get('month');
    if (monthParam) {
      const parsed = dayjs(`${monthParam}-01`);
      if (parsed.isValid()) return parsed;
    }
    return dayjs();
  }, [location.search]);

  const [month, setMonth] = React.useState<Dayjs>(initialMonth);

  React.useEffect(() => {
    const next = `?month=${month.format('YYYY-MM')}`;
    if (location.search !== next) {
      navigate({ pathname: location.pathname, search: next }, { replace: true });
    }
  }, [location.pathname, location.search, month, navigate]);

  const activeUsers = React.useMemo(() => users.filter((u) => u.status === 'active'), [users]);

  const getDerivedStatus = React.useCallback((record: any) => {
    const base = record.checkInTime || record.checkTime;
    const checkIn = dayjs(base);
    if (checkIn.isValid()) {
      const absentCutoff = checkIn.startOf('day').hour(9).minute(30).second(0);
      const lateCutoff = checkIn.startOf('day').hour(9).minute(10).second(0);
      if (checkIn.isAfter(absentCutoff)) return 'absent';
      if (checkIn.isAfter(lateCutoff)) return 'late';
    }

    const checkOut = record.checkOutTime ? dayjs(record.checkOutTime) : null;
    if (checkOut?.isValid()) {
      const earlyCutoff = checkOut.startOf('day').hour(18).minute(0).second(0);
      if (checkOut.isBefore(earlyCutoff)) return 'early';
    }

    return record.status;
  }, []);

  const { rows, summary } = React.useMemo(() => {
    const monthStart = month.startOf('month');
    const monthEnd = month.endOf('month');

    const statsByUserId = new Map<string, Summary>();
    for (const u of activeUsers) {
      statsByUserId.set(u.id, {
        lateCount: 0,
        earlyCount: 0,
        absentCount: 0,
        leaveCount: 0,
        compoffCount: 0,
        overtimeCount: 0,
      });
    }

    for (const r of attendanceRecords) {
      const baseTime = r.checkInTime || r.checkTime;
      const t = dayjs(baseTime);
      if (!t.isValid()) continue;
      if (t.isBefore(monthStart) || t.isAfter(monthEnd)) continue;

      const target = statsByUserId.get(r.userId);
      if (!target) continue;

      if (r.type === 'overtime') {
        target.overtimeCount += 1;
        continue;
      }

      if (r.type !== 'office' && r.type !== 'field') continue;

      const s = getDerivedStatus(r);
      if (s === 'late') target.lateCount += 1;
      else if (s === 'early') target.earlyCount += 1;
      else if (s === 'absent') target.absentCount += 1;
    }

    const inScopeLeave = leaveRequests.filter((x) => x.status !== 'rejected' && x.status !== 'canceled');
    for (const r of inScopeLeave) {
      const start = dayjs(r.startDate);
      if (!start.isValid()) continue;
      if (!start.isSame(month, 'month')) continue;

      const target = statsByUserId.get(r.userId);
      if (!target) continue;
      if (r.type === 'compensatory') target.compoffCount += 1;
      else target.leaveCount += 1;
    }

    const rows: StatRow[] = activeUsers
      .map((u) => ({
        userId: u.id,
        userName: u.name,
        ...(statsByUserId.get(u.id) || {
          lateCount: 0,
          earlyCount: 0,
          absentCount: 0,
          leaveCount: 0,
          compoffCount: 0,
          overtimeCount: 0,
        }),
      }))
      .sort((a, b) => a.userName.localeCompare(b.userName));

    const summary = rows.reduce<Summary>(
      (acc, r) => ({
        lateCount: acc.lateCount + r.lateCount,
        earlyCount: acc.earlyCount + r.earlyCount,
        absentCount: acc.absentCount + r.absentCount,
        leaveCount: acc.leaveCount + r.leaveCount,
        compoffCount: acc.compoffCount + r.compoffCount,
        overtimeCount: acc.overtimeCount + r.overtimeCount,
      }),
      { lateCount: 0, earlyCount: 0, absentCount: 0, leaveCount: 0, compoffCount: 0, overtimeCount: 0 }
    );

    return { rows, summary };
  }, [activeUsers, attendanceRecords, getDerivedStatus, leaveRequests, month]);

  const exportExcel = () => {
    if (!rows.length) {
      message.warning('当前月份没有可导出的数据');
      return;
    }

    const escapeXml = (v: any) => {
      return String(v ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&apos;');
    };

    const monthLabel = month.format('YYYY-MM');
    const titleRows: any[][] = [
      ['考勤统计报表', monthLabel],
      [],
      ['指标', '人次'],
      ['迟到人次', summary.lateCount],
      ['早退人次', summary.earlyCount],
      ['缺勤人次', summary.absentCount],
      ['请假人次', summary.leaveCount],
      ['调休人次', summary.compoffCount],
      ['加班人次', summary.overtimeCount],
      [],
    ];

    const headers = ['员工姓名', '迟到次数', '早退次数', '缺勤次数', '请假次数', '调休次数', '加班次数'];
    const dataRows = rows.map((r) => [
      r.userName,
      r.lateCount,
      r.earlyCount,
      r.absentCount,
      r.leaveCount,
      r.compoffCount,
      r.overtimeCount,
    ]);

    const allRows = [...titleRows, headers, ...dataRows];

    const xml =
      '<?xml version="1.0" encoding="UTF-8"?>' +
      '<?mso-application progid="Excel.Sheet"?>' +
      '<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet" xmlns:html="http://www.w3.org/TR/REC-html40">' +
      '<Worksheet ss:Name="统计报表">' +
      '<Table>' +
      allRows
        .map((row) =>
          '<Row>' +
          row.map((c) => `<Cell><Data ss:Type="String">${escapeXml(c)}</Data></Cell>`).join('') +
          '</Row>'
        )
        .join('') +
      '</Table>' +
      '</Worksheet>' +
      '</Workbook>';

    const fileName = `考勤统计_统计报表_${monthLabel}.xls`;
    const blob = new Blob([xml], { type: 'application/vnd.ms-excel;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    message.success('导出成功');
  };

  const kpis = [
    { label: '迟到人次', value: summary.lateCount, color: '#FA8C16', bg: '#FFF7E6', border: '#FFD591' },
    { label: '早退人次', value: summary.earlyCount, color: '#FA8C16', bg: '#FFF7E6', border: '#FFD591' },
    { label: '缺勤人次', value: summary.absentCount, color: '#FF4D4F', bg: '#FFF1F0', border: '#FFA39E' },
    { label: '请假人次', value: summary.leaveCount, color: '#1677FF', bg: '#E6F4FF', border: '#91CAFF' },
    { label: '调休人次', value: summary.compoffCount, color: '#13C2C2', bg: '#E6FFFB', border: '#87E8DE' },
    { label: '加班人次', value: summary.overtimeCount, color: '#722ED1', bg: '#F9F0FF', border: '#D3ADF7' },
  ];

  const columns = [
    {
      title: '员工姓名',
      dataIndex: 'userName',
      key: 'userName',
      fixed: 'left' as const,
      width: 140,
      sorter: (a: StatRow, b: StatRow) => a.userName.localeCompare(b.userName),
    },
    {
      title: '迟到次数',
      dataIndex: 'lateCount',
      key: 'lateCount',
      sorter: (a: StatRow, b: StatRow) => a.lateCount - b.lateCount,
    },
    {
      title: '早退次数',
      dataIndex: 'earlyCount',
      key: 'earlyCount',
      sorter: (a: StatRow, b: StatRow) => a.earlyCount - b.earlyCount,
    },
    {
      title: '缺勤次数',
      dataIndex: 'absentCount',
      key: 'absentCount',
      sorter: (a: StatRow, b: StatRow) => a.absentCount - b.absentCount,
    },
    {
      title: '请假次数',
      dataIndex: 'leaveCount',
      key: 'leaveCount',
      sorter: (a: StatRow, b: StatRow) => a.leaveCount - b.leaveCount,
    },
    {
      title: '调休次数',
      dataIndex: 'compoffCount',
      key: 'compoffCount',
      sorter: (a: StatRow, b: StatRow) => a.compoffCount - b.compoffCount,
    },
    {
      title: '加班次数',
      dataIndex: 'overtimeCount',
      key: 'overtimeCount',
      sorter: (a: StatRow, b: StatRow) => a.overtimeCount - b.overtimeCount,
    },
  ];

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 16 }}>
        <Title level={4} style={{ margin: 0 }}>
          统计报表
        </Title>

        <Space size={10} style={{ flex: '0 0 auto' }}>
          <DatePicker
            picker="month"
            value={month}
            allowClear={false}
            onChange={(v) => {
              if (v) setMonth(v);
            }}
          />
          <Button onClick={exportExcel}>导出EXCEL</Button>
        </Space>
      </div>

      <div style={{ display: 'flex', gap: 12, marginBottom: 16, overflowX: 'auto', paddingBottom: 2 }}>
        {kpis.map((k) => (
          <Card
            key={k.label}
            variant="borderless"
            style={{
              border: `1px solid ${k.border}`,
              background: k.bg,
              boxShadow: '0 4px 12px rgba(0,0,0,0.03)',
              flex: '1 0 160px',
              minWidth: 160,
            }}
            styles={{ body: { padding: 14 } }}
          >
            <div style={{ fontSize: 12, color: '#4B5E71', marginBottom: 8 }}>{k.label}</div>
            <div style={{ fontSize: 22, fontWeight: 800, color: k.color, lineHeight: '28px' }}>{k.value}</div>
          </Card>
        ))}
      </div>

      <Card
        title={<span style={{ color: '#1A2B3C' }}>员工明细（{month.format('YYYY-MM')}）</span>}
        variant="borderless"
        style={{ border: '1px solid #CBD5E1', boxShadow: '0 4px 12px rgba(0,0,0,0.03)' }}
      >
        <Table
          columns={columns as any}
          dataSource={rows}
          rowKey="userId"
          pagination={{ pageSize: 10 }}
          scroll={{ x: 860 }}
        />
      </Card>
    </div>
  );
};

export default AttendanceStatisticsReport;
