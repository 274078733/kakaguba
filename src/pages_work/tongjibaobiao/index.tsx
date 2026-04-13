import React, { useMemo, useState } from 'react';
import { Card, DatePicker, Select, Tabs } from 'antd';
import dayjs, { Dayjs } from 'dayjs';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../../store';

const StatCard: React.FC<{ title: string; value: number; danger?: boolean; onClick?: () => void }> = ({
  title,
  value,
  danger,
  onClick,
}) => {
  return (
    <div
      style={{
        background: '#fff',
        borderRadius: 12,
        padding: 12,
        border: '1px solid #E6E8EB',
        cursor: onClick ? 'pointer' : 'default',
        position: 'relative',
      }}
      onClick={onClick}
    >
      {onClick ? (
        <div style={{ position: 'absolute', top: 10, right: 10, color: '#A8ADB4', fontSize: 14, lineHeight: 1 }}>
          {'>'}
        </div>
      ) : null}
      <div style={{ fontSize: 12, color: '#646A73' }}>{title}</div>
      <div
        style={{
          fontSize: 18,
          fontWeight: 700,
          marginTop: 6,
          color: danger && value > 0 ? '#FF4D4F' : '#1F2329',
        }}
      >
        {value}
      </div>
    </div>
  );
};

const LineChart: React.FC<{ values: number[]; height?: number; stroke?: string }> = ({ values, height = 120, stroke = '#2B6EF2' }) => {
  const max = Math.max(1, ...values);
  const w = 300;
  const h = height;
  const padX = 8;
  const padY = 10;
  const innerW = w - padX * 2;
  const innerH = h - padY * 2;

  const points = values.map((v, i) => {
    const x = padX + (innerW * (values.length === 1 ? 0 : i / (values.length - 1)));
    const y = padY + innerH - (innerH * v) / max;
    return { x, y, v };
  });

  const d = points
    .map((p, idx) => {
      const cmd = idx === 0 ? 'M' : 'L';
      return `${cmd}${p.x.toFixed(2)} ${p.y.toFixed(2)}`;
    })
    .join(' ');

  return (
    <div style={{ width: '100%', overflow: 'hidden' }}>
      <svg viewBox={`0 0 ${w} ${h}`} width="100%" height={h}>
        <path d={d} fill="none" stroke={stroke} strokeWidth={2} />
        {points.map((p, idx) => (
          <circle key={idx} cx={p.x} cy={p.y} r={2.5} fill={stroke} />
        ))}
      </svg>
    </div>
  );
};

