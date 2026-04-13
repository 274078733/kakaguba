import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Badge, Button, Card, List } from 'antd';
import { Bell, Boxes, CalendarClock, Clock, Clock4, Fingerprint, FolderKanban, Plane } from 'lucide-react';
import dayjs from 'dayjs';
import { useStore } from '../../store';

const Workbench: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser, leaveRequests, makeupCardRequests, mobileAttendanceRecords, notices, noticeReadIds, overtimeRequests, projectWorkTasks } = useStore();

  const todayKey = dayjs().format('YYYY-MM-DD');

  const todayOffice = useMemo(() => {
    return mobileAttendanceRecords
      .filter((r) => r.userId === currentUser.id && r.type === 'office' && r.checkTime.startsWith(todayKey))
      .sort((a, b) => (a.checkTime > b.checkTime ? -1 : 1))[0];
  }, [currentUser.id, mobileAttendanceRecords, todayKey]);

  const publishedNotices = useMemo(() => {
    return notices.filter((n) => n.status === 'published').slice(0, 3);
  }, [notices]);

  const applyItems = useMemo(() => {
    const mineLeave = leaveRequests.filter((r) => r.userId === currentUser.id && r.type !== 'compensatory');
    const mineCompOff = leaveRequests.filter((r) => r.userId === currentUser.id && r.type === 'compensatory');
    const mineMakeup = makeupCardRequests.filter((r) => r.userId === currentUser.id);
    const mineOvertime = overtimeRequests.filter((r) => r.userId === currentUser.id);

    const isPending = (s: string) => s === 'pending' || s === 'processing';

    return [
      {
        key: 'compoff',
        title: '调休',
        icon: <CalendarClock size={22} color="#2B6EF2" />,
        to: '/mobile/request/compoff',
        pendingCount: mineCompOff.filter((r) => isPending(r.status)).length,
      },
      {
        key: 'leave',
        title: '请假',
        icon: <Plane size={22} color="#20B26B" />,
        to: '/mobile/request/leave',
        pendingCount: mineLeave.filter((r) => isPending(r.status)).length,
      },
      {
        key: 'overtime',
        title: '加班',
        icon: <Clock4 size={22} color="#F5A623" />,
        to: '/mobile/request/overtime',
        pendingCount: mineOvertime.filter((r) => isPending(r.status)).length,
      },
      {
        key: 'makeup',
        title: '补卡',
        icon: <Fingerprint size={22} color="#E5493A" />,
        to: '/mobile/request/makeup',
        pendingCount: mineMakeup.filter((r) => isPending(r.status)).length,
      },
    ];
  }, [currentUser.id, leaveRequests, makeupCardRequests, overtimeRequests]);

  const pendingApprovalCount = useMemo(() => {
    const isPending = (s: string) => s === 'pending' || s === 'processing';
    const otherLeave = leaveRequests.filter((r) => r.userId !== currentUser.id && isPending(r.status)).length;
    const otherMakeup = makeupCardRequests.filter((r) => r.userId !== currentUser.id && isPending(r.status)).length;
    const otherOvertime = overtimeRequests.filter((r) => r.userId !== currentUser.id && isPending(r.status)).length;
    return otherLeave + otherMakeup + otherOvertime;
  }, [currentUser.id, leaveRequests, makeupCardRequests, overtimeRequests]);

  const checkInText = todayOffice?.checkInTime ? dayjs(todayOffice.checkInTime).format('HH:mm') : '未打卡';
  const checkOutText = '未打卡';
  const checkInIsNone = checkInText === '未打卡';
  const checkOutIsNone = checkOutText === '未打卡';

  const officePunchTo = '/mobile/attendance/punch?mode=office';
  const fieldPunchTo = '/mobile/attendance/punch?mode=field';

  const myTodoTaskCount = useMemo(() => {
    return projectWorkTasks.filter((t) => t.assigneeUserId === currentUser.id && t.status !== 'done').length;
  }, [currentUser.id, projectWorkTasks]);

  return (
    <div style={{ backgroundColor: '#F6F7FB', minHeight: '100%', padding: 16 }}>
      <Card
        bordered={false}
        style={{ borderRadius: 12, marginBottom: 12 }}
        styles={{ body: { padding: 16 } }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
          <div>
            <div style={{ fontSize: 18, fontWeight: 600, color: '#1F2329' }}>你好，{currentUser.name}</div>
            <div style={{ fontSize: 13, color: '#646A73', marginTop: 6 }}>{dayjs().format('YYYY年MM月DD日 dddd')}</div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 12, marginTop: 16 }}>
          <div style={{ flex: 1, background: '#F6F8FF', borderRadius: 12, padding: '10px 12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <div style={{ fontSize: 12, color: '#646A73' }}>上班</div>
              <div
                style={{
                  fontSize: checkInIsNone ? 14 : 16,
                  fontWeight: 600,
                  color: checkInIsNone ? '#FF4D4F' : '#1F2329',
                }}
              >
                {checkInText}
              </div>
            </div>
          </div>
          <div style={{ flex: 1, background: '#F6F8FF', borderRadius: 12, padding: '10px 12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <div style={{ fontSize: 12, color: '#646A73' }}>下班</div>
              <div
                style={{
                  fontSize: checkOutIsNone ? 14 : 16,
                  fontWeight: 600,
                  color: checkOutIsNone ? '#FF4D4F' : '#1F2329',
                }}
              >
                {checkOutText}
              </div>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 12, marginTop: 12 }}>
          <Button
            style={{ flex: 1, borderRadius: 12, height: 44 }}
            onClick={() => navigate(fieldPunchTo)}
          >
            外勤打卡
          </Button>
          <Button
            type="primary"
            style={{ flex: 1, borderRadius: 12, height: 44 }}
            onClick={() => navigate(officePunchTo)}
          >
            办公打卡
          </Button>
        </div>
      </Card>

      <Card
        bordered={false}
        style={{ borderRadius: 12, marginBottom: 12, cursor: 'pointer' }}
        styles={{ body: { padding: 16 } }}
        onClick={() => navigate('/mobile/project-work/my-tasks')}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ fontSize: 15, fontWeight: 600, color: '#1F2329' }}>我的任务</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#646A73' }}>
              <span>待办</span>
              <span
                style={{
                  minWidth: 20,
                  height: 18,
                  padding: '0 6px',
                  borderRadius: 999,
                  background: '#FF4D4F',
                  color: '#fff',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 12,
                  lineHeight: '18px',
                }}
              >
                {myTodoTaskCount}
              </span>
            </div>
          </div>
          <div style={{ fontSize: 16, color: '#8F959E' }}>{'>'}</div>
        </div>
      </Card>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
        <Card
          bordered={false}
          style={{ borderRadius: 12, cursor: 'pointer' }}
          styles={{ body: { padding: 16 } }}
          onClick={() => navigate('/mobile/attendance')}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Clock size={20} color="#2B6EF2" />
            <div>
              <div style={{ fontSize: 15, fontWeight: 600, color: '#1F2329' }}>考勤记录</div>
              <div style={{ fontSize: 12, color: '#646A73', marginTop: 2 }}>统计与明细</div>
            </div>
          </div>
        </Card>
        <Card
          bordered={false}
          style={{ borderRadius: 12, cursor: 'pointer' }}
          styles={{ body: { padding: 16 } }}
          onClick={() => navigate('/mobile/request')}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <FolderKanban size={20} color="#20B26B" />
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ fontSize: 15, fontWeight: 600, color: '#1F2329' }}>审批中心</div>
                {pendingApprovalCount > 0 ? (
                  <Badge count={pendingApprovalCount} overflowCount={99} size="small" />
                ) : null}
              </div>
              <div style={{ fontSize: 12, color: '#646A73', marginTop: 2 }}>请假/补卡/调休/加班</div>
            </div>
          </div>
        </Card>
        <Card
          bordered={false}
          style={{ borderRadius: 12, cursor: 'pointer' }}
          styles={{ body: { padding: 16 } }}
          onClick={() => navigate('/mobile/project-work')}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Bell size={20} color="#F5A623" />
            <div>
              <div style={{ fontSize: 15, fontWeight: 600, color: '#1F2329' }}>项目工作</div>
              <div style={{ fontSize: 12, color: '#646A73', marginTop: 2 }}>项目/任务/设备</div>
            </div>
          </div>
        </Card>
        <Card
          bordered={false}
          style={{ borderRadius: 12, cursor: 'pointer' }}
          styles={{ body: { padding: 16 } }}
          onClick={() => navigate('/mobile/device-assets')}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Boxes size={20} color="#E5493A" />
            <div>
              <div style={{ fontSize: 15, fontWeight: 600, color: '#1F2329' }}>设备资产</div>
              <div style={{ fontSize: 12, color: '#646A73', marginTop: 2 }}>类型与可用数量</div>
            </div>
          </div>
        </Card>
      </div>

      <Card bordered={false} style={{ borderRadius: 12, marginBottom: 12 }} styles={{ body: { padding: 16 } }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ fontSize: 16, fontWeight: 600, color: '#1F2329' }}>我要申请</div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 10, marginTop: 12 }}>
          {applyItems.map((it) => {
            return (
              <div key={it.key} style={{ textAlign: 'center', cursor: 'pointer' }} onClick={() => navigate(it.to)}>
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 12,
                    background: '#F6F8FF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto',
                  }}
                >
                  {it.icon}
                </div>
                <div style={{ marginTop: 8, fontSize: 12, color: '#1F2329' }}>{it.title}</div>
              </div>
            );
          })}
        </div>
      </Card>

      <Card bordered={false} style={{ borderRadius: 12 }} styles={{ body: { padding: 0 } }}>
        <div style={{ padding: '14px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ fontSize: 16, fontWeight: 600, color: '#1F2329' }}>最新公告</div>
          <div
            style={{ fontSize: 13, color: '#2B6EF2', cursor: 'pointer' }}
            onClick={() => navigate('/mobile/announcement')}
          >
            查看全部
          </div>
        </div>
        <List
          dataSource={publishedNotices}
          renderItem={(item) => {
            const unread = !noticeReadIds.includes(item.id);
            return (
              <List.Item
                style={{ padding: '14px 16px', cursor: 'pointer' }}
                onClick={() => navigate(`/mobile/message/announcement/${item.id}`)}
              >
                <List.Item.Meta
                  title={
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <Badge dot={unread}>
                        <span style={{ fontSize: 14, fontWeight: 500, color: '#1F2329' }}>{item.title}</span>
                      </Badge>
                    </div>
                  }
                  description={<span style={{ fontSize: 12, color: '#646A73' }}>{item.publishedAt || ''}</span>}
                />
              </List.Item>
            );
          }}
        />
      </Card>
    </div>
  );
};

export default Workbench;
