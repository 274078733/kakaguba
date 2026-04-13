import React from 'react';
import { Button, Card, Col, Input, Modal, Row, Space, Table, Typography, Select, message, Tabs } from 'antd';
import dayjs from 'dayjs';
import { useStore } from '../../store';
import type { LeaveRequest, OvertimeRequest, User } from '../../types';

const { Title, Text } = Typography;

type UserCompSummary = {
  userId: string;
  userName: string;
  department?: string;
  accruedMinutes: number;
  usedMinutes: number;
  pendingMinutes: number;
  availableMinutes: number;
  latestAccruedDate?: string;
};

type SettlementRow = {
  id: string;
  startTime: string;
  endTime: string;
  amount: number;
};

const minutesToDays = (minutes: number) => {
  return Math.round((minutes / 480) * 10) / 10;
};

const minutesToHours = (minutes: number) => {
  return Math.round((minutes / 60) * 10) / 10;
};

const rangeDays = (startDate: string, endDate: string) => {
  const start = dayjs(startDate);
  const end = dayjs(endDate);
  if (!start.isValid() || !end.isValid()) return 0;
  const diff = end.startOf('day').diff(start.startOf('day'), 'day');
  return Math.max(0, diff + 1);
};

const CompensatoryManagement: React.FC = () => {
  const { users, leaveRequests, overtimeRequests } = useStore();
  const [keyword, setKeyword] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState<'has' | 'none' | undefined>(undefined);
  const [detailUserId, setDetailUserId] = React.useState<string | null>(null);

  const expiryMonths = 6;
  const companyExpiryDate = React.useMemo(() => {
    return dayjs().add(expiryMonths, 'month').endOf('month').format('YYYY-MM-DD');
  }, [expiryMonths]);

  const overtimePayAmount = 100;

  const summaryRows = React.useMemo<UserCompSummary[]>(() => {
    const overtimeByUser = new Map<string, OvertimeRequest[]>();
    overtimeRequests.forEach((r) => {
      if (r.status !== 'approved') return;
      const list = overtimeByUser.get(r.userId) || [];
      list.push(r);
      overtimeByUser.set(r.userId, list);
    });

    const leaveByUser = new Map<string, LeaveRequest[]>();
    leaveRequests.forEach((r) => {
      if (r.type !== 'compensatory') return;
      const list = leaveByUser.get(r.userId) || [];
      list.push(r);
      leaveByUser.set(r.userId, list);
    });

    const summaries: UserCompSummary[] = [];

    users.forEach((u) => {
      if (u.role === 'admin') return;
      if (u.status !== 'active') return;

      const ot = overtimeByUser.get(u.id) || [];
      const accruedMinutes = ot.reduce((acc, curr) => acc + curr.totalMinutes, 0);

      const latestAccruedDate = ot.length
        ? ot
            .map((x) => x.date)
            .map((d) => dayjs(d))
            .filter((d) => d.isValid())
            .sort((a, b) => b.valueOf() - a.valueOf())[0]
            ?.format('YYYY-MM-DD')
        : undefined;


      const leaves = leaveByUser.get(u.id) || [];
      const usedMinutes = leaves
        .filter((r) => r.status === 'approved')
        .reduce((acc, curr) => acc + rangeDays(curr.startDate, curr.endDate) * 480, 0);

      const pendingMinutes = leaves
        .filter((r) => r.status === 'pending')
        .reduce((acc, curr) => acc + rangeDays(curr.startDate, curr.endDate) * 480, 0);

      const availableMinutes = Math.max(0, accruedMinutes - usedMinutes);

      summaries.push({
        userId: u.id,
        userName: u.name,
        department: u.department,
        accruedMinutes,
        usedMinutes,
        pendingMinutes,
        availableMinutes,
        latestAccruedDate,
      });
    });

    return summaries;
  }, [leaveRequests, overtimeRequests, users]);

  const filteredRows = React.useMemo(() => {
    const k = keyword.trim();
    return summaryRows.filter((r) => {
      if (k) {
        if (!(r.userName.includes(k) || (r.department || '').includes(k))) return false;
      }
      if (statusFilter) {
        const has = r.availableMinutes > 0;
        if (statusFilter === 'has' && !has) return false;
        if (statusFilter === 'none' && has) return false;
      }
      return true;
    });
  }, [keyword, statusFilter, summaryRows]);

  const exportExcel = () => {
    if (filteredRows.length === 0) {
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

    const headers = ['员工姓名', '状态', '可调休(小时)', '已调休(小时)', '待审批(小时)', '折算金额(元)', '到期时间'];
    const rows = filteredRows.map((r) => {
      const has = r.availableMinutes > 0;
      const money = Math.round(minutesToDays(r.availableMinutes) * overtimePayAmount * 100) / 100;
      return [
        r.userName,
        has ? '有调休' : '无调休',
        minutesToHours(r.availableMinutes),
        minutesToHours(r.usedMinutes),
        minutesToHours(r.pendingMinutes),
        money,
        companyExpiryDate,
      ];
    });

    const xml =
      '<?xml version="1.0" encoding="UTF-8"?>' +
      '<?mso-application progid="Excel.Sheet"?>' +
      '<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet" xmlns:html="http://www.w3.org/TR/REC-html40">' +
      '<Worksheet ss:Name="调休管理">' +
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

    const fileName = `调休管理_${dayjs().format('YYYYMMDD_HHmm')}.xls`;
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

  const currentDetail = React.useMemo(() => {
    if (!detailUserId) return null;
    return summaryRows.find((r) => r.userId === detailUserId) || null;
  }, [detailUserId, summaryRows]);

  const settlementRows = React.useMemo<SettlementRow[]>(() => {
    if (!detailUserId) return [];
    const approved = overtimeRequests.filter((r) => r.userId === detailUserId && r.status === 'approved');
    if (approved.length === 0) return [];

    const byMonth = new Map<string, number>();
    approved.forEach((r) => {
      const m = dayjs(r.date);
      if (!m.isValid()) return;
      const key = m.format('YYYY-MM');
      byMonth.set(key, (byMonth.get(key) || 0) + r.totalMinutes);
    });

    const keys = Array.from(byMonth.keys()).sort((a, b) => dayjs(a).valueOf() - dayjs(b).valueOf());
    const limited = keys.slice(-6);

    return limited.map((k) => {
      const m = dayjs(`${k}-01`);
      const startTime = m.startOf('month').format('YYYY-MM-DD');
      const endTime = m.endOf('month').format('YYYY-MM-DD');
      const minutes = byMonth.get(k) || 0;
      const days = minutesToDays(minutes);
      const amount = Math.round(days * overtimePayAmount * 100) / 100;
      return {
        id: k,
        startTime,
        endTime,
        amount,
      };
    });
  }, [detailUserId, overtimePayAmount, overtimeRequests]);

  const detailCompLeaves = React.useMemo(() => {
    if (!detailUserId) return [];
    return leaveRequests
      .filter((r) => r.userId === detailUserId && r.type === 'compensatory')
      .sort((a, b) => dayjs(b.startDate).valueOf() - dayjs(a.startDate).valueOf());
  }, [detailUserId, leaveRequests]);

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <Title level={4} style={{ margin: 0 }}>调休管理</Title>
      </div>

      <div style={{ marginBottom: 24 }}>
        <Space wrap size="middle">
          <Input
            placeholder="搜索员工/部门"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            style={{ width: 220 }}
            allowClear
          />
          <Select
            placeholder="状态"
            style={{ width: 140 }}
            allowClear
            value={statusFilter}
            onChange={(v) => setStatusFilter(v)}
            options={[
              { label: '有调休', value: 'has' },
              { label: '无调休', value: 'none' },
            ]}
          />
          <Button onClick={exportExcel}>导出EXCEL</Button>
        </Space>
      </div>

      <Table<UserCompSummary>
        rowKey="userId"
        dataSource={filteredRows}
        pagination={{ pageSize: 10 }}
        columns={[
          {
            title: '员工姓名',
            dataIndex: 'userName',
            key: 'userName',
            render: (v: string) => <Text>{v}</Text>,
          },
          {
            title: '状态',
            key: 'status',
            width: 110,
            render: (_: any, r) => {
              const has = r.availableMinutes > 0;
              return <Text>{has ? '有调休' : '无调休'}</Text>;
            },
          },
          {
            title: '可调休(小时)',
            key: 'available',
            render: (_: any, r) => <Text>{minutesToHours(r.availableMinutes)}</Text>,
          },
          {
            title: '已调休(小时)',
            key: 'used',
            render: (_: any, r) => <Text>{minutesToHours(r.usedMinutes)}</Text>,
          },
          {
            title: '待审批(小时)',
            key: 'pending',
            render: (_: any, r) => <Text>{minutesToHours(r.pendingMinutes)}</Text>,
          },
          {
            title: '可折算金额(元)',
            key: 'money',
            render: (_: any, r) => {
              const money = Math.round(minutesToDays(r.availableMinutes) * overtimePayAmount * 100) / 100;
              return <Text>{money}</Text>;
            },
          },
          {
            title: '到期时间',
            key: 'expireDate',
            render: () => <Text>{companyExpiryDate}</Text>,
          },
          {
            title: '操作',
            key: 'action',
            render: (_: any, r) => (
              <Button type="link" size="small" onClick={() => setDetailUserId(r.userId)}>
                详情
              </Button>
            ),
          },
        ]}
      />

      <Modal
        title="调休详情"
        open={!!detailUserId}
        onCancel={() => setDetailUserId(null)}
        footer={[<Button key="close" onClick={() => setDetailUserId(null)}>关闭</Button>]}
        width={920}
      >
        {currentDetail && (
          <div>
            <Tabs
              defaultActiveKey="settlement"
              items={[
                {
                  key: 'settlement',
                  label: '折算明细',
                  children: (
                    <Table<SettlementRow>
                      size="middle"
                      rowKey="id"
                      pagination={false}
                      dataSource={settlementRows}
                      locale={{ emptyText: '暂无折算明细' }}
                      columns={[
                        { title: '开始时间', dataIndex: 'startTime', key: 'startTime', width: 140 },
                        { title: '结束时间', dataIndex: 'endTime', key: 'endTime', width: 140 },
                        {
                          title: '折算金额(元)',
                          dataIndex: 'amount',
                          key: 'amount',
                          render: (v: number) => <Text>{v}</Text>,
                        },
                      ]}
                    />
                  ),
                },
                {
                  key: 'comp',
                  label: '调休明细',
                  children: (
                    <Table<LeaveRequest>
                      size="middle"
                      rowKey="id"
                      pagination={false}
                      dataSource={detailCompLeaves}
                      locale={{ emptyText: '暂无调休明细' }}
                      columns={[
                        { title: '开始时间', dataIndex: 'startDate', key: 'startDate', width: 140 },
                        { title: '结束时间', dataIndex: 'endDate', key: 'endDate', width: 140 },
                        {
                          title: '调休时长(小时)',
                          key: 'duration',
                          render: (_: any, r) => {
                            const hours = rangeDays(r.startDate, r.endDate) * 8;
                            return <Text>{hours}</Text>;
                          },
                        },
                      ]}
                    />
                  ),
                },
              ]}
            />
          </div>
        )}
      </Modal>
    </div>
  );
};

export default CompensatoryManagement;