const MultiLineChart: React.FC<{
  series: Array<{ name: string; values: number[]; stroke: string }>;
  height?: number;
}> = ({ series, height = 140 }) => {
  const w = 336;
  const h = height;
  const padX = 10;
  const padTop = 12;
  const padBottom = 22;
  const innerW = w - padX * 2;
  const innerH = h - padTop - padBottom;

  const [visible, setVisible] = React.useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    series.forEach((s) => {
      init[s.name] = true;
    });
    return init;
  });

  React.useEffect(() => {
    setVisible((prev) => {
      const next: Record<string, boolean> = { ...prev };
      series.forEach((s) => {
        if (next[s.name] === undefined) next[s.name] = true;
      });
      Object.keys(next).forEach((k) => {
        if (!series.some((s) => s.name === k)) delete next[k];
      });
      return next;
    });
  }, [series]);

  const activeSeries = series.filter((s) => visible[s.name] !== false);
  const max = Math.max(1, ...activeSeries.flatMap((s) => s.values));

  const buildPath = (values: number[]) => {
    const points = values.map((v, i) => {
      const x = padX + (innerW * (values.length === 1 ? 0 : i / (values.length - 1)));
      const y = padTop + innerH - (innerH * v) / max;
      return { x, y };
    });
    const d = points
      .map((p, idx) => {
        const cmd = idx === 0 ? 'M' : 'L';
        return `${cmd}${p.x.toFixed(2)} ${p.y.toFixed(2)}`;
      })
      .join(' ');
    return { d, points };
  };

  return (
    <div style={{ width: '100%' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 8 }}>
        {series.map((s) => (
          <div
            key={s.name}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              fontSize: 12,
              color: '#646A73',
              cursor: 'pointer',
              opacity: visible[s.name] === false ? 0.5 : 1,
              userSelect: 'none',
            }}
            onClick={() => {
              setVisible((prev) => ({ ...prev, [s.name]: !(prev[s.name] !== false) }));
            }}
            title={visible[s.name] === false ? '点击显示' : '点击隐藏'}
          >
            <span style={{ width: 10, height: 10, borderRadius: 999, background: s.stroke, display: 'inline-block' }} />
            <span style={{ textDecoration: visible[s.name] === false ? 'line-through' : 'none' }}>{s.name}</span>
          </div>
        ))}
      </div>

      <div style={{ width: '100%', overflow: 'hidden' }}>
        <svg viewBox={`0 0 ${w} ${h}`} width="100%" height={h}>
          <line x1={padX} y1={h - padBottom} x2={w - padX} y2={h - padBottom} stroke="#E6E8EB" strokeWidth={1} />

          {(activeSeries[0]?.values || []).length === 12
            ? Array.from({ length: 12 }).map((_, idx) => {
              const x = padX + (innerW * idx) / 11;
              return (
                <g key={idx}>
                  <line x1={x} y1={h - padBottom} x2={x} y2={h - padBottom + 4} stroke="#E6E8EB" strokeWidth={1} />
                  <text x={x} y={h - 6} textAnchor="middle" fontSize={10} fill="#8F959E">
                    {idx + 1}
                  </text>
                </g>
              );
            })
            : null}

          {activeSeries.map((s, sIdx) => {
            const { d, points } = buildPath(s.values);
            return (
              <g key={s.name}>
                <path d={d} fill="none" stroke={s.stroke} strokeWidth={2} />
                {points.map((p, idx) => (
                  <g key={idx}>
                    <circle cx={p.x} cy={p.y} r={2.25} fill={s.stroke} />
                    <text
                      x={p.x}
                      y={Math.max(10, p.y - 8 - sIdx * 10)}
                      textAnchor="middle"
                      fontSize={10}
                      fill={s.stroke}
                    >
                      {s.values[idx]}
                    </text>
                  </g>
                ))}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};

const TongJiBaoBiao: React.FC = () => {
  const navigate = useNavigate();
  const { users, mobileAttendanceRecords, projects, overtimeRequests, leaveRequests, deviceItems, deviceItemEvents } = useStore();
  const [month, setMonth] = useState<Dayjs>(dayjs());
  const [date, setDate] = useState<Dayjs | null>(null);
  const [year, setYear] = useState<number>(dayjs().year());

  const rangeQuery = useMemo(() => {
    const m = month.format('YYYY-MM');
    const d = date ? date.format('YYYY-MM-DD') : '';
    const sp = new URLSearchParams();
    sp.set('month', m);
    if (d) sp.set('date', d);
    return sp.toString();
  }, [date, month]);

  const activeUsers = useMemo(() => users.filter((u) => u.status === 'active' && u.role !== 'admin'), [users]);

  const attendanceStats = useMemo(() => {
    const start = (date || month).startOf(date ? 'day' : 'month');
    const end = (date || month).endOf(date ? 'day' : 'month');
    const recordMap = new Map<string, (typeof mobileAttendanceRecords)[number]>();
    for (const r of mobileAttendanceRecords) {
      if (r.type !== 'office') continue;
      const dateKey = dayjs(r.checkTime).format('YYYY-MM-DD');
      recordMap.set(`${r.userId}_${dateKey}`, r);
    }

    const stats = { normal: 0, late: 0, early: 0, absent: 0, missing: 0, overtime: 0 };
    for (const u of activeUsers) {
      let cur = start;
      while (cur.isBefore(end) || cur.isSame(end, 'day')) {
        const date = cur.format('YYYY-MM-DD');
        const record = recordMap.get(`${u.id}_${date}`);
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
        stats[status] += 1;
        cur = cur.add(1, 'day');
      }
    }

    const isInRange = (d: string) => {
      const x = dayjs(d);
      if (!x.isValid()) return false;
      return (x.isAfter(start) || x.isSame(start, 'day')) && (x.isBefore(end) || x.isSame(end, 'day'));
    };
    stats.overtime = overtimeRequests.filter((r) => isInRange(r.date) && r.status !== 'canceled' && r.status !== 'rejected').length;

    return stats;
  }, [activeUsers, date, mobileAttendanceRecords, month, overtimeRequests]);

  const leaveStats = useMemo(() => {
    const start = (date || month).startOf(date ? 'day' : 'month');
    const end = (date || month).endOf(date ? 'day' : 'month');

    const overlap = (s: string, e: string) => {
      const ss = dayjs(s);
      const ee = dayjs(e);
      if (!ss.isValid() || !ee.isValid()) return false;
      return !(ee.isBefore(start, 'day') || ss.isAfter(end, 'day'));
    };

    const rows = leaveRequests.filter((r) => r.status !== 'canceled' && r.status !== 'rejected' && overlap(r.startDate, r.endDate));
    const out = { compensatory: 0, annual: 0, sick: 0, personal: 0, total: rows.length };
    rows.forEach((r) => {
      out[r.type] += 1;
    });
    return out;
  }, [date, leaveRequests, month]);

  const yearOptions = useMemo(() => {
    const set = new Set<number>();
    set.add(dayjs().year());
    mobileAttendanceRecords.forEach((r) => {
      const y = dayjs(r.checkTime).year();
      if (Number.isFinite(y)) set.add(y);
    });
    overtimeRequests.forEach((r) => {
      const y = dayjs(r.date).year();
      if (Number.isFinite(y)) set.add(y);
    });
    leaveRequests.forEach((r) => {
      const y1 = dayjs(r.startDate).year();
      const y2 = dayjs(r.endDate).year();
      if (Number.isFinite(y1)) set.add(y1);
      if (Number.isFinite(y2)) set.add(y2);
    });
    projects.forEach((p) => {
      const y1 = dayjs(p.startTime).year();
      const y2 = dayjs(p.endTime).year();
      const y3 = p.completionTime ? dayjs(p.completionTime).year() : undefined;
      if (Number.isFinite(y1)) set.add(y1);
      if (Number.isFinite(y2)) set.add(y2);
      if (y3 !== undefined && Number.isFinite(y3)) set.add(y3);
    });
    return Array.from(set)
      .sort((a, b) => b - a)
      .map((y) => ({ label: `${y}年`, value: y }));
  }, [leaveRequests, mobileAttendanceRecords, overtimeRequests, projects]);

  const trendSeries = useMemo(() => {
    const makeMonthRange = (y: number, m: number) => {
      const start = dayjs().year(y).month(m).startOf('month');
      const end = start.endOf('month');
      return { start, end };
    };

    const recordMap = new Map<string, (typeof mobileAttendanceRecords)[number]>();
    for (const r of mobileAttendanceRecords) {
      if (r.type !== 'office') continue;
      const dateKey = dayjs(r.checkTime).format('YYYY-MM-DD');
      recordMap.set(`${r.userId}_${dateKey}`, r);
    }

    const attendanceLate: number[] = [];
    const attendanceEarly: number[] = [];
    const attendanceAbsent: number[] = [];
    const overtimeCounts: number[] = [];
    const leaveComp: number[] = [];
    const leaveAnnual: number[] = [];
    const leaveSick: number[] = [];
    const leavePersonal: number[] = [];
    const projectStarted: number[] = [];
    const projectCompleted: number[] = [];
    const assetIdle: number[] = [];
    const assetInUse: number[] = [];
    const assetMaintenance: number[] = [];
    const assetBorrowed: number[] = [];
    const assetScrapped: number[] = [];

    const eventsByDeviceId = new Map<string, typeof deviceItemEvents>();
    deviceItemEvents.forEach((e) => {
      const list = eventsByDeviceId.get(e.deviceItemId) || [];
      list.push(e);
      eventsByDeviceId.set(e.deviceItemId, list);
    });

    const overlapsRange = (startTime: string, endTime: string | undefined, start: Dayjs, end: Dayjs) => {
      const s = dayjs(startTime);
      const e = endTime ? dayjs(endTime) : undefined;
      if (!s.isValid()) return false;
      if (e && e.isValid()) {
        return !(e.isBefore(start, 'day') || s.isAfter(end, 'day'));
      }
      return !s.isAfter(end, 'day');
    };

    const overlap = (s: string, e: string, start: Dayjs, end: Dayjs) => {
      const ss = dayjs(s);
      const ee = dayjs(e);
      if (!ss.isValid() || !ee.isValid()) return false;
      return !(ee.isBefore(start, 'day') || ss.isAfter(end, 'day'));
    };

    for (let m = 0; m < 12; m += 1) {
      const { start, end } = makeMonthRange(year, m);

      const stats = { late: 0, early: 0, absent: 0 };
      for (const u of activeUsers) {
        let cur = start;
        while (cur.isBefore(end) || cur.isSame(end, 'day')) {
          const dateKey = cur.format('YYYY-MM-DD');
          const record = recordMap.get(`${u.id}_${dateKey}`);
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
          if (status === 'late') stats.late += 1;
          if (status === 'early') stats.early += 1;
          if (status === 'absent') stats.absent += 1;
          cur = cur.add(1, 'day');
        }
      }
      attendanceLate.push(stats.late);
      attendanceEarly.push(stats.early);
      attendanceAbsent.push(stats.absent);

      const isInRange = (d: string) => {
        const x = dayjs(d);
        if (!x.isValid()) return false;
        return (x.isAfter(start) || x.isSame(start, 'day')) && (x.isBefore(end) || x.isSame(end, 'day'));
      };
      overtimeCounts.push(overtimeRequests.filter((r) => isInRange(r.date) && r.status !== 'canceled' && r.status !== 'rejected').length);

      const leaveRows = leaveRequests.filter((r) => r.status !== 'canceled' && r.status !== 'rejected' && overlap(r.startDate, r.endDate, start, end));
      leaveComp.push(leaveRows.filter((r) => r.type === 'compensatory').length);
      leaveAnnual.push(leaveRows.filter((r) => r.type === 'annual').length);
      leaveSick.push(leaveRows.filter((r) => r.type === 'sick').length);
      leavePersonal.push(leaveRows.filter((r) => r.type === 'personal').length);

      projectStarted.push(projects.filter((p) => dayjs(p.startTime).year() === year && dayjs(p.startTime).month() === m).length);
      projectCompleted.push(
        projects.filter((p) => {
          if (!p.completionTime) return false;
          const t = dayjs(p.completionTime);
          return t.year() === year && t.month() === m;
        }).length
      );

      let idle = 0;
      let inUse = 0;
      let maintenance = 0;
      let borrowed = 0;
      let scrapped = 0;

      deviceItems.forEach((d) => {
        const scrappedAt = d.scrappedTime ? dayjs(d.scrappedTime) : undefined;
        if (scrappedAt && scrappedAt.isValid() && (scrappedAt.isBefore(end, 'day') || scrappedAt.isSame(end, 'day'))) {
          scrapped += 1;
          return;
        }

        const evs = eventsByDeviceId.get(d.id) || [];
        const hasBorrowed = evs.some((e) => e.type === 'borrowed' && overlapsRange(e.startTime, e.endTime, start, end));
        const hasMaintenance = evs.some((e) => e.type === 'maintenance' && overlapsRange(e.startTime, e.endTime, start, end));
        const hasInUse = evs.some((e) => e.type === 'in_use' && overlapsRange(e.startTime, e.endTime, start, end));

        if (hasBorrowed) borrowed += 1;
        else if (hasMaintenance) maintenance += 1;
        else if (hasInUse) inUse += 1;
        else idle += 1;
      });

      assetIdle.push(idle);
      assetInUse.push(inUse);
      assetMaintenance.push(maintenance);
      assetBorrowed.push(borrowed);
      assetScrapped.push(scrapped);
    }

    return {
      attendanceLate,
      attendanceEarly,
      attendanceAbsent,
      overtimeCounts,
      leaveComp,
      leaveAnnual,
      leaveSick,
      leavePersonal,
      projectStarted,
      projectCompleted,
      assetIdle,
      assetInUse,
      assetMaintenance,
      assetBorrowed,
      assetScrapped,
    };
  }, [activeUsers, deviceItemEvents, deviceItems, leaveRequests, mobileAttendanceRecords, overtimeRequests, projects, year]);

  const projectStatusColor: Record<string, string> = {
    pending: 'default',
    active: 'processing',
    completed: 'success',
    cancelled: 'error',
  };

  const projectStatusText: Record<string, string> = {
    pending: '待开始',
    active: '进行中',
    completed: '已完成',
    cancelled: '已取消',
  };

  const projectRows = useMemo(() => {
    return projects
      .slice()
      .sort((a, b) => {
        if (a.status !== b.status) return String(a.status).localeCompare(String(b.status));
        return a.startTime.localeCompare(b.startTime);
      });
  }, [projects]);

  const projectStats = useMemo(() => {
    const r = { active: 0, completed: 0 };
    projectRows.forEach((p) => {
      if (p.status === 'active') r.active += 1;
      if (p.status === 'completed') r.completed += 1;
    });
    return r;
  }, [projectRows]);

  const deviceStats = useMemo(() => {
    const out = { idle: 0, in_use: 0, maintenance: 0, borrowed: 0, scrapped: 0, total: deviceItems.length };
    deviceItems.forEach((d) => {
      if (d.status === 'idle') out.idle += 1;
      else if (d.status === 'in_use') out.in_use += 1;
      else if (d.status === 'maintenance') out.maintenance += 1;
      else if (d.status === 'borrowed') out.borrowed += 1;
      else if (d.status === 'scrapped') out.scrapped += 1;
    });
    return out;
  }, [deviceItems]);

  return (
    <div style={{ backgroundColor: '#F6F7FB', minHeight: '100%', padding: 16 }}>
      <Card bordered={false} style={{ borderRadius: 12 }} styles={{ body: { padding: 0 } }}>
        <Tabs
          tabBarStyle={{ padding: '0 16px', marginBottom: 0 }}
          items={[
            {
              key: 'month',
              label: '月份统计',
              children: (
                <div style={{ padding: 16 }}>
                  <div style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
                    <DatePicker
                      picker="month"
                      value={month}
                      onChange={(v) => {
                        if (v) setMonth(v);
                        setDate(null);
                      }}
                      style={{ flex: 1 }}
                      allowClear={false}
                    />
                    <DatePicker
                      value={date}
                      onChange={(v) => setDate(v)}
                      style={{ flex: 1 }}
                      placeholder="选择日期（可选）"
                    />
                  </div>

                  <Card bordered={false} style={{ borderRadius: 12, marginBottom: 12 }} styles={{ body: { padding: 16 } }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center' }}>
                      <div style={{ fontSize: 14, fontWeight: 600, color: '#1F2329' }}>考勤报表</div>
                      <div style={{ fontSize: 12, color: '#646A73' }}>单位：人次</div>
                    </div>
                    <div style={{ marginTop: 10, display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
                      <StatCard title="正常" value={attendanceStats.normal} />
                      <StatCard
                        title="迟到"
                        value={attendanceStats.late}
                        danger
                        onClick={attendanceStats.late > 0 ? () => navigate(`/mobile/tongjibaobiao/attendance-detail?type=late&${rangeQuery}`) : undefined}
                      />
                      <StatCard
                        title="早退"
                        value={attendanceStats.early}
                        danger
                        onClick={attendanceStats.early > 0 ? () => navigate(`/mobile/tongjibaobiao/attendance-detail?type=early&${rangeQuery}`) : undefined}
                      />
                      <StatCard
                        title="缺勤"
                        value={attendanceStats.absent}
                        danger
                        onClick={attendanceStats.absent > 0 ? () => navigate(`/mobile/tongjibaobiao/attendance-detail?type=absent&${rangeQuery}`) : undefined}
                      />
                      <StatCard
                        title="加班人次"
                        value={attendanceStats.overtime}
                        danger
                        onClick={attendanceStats.overtime > 0 ? () => navigate(`/mobile/tongjibaobiao/attendance-detail?type=overtime&${rangeQuery}`) : undefined}
                      />
                    </div>
                  </Card>

                  <Card bordered={false} style={{ borderRadius: 12, marginBottom: 12 }} styles={{ body: { padding: 16 } }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center' }}>
                      <div style={{ fontSize: 14, fontWeight: 600, color: '#1F2329' }}>请假报表</div>
                      <div style={{ fontSize: 12, color: '#646A73' }}>单位：人次</div>
                    </div>
                    <div style={{ marginTop: 10, display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
                      <StatCard
                        title="调休"
                        value={leaveStats.compensatory}
                        danger
                        onClick={
                          leaveStats.compensatory > 0
                            ? () => navigate(`/mobile/tongjibaobiao/leave-detail?type=compensatory&${rangeQuery}`)
                            : undefined
                        }
                      />
                      <StatCard
                        title="年假"
                        value={leaveStats.annual}
                        danger
                        onClick={leaveStats.annual > 0 ? () => navigate(`/mobile/tongjibaobiao/leave-detail?type=annual&${rangeQuery}`) : undefined}
                      />
                      <StatCard
                        title="病假"
                        value={leaveStats.sick}
                        danger
                        onClick={leaveStats.sick > 0 ? () => navigate(`/mobile/tongjibaobiao/leave-detail?type=sick&${rangeQuery}`) : undefined}
                      />
                      <StatCard
                        title="事假"
                        value={leaveStats.personal}
                        danger
                        onClick={
                          leaveStats.personal > 0 ? () => navigate(`/mobile/tongjibaobiao/leave-detail?type=personal&${rangeQuery}`) : undefined
                        }
                      />
                    </div>
                  </Card>

                  <Card bordered={false} style={{ borderRadius: 12, marginBottom: 12 }} styles={{ body: { padding: 0 } }}>
                    <div style={{ padding: '14px 16px', fontSize: 14, fontWeight: 600, color: '#1F2329' }}>项目报表</div>
                    <div style={{ padding: '0 16px 16px 16px' }}>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
                        <StatCard
                          title="进行中"
                          value={projectStats.active}
                          onClick={() => navigate('/mobile/tongjibaobiao/projects?status=active')}
                        />
                        <StatCard
                          title="已完成"
                          value={projectStats.completed}
                          onClick={() => navigate('/mobile/tongjibaobiao/projects?status=completed')}
                        />
                      </div>
                    </div>
                  </Card>

                  <Card bordered={false} style={{ borderRadius: 12 }} styles={{ body: { padding: 16 } }}>
                    <div style={{ fontSize: 14, fontWeight: 600, color: '#1F2329' }}>资产盘点报表</div>
                    <div style={{ marginTop: 10, display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
                      <StatCard title="闲置" value={deviceStats.idle} />
                      <StatCard title="使用中" value={deviceStats.in_use} />
                      <StatCard
                        title="维护中"
                        value={deviceStats.maintenance}
                        danger
                        onClick={
                          deviceStats.maintenance > 0
                            ? () => navigate(`/mobile/tongjibaobiao/asset-detail?status=maintenance&${rangeQuery}`)
                            : undefined
                        }
                      />
                      <StatCard
                        title="外借"
                        value={deviceStats.borrowed}
                        danger
                        onClick={
                          deviceStats.borrowed > 0 ? () => navigate(`/mobile/tongjibaobiao/asset-detail?status=borrowed&${rangeQuery}`) : undefined
                        }
                      />
                      <StatCard
                        title="报废"
                        value={deviceStats.scrapped}
                        danger
                        onClick={
                          deviceStats.scrapped > 0 ? () => navigate(`/mobile/tongjibaobiao/asset-detail?status=scrapped&${rangeQuery}`) : undefined
                        }
                      />
                    </div>
                  </Card>
                </div>
              ),
            },
            {
              key: 'trend',
              label: '走势统计',
              children: (
                <div style={{ padding: 16 }}>
                  <div style={{ marginBottom: 12 }}>
                    <Select value={year} options={yearOptions} onChange={(v) => setYear(v)} style={{ width: '100%' }} />
                  </div>

                  <Card bordered={false} style={{ borderRadius: 12, marginBottom: 12 }} styles={{ body: { padding: 16 } }}>
                    <div style={{ fontSize: 14, fontWeight: 600, color: '#1F2329' }}>考勤走势（单位：人次）</div>
                    <div style={{ marginTop: 10 }}>
                      <MultiLineChart
                        series={[
                          { name: '迟到', values: trendSeries.attendanceLate, stroke: '#FAAD14' },
                          { name: '早退', values: trendSeries.attendanceEarly, stroke: '#FAAD14' },
                          { name: '缺勤', values: trendSeries.attendanceAbsent, stroke: '#FF4D4F' },
                          { name: '加班', values: trendSeries.overtimeCounts, stroke: '#20B26B' },
                        ]}
                      />
                    </div>
                  </Card>

                  <Card bordered={false} style={{ borderRadius: 12, marginBottom: 12 }} styles={{ body: { padding: 16 } }}>
                    <div style={{ fontSize: 14, fontWeight: 600, color: '#1F2329' }}>请假走势（单位：人次）</div>
                    <div style={{ marginTop: 10 }}>
                      <MultiLineChart
                        series={[
                          { name: '调休', values: trendSeries.leaveComp, stroke: '#2B6EF2' },
                          { name: '年假', values: trendSeries.leaveAnnual, stroke: '#2B6EF2' },
                          { name: '病假', values: trendSeries.leaveSick, stroke: '#2B6EF2' },
                          { name: '事假', values: trendSeries.leavePersonal, stroke: '#2B6EF2' },
                        ]}
                      />
                    </div>
                  </Card>

                  <Card bordered={false} style={{ borderRadius: 12, marginBottom: 12 }} styles={{ body: { padding: 16 } }}>
                    <div style={{ fontSize: 14, fontWeight: 600, color: '#1F2329' }}>项目走势（单位：个）</div>
                    <div style={{ marginTop: 10 }}>
                      <MultiLineChart
                        series={[
                          { name: '进行中', values: trendSeries.projectStarted, stroke: '#722ED1' },
                          { name: '已完成', values: trendSeries.projectCompleted, stroke: '#722ED1' },
                        ]}
                      />
                    </div>
                  </Card>

                  <Card bordered={false} style={{ borderRadius: 12 }} styles={{ body: { padding: 16 } }}>
                    <div style={{ fontSize: 14, fontWeight: 600, color: '#1F2329' }}>资产走势（单位：台）</div>
                    <div style={{ marginTop: 10 }}>
                      <MultiLineChart
                        series={[
                          { name: '闲置', values: trendSeries.assetIdle, stroke: '#2B6EF2' },
                          { name: '使用中', values: trendSeries.assetInUse, stroke: '#E5493A' },
                          { name: '维护中', values: trendSeries.assetMaintenance, stroke: '#FAAD14' },
                          { name: '外借', values: trendSeries.assetBorrowed, stroke: '#722ED1' },
                          { name: '报废', values: trendSeries.assetScrapped, stroke: '#FF4D4F' },
                        ]}
                      />
                    </div>
                  </Card>
                </div>
              ),
            },
          ]}
        />
      </Card>
    </div>
  );
};

export default TongJiBaoBiao;
