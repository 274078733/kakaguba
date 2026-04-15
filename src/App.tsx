import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import dayjs from 'dayjs';
import 'dayjs/locale/zh-cn';
import { useStore } from './store';
import MainLayout from './layout/MainLayout';
import MobileLayout from './layout/MobileLayout';
import Login from './pages/Login';
import Home from './pages/Home';
import Records from './pages/attendance/Records';
import AttendanceStatisticsReport from './pages/attendance/StatisticsReport';
import LeaveManagement from './pages/attendance/Leave';
import CompensatoryManagement from './pages/attendance/Compensatory';
import OvertimeManagement from './pages/attendance/Overtime';
import ProjectList from './pages/project/List';
import ProjectDetail from './pages/project/Detail';
import EquipmentList from './pages/equipment/List';
import StaffList from './pages/staff/List';
import Settings from './pages/settings/Settings';
import ApprovalCenter from './pages/approval/ApprovalCenter';
import NoticesList from './pages/notices/List';

// Mobile Pages
import MobileWorkbench from './pages_work/workbench/index';
import MobileAttendanceIndex from './pages_work/attendance/index';
import MobileAttendancePunch from './pages_work/attendance/punch';
import MobileAttendanceHistory from './pages_work/attendance/history';
import MobileRequestIndex from './pages_work/request/index';
import MobileLeaveForm from './pages_work/request/leave_form';
import MobileMakeupForm from './pages_work/request/makeup_form';
import MobileCompOffForm from './pages_work/request/compoff_form';
import MobileOvertimeForm from './pages_work/request/overtime_form';
import MobileRequestDetail from './pages_work/request/detail';
import MobileProjectList from './pages_work/project/list';
import MobileProjectDetail from './pages_work/project/detail';
import MobileTaskList from './pages_work/task/list';
import MobileTaskDetail from './pages_work/task/detail';
import MobileProjectWorkList from './pages_work/project_work/project_list';
import MobileProjectWorkDetail from './pages_work/project_work/project_detail';
import MobileProjectWorkDeviceList from './pages_work/project_work/device_list';
import MobileProjectWorkDeviceSnList from './pages_work/project_work/device_sn_list';
import MobileProjectWorkMemberTaskEdit from './pages_work/project_work/member_task_edit';
import MobileProjectWorkDeviceItemEdit from './pages_work/project_work/device_item_edit';
import MobileProjectWorkTaskExecutionEdit from './pages_work/project_work/task_execution_edit';
import MobileProjectWorkTaskExecutionDetail from './pages_work/project_work/task_execution_detail';
import MobileProjectWorkMemberAdd from './pages_work/project_work/member_add';
import MobileProjectWorkExceptionFeedbackAdd from './pages_work/project_work/exception_feedback_add';
import MobileProjectWorkMyTasks from './pages_work/project_work/my_tasks';
import MobileProjectWorkMyTaskDetail from './pages_work/project_work/my_task_detail';
import MobileProjectWorkTaskRecordEdit from './pages_work/project_work/task_record_edit';
import MobileProjectWorkProjectComplete from './pages_work/project_work/project_complete';
import MobileTongJiBaoBiao from './pages_work/tongjibaobiao';
import MobileTongJiBaoBiaoProjects from './pages_work/tongjibaobiao/projects';
import MobileTongJiBaoBiaoAttendanceDetail from './pages_work/tongjibaobiao/attendance_detail';
import MobileTongJiBaoBiaoLeaveDetail from './pages_work/tongjibaobiao/leave_detail';
import MobileTongJiBaoBiaoAssetDetail from './pages_work/tongjibaobiao/asset_detail';
import MobileMessageIndex from './pages_work/message/index';
import MobileAnnouncementDetail from './pages_work/message/announcement_detail';
import MobileSystemMessageDetail from './pages_work/message/system_detail';
import MobileDeviceAssetsTypeList from './pages_work/device_assets/type_list';
import MobileDeviceAssetsTypeDetail from './pages_work/device_assets/type_detail';
import MobileAnnouncementList from './pages_work/announcement/list';
import MobileContactIndex from './pages_work/contact/index';
import MobileContactDetail from './pages_work/contact/detail';
import MobileMeIndex from './pages_work/me/index';
import MobileProfileEdit from './pages_work/me/profile_edit';
import MobileProjectCreate from './pages_work/me/project_create';
import MobileLocationPicker from './pages_work/me/location_picker';
import MobileChangePassword from './pages_work/me/change_password';
import MobileLogin from './pages_work/login';

