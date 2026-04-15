import React from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AppstoreOutlined, BellOutlined, LeftOutlined, TeamOutlined, UserOutlined } from '@ant-design/icons';

const MobileLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const getTitle = () => {
    const path = location.pathname;
    if (path.startsWith('/mobile/workbench')) return '工作台';
    if (path.startsWith('/mobile/attendance/punch')) return '考勤打卡';
    if (path.startsWith('/mobile/attendance/history')) return '打卡记录';
    if (path.startsWith('/mobile/attendance')) return '考勤记录';
    if (path.startsWith('/mobile/request/leave')) return '请假申请';
    if (path.startsWith('/mobile/request/makeup')) return '补卡申请';
    if (path.startsWith('/mobile/request/compoff')) return '调休申请';
    if (path.startsWith('/mobile/request/overtime')) return '加班申请';
    if (path.startsWith('/mobile/request/detail')) return '申请详情';
    if (path.startsWith('/mobile/request')) return '审批中心';

    if (path.startsWith('/mobile/tongjibaobiao/projects')) return '项目报表';
    if (path.startsWith('/mobile/tongjibaobiao/attendance-detail')) return '考勤明细';
    if (path.startsWith('/mobile/tongjibaobiao/leave-detail')) return '请假明细';
    if (path.startsWith('/mobile/tongjibaobiao/asset-detail')) return '资产明细';
    if (path.startsWith('/mobile/tongjibaobiao')) return '统计报表';

    if (path.startsWith('/mobile/project-work/my-task/detail')) return '我的任务';
    if (path.startsWith('/mobile/project-work/my-tasks')) return '我的任务';
    if (path.startsWith('/mobile/project-work/device-sn-list')) return '设备编号';
    if (path.startsWith('/mobile/project-work/device-list')) return '设备列表';
    if (path.startsWith('/mobile/project-work/device-item-edit')) return '设备编号';
    if (path.startsWith('/mobile/project-work/member-task-edit')) return '项目成员';
    if (path.startsWith('/mobile/project-work/project-complete')) return '完工确认';
    if (path.startsWith('/mobile/project-work/task-execution-detail')) return '任务完成详情';
    if (path.startsWith('/mobile/project-work/detail')) return '项目详情';
    if (path.startsWith('/mobile/me/project-create')) return '创建项目';
    if (path.startsWith('/mobile/me/location-picker')) return '选择项目地点';
    if (path.startsWith('/mobile/project-work')) return '项目工作';

    if (path.startsWith('/mobile/device-assets/type/')) return '设备资产';
    if (path.startsWith('/mobile/device-assets')) return '设备资产';
    if (path.startsWith('/mobile/project/detail')) return '项目详情';
    if (path.startsWith('/mobile/project')) return '项目';
    if (path.startsWith('/mobile/task/detail')) return '任务详情';
    if (path.startsWith('/mobile/task')) return '任务';
    if (path.startsWith('/mobile/message/announcement')) return '公告详情';
    if (path.startsWith('/mobile/message/system')) return '系统消息详情';
    if (path.startsWith('/mobile/message')) return '系统消息';
    if (path.startsWith('/mobile/announcement')) return '通知公告';
    if (path.startsWith('/mobile/contact/dept/')) {
      try {
        const deptName = decodeURIComponent(path.replace('/mobile/contact/dept/', ''));
        return deptName;
      } catch {
        return '部门成员';
      }
    }
    if (path.startsWith('/mobile/contact/detail')) return '联系人详情';
    if (path.startsWith('/mobile/contact')) return '通讯录';
    if (path.startsWith('/mobile/me/password')) return '修改密码';
    if (path.startsWith('/mobile/me/edit')) return '个人信息';
    if (path.startsWith('/mobile/me')) return '我的';
    return '前端小程序';
  };

  const tabRootPaths = ['/mobile/workbench', '/mobile/contact', '/mobile/message', '/mobile/me'];
  const isTabRoot = tabRootPaths.includes(location.pathname);
  const showTabBar = location.pathname.startsWith('/mobile/') && (isTabRoot || tabRootPaths.some((p) => location.pathname === p));
  const showBack = !isTabRoot;

  const handleBack = () => {
    if (location.pathname === '/mobile/request') {
      navigate('/mobile/workbench', { replace: true });
      return;
    }
    navigate(-1);
  };

  const isActiveTab = (path: string) => location.pathname === path;

  return (
    <div style={{
      width: '100vw',
      height: '100vh',
      backgroundColor: '#f5f5f5',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center'
    }}>
      <div id="mobile-shell" style={{
        width: '100%',
        maxWidth: 414,
        height: '100%',
        maxHeight: 896,
        backgroundColor: '#f8f8f8',
        boxShadow: '0 0 20px rgba(0,0,0,0.1)',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{
          height: 44,
          backgroundColor: '#fff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          borderBottom: '1px solid #eee',
          flexShrink: 0
        }}>
          {showBack && (
            <div
              style={{
                position: 'absolute',
                left: 16,
                top: 0,
                bottom: 0,
                display: 'flex',
                alignItems: 'center',
                cursor: 'pointer',
                padding: '0 8px'
              }}
              onClick={handleBack}
            >
              <LeftOutlined style={{ fontSize: 18 }} />
            </div>
          )}
          <div style={{ fontSize: 17, fontWeight: 500 }}>
            {getTitle()}
          </div>
        </div>

        <div style={{
          flex: 1,
          overflowY: 'auto',
          position: 'relative',
          WebkitOverflowScrolling: 'touch'
        }}>
          <Outlet />
        </div>

        {showTabBar && (
          <div style={{
            height: 56,
            backgroundColor: '#fff',
            borderTop: '1px solid #eee',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-around'
          }}>
            <div
              onClick={() => navigate('/mobile/workbench')}
              style={{
                flex: 1,
                textAlign: 'center',
                padding: '8px 0',
                cursor: 'pointer',
                color: isActiveTab('/mobile/workbench') ? '#2B6EF2' : '#646A73'
              }}
            >
              <AppstoreOutlined style={{ fontSize: 20 }} />
              <div style={{ fontSize: 12, marginTop: 4 }}>工作台</div>
            </div>
            <div
              onClick={() => navigate('/mobile/contact')}
              style={{
                flex: 1,
                textAlign: 'center',
                padding: '8px 0',
                cursor: 'pointer',
                color: isActiveTab('/mobile/contact') ? '#2B6EF2' : '#646A73'
              }}
            >
              <TeamOutlined style={{ fontSize: 20 }} />
              <div style={{ fontSize: 12, marginTop: 4 }}>通讯录</div>
            </div>
            <div
              onClick={() => navigate('/mobile/message')}
              style={{
                flex: 1,
                textAlign: 'center',
                padding: '8px 0',
                cursor: 'pointer',
                color: isActiveTab('/mobile/message') ? '#2B6EF2' : '#646A73'
              }}
            >
              <BellOutlined style={{ fontSize: 20 }} />
              <div style={{ fontSize: 12, marginTop: 4 }}>消息</div>
            </div>
            <div
              onClick={() => navigate('/mobile/me')}
              style={{
                flex: 1,
                textAlign: 'center',
                padding: '8px 0',
                cursor: 'pointer',
                color: isActiveTab('/mobile/me') ? '#2B6EF2' : '#646A73'
              }}
            >
              <UserOutlined style={{ fontSize: 20 }} />
              <div style={{ fontSize: 12, marginTop: 4 }}>我的</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MobileLayout;
