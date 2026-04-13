import React from 'react';
import { Table, Tag, Typography, Space, Input, DatePicker, Select, Button, message } from 'antd';
import { useStore } from '../../store';
import dayjs, { Dayjs } from 'dayjs';

const { Title } = Typography;

const Records: React.FC = () => {
  const { attendanceRecords, projects, users } = useStore();

  const [keyword, setKeyword] = React.useState('');
  const [month, setMonth] = React.useState<Dayjs>(dayjs());
  const [date, setDate] = React.useState<Dayjs | null>(null);
  const [typeFilter, setTypeFilter] = React.useState<'office' | 'field' | undefined>(undefined);
  const [overtimeFilter, setOvertimeFilter] = React.useState<'yes' | 'no' | undefined>(undefined);
  const [statusFilter, setStatusFilter] = React.useState<'normal' | 'late' | 'early' | 'absent' | undefined>(undefined);
  const [projectFilter, setProjectFilter] = React.useState<string | undefined>(undefined);

  const activeUserIds = React.useMemo(() => {
    return new Set(users.filter((u) => u.status === 'active').map((u) => u.id));
  }, [users]);

  const getDerivedStatus = React.useCallback((record: any) => {
    if (record.type === 'overtime') return record.status;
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

  const filteredRecords = React.useMemo(() => {
    return attendanceRecords.filter((r) => {
      if (!activeUserIds.has(r.userId)) return false;

      if (overtimeFilter === 'yes' && r.type !== 'overtime') return false;
      if (overtimeFilter === 'no' && r.type === 'overtime') return false;

      const baseTime = r.checkInTime || r.checkTime;
      const d = dayjs(baseTime);
      if (!d.isValid()) return false;
      if (!d.isSame(month, 'month')) return false;
      if (date && !d.isSame(date, 'day')) return false;

      if (keyword.trim()) {
        const k = keyword.trim();
        if (!r.userName.includes(k)) return false;
      }

      if (typeFilter && r.type !== typeFilter) return false;
      if (projectFilter && r.projectId !== projectFilter) return false;
      if (statusFilter) {
        const derived = getDerivedStatus(r);
        if (derived !== statusFilter) return false;
      }

      return true;
    });
  }, [activeUserIds, attendanceRecords, date, getDerivedStatus, keyword, month, overtimeFilter, projectFilter, statusFilter, typeFilter]);

  const projectOptions = React.useMemo(() => {
    const used = new Set(attendanceRecords.map((r) => r.projectId).filter(Boolean) as string[]);
    return projects
      .filter((p) => used.has(p.id))
      .map((p) => ({ label: p.name, value: p.id }));
  }, [attendanceRecords, projects]);

  const handleExportExcel = () => {
    if (filteredRecords.length === 0) {
      message.warning('当前条件下没有可导出的数据');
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

    const typeLabel = (type: string) => {
      return type === 'field' ? '外勤' : '办公区';
    };

    const statusLabel = (status: string) => {
      if (status === 'normal') return '正常';
      if (status === 'late') return '迟到';
      if (status === 'early') return '早退';
      if (status === 'absent') return '缺勤';
      return status;
    };

    const headers = ['员工姓名', '日期', '上班时间', '下班时间', '打卡类型', '是否加班', '打卡地点', '关联项目', '状态'];
    const rows = filteredRecords.map((r: any) => {
      const baseTime = r.checkInTime || r.checkTime;
      const date = dayjs(baseTime).format('YYYY-MM-DD');
      const checkIn = (r.checkInTime || r.checkTime) ? dayjs(r.checkInTime || r.checkTime).format('HH:mm') : '-';
      const checkOut = r.checkOutTime ? dayjs(r.checkOutTime).format('HH:mm') : '-';
      const derived = getDerivedStatus(r);
      return [
        r.userName,
        date,
        checkIn,
        checkOut,
        typeLabel(r.type),
        r.type === 'overtime' ? '是' : '否',
        r.location,
        r.projectName || '-',
        statusLabel(derived),
      ];
    });

    const xml =
      '<?xml version="1.0" encoding="UTF-8"?>' +
      '<?mso-application progid="Excel.Sheet"?>' +
      '<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet" xmlns:html="http://www.w3.org/TR/REC-html40">' +
      '<Worksheet ss:Name="打卡记录">' +
      '<Table>' +
      '<Row>' +
      headers.map((h) => `<Cell><Data ss:Type="String">${escapeXml(h)}</Data></Cell>`).join('') +
      '</Row>' +
      rows
        .map((row) => '<Row>' + row.map((c) => `<Cell><Data ss:Type="String">${escapeXml(c)}</Data></Cell>`).join('') + '</Row>')
        .join('') +
      '</Table>' +
      '</Worksheet>' +
      '</Workbook>';

    const fileName = `考勤打卡记录_${month.format('YYYY年MM月')}.xls`;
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

  const columns = [
    {
      title: '员工姓名',
      dataIndex: 'userName',
      key: 'userName',
      sorter: (a: any, b: any) => a.userName.localeCompare(b.userName),
    },
    {
      title: '日期',
      dataIndex: 'checkInTime',
      key: 'date',
      render: (_: any, record: any) => {
        const baseTime = record.checkInTime || record.checkTime;
        return dayjs(baseTime).format('YYYY-MM-DD');
      },
      sorter: (a: any, b: any) => {
        const ta = dayjs(a.checkInTime || a.checkTime).valueOf();
        const tb = dayjs(b.checkInTime || b.checkTime).valueOf();
        return ta - tb;
      },
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (_: any, record: any) => {
        const status = getDerivedStatus(record);
        const map: Record<string, { color: any; label: string }> = {
          normal: { color: 'success', label: '正常' },
          late: { color: 'warning', label: '迟到' },
          early: { color: 'warning', label: '早退' },
          absent: { color: 'error', label: '缺勤' },
        };
        const s = map[status] || { color: 'default', label: status };
        return <Tag color={s.color}>{s.label}</Tag>;
      },
    },
    {
      title: '上班时间',
      dataIndex: 'checkInTime',
      key: 'checkInTime',
      render: (text: string, record: any) => {
        const t = text || record.checkTime;
        const v = t ? dayjs(t).format('HH:mm') : '-';
        const s = getDerivedStatus(record);
        const danger = s === 'late' || s === 'early' || s === 'absent';
        return (
          <span style={{ color: danger ? '#ff4d4f' : '#1A2B3C', fontWeight: 500 }}>
            {v}
          </span>
        );
      },
    },
    {
      title: '下班时间',
      dataIndex: 'checkOutTime',
      key: 'checkOutTime',
      render: (text: string, record: any) => {
        const v = text ? dayjs(text).format('HH:mm') : '-';
        const s = getDerivedStatus(record);
        const danger = s === 'late' || s === 'early' || s === 'absent';
        return (
          <span style={{ color: danger ? '#ff4d4f' : '#1A2B3C', fontWeight: 500 }}>
            {v}
          </span>
        );
      },
    },
    {
      title: '打卡类型',
      dataIndex: 'type',
      key: 'type',
      render: (type: string) => {
        const label = type === 'field' ? '外勤' : '办公区';
        const color = type === 'field' ? 'orange' : 'blue';
        return <Tag color={color}>{label}</Tag>;
      },
    },
    {
      title: '是否加班',
      dataIndex: 'type',
      key: 'isOvertime',
      render: (type: string) => (type === 'overtime' ? <Tag color="purple">是</Tag> : <Tag>否</Tag>),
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
      render: (text: string) => text || '-',
    },
  ];

  return (
    <div>
      <Title level={4} style={{ marginBottom: 24 }}>考勤打卡</Title>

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
            style={{ width: 200 }}
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            allowClear
          />
          <Select
            placeholder="打卡类型"
            style={{ width: 160 }}
            allowClear
            value={typeFilter}
            onChange={(v) => setTypeFilter(v)}
          >
            <Select.Option value="office">办公区</Select.Option>
            <Select.Option value="field">外勤</Select.Option>
          </Select>
          <Select
            placeholder="关联项目"
            style={{ width: 220 }}
            allowClear
            value={projectFilter}
            onChange={(v) => setProjectFilter(v)}
            options={projectOptions}
          />
          <Select
            placeholder="是否加班"
            style={{ width: 140 }}
            allowClear
            value={overtimeFilter}
            onChange={(v) => setOvertimeFilter(v)}
          >
            <Select.Option value="yes">是</Select.Option>
            <Select.Option value="no">否</Select.Option>
          </Select>
          <Select
            placeholder="状态"
            style={{ width: 140 }}
            allowClear
            value={statusFilter}
            onChange={(v) => setStatusFilter(v)}
          >
            <Select.Option value="normal">正常</Select.Option>
            <Select.Option value="late">迟到</Select.Option>
            <Select.Option value="early">早退</Select.Option>
            <Select.Option value="absent">缺勤</Select.Option>
          </Select>
          <Button onClick={handleExportExcel}>导出EXCEL</Button>
        </Space>
      </div>

      <Table
        columns={columns}
        dataSource={filteredRecords}
        rowKey="id"
        pagination={{ pageSize: 10 }}
      />
    </div>
  );
};

export default Records;