dayjs.locale('zh-cn');

const App: React.FC = () => {
  const { isAuthenticated } = useStore();

  return (
    <ConfigProvider
      locale={zhCN}
      theme={{
        token: {
          colorPrimary: '#007AFF',
          colorInfo: '#007AFF',
          colorSuccess: '#10B981',
          colorWarning: '#F59E0B',
          colorError: '#EF4444',
          borderRadius: 4,
          colorBgBase: '#F5F7FA',
          colorTextBase: '#1A2B3C',
          colorBgContainer: '#FFFFFF',
          colorBorder: '#CBD5E1',
          controlHeight: 38,
          colorBgElevated: '#FFFFFF',
        },
        components: {
          Layout: {
            headerBg: '#FFFFFF',
            siderBg: '#FFFFFF',
            bodyBg: '#F5F7FA',
          },
          Menu: {
            itemBg: 'transparent',
            itemSelectedBg: 'rgba(0, 122, 255, 0.08)',
            itemSelectedColor: '#007AFF',
            itemColor: '#4B5E71',
          },
          Card: {
            colorBgContainer: '#FFFFFF',
            colorBorderSecondary: '#CBD5E1',
          },
          Table: {
            colorBgContainer: '#FFFFFF',
            headerBg: '#F8FAFC',
            headerColor: '#007AFF',
            rowHoverBg: 'rgba(0, 122, 255, 0.01)',
            borderColor: '#F0F0F0',
          },
        },
      }}
    >
      <Routes>
        <Route
          path="/login"
          element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login />}
        />
        <Route
          path="/mobile/login"
          element={isAuthenticated ? <Navigate to="/mobile/workbench" replace /> : <MobileLogin />}
        />
        <Route element={isAuthenticated ? <MainLayout /> : <Navigate to="/login" replace />}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Home />} />
          <Route path="/attendance/records" element={<Records />} />
          <Route path="/attendance/statistics/report" element={<AttendanceStatisticsReport />} />
          <Route path="/attendance/leave" element={<LeaveManagement />} />
          <Route path="/attendance/field" element={<CompensatoryManagement />} />
          <Route path="/attendance/overtime" element={<OvertimeManagement />} />
          <Route path="/project/list" element={<ProjectList />} />
          <Route path="/project/detail/:id" element={<ProjectDetail />} />
          <Route path="/equipment" element={<EquipmentList />} />
          <Route path="/equipment/list" element={<Navigate to="/equipment" replace />} />
          <Route path="/equipment/inventory" element={<Navigate to="/equipment" replace />} />
          <Route path="/equipment/maintenance" element={<Navigate to="/equipment" replace />} />
          <Route path="/staff" element={<StaffList />} />
          <Route path="/approval" element={<ApprovalCenter />} />
          <Route path="/notices" element={<NoticesList />} />
          <Route path="/notices/:id" element={<Navigate to="/notices" replace />} />
          <Route path="/notices/:id/edit" element={<Navigate to="/notices" replace />} />
          <Route path="/settings" element={<Navigate to="/settings/attendance" replace />} />
          <Route path="/settings/attendance" element={<Settings />} />
          <Route path="/settings/overtime" element={<Settings />} />
          <Route path="/settings/leave" element={<Settings />} />
          <Route path="/settings/other" element={<Settings />} />
          <Route path="/settings/approval" element={<Settings />} />
          <Route path="/settings/roles" element={<Settings />} />
          <Route path="/settings/departments" element={<Settings />} />
        </Route>
        
        {/* Mobile Routes */}
        <Route path="/mobile" element={isAuthenticated ? <MobileLayout /> : <Navigate to="/mobile/login" replace />}>
          <Route index element={<Navigate to="workbench" replace />} />
          <Route path="workbench" element={<MobileWorkbench />} />
          <Route path="attendance" element={<MobileAttendanceIndex />} />
          <Route path="attendance/punch" element={<MobileAttendancePunch />} />
          <Route path="attendance/history" element={<MobileAttendanceHistory />} />

          <Route path="request" element={<MobileRequestIndex />} />
          <Route path="request/leave" element={<MobileLeaveForm />} />
          <Route path="request/makeup" element={<MobileMakeupForm />} />
          <Route path="request/compoff" element={<MobileCompOffForm />} />
          <Route path="request/overtime" element={<MobileOvertimeForm />} />
          <Route path="request/detail/:kind/:id" element={<MobileRequestDetail />} />

          <Route path="project" element={<MobileProjectList />} />
          <Route path="project/detail/:id" element={<MobileProjectDetail />} />
          <Route path="task" element={<MobileTaskList />} />
          <Route path="task/detail/:id" element={<MobileTaskDetail />} />

          <Route path="project-work" element={<MobileProjectWorkList />} />
          <Route path="project-work/detail/:id" element={<MobileProjectWorkDetail />} />
          <Route path="project-work/device-list" element={<MobileProjectWorkDeviceList />} />
          <Route path="project-work/device-sn-list" element={<MobileProjectWorkDeviceSnList />} />
          <Route path="project-work/member-task-edit" element={<MobileProjectWorkMemberTaskEdit />} />
          <Route path="project-work/device-item-edit" element={<MobileProjectWorkDeviceItemEdit />} />
          <Route path="project-work/task-execution-edit" element={<MobileProjectWorkTaskExecutionEdit />} />
          <Route path="project-work/task-execution-detail" element={<MobileProjectWorkTaskExecutionDetail />} />
          <Route path="project-work/member-add" element={<MobileProjectWorkMemberAdd />} />
          <Route path="project-work/exception-feedback-add" element={<MobileProjectWorkExceptionFeedbackAdd />} />
          <Route path="project-work/my-tasks" element={<MobileProjectWorkMyTasks />} />
          <Route path="project-work/my-task/detail" element={<MobileProjectWorkMyTaskDetail />} />
          <Route path="project-work/task-record-edit" element={<MobileProjectWorkTaskRecordEdit />} />
          <Route path="project-work/project-complete" element={<MobileProjectWorkProjectComplete />} />
          <Route path="tongjibaobiao" element={<MobileTongJiBaoBiao />} />
          <Route path="tongjibaobiao/projects" element={<MobileTongJiBaoBiaoProjects />} />
          <Route path="tongjibaobiao/attendance-detail" element={<MobileTongJiBaoBiaoAttendanceDetail />} />
          <Route path="tongjibaobiao/leave-detail" element={<MobileTongJiBaoBiaoLeaveDetail />} />
          <Route path="tongjibaobiao/asset-detail" element={<MobileTongJiBaoBiaoAssetDetail />} />

          <Route path="message" element={<MobileMessageIndex />} />
          <Route path="announcement" element={<MobileAnnouncementList />} />
          <Route path="message/announcement/:id" element={<MobileAnnouncementDetail />} />
          <Route path="message/system/:id" element={<MobileSystemMessageDetail />} />

          <Route path="device-assets" element={<MobileDeviceAssetsTypeList />} />
          <Route path="device-assets/type/:typeId" element={<MobileDeviceAssetsTypeDetail />} />

          <Route path="contact" element={<MobileContactIndex />} />
          <Route path="contact/dept/:dept" element={<MobileContactIndex />} />
          <Route path="contact/detail/:id" element={<MobileContactDetail />} />

          <Route path="me" element={<MobileMeIndex />} />
          <Route path="me/edit" element={<MobileProfileEdit />} />
          <Route path="me/project-create" element={<MobileProjectCreate />} />
          <Route path="me/location-picker" element={<MobileLocationPicker />} />
          <Route path="me/password" element={<MobileChangePassword />} />
        </Route>
      </Routes>
    </ConfigProvider>
  );
};

export default App;
