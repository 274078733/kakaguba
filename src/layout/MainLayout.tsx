import React, { useState } from 'react';
import { Layout, Menu, Button, Avatar, Dropdown, Space, Breadcrumb, Modal, Form, Input, message } from 'antd';
import {
  DashboardOutlined,
  ProjectOutlined,
  CalendarOutlined,
  FileTextOutlined,
  ToolOutlined,
  TeamOutlined,
  CheckSquareOutlined,
  SettingOutlined,
  NotificationOutlined,
  ClockCircleOutlined,
  SwapOutlined,
  MenuUnfoldOutlined,
  MenuFoldOutlined,
  LogoutOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { useNavigate, useLocation, Outlet, Link } from 'react-router-dom';
import { useStore } from '../store';

const { Header, Sider, Content } = Layout;

const MainLayout: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const { currentUser, logout, updateUserPassword } = useStore();
  const navigate = useNavigate();
  const location = useLocation();

  const [passwordOpen, setPasswordOpen] = useState(false);
  const [passwordForm] = Form.useForm();

  const menuItems = [
    {
      key: '/dashboard',
      icon: <DashboardOutlined />,
      label: '概览',
    },
    {
      key: '/project/list',
      icon: <ProjectOutlined />,
      label: '项目管理',
    },
    {
      key: '/attendance/records',
      icon: <CalendarOutlined />,
      label: '考勤打卡',
    },
    {
      key: '/attendance/leave',
      icon: <FileTextOutlined />,
      label: '请假管理',
    },
    {
      key: '/attendance/field',
      icon: <SwapOutlined />,
      label: '调休管理',
    },
    {
      key: '/attendance/overtime',
      icon: <ClockCircleOutlined />,
      label: '加班管理',
    },
    {
      key: '/equipment',
      icon: <ToolOutlined />,
      label: '设备资产',
    },
    {
      key: '/staff',
      icon: <TeamOutlined />,
      label: '员工管理',
    },
    {
      key: '/approval',
      icon: <CheckSquareOutlined />,
      label: '审批中心',
    },
    {
      key: '/notices',
      icon: <NotificationOutlined />,
      label: '通知公告',
    },
    {
      key: '/settings',
      icon: <SettingOutlined />,
      label: '系统设置',
    },
  ];

  const handleMenuClick = ({ key }: { key: string }) => {
    navigate(key);
  };

  const userMenuItems = [
    {
      key: 'change_password',
      label: '修改密码',
      icon: <UserOutlined />,
    },
    {
      key: 'logout',
      label: '退出登录',
      icon: <LogoutOutlined />,
    },
  ];

  const handleUserMenuClick = ({ key }: { key: string }) => {
    if (key === 'logout') {
      logout();
      navigate('/login', { replace: true });
      return;
    }
    if (key === 'change_password') {
      passwordForm.resetFields();
      setPasswordOpen(true);
    }
  };

  const breadcrumbNameMap: Record<string, string> = {
    '/dashboard': '概览',
    '/attendance': '考勤',
    '/attendance/records': '考勤打卡',
    '/attendance/leave': '请假管理',
    '/attendance/field': '调休管理',
    '/attendance/overtime': '加班管理',
    '/attendance/statistics': '考勤统计',
    '/attendance/statistics/report': '统计报表',
    '/project': '项目管理',
    '/project/list': '项目列表',
    '/project/create': '创建项目',
    '/project/detail': '项目详情',
    '/equipment': '设备资产',
    '/staff': '员工管理',
    '/approval': '审批中心',
    '/notices': '通知公告',
    '/settings': '系统设置',
    '/settings/attendance': '考勤规则',
    '/settings/overtime': '加班规则',
    '/settings/leave': '调休规则',
    '/settings/approval': '审批流程',
    '/settings/roles': '角色权限',
    '/settings/departments': '部门设置',
  };

  const pathSnippets = location.pathname.split('/').filter((i) => i);
  const breadcrumbLinkableUrls = new Set(Object.keys(breadcrumbNameMap));
  const breadcrumbItems = React.useMemo(() => {
    if (location.pathname.startsWith('/attendance/statistics/report')) {
      return [
        {
          title: <Link to="/dashboard">首页</Link>,
          key: 'home',
        },
        {
          title: '统计报表',
          key: '/attendance/statistics/report',
        },
      ];
    }

    if (location.pathname.startsWith('/project/detail/')) {
      return [
        {
          title: <Link to="/dashboard">首页</Link>,
          key: 'home',
        },
        {
          title: <Link to="/project/list">项目管理</Link>,
          key: '/project/list',
        },
        {
          title: '项目详情',
          key: '/project/detail',
        },
      ];
    }

    return [
      {
        title: <Link to="/dashboard">首页</Link>,
        key: 'home',
      },
      ...pathSnippets.map((_, index) => {
        const url = `/${pathSnippets.slice(0, index + 1).join('/')}`;
        const name = breadcrumbNameMap[url] || pathSnippets[index];
        const isLast = index === pathSnippets.length - 1;
        const canLink = breadcrumbLinkableUrls.has(url) && url !== '/attendance' && url !== '/attendance/statistics';

        return {
          key: url,
          title: isLast || !canLink ? name : <Link to={url}>{name}</Link>,
        };
      }),
    ];
  }, [breadcrumbLinkableUrls, breadcrumbNameMap, location.pathname, pathSnippets]);

  return (
    <Layout style={{ minHeight: '100vh', background: '#F5F7FA' }}>
      <Sider 
        trigger={null} 
        collapsible 
        collapsed={collapsed} 
        theme="light" 
        style={{ 
          boxShadow: '2px 0 8px rgba(0,0,0,0.05)',
          background: '#FFFFFF',
          borderRight: '1px solid #CBD5E1'
        }}
      >
        <div style={{ height: 64, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 16px' }}>
          <div
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: collapsed ? 'center' : 'flex-start',
              gap: 10,
              color: '#1A2B3C',
              fontWeight: 700,
              fontSize: collapsed ? 14 : 15,
              transition: 'all 0.2s',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: 8,
                background: '#2B6EF2',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 14,
                fontWeight: 800,
                flex: 'none',
              }}
            >
              企
            </div>
            <span>{collapsed ? '企业' : '企业办公管理系统'}</span>
          </div>
        </div>
        <Menu
          mode="inline"
          theme="light"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={handleMenuClick}
          style={{ background: 'transparent', borderRight: 0 }}
        />
      </Sider>
      <Layout style={{ background: '#F5F7FA' }}>
        <Header style={{ 
          padding: '0 24px 0 0', 
          background: '#FFFFFF', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between', 
          boxShadow: '0 1px 4px rgba(0,0,0,0.03)',
          borderBottom: '1px solid #CBD5E1'
        }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <Button
              type="text"
              icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              onClick={() => setCollapsed(!collapsed)}
              style={{ fontSize: '16px', width: 64, height: 64, color: '#4B5E71' }}
            />
            <Breadcrumb items={breadcrumbItems} />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <Button type="link" onClick={() => window.open('/mobile', '_blank')}>
              前端小程序
            </Button>
            <Dropdown menu={{ items: userMenuItems, onClick: handleUserMenuClick }} placement="bottomRight">
              <Space style={{ cursor: 'pointer' }}>
                <Avatar 
                  src={currentUser.avatar} 
                  icon={<UserOutlined />} 
                  style={{ border: '2px solid #E1EFFF', background: '#F0F7FF' }}
                />
                <span style={{ fontWeight: 500, color: '#1A2B3C' }}>{currentUser.name}</span>
              </Space>
            </Dropdown>
          </div>
        </Header>
        <Content
          style={{
            margin: '24px 16px',
            padding: 24,
            minHeight: 280,
            background: '#FFFFFF',
            borderRadius: 8,
            overflow: 'auto',
            border: '1px solid #CBD5E1',
            boxShadow: '0 1px 3px rgba(0,0,0,0.02)'
          }}
        >
          <Outlet />
        </Content>
      </Layout>

      <Modal
        title="修改密码"
        open={passwordOpen}
        onCancel={() => {
          setPasswordOpen(false);
          passwordForm.resetFields();
        }}
        onOk={() => {
          passwordForm.validateFields().then((values) => {
            if ((currentUser.password || '') !== values.oldPassword) {
              message.error('原密码不正确');
              return;
            }
            if (values.newPassword !== values.confirmPassword) {
              message.error('两次输入的新密码不一致');
              return;
            }
            updateUserPassword(currentUser.id, values.newPassword);
            message.success('密码修改成功');
            setPasswordOpen(false);
            passwordForm.resetFields();
          });
        }}
        okText="确认"
        cancelText="取消"
        width={520}
        destroyOnClose
      >
        <Form form={passwordForm} layout="vertical" style={{ marginTop: 12 }}>
          <Form.Item name="oldPassword" label="原密码" rules={[{ required: true, message: '请输入原密码' }]}>
            <Input.Password placeholder="请输入原密码" />
          </Form.Item>
          <Form.Item name="newPassword" label="新密码" rules={[{ required: true, message: '请输入新密码' }]}>
            <Input.Password placeholder="请输入新密码" />
          </Form.Item>
          <Form.Item name="confirmPassword" label="重复新密码" rules={[{ required: true, message: '请再次输入新密码' }]}>
            <Input.Password placeholder="请再次输入新密码" />
          </Form.Item>
        </Form>
      </Modal>
    </Layout>
  );
};

export default MainLayout;
