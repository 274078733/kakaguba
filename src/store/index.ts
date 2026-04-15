import { create } from 'zustand';
import {
  AttendanceRecord,
  DepartmentSetting,
  DeviceItem,
  DeviceItemEvent,
  DeviceType,
  LeaveRequest,
  MakeupCardRequest,
  Notice,
  OvertimeRequest,
  Project,
  ProjectExceptionFeedback,
  ProjectLocation,
  ProjectTaskGroup,
  ProjectTaskExecution,
  ProjectWorkTask,
  ProjectWorkTaskProcessRecord,
  SystemMessage,
  User,
} from '../types';

type ProjectCreateDraft = {
  name?: string;
  managerId?: string;
  range?: any;
  locations?: ProjectLocation[];
  description?: string;
};

interface MockStore {
  currentUser: User;
  isAuthenticated: boolean;
  users: User[];
  departments: DepartmentSetting[];
  notices: Notice[];
  noticeReadIds: string[];
  systemMessages: SystemMessage[];
  systemMessageReadIds: string[];
  attendanceRecords: AttendanceRecord[];
  mobileAttendanceRecords: AttendanceRecord[];
  projects: Project[];
  deviceTypes: DeviceType[];
  deviceItems: DeviceItem[];
  deviceItemEvents: DeviceItemEvent[];
  leaveRequests: LeaveRequest[];
  overtimeRequests: OvertimeRequest[];
  makeupCardRequests: MakeupCardRequest[];

  annualLeaveEnabled: boolean;

  mobileTasks: any[];
  mobileCompletions: any[];

  projectWorkTasks: ProjectWorkTask[];

  projectCreateDraft: ProjectCreateDraft;

  // Actions
  login: (phone: string, password: string) => boolean;
  logout: () => void;
  setCurrentUser: (user: User) => void;
  updateUserPassword: (userId: string, newPassword: string) => void;
  setAttendanceRecords: (records: AttendanceRecord[]) => void;
  setMobileAttendanceRecords: (records: AttendanceRecord[]) => void;
  setProjects: (projects: Project[]) => void;
  createProject: (payload: {
    name: string;
    managerId: string;
    startTime: string;
    endTime: string;
    locations: string[];
    description?: string;
    punchCheckInTime?: string;
    punchCheckOutTime?: string;
  }) => void;
  setProjectCreateDraft: (draft: Partial<ProjectCreateDraft>) => void;
  clearProjectCreateDraft: () => void;
  setDeviceTypes: (types: DeviceType[]) => void;
  setDeviceItems: (items: DeviceItem[]) => void;
  updateDeviceType: (id: string, patch: Partial<DeviceType>) => void;
  upsertDeviceItem: (item: DeviceItem) => void;
  deleteDeviceItem: (id: string) => void;
  setUsers: (users: User[]) => void;
  setDepartments: (departments: DepartmentSetting[]) => void;
  addNotice: (notice: Notice) => void;
  updateNotice: (id: string, patch: Partial<Notice>) => void;
  publishNotice: (id: string) => void;
  revokeNotice: (id: string) => void;
  deleteNotice: (id: string) => void;
  addOvertimeRequest: (req: OvertimeRequest) => void;
  updateLeaveRequest: (id: string, patch: Partial<LeaveRequest>) => void;
  updateOvertimeRequest: (id: string, patch: Partial<OvertimeRequest>) => void;
  updateMakeupCardRequest: (id: string, patch: Partial<MakeupCardRequest>) => void;
  setAnnualLeaveEnabled: (enabled: boolean) => void;
  completeMobileTask: (id: string, data: { remark?: string, photos?: string[] }) => void;
  updateMobileTaskStatus: (id: string, status: 'todo' | 'doing' | 'done') => void;
  confirmMobileCompletion: (id: string, data: { opinion?: string, isApproved: boolean }) => void;

  confirmProjectWorkTask: (id: string) => { ok: boolean; message: string };
  addProjectWorkTaskProcessRecord: (taskId: string, payload: { text: string; photos: string[] }) => { ok: boolean; message: string; recordId?: string };
  updateProjectWorkTaskProcessRecord: (
    taskId: string,
    recordId: string,
    patch: Partial<Pick<ProjectWorkTaskProcessRecord, 'text' | 'photos'>>
  ) => { ok: boolean; message: string };
  deleteProjectWorkTaskProcessRecord: (taskId: string, recordId: string) => { ok: boolean; message: string };
  completeProjectWorkTask: (id: string) => { ok: boolean; message: string };
  addProjectWorkTask: (task: Omit<ProjectWorkTask, 'id'> & { id?: string }) => void;
  updateProjectWorkTask: (id: string, patch: Partial<ProjectWorkTask>) => void;
  deleteProjectWorkTask: (id: string) => void;

  confirmProjectCompletion: (projectId: string, patch: Partial<Project>) => void;

  addProjectMembers: (projectId: string, userIds: string[]) => void;
  removeProjectMember: (projectId: string, userId: string) => void;
  addProjectTaskExecution: (
    projectId: string,
    payload: {
      taskName: string;
      groupId?: string;
      groupName?: string;
      executorId: string;
      memberIds?: string[];
      photos: string[];
      startTime?: string;
      endTime?: string;
    }
  ) => void;
  updateProjectTaskExecution: (projectId: string, taskId: string, patch: Partial<ProjectTaskExecution>) => void;
  removeProjectTaskExecution: (projectId: string, taskId: string) => void;
  addProjectTaskGroup: (projectId: string, payload: { name: string; leaderId: string }) => void;
  updateProjectTaskGroup: (projectId: string, groupId: string, patch: Partial<Pick<ProjectTaskGroup, 'name' | 'leaderId'>>) => void;
  removeProjectTaskGroup: (projectId: string, groupId: string) => void;
  addProjectTaskCompletionEntry: (projectId: string, taskId: string, payload: { submitterId: string; remark?: string; photos: string[] }) => void;
  removeProjectTaskCompletionEntry: (projectId: string, taskId: string, entryId: string) => void;
  addProjectEquipment: (projectId: string, payload: { deviceTypeId: string; quantity: number }) => void;
  removeProjectEquipment: (projectId: string, equipmentId: string) => void;
  assignDeviceItemsToProject: (projectId: string, deviceItemIds: string[]) => void;
  unassignDeviceItemFromProject: (deviceItemId: string) => void;
  addProjectExceptionFeedback: (projectId: string, payload: { content: string; photos: string[] }) => void;
  removeProjectExceptionFeedback: (projectId: string, feedbackId: string) => void;
  removeProjectExceptionFeedbackPhoto: (projectId: string, feedbackId: string, photoUrl: string) => void;
  clearProjectLegacyException: (projectId: string) => void;

  punchOfficeAttendance: (type: 'check_in' | 'check_out') => { ok: boolean; message: string };
  punchFieldAttendance: (type: 'check_in' | 'check_out', payload: { photoUrl: string; remark?: string }) => { ok: boolean; message: string };
  createLeaveRequest: (payload: { startDate: string; endDate: string; type: LeaveRequest['type']; reason: string }) => void;
  createMakeupCardRequest: (payload: { date: string; punchType: 'start' | 'end'; reason: string }) => void;
  cancelLeaveRequest: (id: string) => void;
  cancelMakeupCardRequest: (id: string) => void;
  cancelOvertimeRequest: (id: string) => void;
  deleteLeaveRequest: (id: string) => void;
  deleteMakeupCardRequest: (id: string) => void;
  deleteOvertimeRequest: (id: string) => void;
  markNoticeRead: (id: string) => void;
  markSystemMessageRead: (id: string) => void;
  updateMyProfile: (patch: Partial<Pick<User, 'name' | 'phone' | 'avatar'>>) => void;
}

