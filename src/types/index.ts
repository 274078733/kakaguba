export type UserRole = 'admin' | 'project_manager' | 'task_leader' | 'staff';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  department?: string;
  phone?: string;
  password?: string;
  status: 'active' | 'inactive';
  joinDate: string;
  leaveDate?: string;
  remark?: string;
  annualLeaveDays?: number;
  annualLeaveExpireDate?: string;
}

export interface AttendanceRecord {
  id: string;
  userId: string;
  userName: string;
  type: 'office' | 'field' | 'overtime';
  checkTime: string;
  checkInTime?: string;
  checkOutTime?: string;
  location: string;
  photoUrl?: string;
  remark?: string;
  projectId?: string;
  projectName?: string;
  status: 'normal' | 'late' | 'early' | 'absent';
}

export type ProjectLocation = {
  id: string;
  name?: string;
  address: string;
  latitude: number;
  longitude: number;
  source: 'map_tap' | 'search' | 'current_location';
};

export interface ProjectTaskExecution {
  id: string;
  taskName: string;
  groupId?: string;
  groupName?: string;
  executorId: string;
  executorName: string;
  memberIds?: string[];
  memberNames?: string[];
  startTime?: string;
  endTime?: string;
  photos: string[];
  completedTime?: string;
  status: 'pending' | 'completed';
  completionEntries?: ProjectTaskCompletionEntry[];
}

export interface ProjectTaskGroup {
  id: string;
  name: string;
  leaderId: string;
  leaderName: string;
}

export interface ProjectTaskCompletionEntry {
  id: string;
  createdAt: string;
  submitterId: string;
  submitterName: string;
  remark?: string;
  photos: string[];
}

export interface ProjectExceptionFeedback {
  id: string;
  content: string;
  photos: string[];
  createdAt: string;
  createdById: string;
  createdByName: string;
}

export interface Project {
  id: string;
  name: string;
  managerId: string;
  managerName: string;
  startTime: string;
  endTime: string;
  locations: string[];
  status: 'pending' | 'active' | 'completed' | 'cancelled';
  description?: string;
  members?: { id: string; name: string; role: string }[];
  equipment?: { id: string; name: string; quantity: number }[];
  completionConfirmed?: boolean;
  completionTime?: string;
  completionConfirmedById?: string;
  completionConfirmedByName?: string;
  punchCheckInTime?: string;
  punchCheckOutTime?: string;
  exceptionNote?: string;
  exceptionPhotos?: string[];
  exceptionTime?: string;
  exceptionFeedbacks?: ProjectExceptionFeedback[];
  taskExecutions?: ProjectTaskExecution[];
  taskGroups?: ProjectTaskGroup[];
}

export interface DepartmentSetting {
  id: string;
  name: string;
  leaderId?: string;
  leaderRoleName: string;
  parentId?: string;
}

export interface Equipment {
  id: string;
  name: string;
  model: string;
  status: 'available' | 'in_use' | 'maintenance' | 'retired';
  photoUrl?: string;
  totalQuantity: number;
  availableQuantity: number;
}

export type DeviceItemStatus = 'idle' | 'in_use' | 'maintenance' | 'borrowed' | 'scrapped';

export type DeviceMaintenanceType = 'repair' | 'cleaning';

export interface DeviceType {
  id: string;
  name: string;
  photoUrl?: string;
  storageLocation?: string;
}

export interface DeviceItem {
  id: string;
  deviceTypeId: string;
  code: string;
  inboundTime: string;
  status: DeviceItemStatus;

  maintenanceType?: DeviceMaintenanceType;
  maintenanceStartTime?: string;
  inUseStartTime?: string;
  projectId?: string;
  projectName?: string;
  borrowedTime?: string;
  borrowedTo?: string;
  scrappedTime?: string;
  scrapNote?: string;
}

export type DeviceItemEventType = 'in_use' | 'maintenance' | 'borrowed';

export interface DeviceItemEvent {
  id: string;
  deviceItemId: string;
  type: DeviceItemEventType;
  startTime: string;
  endTime?: string;

  projectId?: string;
  projectName?: string;
  maintenanceType?: DeviceMaintenanceType;
  borrowedTo?: string;
}

export interface LeaveRequest {
  id: string;
  userId: string;
  userName: string;
  startDate: string;
  endDate: string;
  type: 'sick' | 'personal' | 'annual' | 'compensatory';
  reason: string;
  status: 'pending' | 'processing' | 'approved' | 'rejected' | 'canceled';
  reviewedAt?: string;
  reviewedByName?: string;
  reviewRemark?: string;
  canceledAt?: string;
  canceledByName?: string;
}

export interface OvertimeRequest {
  id: string;
  userId: string;
  userName: string;
  date: string;
  startTime: string;
  endTime: string;
  totalMinutes: number;
  type: 'weekday' | 'weekend' | 'holiday';
  reason: string;
  status: 'pending' | 'processing' | 'approved' | 'rejected' | 'canceled';
  reviewedAt?: string;
  reviewedByName?: string;
  reviewRemark?: string;
  canceledAt?: string;
  canceledByName?: string;
}

export interface MakeupCardRequest {
  id: string;
  userId: string;
  userName: string;
  date: string;
  punchType?: 'start' | 'end';
  reason: string;
  status: 'pending' | 'processing' | 'approved' | 'rejected' | 'canceled';
  reviewedAt?: string;
  reviewedByName?: string;
  reviewRemark?: string;
  canceledAt?: string;
  canceledByName?: string;
}

export type SystemMessageBizType = 'request' | 'task' | 'project' | 'notice' | 'project_work_task' | 'other';

export interface SystemMessage {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  bizType?: SystemMessageBizType;
  bizId?: string;
}

export type NoticeStatus = 'published' | 'unpublished';

export interface Notice {
  id: string;
  title: string;
  content: string;
  publishedAt?: string;
  status: NoticeStatus;
  updatedAt?: string;
}

export type ProjectWorkTaskStatus = 'todo' | 'doing' | 'done';

export interface ProjectWorkTaskProcessRecord {
  id: string;
  taskId: string;
  text: string;
  photos: string[];
  createdAt: string;
  updatedAt?: string;
  createdById?: string;
  createdByName?: string;
}

export interface ProjectWorkTask {
  id: string;
  projectId: string;
  title: string;
  memberIds: string[];
  assigneeUserId: string;
  status: ProjectWorkTaskStatus;
  startTime?: string;
  endTime?: string;
  dueAt?: string;
  confirmedAt?: string;
  completedAt?: string;
  completionRemark?: string;
  completionPhotos?: string[];
  processRecords?: ProjectWorkTaskProcessRecord[];
}
