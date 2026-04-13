## 1.Architecture design
```mermaid
graph TD
  A["用户（微信小程序）"] --> B["小程序前端（Taro React）"]
  B --> C["HTTP API（考勤/审批服务）"]

  subgraph "Frontend Layer"
    B
  end

  subgraph "Backend Layer"
    C
  end
```

## 2.Technology Description
- Frontend: Taro（React）+ TypeScript + TailwindCSS（或现有小程序样式体系）
- Backend: 既有考勤/审批业务服务（REST API）

## 3.Route definitions
| Route | Purpose |
|-------|---------|
| /apply-center | 申请中心首页：四类申请入口与概览列表 |
| /apply/:type | 申请详情页：TAB（申请填写/申请记录），type=off_in_lieu/leave/overtime/retroactive |

## 4.API definitions (If it includes backend services)

### 4.1 Shared TypeScript types
```ts
export type ApplicationType = 'off_in_lieu' | 'leave' | 'overtime' | 'retroactive';

export type ApplicationStatus = 'draft' | 'pending' | 'approved' | 'rejected' | 'canceled';

export interface ApplicationRecord {
  id: string;
  type: ApplicationType;
  applicantId: string;
  title?: string;
  startAt: string; // ISO
  endAt: string;   // ISO
  durationText?: string; // 例如“1天”/“2小时”
  status: ApplicationStatus;
  createdAt: string; // ISO
}

export interface ApplicationFormPayload {
  type: ApplicationType;
  startAt: string;
  endAt: string;
  reason?: string;
  // 不同类型差异字段由后端按 type 解析；前端按配置渲染
  extra?: Record<string, unknown>;
}
```

### 4.2 Core API
获取申请中心四类概览（可用于卡片角标、最近一条记录等）
```
GET /api/apply-center/summary
```
Response（示例）
```json
{
  "items": [
    {"type": "leave", "pendingCount": 1, "latestId": "A1001"},
    {"type": "overtime", "pendingCount": 0, "latestId": "A1002"}
  ]
}
```

获取某类申请记录列表（申请记录 TAB）
```
GET /api/applications?type=leave&page=1&pageSize=20
```

提交某类申请（申请填写 TAB）
```
POST /api/applications
```
Request（示例）
```json
{
  "type": "leave",
  "startAt": "2026-04-11T09:00:00+08:00",
  "endAt": "2026-04-11T18:00:00+08:00",
  "reason": "家中有事",
  "extra": {"leaveCategory": "事假"}
}
```
Response（示例）
```json
{
  "id": "A1003",
  "status": "pending"
}
```

（可选）获取记录详情（若需要在记录列表点击进入详情能力）
```
GET /api/applications/:id
```

## 6.Data model(if applicable)
本次改造聚焦小程序端信息架构与交互，不新增数据库设计；数据模型沿用既有考勤/审批服务。