export const useStore = create<MockStore>((set, get) => ({
  currentUser: {
    id: '1',
    name: '刘小梅',
    email: 'liuxiaomei@exhibition.com',
    role: 'staff',
    avatar: 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=professional+avatar+for+admin+user+minimalist&image_size=square',
    department: '执行部',
    phone: '18180886525',
    password: '123456',
    status: 'active',
    joinDate: '2024-01-01',
  },
  isAuthenticated: true,
  users: [
    {
      id: '1',
      name: '刘小梅',
      email: 'liuxiaomei@exhibition.com',
      role: 'staff',
      department: '执行部',
      phone: '18180886525',
      password: '123456',
      status: 'active',
      joinDate: '2024-01-01'
    },
    {
      id: '2',
      name: '张大海',
      email: 'pm@exhibition.com',
      role: 'project_manager',
      department: '项目部',
      phone: '13800138001',
      password: '123456',
      status: 'active',
      joinDate: '2024-03-15',
      remark: '负责整体统筹与沟通',
      annualLeaveDays: 5,
      annualLeaveExpireDate: '2026-12-31',
    },
    {
      id: '3',
      name: '张大河',
      email: 'leader@exhibition.com',
      role: 'task_leader',
      department: '执行部',
      phone: '13800138002',
      password: '123456',
      status: 'active',
      joinDate: '2024-06-20',
      remark: '负责展架安装与现场协调',
      annualLeaveDays: 3,
      annualLeaveExpireDate: '2026-12-31',
    },
    {
      id: '4',
      name: '张大浩',
      email: 'staff@exhibition.com',
      role: 'staff',
      department: '执行部',
      phone: '13800138003',
      password: '123456',
      status: 'active',
      joinDate: '2025-01-10',
      remark: '负责设计与物料对接',
      annualLeaveDays: 4,
      annualLeaveExpireDate: '2026-12-31',
    },
    {
      id: '5',
      name: '张大涵',
      email: 'staff_d@exhibition.com',
      role: 'staff',
      department: '技术部',
      phone: '13800138004',
      password: '123456',
      status: 'active',
      joinDate: '2025-02-01',
      remark: '负责设备调试与支持',
      annualLeaveDays: 2,
      annualLeaveExpireDate: '2026-12-31',
    },
    {
      id: '6',
      name: '张大航',
      email: 'staff_hang@exhibition.com',
      role: 'staff',
      department: '执行部',
      phone: '13800138005',
      password: '123456',
      status: 'inactive',
      joinDate: '2024-11-01',
      leaveDate: '2026-03-31',
      remark: '负责现场执行',
      annualLeaveDays: 0,
      annualLeaveExpireDate: '2026-12-31',
    },
  ],
  departments: [
    { id: '1', name: '总经办', leaderId: '1', leaderRoleName: '部门经理' },
    { id: '2', name: '项目部', leaderId: '2', leaderRoleName: '部门经理' },
    { id: '3', name: '执行部', leaderId: '3', leaderRoleName: '任务组长' },
    { id: '4', name: '技术部', leaderId: '5', leaderRoleName: '任务组长' },
    { id: '5', name: '财务部', leaderRoleName: '部门经理' },
  ],

  notices: [
    {
      id: 'n1',
      title: '关于 2026 春季车展项目阶段总结会议通知',
      content: '定于本周五 16:00 在 3F 会议室召开阶段总结会议，请项目部、执行部、技术部相关人员准时参加。会议将回顾本阶段关键节点完成情况、遗留问题及下阶段计划。',
      publishedAt: '2026-04-10 10:00',
      status: 'published',
      updatedAt: '2026-04-10 10:00',
    },
    {
      id: 'n2',
      title: '设备归还与盘点提醒',
      content: '请各部门于 4 月 13 日 18:00 前完成设备归还并配合盘点，逾期将影响后续项目设备调配。归还地点：一楼仓库。联系人：设备管理员。',
      publishedAt: '2026-04-11 09:30',
      status: 'published',
      updatedAt: '2026-04-11 09:30',
    },
    {
      id: 'n3',
      title: '节假日值班安排（已撤回）',
      content: '原定节假日值班安排因计划调整撤回，请以最新通知为准。',
      publishedAt: '2026-04-08 15:20',
      status: 'unpublished',
      updatedAt: '2026-04-09 09:00',
    },
  ],

  noticeReadIds: ['n1'],
  systemMessages: [
    {
      id: 'sm1',
      title: '请假申请已通过',
      content: '你提交的请假申请已通过审批，请合理安排工作交接。',
      createdAt: '2026-04-11 10:20',
      bizType: 'request',
      bizId: '1',
    },
    {
      id: 'sm2',
      title: '任务状态更新提醒',
      content: '项目任务已被更新为“进行中”，请及时跟进处理。',
      createdAt: '2026-04-11 11:00',
      bizType: 'task',
      bizId: 'task-1',
    },
    {
      id: 'sm3',
      title: '你有一个任务待执行',
      content: '你有一个任务待执行，点击查看任务详情。',
      createdAt: '2026-04-11 11:10',
      bizType: 'project_work_task',
      bizId: 'pwt-1',
    },
  ],
  systemMessageReadIds: [],

  attendanceRecords: [
    {
      id: 'm1',
      userId: '1',
      userName: '刘小梅',
      type: 'office',
      checkTime: '2026-04-10 09:02:00',
      checkInTime: '2026-04-10 09:02:00',
      checkOutTime: '2026-04-10 18:06:00',
      location: '公司总部',
      status: 'late',
    },
    {
      id: 'm2',
      userId: '1',
      userName: '刘小梅',
      type: 'office',
      checkTime: '2026-04-09 08:58:00',
      checkInTime: '2026-04-09 08:58:00',
      checkOutTime: '2026-04-09 18:10:00',
      location: '公司总部',
      status: 'normal',
    },
    {
      id: '1',
      userId: '4',
      userName: '张大浩',
      type: 'office',
      checkTime: '2026-04-10 08:55:00',
      checkInTime: '2026-04-10 08:55:00',
      checkOutTime: '2026-04-10 18:05:00',
      location: '公司总部',
      status: 'normal',
    },
    {
      id: '2',
      userId: '4',
      userName: '张大浩',
      type: 'field',
      checkTime: '2026-04-10 09:20:00',
      checkInTime: '2026-04-10 09:20:00',
      checkOutTime: '2026-04-10 17:30:00',
      location: '展馆 A',
      projectId: '1',
      projectName: '2026春季车展项目',
      status: 'normal',
    },
    {
      id: '3',
      userId: '5',
      userName: '张大涵',
      type: 'office',
      checkTime: '2026-04-11 09:20:00',
      checkInTime: '2026-04-11 09:20:00',
      checkOutTime: '2026-04-11 18:10:00',
      location: '公司总部',
      status: 'late',
    },
    {
      id: '4',
      userId: '3',
      userName: '张大河',
      type: 'field',
      checkTime: '2026-04-11 09:05:00',
      checkInTime: '2026-04-11 09:05:00',
      checkOutTime: '2026-04-11 18:30:00',
      location: '展馆 A',
      projectId: '1',
      projectName: '2026春季车展项目',
      status: 'normal',
    },
    {
      id: '5',
      userId: '5',
      userName: '张大涵',
      type: 'office',
      checkTime: '2026-04-12 09:45:00',
      checkInTime: '2026-04-12 09:45:00',
      checkOutTime: '2026-04-12 18:00:00',
      location: '公司总部',
      status: 'normal',
    },
    {
      id: '6',
      userId: '4',
      userName: '张大浩',
      type: 'overtime',
      checkTime: '2026-04-10 18:05:00',
      checkInTime: '2026-04-10 18:05:00',
      checkOutTime: '2026-04-10 21:00:00',
      location: '公司总部',
      projectId: '1',
      projectName: '2026春季车展项目',
      status: 'normal',
    },
    {
      id: '7',
      userId: '5',
      userName: '张大涵',
      type: 'overtime',
      checkTime: '2026-04-08 18:10:00',
      checkInTime: '2026-04-08 18:10:00',
      checkOutTime: '2026-04-08 20:00:00',
      location: '公司总部',
      status: 'normal',
    },
  ],
  mobileAttendanceRecords: [
    {
      id: 'u1-20260401',
      userId: '1',
      userName: '刘小梅',
      type: 'office',
      checkTime: '2026-04-01 09:00:00',
      checkInTime: '2026-04-01 09:00:00',
      checkOutTime: '2026-04-01 18:05:00',
      location: '公司总部',
      status: 'normal',
    },
    {
      id: 'u1-20260402',
      userId: '1',
      userName: '刘小梅',
      type: 'office',
      checkTime: '2026-04-02 09:00:00',
      checkInTime: '2026-04-02 09:00:00',
      checkOutTime: '2026-04-02 18:05:00',
      location: '公司总部',
      status: 'normal',
    },
    {
      id: 'u1-20260403',
      userId: '1',
      userName: '刘小梅',
      type: 'office',
      checkTime: '2026-04-03 09:00:00',
      checkInTime: '2026-04-03 09:00:00',
      checkOutTime: '2026-04-03 18:05:00',
      location: '公司总部',
      status: 'normal',
    },
    {
      id: 'u1-20260404',
      userId: '1',
      userName: '刘小梅',
      type: 'office',
      checkTime: '2026-04-04 09:00:00',
      checkInTime: '2026-04-04 09:00:00',
      checkOutTime: '2026-04-04 18:05:00',
      location: '公司总部',
      status: 'normal',
    },
    {
      id: 'u1-20260405',
      userId: '1',
      userName: '刘小梅',
      type: 'office',
      checkTime: '2026-04-05 09:00:00',
      checkInTime: '2026-04-05 09:00:00',
      checkOutTime: '2026-04-05 18:05:00',
      location: '公司总部',
      status: 'normal',
    },
    {
      id: 'u1-20260406',
      userId: '1',
      userName: '刘小梅',
      type: 'office',
      checkTime: '2026-04-06 09:18:00',
      checkInTime: '2026-04-06 09:18:00',
      checkOutTime: '2026-04-06 18:05:00',
      location: '公司总部',
      status: 'late',
    },
    {
      id: 'u1-20260407',
      userId: '1',
      userName: '刘小梅',
      type: 'office',
      checkTime: '2026-04-07 09:00:00',
      checkInTime: '2026-04-07 09:00:00',
      checkOutTime: '2026-04-07 18:05:00',
      location: '公司总部',
      status: 'normal',
    },
    {
      id: 'u1-20260408',
      userId: '1',
      userName: '刘小梅',
      type: 'office',
      checkTime: '2026-04-08 09:00:00',
      checkInTime: '2026-04-08 09:00:00',
      checkOutTime: '2026-04-08 17:40:00',
      location: '公司总部',
      status: 'early',
    },
    {
      id: 'u1-20260409',
      userId: '1',
      userName: '刘小梅',
      type: 'office',
      checkTime: '2026-04-09 09:00:00',
      checkInTime: '2026-04-09 09:00:00',
      checkOutTime: '2026-04-09 18:10:00',
      location: '公司总部',
      status: 'normal',
    },
    {
      id: 'u1-20260410',
      userId: '1',
      userName: '刘小梅',
      type: 'office',
      checkTime: '2026-04-10 09:00:00',
      checkInTime: '2026-04-10 09:00:00',
      checkOutTime: '2026-04-10 18:06:00',
      location: '公司总部',
      status: 'normal',
    },
    {
      id: 'u1-20260411',
      userId: '1',
      userName: '刘小梅',
      type: 'office',
      checkTime: '2026-04-11 09:00:00',
      checkInTime: '2026-04-11 09:00:00',
      checkOutTime: '2026-04-11 18:05:00',
      location: '公司总部',
      status: 'normal',
    },
    {
      id: 'u1-20260412',
      userId: '1',
      userName: '刘小梅',
      type: 'office',
      checkTime: '2026-04-12 09:35:00',
      checkInTime: '2026-04-12 09:35:00',
      location: '公司总部',
      status: 'absent',
    },
    {
      id: 'u1-20260413',
      userId: '1',
      userName: '刘小梅',
      type: 'office',
      checkTime: '2026-04-13 09:00:00',
      checkInTime: '2026-04-13 09:00:00',
      checkOutTime: '2026-04-13 18:05:00',
      location: '公司总部',
      status: 'normal',
    },
    {
      id: 'u1-20260414',
      userId: '1',
      userName: '刘小梅',
      type: 'office',
      checkTime: '2026-04-14 09:12:00',
      checkInTime: '2026-04-14 09:12:00',
      checkOutTime: '2026-04-14 18:05:00',
      location: '公司总部',
      status: 'late',
    },
    {
      id: 'u1-20260415',
      userId: '1',
      userName: '刘小梅',
      type: 'office',
      checkTime: '2026-04-15 09:00:00',
      checkInTime: '2026-04-15 09:00:00',
      checkOutTime: '2026-04-15 18:05:00',
      location: '公司总部',
      status: 'normal',
    },
    {
      id: 'u1-20260416',
      userId: '1',
      userName: '刘小梅',
      type: 'office',
      checkTime: '2026-04-16 09:00:00',
      checkInTime: '2026-04-16 09:00:00',
      checkOutTime: '2026-04-16 18:05:00',
      location: '公司总部',
      status: 'normal',
    },
    {
      id: 'u1-20260417',
      userId: '1',
      userName: '刘小梅',
      type: 'office',
      checkTime: '2026-04-17 09:00:00',
      checkInTime: '2026-04-17 09:00:00',
      checkOutTime: '2026-04-17 18:05:00',
      location: '公司总部',
      status: 'normal',
    },
    {
      id: 'u1-20260418',
      userId: '1',
      userName: '刘小梅',
      type: 'office',
      checkTime: '2026-04-18 09:00:00',
      checkInTime: '2026-04-18 09:00:00',
      checkOutTime: '2026-04-18 18:05:00',
      location: '公司总部',
      status: 'normal',
    },
    {
      id: 'u1-20260419',
      userId: '1',
      userName: '刘小梅',
      type: 'office',
      checkTime: '2026-04-19 09:00:00',
      checkInTime: '2026-04-19 09:00:00',
      checkOutTime: '2026-04-19 17:50:00',
      location: '公司总部',
      status: 'early',
    },
    {
      id: 'u1-20260420',
      userId: '1',
      userName: '刘小梅',
      type: 'office',
      checkTime: '2026-04-20 09:00:00',
      checkInTime: '2026-04-20 09:00:00',
      checkOutTime: '2026-04-20 18:05:00',
      location: '公司总部',
      status: 'normal',
    },
    {
      id: 'u1-20260421',
      userId: '1',
      userName: '刘小梅',
      type: 'office',
      checkTime: '2026-04-21 09:00:00',
      checkInTime: '2026-04-21 09:00:00',
      checkOutTime: '2026-04-21 18:05:00',
      location: '公司总部',
      status: 'normal',
    },
    {
      id: 'u1-20260422',
      userId: '1',
      userName: '刘小梅',
      type: 'office',
      checkTime: '2026-04-22 09:25:00',
      checkInTime: '2026-04-22 09:25:00',
      checkOutTime: '2026-04-22 18:05:00',
      location: '公司总部',
      status: 'late',
    },
    {
      id: 'u1-20260423',
      userId: '1',
      userName: '刘小梅',
      type: 'office',
      checkTime: '2026-04-23 09:00:00',
      checkInTime: '2026-04-23 09:00:00',
      checkOutTime: '2026-04-23 18:05:00',
      location: '公司总部',
      status: 'normal',
    },
    {
      id: 'u1-20260424',
      userId: '1',
      userName: '刘小梅',
      type: 'office',
      checkTime: '2026-04-24 09:00:00',
      checkInTime: '2026-04-24 09:00:00',
      checkOutTime: '2026-04-24 18:05:00',
      location: '公司总部',
      status: 'normal',
    },
    {
      id: 'u1-20260425',
      userId: '1',
      userName: '刘小梅',
      type: 'office',
      checkTime: '2026-04-25 09:00:00',
      checkInTime: '2026-04-25 09:00:00',
      checkOutTime: '2026-04-25 18:05:00',
      location: '公司总部',
      status: 'normal',
    },
    {
      id: 'u1-20260426',
      userId: '1',
      userName: '刘小梅',
      type: 'office',
      checkTime: '2026-04-26 09:00:00',
      checkInTime: '2026-04-26 09:00:00',
      checkOutTime: '2026-04-26 18:05:00',
      location: '公司总部',
      status: 'normal',
    },
    {
      id: 'u1-20260427',
      userId: '1',
      userName: '刘小梅',
      type: 'office',
      checkTime: '2026-04-27 09:45:00',
      checkInTime: '2026-04-27 09:45:00',
      checkOutTime: '2026-04-27 18:05:00',
      location: '公司总部',
      status: 'absent',
    },
    {
      id: 'u1-20260428',
      userId: '1',
      userName: '刘小梅',
      type: 'office',
      checkTime: '2026-04-28 09:00:00',
      checkInTime: '2026-04-28 09:00:00',
      checkOutTime: '2026-04-28 18:05:00',
      location: '公司总部',
      status: 'normal',
    },
    {
      id: 'u1-20260429',
      userId: '1',
      userName: '刘小梅',
      type: 'office',
      checkTime: '2026-04-29 09:00:00',
      checkInTime: '2026-04-29 09:00:00',
      checkOutTime: '2026-04-29 18:05:00',
      location: '公司总部',
      status: 'normal',
    },
    {
      id: 'u1-20260430',
      userId: '1',
      userName: '刘小梅',
      type: 'office',
      checkTime: '2026-04-30 09:00:00',
      checkInTime: '2026-04-30 09:00:00',
      checkOutTime: '2026-04-30 18:05:00',
      location: '公司总部',
      status: 'normal',
    },
  ],
  projects: [
    {
      id: '1',
      name: '2026春季车展项目',
      managerId: '2',
      managerName: '张大海',
      startTime: '2026-04-01',
      endTime: '2026-04-15',
      locations: ['展馆 A', '主入口'],
      status: 'active',
      description: '年度春季大型车展项目。',
      members: [
        { id: '1', name: '刘小梅', role: '执行人员' },
        { id: '2', name: '张大海', role: '项目经理' },
        { id: '3', name: '张大河', role: '任务组长' },
        { id: '4', name: '张大浩', role: '普通员工' },
      ],
      equipment: [
        { id: '1', name: '55寸 LED 显示屏', quantity: 10 },
        { id: '2', name: '智能门禁闸机', quantity: 4 },
      ],
      completionConfirmed: false,
      exceptionNote: '设备盘点发现异常：55寸 LED 显示屏（2台）屏幕出现亮线，疑似运输过程中受压。已拍照留档，建议返厂检测并登记维修。',
      exceptionPhotos: [
        'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=close-up+photo+of+broken+LED+screen+with+visible+lines+and+cracks%2C+warehouse+inspection%2C+realistic%2C+documentary+style%2C+neutral+lighting&image_size=square',
        'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=photo+of+equipment+damage+inspection+label+and+serial+number+sticker+on+electronics%2C+realistic%2C+documentary+style%2C+neutral+lighting&image_size=square',
      ],
      exceptionTime: '2026-04-15 19:20:00',
      taskExecutions: [
        {
          id: 't1',
          taskName: '展会签到',
          executorId: '4',
          executorName: '张大浩',
          photos: [
            'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=photo+of+exhibition+check-in+scene+with+badge+scanner+and+people+queue%2C+realistic%2C+documentary+style%2C+neutral+lighting&image_size=square',
          ],
          completedTime: '2026-04-10 09:15:00',
          status: 'completed',
          completionEntries: [
            {
              id: 't1-ce1',
              createdAt: '2026-04-10 09:05:12',
              submitterId: '4',
              submitterName: '张大浩',
              remark: '签到台设备就绪，已开始引导参观人员签到。',
              photos: [
                'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=photo+of+badge+scanner+at+exhibition+entrance%2C+queue+management%2C+realistic+documentary+style&image_size=square',
              ],
            },
            {
              id: 't1-ce2',
              createdAt: '2026-04-10 09:12:40',
              submitterId: '4',
              submitterName: '张大浩',
              remark: '现场秩序良好，人员流量正常。',
              photos: [],
            },
          ],
        },
        {
          id: 't2',
          taskName: '调试设备',
          executorId: '3',
          executorName: '张大河',
          memberIds: ['1', '4'],
          memberNames: ['刘小梅', '张大浩'],
          photos: [
            'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=photo+of+technician+debugging+exhibition+LED+screen+and+control+box%2C+tools+on+table%2C+realistic%2C+documentary+style%2C+neutral+lighting&image_size=square',
            'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=photo+of+technician+testing+signal+cables+and+power+connections+for+exhibition+equipment%2C+realistic%2C+documentary+style%2C+neutral+lighting&image_size=square',
          ],
          completedTime: '2026-04-10 14:40:00',
          status: 'completed',
          completionEntries: [
            {
              id: 't2-ce1',
              createdAt: '2026-04-10 13:20:18',
              submitterId: '1',
              submitterName: '刘小梅',
              remark: '信号链路已排查，HDMI 转接头更换后画面恢复正常。',
              photos: [
                'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=photo+of+technician+holding+HDMI+adapter+next+to+LED+screen+control+box%2C+realistic+documentary+style&image_size=square',
              ],
            },
            {
              id: 't2-ce2',
              createdAt: '2026-04-10 14:05:50',
              submitterId: '4',
              submitterName: '张大浩',
              remark: '电源与走线已重新整理，现场可通行无绊线风险。',
              photos: [
                'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=photo+of+cable+management+under+exhibition+booth%2C+taped+cables%2C+safety+signs%2C+realistic+documentary+style&image_size=square',
              ],
            },
            {
              id: 't2-ce3',
              createdAt: '2026-04-10 14:38:10',
              submitterId: '3',
              submitterName: '张大河',
              remark: '联调完成，画面/音频/控制台均正常。',
              photos: [
                'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=photo+of+LED+screen+displaying+test+pattern+at+exhibition%2C+technician+checking+control+panel%2C+realistic+documentary+style&image_size=square',
              ],
            },
          ],
        },
        {
          id: 't3',
          taskName: '测试设备',
          executorId: '4',
          executorName: '张大浩',
          photos: [
            'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=photo+of+exhibition+equipment+testing+process+checklist+and+device+status+lights%2C+realistic%2C+documentary+style%2C+neutral+lighting&image_size=square',
          ],
          completedTime: '2026-04-10 16:10:00',
          status: 'completed',
        },
        {
          id: 't4',
          taskName: '展台搭建',
          executorId: '2',
          executorName: '张大海',
          memberIds: ['1', '3', '4'],
          memberNames: ['刘小梅', '张大河', '张大浩'],
          photos: [
            'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=photo+of+exhibition+booth+construction+in+progress%2C+workers+assembling+structure%2C+realistic%2C+documentary+style%2C+neutral+lighting&image_size=square',
          ],
          status: 'pending',
        },
      ],
    },
    {
      id: '2',
      name: '2026科技博览会',
      managerId: '2',
      managerName: '张大海',
      startTime: '2026-05-10',
      endTime: '2026-05-20',
      locations: ['展馆 B'],
      status: 'completed',
      description: '主流 IT 公司的技术展览会。',
      members: [
        { id: '1', name: '刘小梅', role: '执行人员' },
        { id: '2', name: '张大海', role: '项目经理' },
      ],
      equipment: [],
      completionConfirmed: true,
      completionTime: '2026-05-21 14:30:00',
      completionConfirmedById: '1',
      completionConfirmedByName: '系统管理员',
    },
    {
      id: '3',
      name: '2026夏季发布会项目',
      managerId: '3',
      managerName: '张大河',
      startTime: '2026-06-05',
      endTime: '2026-06-12',
      locations: ['展馆 C', 'VIP 区'],
      status: 'active',
      description: '新品发布会现场执行与设备保障。',
      members: [
        { id: '1', name: '刘小梅', role: '执行人员' },
        { id: '3', name: '张大河', role: '项目经理' },
        { id: '5', name: '张大涵', role: '普通员工' },
      ],
      equipment: [
        { id: '1', name: '55寸 LED 显示屏', quantity: 6 },
        { id: '2', name: '智能门禁闸机', quantity: 2 },
      ],
      completionConfirmed: false,
    },
  ],
  deviceTypes: [
    {
      id: 'dt1',
      name: '55寸 LED 显示屏',
      photoUrl: 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=professional+LED+panel+exhibition+equipment%2C+studio+lighting%2C+clean+background&image_size=square',
      storageLocation: '仓库A-1区',
    },
    {
      id: 'dt2',
      name: '智能门禁闸机',
      photoUrl: 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=smart+access+gate+security+equipment%2C+studio+lighting%2C+clean+background&image_size=square',
      storageLocation: '仓库B-2区',
    },
  ],
  deviceItems: [
    {
      id: 'di1',
      deviceTypeId: 'dt1',
      code: 'LED-55-A1-001',
      inboundTime: '2026-03-01 10:00:00',
      status: 'idle',
    },
    {
      id: 'di2',
      deviceTypeId: 'dt1',
      code: 'LED-55-A1-002',
      inboundTime: '2026-03-01 10:10:00',
      status: 'in_use',
      inUseStartTime: '2026-04-01 09:30:00',
      projectId: '1',
      projectName: '2026春季车展项目',
    },
    {
      id: 'di9',
      deviceTypeId: 'dt1',
      code: 'LED-55-A1-006',
      inboundTime: '2026-03-01 10:50:00',
      status: 'in_use',
      inUseStartTime: '2026-04-06 11:10:00',
      projectId: '1',
      projectName: '2026春季车展项目',
    },
    {
      id: 'di10',
      deviceTypeId: 'dt1',
      code: 'LED-55-A1-007',
      inboundTime: '2026-03-01 11:00:00',
      status: 'in_use',
      inUseStartTime: '2026-04-06 11:10:00',
      projectId: '1',
      projectName: '2026春季车展项目',
    },
    {
      id: 'di3',
      deviceTypeId: 'dt1',
      code: 'LED-55-A1-003',
      inboundTime: '2026-03-01 10:20:00',
      status: 'maintenance',
      maintenanceType: 'repair',
      maintenanceStartTime: '2026-04-05 10:00:00',
    },
    {
      id: 'di4',
      deviceTypeId: 'dt1',
      code: 'LED-55-A1-004',
      inboundTime: '2026-03-01 10:30:00',
      status: 'borrowed',
      borrowedTime: '2026-04-05 13:00:00',
      borrowedTo: '合作方-展馆A运营',
    },
    {
      id: 'di5',
      deviceTypeId: 'dt1',
      code: 'LED-55-A1-005',
      inboundTime: '2026-03-01 10:40:00',
      status: 'scrapped',
      scrappedTime: '2026-04-15 19:20:00',
      scrapNote: '屏幕出现亮线，疑似运输受压，判定报废。',
    },
    {
      id: 'di6',
      deviceTypeId: 'dt2',
      code: 'SG-200-001',
      inboundTime: '2026-03-10 09:00:00',
      status: 'idle',
    },
    {
      id: 'di7',
      deviceTypeId: 'dt2',
      code: 'SG-200-002',
      inboundTime: '2026-03-10 09:10:00',
      status: 'in_use',
      inUseStartTime: '2026-04-02 08:30:00',
      projectId: '1',
      projectName: '2026春季车展项目',
    },
    {
      id: 'di11',
      deviceTypeId: 'dt2',
      code: 'SG-200-004',
      inboundTime: '2026-03-10 09:30:00',
      status: 'in_use',
      inUseStartTime: '2026-04-08 09:00:00',
      projectId: '1',
      projectName: '2026春季车展项目',
    },
    {
      id: 'di12',
      deviceTypeId: 'dt2',
      code: 'SG-200-005',
      inboundTime: '2026-03-10 09:40:00',
      status: 'in_use',
      inUseStartTime: '2026-06-06 10:00:00',
      projectId: '3',
      projectName: '2026夏季发布会项目',
    },
    {
      id: 'di13',
      deviceTypeId: 'dt1',
      code: 'LED-55-A1-008',
      inboundTime: '2026-03-01 11:10:00',
      status: 'in_use',
      inUseStartTime: '2026-06-06 10:00:00',
      projectId: '3',
      projectName: '2026夏季发布会项目',
    },
    {
      id: 'di8',
      deviceTypeId: 'dt2',
      code: 'SG-200-003',
      inboundTime: '2026-03-10 09:20:00',
      status: 'maintenance',
      maintenanceType: 'cleaning',
      maintenanceStartTime: '2026-04-03 09:00:00',
    },
  ],

  deviceItemEvents: [
    {
      id: 'ev_di2_1',
      deviceItemId: 'di2',
      type: 'in_use',
      startTime: '2026-03-18 09:00:00',
      endTime: '2026-03-22 18:00:00',
      projectId: '1',
      projectName: '2026春季车展项目',
    },
    {
      id: 'ev_di2_2',
      deviceItemId: 'di2',
      type: 'maintenance',
      startTime: '2026-03-23 10:00:00',
      endTime: '2026-03-23 16:00:00',
      maintenanceType: 'repair',
    },
    {
      id: 'ev_di2_3',
      deviceItemId: 'di2',
      type: 'borrowed',
      startTime: '2026-03-26 09:00:00',
      endTime: '2026-03-28 18:00:00',
      borrowedTo: '合作方-展馆A运营',
    },
    {
      id: 'ev_di2_4',
      deviceItemId: 'di2',
      type: 'in_use',
      startTime: '2026-04-01 09:30:00',
      endTime: '2026-04-06 18:00:00',
      projectId: '1',
      projectName: '2026春季车展项目',
    },
    {
      id: 'ev_di7_1',
      deviceItemId: 'di7',
      type: 'in_use',
      startTime: '2026-03-20 09:00:00',
      endTime: '2026-03-25 18:00:00',
      projectId: '1',
      projectName: '2026春季车展项目',
    },
    {
      id: 'ev_di7_2',
      deviceItemId: 'di7',
      type: 'maintenance',
      startTime: '2026-03-26 10:00:00',
      endTime: '2026-03-26 17:00:00',
      maintenanceType: 'cleaning',
    },
    {
      id: 'ev_di7_3',
      deviceItemId: 'di7',
      type: 'in_use',
      startTime: '2026-04-02 08:30:00',
      endTime: '2026-04-07 18:30:00',
      projectId: '1',
      projectName: '2026春季车展项目',
    },
    {
      id: 'ev_di7_4',
      deviceItemId: 'di7',
      type: 'borrowed',
      startTime: '2026-04-09 09:00:00',
      endTime: '2026-04-12 18:00:00',
      borrowedTo: '合作方-展馆A运营',
    },
    {
      id: 'ev_di7_5',
      deviceItemId: 'di7',
      type: 'in_use',
      startTime: '2026-04-13 09:00:00',
      endTime: '2026-04-15 18:00:00',
      projectId: '2',
      projectName: '2026科技博览会',
    },
  ],
  leaveRequests: [
    {
      id: '1001',
      userId: '1',
      userName: '刘小梅',
      startDate: '2026-04-07',
      endDate: '2026-04-07',
      type: 'annual',
      reason: '原型演示：已通过的请假申请',
      status: 'approved',
    },
    {
      id: '1003',
      userId: '4',
      userName: '张大浩',
      startDate: '2026-04-12',
      endDate: '2026-04-12',
      type: 'personal',
      reason: '原型演示：审批中（已由当前用户审批，通过后流转中）',
      status: 'processing',
      reviewedAt: '2026-04-11 10:30:00',
      reviewedByName: '刘小梅',
      reviewRemark: '已通过，流转中',
    },
    {
      id: '1',
      userId: '4',
      userName: '张大浩',
      startDate: '2026-04-20',
      endDate: '2026-04-22',
      type: 'annual',
      reason: '个人家庭旅行',
      status: 'pending',
    },
    {
      id: '4',
      userId: '3',
      userName: '张大河',
      startDate: '2026-04-16',
      endDate: '2026-04-16',
      type: 'personal',
      reason: '家中临时有事请假半天（按天计）',
      status: 'approved',
    },
    {
      id: '5',
      userId: '5',
      userName: '张大涵',
      startDate: '2026-04-11',
      endDate: '2026-04-12',
      type: 'sick',
      reason: '感冒发烧就医休息',
      status: 'pending',
    },
    {
      id: '6',
      userId: '2',
      userName: '张大海',
      startDate: '2026-04-02',
      endDate: '2026-04-03',
      type: 'annual',
      reason: '年度休假安排',
      status: 'rejected',
    },
    {
      id: '2',
      userId: '4',
      userName: '张大浩',
      startDate: '2026-04-18',
      endDate: '2026-04-18',
      type: 'compensatory',
      reason: '累计加班换休',
      status: 'approved',
    },
    {
      id: '1005',
      userId: '3',
      userName: '张大河',
      startDate: '2026-04-25',
      endDate: '2026-04-25',
      type: 'personal',
      reason: '原型演示：与他人调休重叠的请假',
      status: 'approved',
    },
    {
      id: '1006',
      userId: '2',
      userName: '张大海',
      startDate: '2026-04-24',
      endDate: '2026-04-25',
      type: 'compensatory',
      reason: '调休申请（待审批-重叠示例2）',
      status: 'pending',
    },
    {
      id: '3',
      userId: '5',
      userName: '张大涵',
      startDate: '2026-04-25',
      endDate: '2026-04-25',
      type: 'compensatory',
      reason: '调休申请（待审批）',
      status: 'pending',
    },
  ],
  overtimeRequests: [
    {
      id: '1002',
      userId: '1',
      userName: '刘小梅',
      date: '2026-04-09',
      startTime: '18:30',
      endTime: '20:00',
      totalMinutes: 90,
      type: 'weekday',
      reason: '原型演示：已驳回的加班申请',
      status: 'rejected',
    },
    {
      id: '1004',
      userId: '1',
      userName: '刘小梅',
      date: '2026-04-11',
      startTime: '19:00',
      endTime: '21:00',
      totalMinutes: 120,
      type: 'weekday',
      reason: '原型演示：审批中的加班申请',
      status: 'processing',
    },
    {
      id: '1',
      userId: '4',
      userName: '张大浩',
      date: '2026-04-10',
      startTime: '18:00',
      endTime: '21:00',
      totalMinutes: 180,
      type: 'weekday',
      reason: '项目紧急上线，赶工期。',
      status: 'approved',
    },
    {
      id: '2',
      userId: '4',
      userName: '张大浩',
      date: '2026-03-28',
      startTime: '18:30',
      endTime: '22:30',
      totalMinutes: 240,
      type: 'weekday',
      reason: '展会布展准备。',
      status: 'approved',
    },
    {
      id: '3',
      userId: '5',
      userName: '张大涵',
      date: '2026-04-06',
      startTime: '19:00',
      endTime: '22:00',
      totalMinutes: 180,
      type: 'weekday',
      reason: '设备整理与盘点。',
      status: 'approved',
    },
    {
      id: '4',
      userId: '5',
      userName: '张大涵',
      date: '2026-04-08',
      startTime: '18:00',
      endTime: '20:00',
      totalMinutes: 120,
      type: 'weekday',
      reason: '临时加班处理突发事项。',
      status: 'pending',
    },
  ],

  makeupCardRequests: [
    {
      id: '1005',
      userId: '1',
      userName: '刘小梅',
      date: '2026-04-10',
      punchType: 'start',
      reason: '原型演示：已撤销的补卡申请（可点击回填重提）',
      status: 'canceled',
      canceledAt: '2026-04-10 10:15:00',
      canceledByName: '刘小梅',
    },
    {
      id: '1',
      userId: '4',
      userName: '张大浩',
      date: '2026-04-09',
      punchType: 'start',
      reason: '外出途中网络异常，未能及时打卡。',
      status: 'pending',
    },
    {
      id: '2',
      userId: '5',
      userName: '张大涵',
      date: '2026-04-08',
      punchType: 'end',
      reason: '手机没电导致漏打卡，已补充说明。',
      status: 'pending',
    },
  ],

  annualLeaveEnabled: true,

  mobileTasks: [
    {
      id: 'task-1',
      projectId: 'proj-1',
      projectName: 'A市智慧园区建设',
      title: '摄像头设备安装与调试',
      description: '需在A区南门安装3台高空抛物摄像头，并完成网络连通测试。',
      status: 'todo',
      photos: [],
      remark: '',
      completedAt: ''
    },
    {
      id: 'task-2',
      projectId: 'proj-1',
      projectName: 'A市智慧园区建设',
      title: '门禁系统线缆部署',
      description: '北门门禁系统电源及信号线缆铺设',
      status: 'done',
      photos: ['https://zos.alipayobjects.com/rmsportal/jkjgkEfvpUPVyRjUImniVslZfWPnJuuZ.png'],
      remark: '线缆已铺设完成，通电测试正常',
      completedAt: '2023-10-15 14:30:00'
    }
  ],
  mobileCompletions: [
    {
      id: 'comp-1',
      projectId: 'proj-1',
      projectName: 'A市智慧园区建设',
      title: '一期监控设备安装完工确认',
      description: 'A区及B区所有监控设备均已安装调试完毕，现申请阶段性完工确认。',
      creatorName: '张三',
      createdAt: '2023-10-16 09:00:00',
      status: 'pending',
      confirmerName: '',
      confirmedAt: '',
      opinion: ''
    },
    {
      id: 'comp-2',
      projectId: 'proj-2',
      projectName: 'B区数据中心机房改造',
      title: '机房防静电地板铺设确认',
      description: '防静电地板已铺设完成，且已通过相关阻值测试。',
      creatorName: '李四',
      createdAt: '2023-10-10 10:00:00',
      status: 'confirmed',
      confirmerName: '王经理',
      confirmedAt: '2023-10-11 14:00:00',
      opinion: '现场查看没问题，同意完工'
    }
  ],

  projectWorkTasks: [
    {
      id: 'pwt-1',
      projectId: '1',
      title: '展馆 A 入口设备点检',
      memberIds: ['1', '3'],
      assigneeUserId: '1',
      status: 'todo',
      startTime: '2026-04-10 09:00',
      endTime: '2026-04-10 12:00',
      dueAt: '2026-04-10 12:00:00',
    },
    {
      id: 'pwt-2',
      projectId: '1',
      title: 'LED 显示屏上电测试',
      memberIds: ['1'],
      assigneeUserId: '1',
      status: 'doing',
      startTime: '2026-04-10 13:30',
      endTime: '2026-04-10 18:00',
      dueAt: '2026-04-10 18:00:00',
      confirmedAt: '2026-04-10 09:10:00',
      processRecords: [
        {
          id: 'pwt-2-r1',
          taskId: 'pwt-2',
          text: '已完成上电自检，电源指示正常，屏体无异常闪烁。',
          photos: [
            'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=photo+of+led+display+power+test+in+an+exhibition+hall%2C+realistic%2C+documentary+style%2C+neutral+lighting&image_size=square',
          ],
          createdAt: '2026-04-10 10:20:00',
          createdById: '1',
          createdByName: '刘小梅',
        },
      ],
    },
    {
      id: 'pwt-3',
      projectId: '1',
      title: '闸机布线复核',
      memberIds: ['4'],
      assigneeUserId: '4',
      status: 'done',
      dueAt: '2026-04-09 18:00:00',
      confirmedAt: '2026-04-09 10:05:00',
      completedAt: '2026-04-09 17:30:00',
      completionRemark: '现场已复核，走线无松动。',
      completionPhotos: [
        'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=photo+of+access+gate+cabling+inspection+with+labels+and+tidy+wires%2C+realistic%2C+documentary+style%2C+neutral+lighting&image_size=square',
      ],
      processRecords: [
        {
          id: 'pwt-3-r1',
          taskId: 'pwt-3',
          text: '复核走线与端子压接，线号标识清晰。',
          photos: [
            'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=photo+of+cable+labels+and+terminal+block+inspection%2C+realistic%2C+documentary+style%2C+neutral+lighting&image_size=square',
          ],
          createdAt: '2026-04-09 14:10:00',
          updatedAt: '2026-04-09 15:30:00',
        },
      ],
    },
    {
      id: 'pwt-4',
      projectId: '3',
      title: 'VIP 区引导标识安装',
      memberIds: ['1', '5'],
      assigneeUserId: '1',
      status: 'todo',
      dueAt: '2026-06-06 10:00:00',
    },
  ],

  projectCreateDraft: {},

  login: (phone, password) => {
    const { users } = get();
    const p = String(phone || '').trim();
    const u = users.find((x) => x.phone === p);
    if (!u) return false;
    if ((u.password || '') !== String(password || '')) return false;
    set({ currentUser: u, isAuthenticated: true });
    return true;
  },
  logout: () => {
    set({ isAuthenticated: false });
  },
  setCurrentUser: (user) => set({ currentUser: user }),
  updateUserPassword: (userId, newPassword) =>
    set((state) => ({
      users: state.users.map((u) => (u.id === userId ? { ...u, password: newPassword } : u)),
      currentUser: state.currentUser.id === userId ? { ...state.currentUser, password: newPassword } : state.currentUser,
    })),

  setAttendanceRecords: (records) => set({ attendanceRecords: records }),
  setMobileAttendanceRecords: (records) => set({ mobileAttendanceRecords: records }),
  setProjects: (projects) => set({ projects: projects }),
  createProject: (payload) =>
    set((state) => {
      const manager = state.users.find((u) => u.id === payload.managerId);
      const item: Project = {
        id: String(Date.now()),
        name: payload.name,
        managerId: payload.managerId,
        managerName: manager?.name || '未知',
        startTime: payload.startTime,
        endTime: payload.endTime,
        locations: payload.locations || [],
        status: 'pending',
        description: payload.description || '',
        completionConfirmed: false,
        punchCheckInTime: payload.punchCheckInTime || '09:00',
        punchCheckOutTime: payload.punchCheckOutTime || '18:00',
      };
      return { projects: [item, ...state.projects] };
    }),

  setProjectCreateDraft: (draft) =>
    set((state) => ({
      projectCreateDraft: { ...state.projectCreateDraft, ...draft },
    })),
  clearProjectCreateDraft: () => set({ projectCreateDraft: {} }),
  setDeviceTypes: (types) => set({ deviceTypes: types }),
  setDeviceItems: (items) => set({ deviceItems: items }),
  updateDeviceType: (id, patch) =>
    set((state) => ({
      deviceTypes: state.deviceTypes.map((t) => (t.id === id ? { ...t, ...patch } : t)),
    })),
  upsertDeviceItem: (item) =>
    set((state) => {
      const exists = state.deviceItems.some((x) => x.id === item.id);
      return {
        deviceItems: exists
          ? state.deviceItems.map((x) => (x.id === item.id ? item : x))
          : [item, ...state.deviceItems],
      };
    }),
  deleteDeviceItem: (id) =>
    set((state) => ({
      deviceItems: state.deviceItems.filter((x) => x.id !== id),
    })),
  setUsers: (users) => set({ users }),
  setDepartments: (departments) => set({ departments }),
  addNotice: (notice) => set((state) => ({ notices: [notice, ...state.notices] })),
  updateNotice: (id, patch) =>
    set((state) => ({
      notices: state.notices.map((n) => (n.id === id ? ({ ...n, ...patch } as Notice) : n)),
    })),
  publishNotice: (id) =>
    set((state) => {
      const now = new Date();
      const pad = (n: number) => String(n).padStart(2, '0');
      const at = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
      return {
        notices: state.notices.map((n) =>
          n.id === id
            ? ({
              ...n,
              status: 'published',
              publishedAt: at,
              updatedAt: at,
            } as Notice)
            : n
        ),
      };
    }),
  revokeNotice: (id) =>
    set((state) => ({
      notices: state.notices.map((n) => (n.id === id ? ({ ...n, status: 'unpublished' } as Notice) : n)),
    })),
  deleteNotice: (id) => set((state) => ({ notices: state.notices.filter((n) => n.id !== id) })),
  addOvertimeRequest: (req) =>
    set((state) => ({
      overtimeRequests: [req, ...state.overtimeRequests],
    })),
  updateLeaveRequest: (id, patch) =>
    set((state) => ({
      leaveRequests: state.leaveRequests.map((r) => (r.id === id ? ({ ...r, ...patch } as LeaveRequest) : r)),
    })),
  updateOvertimeRequest: (id, patch) =>
    set((state) => ({
      overtimeRequests: state.overtimeRequests.map((r) => (r.id === id ? ({ ...r, ...patch } as OvertimeRequest) : r)),
    })),
  updateMakeupCardRequest: (id, patch) =>
    set((state) => ({
      makeupCardRequests: state.makeupCardRequests.map((r) => (r.id === id ? ({ ...r, ...patch } as MakeupCardRequest) : r)),
    })),

  setAnnualLeaveEnabled: (enabled) => set({ annualLeaveEnabled: enabled }),

  completeMobileTask: (id, data) =>
    set((state) => {
      const now = new Date();
      const timeString = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
      return {
        mobileTasks: state.mobileTasks.map((t) =>
          t.id === id
            ? { ...t, status: 'done', remark: data.remark, photos: data.photos, completedAt: timeString }
            : t
        ),
      };
    }),

  updateMobileTaskStatus: (id, status) =>
    set((state) => ({
      mobileTasks: state.mobileTasks.map((t) => (t.id === id ? { ...t, status } : t)),
    })),

  confirmProjectWorkTask: (id) => {
    const task = get().projectWorkTasks.find((t) => t.id === id);
    if (!task) return { ok: false, message: '任务不存在' };
    if (task.status === 'done') return { ok: false, message: '任务已完成，无需确认' };
    if (task.status === 'doing') return { ok: true, message: '已确认' };

    const now = new Date();
    const timeString = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;

    set((state) => ({
      projectWorkTasks: state.projectWorkTasks.map((t) =>
        t.id === id
          ? ({
            ...t,
            status: 'doing',
            confirmedAt: t.confirmedAt || timeString,
          } as ProjectWorkTask)
          : t
      ),
    }));

    return { ok: true, message: '已确认任务' };
  },

  addProjectWorkTaskProcessRecord: (taskId, payload) => {
    const task = get().projectWorkTasks.find((t) => t.id === taskId);
    if (!task) return { ok: false, message: '任务不存在' };
    if (task.status !== 'doing') return { ok: false, message: '请先确认任务后再填报' };
    const text = String(payload.text || '').trim();
    const photos = (payload.photos || []).filter(Boolean);
    if (!text) return { ok: false, message: '请填写过程说明' };
    if (photos.length === 0) return { ok: false, message: '请至少上传 1 张图片' };

    const now = new Date();
    const timeString = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
    const recordId = `pwt-${String(now.getTime())}`;
    const rec: ProjectWorkTaskProcessRecord = {
      id: recordId,
      taskId,
      text,
      photos,
      createdAt: timeString,
      createdById: get().currentUser.id,
      createdByName: get().currentUser.name,
    };

    set((state) => ({
      projectWorkTasks: state.projectWorkTasks.map((t) =>
        t.id === taskId ? ({ ...t, processRecords: [rec, ...((t.processRecords || []) as ProjectWorkTaskProcessRecord[])] } as ProjectWorkTask) : t
      ),
    }));

    return { ok: true, message: '已新增记录', recordId };
  },

  updateProjectWorkTaskProcessRecord: (taskId, recordId, patch) => {
    const task = get().projectWorkTasks.find((t) => t.id === taskId);
    if (!task) return { ok: false, message: '任务不存在' };
    if (task.status !== 'doing') return { ok: false, message: '仅进行中的任务可编辑记录' };
    const list = (task.processRecords || []) as ProjectWorkTaskProcessRecord[];
    const hit = list.find((r) => r.id === recordId);
    if (!hit) return { ok: false, message: '记录不存在' };

    const nextText = patch.text === undefined ? hit.text : String(patch.text || '').trim();
    const nextPhotos = patch.photos === undefined ? hit.photos : (patch.photos || []).filter(Boolean);
    if (!nextText) return { ok: false, message: '请填写过程说明' };
    if (nextPhotos.length === 0) return { ok: false, message: '请至少上传 1 张图片' };

    const now = new Date();
    const timeString = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;

    set((state) => ({
      projectWorkTasks: state.projectWorkTasks.map((t) => {
        if (t.id !== taskId) return t;
        const records = ((t.processRecords || []) as ProjectWorkTaskProcessRecord[]).map((r) =>
          r.id === recordId ? ({ ...r, text: nextText, photos: nextPhotos, updatedAt: timeString } as ProjectWorkTaskProcessRecord) : r
        );
        return { ...t, processRecords: records } as ProjectWorkTask;
      }),
    }));

    return { ok: true, message: '已保存记录' };
  },

  deleteProjectWorkTaskProcessRecord: (taskId, recordId) => {
    const task = get().projectWorkTasks.find((t) => t.id === taskId);
    if (!task) return { ok: false, message: '任务不存在' };
    if (task.status !== 'doing') return { ok: false, message: '仅进行中的任务可删除记录' };

    set((state) => ({
      projectWorkTasks: state.projectWorkTasks.map((t) => {
        if (t.id !== taskId) return t;
        const records = ((t.processRecords || []) as ProjectWorkTaskProcessRecord[]).filter((r) => r.id !== recordId);
        return { ...t, processRecords: records } as ProjectWorkTask;
      }),
    }));

    return { ok: true, message: '已删除记录' };
  },

  completeProjectWorkTask: (id) => {
    const task = get().projectWorkTasks.find((t) => t.id === id);
    if (!task) return { ok: false, message: '任务不存在' };
    if (task.status === 'todo') return { ok: false, message: '请先确认任务' };
    if (task.status === 'done') return { ok: true, message: '任务已完成' };

    const recordsLen = ((task.processRecords || []) as ProjectWorkTaskProcessRecord[]).length;
    if (recordsLen < 1) return { ok: false, message: '至少新增 1 条过程记录后才能完成确认' };

    const now = new Date();
    const timeString = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;

    set((state) => ({
      projectWorkTasks: state.projectWorkTasks.map((t) => (t.id === id ? ({ ...t, status: 'done', completedAt: timeString } as ProjectWorkTask) : t)),
    }));

    return { ok: true, message: '已完成确认' };
  },

  addProjectWorkTask: (task) =>
    set((state) => {
      const id = task.id || String(Date.now());
      const normalized: ProjectWorkTask = {
        id,
        projectId: task.projectId,
        title: task.title,
        memberIds: task.memberIds,
        assigneeUserId: task.assigneeUserId,
        status: task.status,
        startTime: task.startTime,
        endTime: task.endTime,
        dueAt: task.dueAt,
        confirmedAt: task.confirmedAt,
        completedAt: task.completedAt,
        completionRemark: task.completionRemark,
        completionPhotos: task.completionPhotos,
        processRecords: task.processRecords,
      };
      return { projectWorkTasks: [normalized, ...state.projectWorkTasks] };
    }),

  updateProjectWorkTask: (id, patch) =>
    set((state) => ({
      projectWorkTasks: state.projectWorkTasks.map((t) => (t.id === id ? ({ ...t, ...patch } as ProjectWorkTask) : t)),
    })),

  deleteProjectWorkTask: (id) =>
    set((state) => ({
      projectWorkTasks: state.projectWorkTasks.filter((t) => t.id !== id),
    })),

  confirmProjectCompletion: (projectId, patch) =>
    set((state) => ({
      projects: state.projects.map((p) => (p.id === projectId ? ({ ...p, ...patch } as Project) : p)),
    })),

  addProjectMembers: (projectId, userIds) =>
    set((state) => {
      const activeUsers = state.users.filter((u) => u.status === 'active');
      const nextMembersById = new Map<string, { id: string; name: string; role: string }>();
      const nextProjects = state.projects.map((p) => {
        if (p.id !== projectId) return p;
        (p.members || []).forEach((m) => nextMembersById.set(m.id, m));
        userIds.forEach((uid) => {
          const u = activeUsers.find((x) => x.id === uid);
          if (!u) return;
          if (nextMembersById.has(uid)) return;
          nextMembersById.set(uid, { id: uid, name: u.name, role: '参与人员' });
        });
        return { ...p, members: Array.from(nextMembersById.values()) } as Project;
      });
      return { projects: nextProjects };
    }),

  removeProjectMember: (projectId, userId) =>
    set((state) => ({
      projects: state.projects.map((p) =>
        p.id === projectId ? ({ ...p, members: (p.members || []).filter((m) => m.id !== userId) } as Project) : p
      ),
    })),

  addProjectTaskExecution: (projectId, payload) =>
    set((state) => {
      const u = state.users.find((x) => x.id === payload.executorId);
      const executorName = u?.name || '未知';
      const memberIds = payload.memberIds;
      const memberNames = (memberIds || [])
        .map((id) => state.users.find((x) => x.id === id)?.name)
        .filter(Boolean) as string[];
      const item = {
        id: String(Date.now()),
        taskName: payload.taskName,
        groupId: payload.groupId,
        groupName: payload.groupName,
        executorId: payload.executorId,
        executorName,
        memberIds: memberIds || [],
        memberNames,
        startTime: payload.startTime,
        endTime: payload.endTime,
        photos: payload.photos || [],
        status: 'pending' as const,
        completionEntries: [],
      };
      return {
        projects: state.projects.map((p) =>
          p.id === projectId
            ? ({ ...p, taskExecutions: [item, ...(p.taskExecutions || [])] } as Project)
            : p
        ),
      };
    }),

  updateProjectTaskExecution: (projectId, taskId, patch) =>
    set((state) => ({
      projects: state.projects.map((p) => {
        if (p.id !== projectId) return p;
        const next = (p.taskExecutions || []).map((t) => (t.id === taskId ? ({ ...t, ...patch } as ProjectTaskExecution) : t));
        return { ...p, taskExecutions: next } as Project;
      }),
    })),

  removeProjectTaskExecution: (projectId, taskId) =>
    set((state) => ({
      projects: state.projects.map((p) => {
        if (p.id !== projectId) return p;
        return { ...p, taskExecutions: (p.taskExecutions || []).filter((t) => t.id !== taskId) } as Project;
      }),
    })),

  addProjectTaskGroup: (projectId, payload) =>
    set((state) => {
      const leaderName = state.users.find((u) => u.id === payload.leaderId)?.name || '未知';
      const item: ProjectTaskGroup = {
        id: String(Date.now()),
        name: payload.name,
        leaderId: payload.leaderId,
        leaderName,
      };
      return {
        projects: state.projects.map((p) => (p.id === projectId ? ({ ...p, taskGroups: [item, ...(p.taskGroups || [])] } as Project) : p)),
      };
    }),

  updateProjectTaskGroup: (projectId, groupId, patch) =>
    set((state) => {
      const leaderName = patch.leaderId ? state.users.find((u) => u.id === patch.leaderId)?.name || '未知' : undefined;
      return {
        projects: state.projects.map((p) => {
          if (p.id !== projectId) return p;
          const nextGroups = (p.taskGroups || []).map((g) =>
            g.id === groupId
              ? ({
                ...g,
                ...patch,
                leaderName: leaderName ?? g.leaderName,
              } as ProjectTaskGroup)
              : g
          );
          const nextExecutions = (p.taskExecutions || []).map((t) => {
            if (t.groupId !== groupId) return t;
            const g = nextGroups.find((x) => x.id === groupId);
            if (!g) return { ...t, groupId: undefined, groupName: undefined } as ProjectTaskExecution;
            return {
              ...t,
              groupName: g.name,
            } as ProjectTaskExecution;
          });
          return { ...p, taskGroups: nextGroups, taskExecutions: nextExecutions } as Project;
        }),
      };
    }),

  removeProjectTaskGroup: (projectId, groupId) =>
    set((state) => ({
      projects: state.projects.map((p) => {
        if (p.id !== projectId) return p;
        const nextGroups = (p.taskGroups || []).filter((g) => g.id !== groupId);
        const nextExecutions = (p.taskExecutions || []).map((t) =>
          t.groupId === groupId ? ({ ...t, groupId: undefined, groupName: undefined } as ProjectTaskExecution) : t
        );
        return { ...p, taskGroups: nextGroups, taskExecutions: nextExecutions } as Project;
      }),
    })),

  addProjectTaskCompletionEntry: (projectId, taskId, payload) =>
    set((state) => {
      const project = state.projects.find((p) => p.id === projectId);
      if (!project) return {};
      const submitter = state.users.find((x) => x.id === payload.submitterId);
      const submitterName = submitter?.name || '未知';

      const now = new Date();
      const pad = (n: number) => String(n).padStart(2, '0');
      const at = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;

      return {
        projects: state.projects.map((p) => {
          if (p.id !== projectId) return p;
          const next = (p.taskExecutions || []).map((t) => {
            if (t.id !== taskId) return t;
            const entry = {
              id: String(Date.now()),
              createdAt: at,
              submitterId: payload.submitterId,
              submitterName,
              remark: payload.remark,
              photos: payload.photos || [],
            };
            const prev = (t.completionEntries || []) as any[];
            return { ...t, completionEntries: [entry, ...prev] } as ProjectTaskExecution;
          });
          return { ...p, taskExecutions: next } as Project;
        }),
      };
    }),

  removeProjectTaskCompletionEntry: (projectId, taskId, entryId) =>
    set((state) => ({
      projects: state.projects.map((p) => {
        if (p.id !== projectId) return p;
        const next = (p.taskExecutions || []).map((t) => {
          if (t.id !== taskId) return t;
          const prev = (t.completionEntries || []) as any[];
          return { ...t, completionEntries: prev.filter((x) => x.id !== entryId) } as ProjectTaskExecution;
        });
        return { ...p, taskExecutions: next } as Project;
      }),
    })),

  addProjectEquipment: (projectId, payload) =>
    set((state) => {
      const dt = state.deviceTypes.find((x) => x.id === payload.deviceTypeId);
      const name = dt?.name || '未知设备';
      const qty = Number(payload.quantity || 0);
      if (!qty || qty <= 0) return {};
      return {
        projects: state.projects.map((p) => {
          if (p.id !== projectId) return p;
          const prev = p.equipment || [];
          const hit = prev.find((x) => x.id === payload.deviceTypeId);
          if (hit) {
            return {
              ...p,
              equipment: prev.map((x) => (x.id === payload.deviceTypeId ? { ...x, quantity: x.quantity + qty } : x)),
            } as Project;
          }
          return { ...p, equipment: [{ id: payload.deviceTypeId, name, quantity: qty }, ...prev] } as Project;
        }),
      };
    }),

  removeProjectEquipment: (projectId, equipmentId) =>
    set((state) => ({
      projects: state.projects.map((p) =>
        p.id === projectId ? ({ ...p, equipment: (p.equipment || []).filter((e) => e.id !== equipmentId) } as Project) : p
      ),
    })),

  assignDeviceItemsToProject: (projectId, deviceItemIds) =>
    set((state) => {
      const project = state.projects.find((p) => p.id === projectId);
      if (!project) return {};
      const now = new Date();
      const pad = (n: number) => String(n).padStart(2, '0');
      const at = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;

      const targetIds = new Set(deviceItemIds);
      const nextItems = state.deviceItems.map((it) => {
        if (!targetIds.has(it.id)) return it;
        if (it.status !== 'idle') return it;
        return {
          ...it,
          status: 'in_use',
          inUseStartTime: at,
          projectId: project.id,
          projectName: project.name,
        } as DeviceItem;
      });

      return { deviceItems: nextItems };
    }),

  unassignDeviceItemFromProject: (deviceItemId) =>
    set((state) => ({
      deviceItems: state.deviceItems.map((it) =>
        it.id === deviceItemId
          ? ({
            ...it,
            status: 'idle',
            inUseStartTime: undefined,
            projectId: undefined,
            projectName: undefined,
          } as DeviceItem)
          : it
      ),
    })),

  addProjectExceptionFeedback: (projectId, payload) =>
    set((state) => {
      const now = new Date();
      const pad = (n: number) => String(n).padStart(2, '0');
      const at = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
      const cu = state.currentUser;
      const item: ProjectExceptionFeedback = {
        id: String(Date.now()),
        content: payload.content,
        photos: payload.photos || [],
        createdAt: at,
        createdById: cu.id,
        createdByName: cu.name,
      };
      return {
        projects: state.projects.map((p) =>
          p.id === projectId
            ? ({ ...p, exceptionFeedbacks: [item, ...(p.exceptionFeedbacks || [])] } as Project)
            : p
        ),
      };
    }),

  removeProjectExceptionFeedback: (projectId, feedbackId) =>
    set((state) => ({
      projects: state.projects.map((p) => {
        if (p.id !== projectId) return p;
        return { ...p, exceptionFeedbacks: (p.exceptionFeedbacks || []).filter((x) => x.id !== feedbackId) } as Project;
      }),
    })),

  removeProjectExceptionFeedbackPhoto: (projectId, feedbackId, photoUrl) =>
    set((state) => ({
      projects: state.projects.map((p) => {
        if (p.id !== projectId) return p;
        const next = (p.exceptionFeedbacks || []).map((fb) => {
          if (fb.id !== feedbackId) return fb;
          return { ...fb, photos: (fb.photos || []).filter((u) => u !== photoUrl) } as ProjectExceptionFeedback;
        });
        return { ...p, exceptionFeedbacks: next } as Project;
      }),
    })),

  clearProjectLegacyException: (projectId) =>
    set((state) => ({
      projects: state.projects.map((p) => {
        if (p.id !== projectId) return p;
        return { ...p, exceptionNote: undefined, exceptionPhotos: undefined, exceptionTime: undefined } as Project;
      }),
    })),

  confirmMobileCompletion: (id, data) =>
    set((state) => {
      const now = new Date();
      const timeString = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
      return {
        mobileCompletions: state.mobileCompletions.map((c) =>
          c.id === id
            ? { ...c, status: data.isApproved ? 'confirmed' : 'rejected', opinion: data.opinion, confirmedAt: timeString, confirmerName: state.currentUser?.name || '系统' }
            : c
        ),
      };
    }),

  punchOfficeAttendance: (type) => {
    const pad = (n: number) => String(n).padStart(2, '0');
    const now = new Date();
    const dateKey = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
    const at = `${dateKey} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;

    let result: { ok: boolean; message: string } = { ok: true, message: '打卡成功' };

    set((state) => {
      const currentUser = state.currentUser;
      const idx = state.mobileAttendanceRecords.findIndex(
        (r) => r.userId === currentUser.id && r.type === 'office' && r.checkTime.startsWith(dateKey)
      );
      const exists = idx >= 0 ? state.mobileAttendanceRecords[idx] : undefined;

      if (type === 'check_in') {
        const late = now.getHours() > 9 || (now.getHours() === 9 && now.getMinutes() > 0);
        if (!exists) {
          result = { ok: true, message: '上班打卡成功' };
          return {
            mobileAttendanceRecords: [
              {
                id: String(Date.now()),
                userId: currentUser.id,
                userName: currentUser.name,
                type: 'office',
                checkTime: at,
                checkInTime: at,
                location: '公司总部',
                status: late ? 'late' : 'normal',
              },
              ...state.mobileAttendanceRecords,
            ],
          };
        }
        result = { ok: true, message: exists.checkInTime ? '已更新上班打卡' : '上班打卡成功' };
        const updated = { ...exists, checkTime: at, checkInTime: at, status: late ? 'late' : exists.status };
        return { mobileAttendanceRecords: state.mobileAttendanceRecords.map((r, i) => (i === idx ? updated : r)) };
      }

      if (!exists?.checkInTime) {
        if (!exists) {
          result = { ok: true, message: '下班打卡成功' };
          return {
            mobileAttendanceRecords: [
              {
                id: String(Date.now()),
                userId: currentUser.id,
                userName: currentUser.name,
                type: 'office',
                checkTime: at,
                checkOutTime: at,
                location: '公司总部',
                status: 'normal',
              },
              ...state.mobileAttendanceRecords,
            ],
          };
        }

        result = { ok: true, message: exists.checkOutTime ? '已更新下班打卡' : '下班打卡成功' };
        const updated = { ...exists, checkTime: at, checkOutTime: at };
        return { mobileAttendanceRecords: state.mobileAttendanceRecords.map((r, i) => (i === idx ? updated : r)) };
      }
      result = { ok: true, message: exists.checkOutTime ? '已更新下班打卡' : '下班打卡成功' };
      const updated = { ...exists, checkTime: at, checkOutTime: at };
      return { mobileAttendanceRecords: state.mobileAttendanceRecords.map((r, i) => (i === idx ? updated : r)) };
    });

    return result;
  },

  punchFieldAttendance: (type, payload) => {
    const pad = (n: number) => String(n).padStart(2, '0');
    const now = new Date();
    const dateKey = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
    const at = `${dateKey} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;

    let result: { ok: boolean; message: string } = { ok: true, message: '打卡成功' };

    set((state) => {
      const currentUser = state.currentUser;
      const idx = state.mobileAttendanceRecords.findIndex(
        (r) => r.userId === currentUser.id && r.type === 'field' && r.checkTime.startsWith(dateKey)
      );
      const exists = idx >= 0 ? state.mobileAttendanceRecords[idx] : undefined;

      if (!payload.photoUrl) {
        result = { ok: false, message: '请先上传照片' };
        return {};
      }

      if (type === 'check_in') {
        if (!exists) {
          result = { ok: true, message: '上班打卡成功' };
          return {
            mobileAttendanceRecords: [
              {
                id: String(Date.now()),
                userId: currentUser.id,
                userName: currentUser.name,
                type: 'field',
                checkTime: at,
                checkInTime: at,
                location: '外勤打卡点',
                photoUrl: payload.photoUrl,
                remark: payload.remark,
                status: 'normal',
              },
              ...state.mobileAttendanceRecords,
            ],
          };
        }
        result = { ok: true, message: exists.checkInTime ? '已更新上班打卡' : '上班打卡成功' };
        const updated = { ...exists, checkTime: at, checkInTime: at, photoUrl: payload.photoUrl, remark: payload.remark };
        return { mobileAttendanceRecords: state.mobileAttendanceRecords.map((r, i) => (i === idx ? updated : r)) };
      }

      if (!exists) {
        result = { ok: true, message: '下班打卡成功' };
        return {
          mobileAttendanceRecords: [
            {
              id: String(Date.now()),
              userId: currentUser.id,
              userName: currentUser.name,
              type: 'field',
              checkTime: at,
              checkOutTime: at,
              location: '外勤打卡点',
              photoUrl: payload.photoUrl,
              remark: payload.remark,
              status: 'normal',
            },
            ...state.mobileAttendanceRecords,
          ],
        };
      }

      result = { ok: true, message: exists.checkOutTime ? '已更新下班打卡' : '下班打卡成功' };
      const updated = { ...exists, checkTime: at, checkOutTime: at, photoUrl: payload.photoUrl, remark: payload.remark };
      return { mobileAttendanceRecords: state.mobileAttendanceRecords.map((r, i) => (i === idx ? updated : r)) };
    });

    return result;
  },

  createLeaveRequest: (payload) =>
    set((state) => {
      const currentUser = state.currentUser;
      const item: LeaveRequest = {
        id: String(Date.now()),
        userId: currentUser.id,
        userName: currentUser.name,
        startDate: payload.startDate,
        endDate: payload.endDate,
        type: payload.type,
        reason: payload.reason,
        status: 'pending',
      };
      return { leaveRequests: [item, ...state.leaveRequests] };
    }),

  createMakeupCardRequest: (payload) =>
    set((state) => {
      const currentUser = state.currentUser;
      const item: MakeupCardRequest = {
        id: String(Date.now()),
        userId: currentUser.id,
        userName: currentUser.name,
        date: payload.date,
        punchType: payload.punchType,
        reason: payload.reason,
        status: 'pending',
      };
      return { makeupCardRequests: [item, ...state.makeupCardRequests] };
    }),

  cancelLeaveRequest: (id) =>
    set((state) => {
      const target = state.leaveRequests.find((x) => x.id === id);
      if (!target) return {};
      if (target.status !== 'pending' && target.status !== 'processing') return {};
      if (target.userId !== state.currentUser.id) return {};
      const now = new Date();
      const timeString = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
      return {
        leaveRequests: state.leaveRequests.map((x) =>
          x.id === id ? { ...x, status: 'canceled', canceledAt: timeString, canceledByName: state.currentUser.name } : x
        ),
      };
    }),

  cancelMakeupCardRequest: (id) =>
    set((state) => {
      const target = state.makeupCardRequests.find((x) => x.id === id);
      if (!target) return {};
      if (target.status !== 'pending' && target.status !== 'processing') return {};
      if (target.userId !== state.currentUser.id) return {};
      const now = new Date();
      const timeString = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
      return {
        makeupCardRequests: state.makeupCardRequests.map((x) =>
          x.id === id ? { ...x, status: 'canceled', canceledAt: timeString, canceledByName: state.currentUser.name } : x
        ),
      };
    }),

  cancelOvertimeRequest: (id) =>
    set((state) => {
      const target = state.overtimeRequests.find((x) => x.id === id);
      if (!target) return {};
      if (target.status !== 'pending' && target.status !== 'processing') return {};
      if (target.userId !== state.currentUser.id) return {};
      const now = new Date();
      const timeString = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
      return {
        overtimeRequests: state.overtimeRequests.map((x) =>
          x.id === id ? { ...x, status: 'canceled', canceledAt: timeString, canceledByName: state.currentUser.name } : x
        ),
      };
    }),

  deleteLeaveRequest: (id) =>
    set((state) => {
      const target = state.leaveRequests.find((x) => x.id === id);
      if (!target) return {};
      if (target.userId !== state.currentUser.id) return {};
      return { leaveRequests: state.leaveRequests.filter((x) => x.id !== id) };
    }),

  deleteMakeupCardRequest: (id) =>
    set((state) => {
      const target = state.makeupCardRequests.find((x) => x.id === id);
      if (!target) return {};
      if (target.userId !== state.currentUser.id) return {};
      return { makeupCardRequests: state.makeupCardRequests.filter((x) => x.id !== id) };
    }),

  deleteOvertimeRequest: (id) =>
    set((state) => {
      const target = state.overtimeRequests.find((x) => x.id === id);
      if (!target) return {};
      if (target.userId !== state.currentUser.id) return {};
      return { overtimeRequests: state.overtimeRequests.filter((x) => x.id !== id) };
    }),

  markNoticeRead: (id) =>
    set((state) => (state.noticeReadIds.includes(id) ? {} : { noticeReadIds: [...state.noticeReadIds, id] })),

  markSystemMessageRead: (id) =>
    set((state) =>
      state.systemMessageReadIds.includes(id) ? {} : { systemMessageReadIds: [...state.systemMessageReadIds, id] }
    ),

  updateMyProfile: (patch) =>
    set((state) => {
      const nextUser = { ...state.currentUser, ...patch } as User;
      return {
        currentUser: nextUser,
        users: state.users.map((u) => (u.id === state.currentUser.id ? ({ ...u, ...patch } as User) : u)),
      };
    }),
}));
