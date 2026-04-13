import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Row, Col, Card, Tag, Typography, Space, Select, Button } from 'antd';
import {
  ProjectOutlined,
  TeamOutlined,
  CalendarOutlined,
  ToolOutlined,
} from '@ant-design/icons';
import { useStore } from '../store';
import dayjs from 'dayjs';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line } from 'react-chartjs-2';

const { Text } = Typography;

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend);

const Home: React.FC = () => {
  const navigate = useNavigate();
  const { projects, attendanceRecords, deviceItems, leaveRequests, overtimeRequests, makeupCardRequests } = useStore();

  const [selectedYear, setSelectedYear] = React.useState(dayjs().year());
  const [selectedMonth, setSelectedMonth] = React.useState(dayjs().month() + 1);

  const inUseEquipmentQuantity = deviceItems.filter((x) => x.status === 'in_use' || x.status === 'borrowed').length;
  const idleEquipmentQuantity = deviceItems.filter((x) => x.status === 'idle').length;
  const maintenanceEquipmentQuantity = deviceItems.filter((x) => x.status === 'maintenance').length;

  const projectActiveCount = projects.filter((p) => p.status === 'active').length;
  const projectPendingCount = projects.filter((p) => p.status === 'pending').length;
  const projectCompletedCount = projects.filter((p) => p.status === 'completed').length;

  const headcount = 30;
  const attendanceDate = React.useMemo(() => {
    if (!attendanceRecords.length) return dayjs().format('YYYY-MM-DD');
    const latest = attendanceRecords
      .map((r) => dayjs(r.checkTime))
      .reduce((a, b) => (a.isAfter(b) ? a : b));
    return latest.format('YYYY-MM-DD');
  }, [attendanceRecords]);

  const officeCheckedUsers = React.useMemo(() => {
    return new Set(
      attendanceRecords
        .filter((r) => r.type === 'office' && dayjs(r.checkTime).format('YYYY-MM-DD') === attendanceDate)
        .map((r) => r.userId)
    );
  }, [attendanceDate, attendanceRecords]);

  const fieldCheckedUsers = React.useMemo(() => {
    return new Set(
      attendanceRecords
        .filter((r) => r.type === 'field' && dayjs(r.checkTime).format('YYYY-MM-DD') === attendanceDate)
        .map((r) => r.userId)
    );
  }, [attendanceDate, attendanceRecords]);

  const allCheckedUsers = React.useMemo(() => {
    return new Set<string>([...officeCheckedUsers, ...fieldCheckedUsers]);
  }, [fieldCheckedUsers, officeCheckedUsers]);

  const todayLateCount = React.useMemo(() => {
    return attendanceRecords.filter(
      (r) => dayjs(r.checkTime).format('YYYY-MM-DD') === attendanceDate && r.status === 'late'
    ).length;
  }, [attendanceDate, attendanceRecords]);

  const todayAbsentCount = Math.max(0, headcount - allCheckedUsers.size);

  const todayLeaveCount = React.useMemo(() => {
    const today = dayjs(attendanceDate);
    return leaveRequests.filter((r) => {
      if (r.type === 'compensatory') return false;
      const start = dayjs(r.startDate);
      const end = dayjs(r.endDate);
      return today.isSame(start, 'day') || today.isSame(end, 'day') || (today.isAfter(start, 'day') && today.isBefore(end, 'day'));
    }).length;
  }, [attendanceDate, leaveRequests]);

  const todayCompensatoryCount = React.useMemo(() => {
    const today = dayjs(attendanceDate);
    return leaveRequests.filter((r) => {
      if (r.type !== 'compensatory') return false;
      const start = dayjs(r.startDate);
      const end = dayjs(r.endDate);
      return today.isSame(start, 'day') || today.isSame(end, 'day') || (today.isAfter(start, 'day') && today.isBefore(end, 'day'));
    }).length;
  }, [attendanceDate, leaveRequests]);

  const todayOvertimeCount = React.useMemo(() => {
    return overtimeRequests.filter((r) => r.date === attendanceDate).length;
  }, [attendanceDate, overtimeRequests]);

  const kpis = [
    {
      title: '今日打卡考勤',
      icon: <TeamOutlined />,
      color: '#10B981',
      items: [
        { label: '总人数', value: `${allCheckedUsers.size}` },
        { label: '内勤', value: `${officeCheckedUsers.size}` },
        { label: '外勤', value: `${fieldCheckedUsers.size}` },
      ],
    },
    {
      title: '项目信息',
      icon: <ProjectOutlined />,
      color: '#007AFF',
      items: [
        { label: '进行中', value: `${projectActiveCount}` },
        { label: '待开始', value: `${projectPendingCount}` },
        { label: '已完结', value: `${projectCompletedCount}` },
      ],
    },
    {
      title: '今日人员状态',
      icon: <CalendarOutlined />,
      color: '#F59E0B',
      items: [
        { label: '迟到缺勤', value: `${todayLateCount}/${todayAbsentCount}` },
        { label: '加班', value: `${todayOvertimeCount}` },
        { label: '请假调休', value: `${todayLeaveCount}/${todayCompensatoryCount}` },
      ],
    },
    {
      title: '设备情况',
      icon: <ToolOutlined />,
      color: '#007AFF',
      items: [
        { label: '闲置中', value: `${idleEquipmentQuantity}` },
        { label: '使用中', value: `${inUseEquipmentQuantity}` },
        { label: '维保中', value: `${maintenanceEquipmentQuantity}` },
      ],
    },
  ];

  const daysInMonth = dayjs(`${selectedYear}-${String(selectedMonth).padStart(2, '0')}-01`).daysInMonth();

  const attendanceSeries = React.useMemo(() => {
    const labels = Array.from({ length: daysInMonth }, (_, i) => String(i + 1));

    const rand = (seed: number) => {
      const x = Math.sin(seed) * 10000;
      return x - Math.floor(x);
    };

    const dailyStats = Array.from({ length: daysInMonth }, (_, i) => {
      const day = i + 1;
      const base = rand(selectedYear * 100 + selectedMonth * 10 + day);
      const wave = (Math.sin((day / daysInMonth) * Math.PI * 2) + 1) / 2;

      const attendanceCount = Math.min(headcount, Math.max(20, Math.round(24 + wave * 4 + base * 2)));
      const fieldCount = Math.min(attendanceCount, Math.max(3, Math.round(6 + base * 5)));
      const officeCount = Math.max(0, attendanceCount - fieldCount);

      const lateCount = Math.min(attendanceCount, Math.max(0, Math.round(base * 3)));
      const earlyLeaveCount = Math.min(
        Math.max(0, attendanceCount - lateCount),
        Math.max(0, Math.round(rand((selectedYear + selectedMonth + day) * 77) * 2))
      );
      const leaveCount = Math.min(headcount - attendanceCount, Math.max(0, Math.round((1 - base) * 2)));
      const compCount = Math.min(headcount - attendanceCount - leaveCount, Math.max(0, Math.round(rand(base * 999) * 1)));
      const overtimeCount = Math.min(attendanceCount, Math.max(0, Math.round(rand((selectedYear + selectedMonth + day) * 131) * 3)));

      const absentCount = Math.max(0, headcount - attendanceCount);

      const toRate = (count: number) => {
        if (headcount <= 0) return 0;
        return Math.round((count / headcount) * 1000) / 10;
      };

      return {
        day,
        allRate: toRate(attendanceCount),
        officeRate: toRate(officeCount),
        fieldRate: toRate(fieldCount),
        attendanceCount,
        absentCount,
        lateCount,
        earlyLeaveCount,
        leaveCount,
        compCount,
        overtimeCount,
      };
    });

    return {
      labels,
      dailyStats,
      allRates: dailyStats.map((d) => d.allRate),
      officeRates: dailyStats.map((d) => d.officeRate),
      fieldRates: dailyStats.map((d) => d.fieldRate),
    };
  }, [daysInMonth, selectedMonth, selectedYear]);

  const yearOptions = React.useMemo(() => {
    const y = dayjs().year();
    return [y - 2, y - 1, y, y + 1].map((v) => ({ label: `${v}年`, value: v }));
  }, []);

  const monthOptions = React.useMemo(() => {
    return Array.from({ length: 12 }, (_, i) => ({ label: `${i + 1}月`, value: i + 1 }));
  }, []);

  const pendingCompensatoryCount = React.useMemo(() => {
    return leaveRequests.filter((r) => r.status === 'pending' && r.type === 'compensatory').length;
  }, [leaveRequests]);

  const pendingLeaveCount = React.useMemo(() => {
    return leaveRequests.filter((r) => r.status === 'pending' && r.type !== 'compensatory').length;
  }, [leaveRequests]);

  const pendingOvertimeCount = React.useMemo(() => {
    return overtimeRequests.filter((r) => r.status === 'pending').length;
  }, [overtimeRequests]);

  const pendingMakeupCardCount = React.useMemo(() => {
    return makeupCardRequests.filter((r) => r.status === 'pending').length;
  }, [makeupCardRequests]);

  const workTodoTotalCount = pendingCompensatoryCount + pendingLeaveCount + pendingOvertimeCount + pendingMakeupCardCount;

  const chartData = React.useMemo(() => {
    return {
      labels: attendanceSeries.labels,
      datasets: [
        {
          label: '全部',
          data: attendanceSeries.allRates,
          borderColor: '#007AFF',
          backgroundColor: 'rgba(0,122,255,0.12)',
          borderWidth: 1,
          tension: 0.35,
          pointRadius: 2,
          pointHoverRadius: 4,
        },
        {
          label: '内勤',
          data: attendanceSeries.officeRates,
          borderColor: '#10B981',
          backgroundColor: 'rgba(16,185,129,0.12)',
          borderWidth: 1,
          tension: 0.35,
          pointRadius: 2,
          pointHoverRadius: 4,
        },
        {
          label: '外勤',
          data: attendanceSeries.fieldRates,
          borderColor: '#F59E0B',
          backgroundColor: 'rgba(245,158,11,0.14)',
          borderWidth: 1,
          tension: 0.35,
          pointRadius: 2,
          pointHoverRadius: 4,
        },
      ],
    };
  }, [attendanceSeries]);

  const chartOptions = React.useMemo(() => {
    return {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'top' as const,
          labels: {
            boxWidth: 12,
            boxHeight: 12,
            color: '#4B5E71',
          },
        },
        tooltip: {
          callbacks: {
            title: (items: any[]) => {
              const idx = items?.[0]?.dataIndex ?? 0;
              const day = (idx + 1);
              return `${selectedYear}年${selectedMonth}月${day}日`;
            },
            label: (ctx: any) => {
              const v = ctx.parsed?.y ?? 0;
              return `${ctx.dataset.label}：${v}%`;
            },
            afterBody: (items: any[]) => {
              const idx = items?.[0]?.dataIndex ?? 0;
              const s = attendanceSeries.dailyStats[idx];
              if (!s) return [];
              return [
                `出勤率：${s.allRate}%`,
                `出勤人数：${s.attendanceCount}/${headcount}`,
                `缺勤人数：${s.absentCount}`,
                `迟到人数：${s.lateCount}`,
                `早退人数：${s.earlyLeaveCount}`,
                `请假人数：${s.leaveCount}`,
                `调休人数：${s.compCount}`,
                `加班人数：${s.overtimeCount}`,
              ];
            },
          },
        },
      },
      scales: {
        y: {
          min: 0,
          max: 100,
          ticks: {
            callback: (value: any) => `${value}%`,
            color: '#4B5E71',
          },
          grid: {
            color: '#F0F0F0',
          },
        },
        x: {
          ticks: {
            color: '#4B5E71',
          },
          grid: {
            color: '#FAFAFA',
          },
        },
      },
    };
  }, [attendanceSeries.dailyStats, headcount, selectedMonth, selectedYear]);

  return (
    <div style={{ padding: '0 0 24px 0' }}>
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        {kpis.map((kpi, index) => (
          <Col xs={24} sm={12} lg={6} key={index}>
            <Card 
              variant="borderless" 
              hoverable 
              style={{ 
                background: '#FFFFFF', 
                border: '1px solid #CBD5E1',
                boxShadow: '0 4px 12px rgba(0,0,0,0.03)',
                minHeight: 132,
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
                  <div
                    style={{
                      width: 36,
                      height: 36,
                      backgroundColor: `${kpi.color}10`,
                      color: kpi.color,
                      borderRadius: 8,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flex: '0 0 auto',
                    }}
                  >
                    {kpi.icon}
                  </div>
                  <div style={{ color: '#1A2B3C', fontSize: 16, fontWeight: 700, lineHeight: '22px' }}>
                    {kpi.title}
                  </div>
                </div>

                <div style={{ marginLeft: 48, display: 'flex', flexWrap: 'wrap', gap: 14 }}>
                  {kpi.items.map((item) => (
                    <div key={item.label} style={{ minWidth: 90 }}>
                      <div style={{ fontSize: 14, color: '#4B5E71', lineHeight: '20px', marginBottom: 6 }}>{item.label}</div>
                      <div style={{ fontSize: 16, color: '#1A2B3C', fontWeight: 700, lineHeight: '24px' }}>{item.value}</div>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          </Col>
        ))}
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={16}>
          <Card 
            title={<span style={{ color: '#1A2B3C' }}>考勤统计</span>} 
            variant="borderless" 
            style={{ 
              background: '#FFFFFF', 
              height: '100%', 
              border: '1px solid #CBD5E1',
              boxShadow: '0 4px 12px rgba(0,0,0,0.03)' 
            }}
            extra={(
              <Space size={8}>
                <Button
                  type="primary"
                  onClick={() =>
                    navigate(
                      `/attendance/statistics/report?month=${selectedYear}-${String(selectedMonth).padStart(2, '0')}`
                    )
                  }
                >
                  统计报表
                </Button>
                <Select
                  style={{ width: 108 }}
                  value={selectedYear}
                  options={yearOptions}
                  onChange={setSelectedYear}
                />
                <Select
                  style={{ width: 92 }}
                  value={selectedMonth}
                  options={monthOptions}
                  onChange={setSelectedMonth}
                />
              </Space>
            )}
          >
            <div style={{ height: 320 }}>
              <Line data={chartData as any} options={chartOptions as any} />
            </div>
            <div style={{ marginTop: 12 }}>
              <Text type="secondary" style={{ fontSize: 12 }}>
                出勤率 = 当日有打卡记录人数 ÷ {headcount} × 100%；全部 = 内勤 + 外勤去重。
              </Text>
            </div>
          </Card>
        </Col>
        <Col xs={24} lg={8}>
          <Card 
            title={<span style={{ color: '#1A2B3C' }}>工作待办</span>} 
            variant="borderless" 
            style={{ 
              background: '#FFFFFF', 
              height: '100%', 
              border: '1px solid #CBD5E1',
              boxShadow: '0 4px 12px rgba(0,0,0,0.03)' 
            }}
            extra={<Text type="secondary">共 {workTodoTotalCount} 条</Text>}
          >
            <Space direction="vertical" size={16} style={{ width: '100%' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #F0F0F0' }}>
                <Text style={{ color: '#1A2B3C' }}>调休申请待审批</Text>
                <Tag color={pendingCompensatoryCount > 0 ? 'warning' : 'default'} style={{ borderRadius: 999, border: 'none', padding: '0 12px', fontSize: 16, fontWeight: 700, lineHeight: '26px', minWidth: 44, textAlign: 'center' }}>
                  {pendingCompensatoryCount}
                </Tag>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #F0F0F0' }}>
                <Text style={{ color: '#1A2B3C' }}>请假申请待审批</Text>
                <Tag color={pendingLeaveCount > 0 ? 'warning' : 'default'} style={{ borderRadius: 999, border: 'none', padding: '0 12px', fontSize: 16, fontWeight: 700, lineHeight: '26px', minWidth: 44, textAlign: 'center' }}>
                  {pendingLeaveCount}
                </Tag>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0' }}>
                <Text style={{ color: '#1A2B3C' }}>加班申请待审批</Text>
                <Tag color={pendingOvertimeCount > 0 ? 'warning' : 'default'} style={{ borderRadius: 999, border: 'none', padding: '0 12px', fontSize: 16, fontWeight: 700, lineHeight: '26px', minWidth: 44, textAlign: 'center' }}>
                  {pendingOvertimeCount}
                </Tag>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0' }}>
                <Text style={{ color: '#1A2B3C' }}>补卡申请待审批</Text>
                <Tag color={pendingMakeupCardCount > 0 ? 'warning' : 'default'} style={{ borderRadius: 999, border: 'none', padding: '0 12px', fontSize: 16, fontWeight: 700, lineHeight: '26px', minWidth: 44, textAlign: 'center' }}>
                  {pendingMakeupCardCount}
                </Tag>
              </div>
            </Space>
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
      </Row>
    </div>
  );
};

export default Home;
