## 1.Architecture design
```mermaid
graph TD
  A["用户浏览器"] --> B["React 前端应用"]
  B --> C["React Router 路由"]
  C --> D["请假管理页面"]
  D --> E["Zustand Store（useStore.leaveRequests）"]

  subgraph "Frontend Layer"
    B
    C
    D
    E
  end
```

## 2.Technology Description
- Frontend: React@18 + react-router-dom@7 + antd@5 + zustand@5 + TypeScript + dayjs
- Backend: None（本次“请假管理”仅复用前端 Store 中的 LeaveRequest 数据；与现有“审批中心”保持同一数据口径）

## 3.Data model mapping
### 3.1 LeaveRequest
- 来源：`src/types/index.ts` 中的 `LeaveRequest`
- 字段：`id, userId, userName, startDate, endDate, type, reason, status`
- 页面默认过滤：排除 `type = compensatory`

### 3.2 Filters
- `keyword`：按 `userName.includes(keyword)`
- `typeFilter`：年假/病假/事假/全部
- `statusFilter`：待审批/已通过/已驳回/全部
- `dateRange`：采用“时间区间重叠”判断（请假区间与筛选区间有交集即命中）

## 4.Frontend implementation
### 4.1 Files
- 页面：`src/pages/attendance/Leave.tsx`
- 路由：`src/App.tsx` 增加 `/attendance/leave`
- 导航与面包屑：`src/layout/MainLayout.tsx` 增加入口并放置在“调休管理”上方

### 4.2 UI composition
- 顶部：页面标题
- 筛选区：`Input` + `Select` + `RangePicker`
- 列表区：`Table`（分页 10/页）
- 详情弹框：`Modal` + `Descriptions` + `Table(审批流转)`

### 4.3 Approval flow mock
- 本期未接入后端审批流表
- 详情内审批流转根据 `status` 生成两条关键节点（提交/审批或驳回）

## 3.Route definitions
| Route | Purpose |
|-------|---------|
| /dashboard | 首页概览，作为一级导航入口集合 |
| /approval | 审批中心（现有），包含请假审批查看与操作 |
| /attendance/leave | 请假管理（新增），展示员工请假列表、筛选与详情查看 |

## 5.Future backend extension (optional)
- 若后续接入后端：建议新增 `leave_requests` 与 `approval_flows` 两张表
- `LeaveRequest` 继续作为前端 DTO，保持与审批中心的数据口径一致
