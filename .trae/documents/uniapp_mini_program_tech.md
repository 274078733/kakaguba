## 1.Architecture design
```mermaid
graph TD
  A["用户（微信/企业微信）"] --> B["uni-app 小程序前端"]
  B --> C["HTTP API（既有后端）"]

  subgraph "Frontend Layer"
    B
  end

  subgraph "Backend Layer（Existing）"
    C
  end
```

## 2.Technology Description
- Frontend: uni-app（Vue3） + TypeScript + Vite
- UI: uni-ui（或项目既有组件库）
- State: Pinia
- Network: 基于 `uni.request` 的请求封装（baseURL、鉴权 token、统一错误码/重试/节流）
- Backend: 复用项目既有 REST API（不新增独立服务）

## 3.Route definitions
> 建议使用 **TabBar + 分包**：主包仅承载工作台与 Tab 根页面；考勤/申请/项目任务/消息详情等放入分包，降低首屏包体。

| Route（uni-app pages） | Purpose |
|-------|---------|
| /pages/workbench/index | 工作台（首页）：概览、快捷入口、公告摘要 |
| /pages/attendance/punch | 考勤打卡：上/下班打卡、今日记录 |
| /pages/attendance/history | 打卡历史记录 |
| /pages/request/index | 申请中心：入口 + 我的申请列表 |
| /pages/request/leave_form | 请假申请表单 |
| /pages/request/makeup_form | 补卡申请表单 |
| /pages/request/compoff_form | 调休申请表单 |
| /pages/request/detail | 申请详情 |
| /pages/project/list | 项目列表 |
| /pages/project/detail | 项目详情 |
| /pages/task/list | 任务列表 |
| /pages/task/detail | 任务详情与状态更新 |
| /pages/message/index | 消息中心：公告+系统消息列表 |
| /pages/message/announcement_detail | 公告详情 |
| /pages/message/system_detail | 系统消息详情 |
| /pages/contact/index | 通讯录：组织浏览+搜索 |
| /pages/contact/detail | 联系人详情 |
| /pages/me/index | 我的/设置 |
| /pages/me/profile_edit | 个人信息编辑 |

## 4.API definitions (If it includes backend services)
> 以下为小程序**需要对接的既有后端能力清单**（用于前后端字段与错误码对齐）。

### 4.1 Types（前端 TypeScript 建议）
```ts
export type ID = string;

export interface UserProfile {
  id: ID;
  name: string;
  avatarUrl?: string;
  phone?: string;
  deptName?: string;
  jobTitle?: string;
}

export interface AttendancePunch {
  id: ID;
  userId: ID;
  type: "on_duty" | "off_duty";
  punchedAt: string; // ISO
  status: "success" | "failed";
}

export interface DateRange {
  startAt: string; // ISO
  endAt: string;   // ISO
}

export type RequestStatus = "pending" | "approved" | "rejected" | "canceled";
export type RequestType = "leave" | "makeup_punch" | "compoff";

export interface BaseRequest {
  id: ID;
  type: RequestType;
  status: RequestStatus;
  createdAt: string; // ISO
}

export interface LeaveRequest extends BaseRequest {
  type: "leave";
  leaveType?: string;
  range: DateRange;
  remark?: string;
}

export interface MakeUpPunchRequest extends BaseRequest {
  type: "makeup_punch";
  date: string; // YYYY-MM-DD
  punchType: "on_duty" | "off_duty";
  remark?: string;
}

export interface CompOffRequest extends BaseRequest {
  type: "compoff";
  range: DateRange;
  remark?: string;
}

export interface Project {
  id: ID;
  name: string;
  status?: string;
}

export interface Task {
  id: ID;
  projectId: ID;
  title: string;
  status: "todo" | "doing" | "done";
  description?: string;
}

export interface Announcement {
  id: ID;
  title: string;
  publishedAt: string; // ISO
  isRead: boolean;
}

export interface SystemMessage {
  id: ID;
  title: string;
  createdAt: string; // ISO
  isRead: boolean;
  bizType?: string;
  bizId?: ID;
}

export interface Contact {
  id: ID;
  name: string;
  deptName?: string;
  phone?: string;
  avatarUrl?: string;
}
```

### 4.2 Core API（建议对齐为 REST）
- 获取个人信息：`GET /api/me`
- 更新个人信息：`PUT /api/me`

- 打卡：`POST /api/attendance/punch`（body: `{ type: on_duty|off_duty }`）
- 获取今日打卡：`GET /api/attendance/today`
- 获取打卡历史：`GET /api/attendance/history?startAt=...&endAt=...&page=...`

- 创建请假：`POST /api/requests/leave`
- 创建补卡：`POST /api/requests/makeup-punch`
- 创建调休：`POST /api/requests/compoff`
- 获取我的申请：`GET /api/requests?type=...&status=...&page=...`
- 获取申请详情：`GET /api/requests/:id`
- 撤销申请：`POST /api/requests/:id/cancel`

- 获取项目列表：`GET /api/projects`
- 获取项目详情：`GET /api/projects/:id`

- 获取任务列表：`GET /api/tasks?projectId=...&status=...&page=...`
- 获取任务详情：`GET /api/tasks/:id`
- 更新任务状态：`POST /api/tasks/:id/status`（body: `{ status }`）

- 获取公告列表：`GET /api/announcements?page=...`
- 获取公告详情：`GET /api/announcements/:id`
- 标记公告已读：`POST /api/announcements/:id/read`

- 获取系统消息列表：`GET /api/system-messages?page=...`
- 获取系统消息详情：`GET /api/system-messages/:id`
- 标记系统消息已读：`POST /api/system-messages/:id/read`

- 获取通讯录（部门/组织）：`GET /api/contacts?deptId=...&page=...`
- 搜索通讯录：`GET /api/contacts/search?q=...`
- 获取联系人详情：`GET /api/contacts/:id`

## 6.Data model(if applicable)
本小程序不新增数据库；数据模型与存储沿用既有后端。