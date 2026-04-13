import React from 'react';
import { Button, Input, Modal, Space, Table, Tag, Typography, InputNumber, message } from 'antd';
import dayjs from 'dayjs';
import { useStore } from '../../store';
import type { LeaveRequest, User } from '../../types';

const { Title, Text } = Typography;

const HOURS_PER_DAY = 8;

const rangeDays = (startDate: string, endDate: string) => {
  const start = dayjs(startDate);
  const end = dayjs(endDate);
  if (!start.isValid() || !end.isValid()) return 0;
  const diff = end.startOf('day').diff(start.startOf('day'), 'day');
  return Math.max(0, diff + 1);
};

const leaveTypeLabel = (type: LeaveRequest['type']) => {
  if (type === 'annual') return '年假';
  if (type === 'sick') return '病假';
  if (type === 'personal') return '事假';
  return '调休';
};

const LeaveManagement: React.FC = () => {
  const { users, leaveRequests, setUsers, addOvertimeRequest } = useStore();

  const [keyword, setKeyword] = React.useState('');

  const [historyOpen, setHistoryOpen] = React.useState(false);
  const [historyUser, setHistoryUser] = React.useState<User | null>(null);

  const [convertOpen, setConvertOpen] = React.useState(false);
  const [convertUser, setConvertUser] = React.useState<User | null>(null);
  const [convertHours, setConvertHours] = React.useState<number>(0);

  const [settingOpen, setSettingOpen] = React.useState(false);
  const [settingUser, setSettingUser] = React.useState<User | null>(null);
  const [settingAnnualDays, setSettingAnnualDays] = React.useState<number>(0);

  const approvedByUser = React.useMemo(() => {
    const map = new Map<string, LeaveRequest[]>();
    leaveRequests.forEach((r) => {
      const list = map.get(r.userId) || [];
      list.push(r);
      map.set(r.userId, list);
    });
    return map;
  }, [leaveRequests]);

  const summaryRows = React.useMemo(() => {
    const k = keyword.trim();
    return users
      .filter((u) => u.role !== 'admin')
      .filter((u) => (k ? u.name.includes(k) : true))
      .map((u) => {
        const list = approvedByUser.get(u.id) || [];
        const approved = list.filter((x) => x.status === 'approved');

        const usedAnnual = approved
          .filter((x) => x.type === 'annual')
          .reduce((acc, x) => acc + rangeDays(x.startDate, x.endDate), 0);

        const usedSick = approved
          .filter((x) => x.type === 'sick')
          .reduce((acc, x) => acc + rangeDays(x.startDate, x.endDate), 0);

        const usedPersonal = approved
          .filter((x) => x.type === 'personal')
          .reduce((acc, x) => acc + rangeDays(x.startDate, x.endDate), 0);

        return {
          userId: u.id,
          userName: u.name,
          annualDays: u.annualLeaveDays || 0,
          usedAnnual,
          annualExpireDate: u.annualLeaveExpireDate || '-',
          usedSick,
          usedPersonal,
        };
      });
  }, [approvedByUser, keyword, users]);

  const historyList = React.useMemo(() => {
    if (!historyUser) return [];
    return leaveRequests
      .filter((r) => r.userId === historyUser.id)
      .slice()
      .sort((a, b) => String(b.startDate).localeCompare(String(a.startDate)))
      .map((r) => ({
        ...r,
        days: rangeDays(r.startDate, r.endDate),
      }));
  }, [historyUser, leaveRequests]);

  const handleConvert = () => {
    if (!convertUser) return;
    const maxHours = (convertUser.annualLeaveDays || 0) * HOURS_PER_DAY;
    if (!convertHours || convertHours <= 0) {
      message.warning('请输入转假小时数');
      return;
    }
    if (convertHours > maxHours) {
      message.warning('转假小时数不能超过可转上限');
      return;
    }

    setUsers(
      users.map((u) => {
        if (u.id !== convertUser.id) return u;
        return { ...u, annualLeaveDays: 0 };
      })
    );

    const date = dayjs().format('YYYY-MM-DD');
    const start = dayjs().hour(9).minute(0).second(0);
    const end = start.add(convertHours, 'hour');

    addOvertimeRequest({
      id: `ot_conv_${Date.now()}`,
      userId: convertUser.id,
      userName: convertUser.name,
      date,
      startTime: start.format('HH:mm'),
      endTime: end.format('HH:mm'),
      totalMinutes: Math.round(convertHours * 60),
      type: 'weekday',
      reason: '年假转调休',
      status: 'approved',
    });

    message.success('转假成功');
    setConvertOpen(false);
    setConvertUser(null);
    setConvertHours(0);
  };

  const handleConvertAll = () => {
    const targets = users
      .filter((u) => u.role !== 'admin')
      .filter((u) => u.status === 'active')
      .filter((u) => (u.annualLeaveDays || 0) > 0);

    if (targets.length === 0) {
      message.info('当前没有可转假的员工');
      return;
    }

    Modal.confirm({
      title: '一键转假',
      content: `将把所有可转年假按 1 天 = ${HOURS_PER_DAY} 小时转为调休，并将年假清零。确认执行？`,
      okText: '确认转假',
      cancelText: '取消',
      okButtonProps: { danger: true },
      onOk: () => {
        setUsers(
          users.map((u) => {
            if (u.role === 'admin') return u;
            if (u.status !== 'active') return u;
            if ((u.annualLeaveDays || 0) <= 0) return u;
            return { ...u, annualLeaveDays: 0 };
          })
        );

        const date = dayjs().format('YYYY-MM-DD');
        targets.forEach((u) => {
          const hours = (u.annualLeaveDays || 0) * HOURS_PER_DAY;
          const start = dayjs().hour(9).minute(0).second(0);
          const end = start.add(hours, 'hour');
          addOvertimeRequest({
            id: `ot_conv_${u.id}_${Date.now()}`,
            userId: u.id,
            userName: u.name,
            date,
            startTime: start.format('HH:mm'),
            endTime: end.format('HH:mm'),
            totalMinutes: Math.round(hours * 60),
            type: 'weekday',
            reason: '年假一键转调休',
            status: 'approved',
          });
        });

        message.success('一键转假成功');
      },
    });
  };

  const exportExcel = () => {
    if (summaryRows.length === 0) {
      message.warning('当前没有可导出的数据');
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

    const headers = ['员工姓名', '年假天数', '已请年假', '年假过期日期', '已请病假', '已请事假'];
    const rows = summaryRows.map((r) => [r.userName, r.annualDays, r.usedAnnual, r.annualExpireDate, r.usedSick, r.usedPersonal]);

    const xml =
      '<?xml version="1.0" encoding="UTF-8"?>' +
      '<?mso-application progid="Excel.Sheet"?>' +
      '<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet" xmlns:html="http://www.w3.org/TR/REC-html40">' +
      '<Worksheet ss:Name="请假管理">' +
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

    const fileName = `请假管理_${dayjs().format('YYYYMMDD_HHmm')}.xls`;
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
    { title: '员工姓名', dataIndex: 'userName', key: 'userName', width: 120 },
    { title: '年假天数', dataIndex: 'annualDays', key: 'annualDays', width: 100 },
    { title: '已请年假', dataIndex: 'usedAnnual', key: 'usedAnnual', width: 100 },
    { title: '年假过期日期', dataIndex: 'annualExpireDate', key: 'annualExpireDate', width: 140 },
    { title: '已请病假', dataIndex: 'usedSick', key: 'usedSick', width: 100 },
    { title: '已请事假', dataIndex: 'usedPersonal', key: 'usedPersonal', width: 100 },
    {
      title: '操作',
      key: 'actions',
      width: 140,
      render: (_: any, record: any) => (
        <Space size={8}>
          <Button
            type="link"
            size="small"
            onClick={() => {
              const u = users.find((x) => x.id === record.userId) || null;
              if (!u) return;
              setSettingUser(u);
              setSettingAnnualDays(u.annualLeaveDays || 0);
              setSettingOpen(true);
            }}
          >
            设置
          </Button>
          <Button
            type="link"
            size="small"
            onClick={() => {
              const u = users.find((x) => x.id === record.userId) || null;
              setHistoryUser(u);
              setHistoryOpen(true);
            }}
          >
            详情
          </Button>
          <Button
            type="link"
            size="small"
            danger
            disabled={!record.annualDays}
            onClick={() => {
              const u = users.find((x) => x.id === record.userId) || null;
              if (!u) return;
              setConvertUser(u);
              const max = (u.annualLeaveDays || 0) * HOURS_PER_DAY;
              setConvertHours(max);
              setConvertOpen(true);
            }}
          >
            转假
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Title level={4} style={{ marginBottom: 16 }}>请假管理</Title>

      <div style={{ marginBottom: 16 }}>
        <Space wrap size="middle">
          <Input
            placeholder="搜索员工姓名"
            style={{ width: 240 }}
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            allowClear
          />
          <Button onClick={handleConvertAll}>
            一键转假
          </Button>
          <Button onClick={exportExcel}>导出EXCEL</Button>
        </Space>
      </div>

      <Table columns={columns as any} dataSource={summaryRows} rowKey="userId" pagination={{ pageSize: 10 }} />

      <Modal
        title="请假历史"
        open={historyOpen}
        onCancel={() => {
          setHistoryOpen(false);
          setHistoryUser(null);
        }}
        footer={null}
        width={980}
        destroyOnClose
      >
        <div style={{ marginBottom: 12 }}>
          <Text type="secondary">员工：{historyUser?.name || '-'}</Text>
        </div>
        <Table
          size="small"
          rowKey="id"
          dataSource={historyList}
          pagination={{ pageSize: 8 }}
          columns={[
            {
              title: '类型',
              dataIndex: 'type',
              key: 'type',
              width: 110,
              render: (v: LeaveRequest['type']) => <Tag color="blue">{leaveTypeLabel(v)}</Tag>,
            },
            { title: '开始日期', dataIndex: 'startDate', key: 'startDate', width: 140 },
            { title: '结束日期', dataIndex: 'endDate', key: 'endDate', width: 140 },
            { title: '天数', dataIndex: 'days', key: 'days', width: 90 },
            { title: '原因', dataIndex: 'reason', key: 'reason' },
          ]}
        />
      </Modal>

      <Modal
        title="年假转调休"
        open={convertOpen}
        onCancel={() => {
          setConvertOpen(false);
          setConvertUser(null);
          setConvertHours(0);
        }}
        onOk={handleConvert}
        okText="确认转假"
        cancelText="取消"
        okButtonProps={{ danger: true }}
        width={640}
        destroyOnClose
      >
        <div style={{ marginTop: 8 }}>
          <div style={{ marginBottom: 12, color: '#4B5E71' }}>员工：{convertUser?.name || '-'}</div>
          <div style={{ marginBottom: 8 }}>
            <Text type="secondary">
              年假可转调休假小时数：{((convertUser?.annualLeaveDays || 0) * HOURS_PER_DAY).toFixed(0)} 小时
            </Text>
          </div>
          <div style={{ marginBottom: 8 }}>转假小时数</div>
          <InputNumber
            min={0}
            max={(convertUser?.annualLeaveDays || 0) * HOURS_PER_DAY}
            step={1}
            precision={0}
            style={{ width: '100%' }}
            value={convertHours}
            onChange={(v) => setConvertHours(Number(v || 0))}
          />
          <div style={{ marginTop: 12 }}>
            <Text type="secondary">
              转假后该员工年假天数将清零；调休假增加 = 转假小时数（1 天= {HOURS_PER_DAY} 小时）。
            </Text>
          </div>
        </div>
      </Modal>

      <Modal
        title="设置年假天数"
        open={settingOpen}
        onCancel={() => {
          setSettingOpen(false);
          setSettingUser(null);
          setSettingAnnualDays(0);
        }}
        onOk={() => {
          if (!settingUser) return;
          setUsers(
            users.map((u) => {
              if (u.id !== settingUser.id) return u;
              return { ...u, annualLeaveDays: settingAnnualDays };
            })
          );
          message.success('已更新年假天数');
          setSettingOpen(false);
          setSettingUser(null);
        }}
        okText="保存"
        cancelText="取消"
        width={560}
        destroyOnClose
      >
        <div style={{ marginTop: 8 }}>
          <div style={{ marginBottom: 12, color: '#4B5E71' }}>员工：{settingUser?.name || '-'}</div>
          <div style={{ marginBottom: 8 }}>年假天数</div>
          <InputNumber
            min={0}
            step={1}
            precision={0}
            style={{ width: '100%' }}
            value={settingAnnualDays}
            onChange={(v) => setSettingAnnualDays(Number(v || 0))}
          />
        </div>
      </Modal>
    </div>
  );
};

export default LeaveManagement;
