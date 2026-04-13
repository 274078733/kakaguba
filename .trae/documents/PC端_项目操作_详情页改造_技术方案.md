## 1.Architecture design
```mermaid
graph TD
  A["User Browser"] --> B["React Frontend Application (PC)"]
  B --> C["HTTP API (Existing Backend)"]

  subgraph "Frontend Layer"
    B
  end

  subgraph "Service Layer"
    C
  end
```

## 2.Technology Description
- Frontend: React@18 + react-router + TypeScript + Ant Design（或现有PC组件库）
- Backend: None（对接既有业务后端HTTP API）

## 3.Route definitions
| Route | Purpose |
|-------|---------|
| /project-ops | 项目操作列表页：浏览/筛选/进入详情 |
| /project-ops/:id | 项目操作详情页：基础信息 + 参与人员 + 任务执行 + 使用设备 + 异常反馈 |

## 4.API definitions (If it includes backend services)
以下为前端对接既有后端时建议的通用接口抽象（可按你现有接口命名映射）。

### 4.1 TypeScript types（前后端共享建议）
```ts
export type ProjectOpId = string;
export type UserId = string;
export type DeviceId = string;

export type ProjectOpStatus = 'pending' | 'running' | 'done' | 'canceled';

export interface ProjectOpSummary {
  id: ProjectOpId;
  name: string;
  status: ProjectOpStatus;
  createdAt: string;
}

export interface ProjectOpDetail extends ProjectOpSummary {
  description?: string;
  participants: Array<{ userId: UserId; userName: string }>;
  devices: Array<{ deviceId: DeviceId; deviceName: string }>;
}

export interface ExceptionFeedback {
  id: string;
  projectOpId: ProjectOpId;
  content: string;
  createdAt: string;
  createdBy: { userId: UserId; userName: string };
}
```

### 4.2 Core API（建议）
- 查询列表
  - `GET /api/project-ops?keyword=&status=&page=&pageSize=`
- 查询详情
  - `GET /api/project-ops/:id`
- 参与人员
  - `POST /api/project-ops/:id/participants`（body: `{ userIds: string[] }`）
  - `DELETE /api/project-ops/:id/participants/:userId`
- 任务执行
  - `POST /api/project-ops/:id/execute`（body: `{ action: 'start'|'finish'|'submit', remark?: string }`）
- 使用设备
  - `POST /api/project-ops/:id/devices`（body: `{ deviceIds: string[] }`）
  - `DELETE /api/project-ops/:id/devices/:deviceId`
- 异常反馈
  - `GET /api/project-ops/:id/exception-feedback`
  - `POST /api/project-ops/:id/exception-feedback`（body: `{ content: string }`）

## 6.Data model(if applicable)
本次为页面承载方式调整（弹框 -> 下级路由页面）与模块交互增强，默认复用既有后端数据模型；前端仅新增路由、页面状态管理与接口编排。

建议的前端状态与交互策略：
- 列表页缓存筛选条件与分页（URL query 或本地状态），从详情页返回时保持列表位置。
- 详情页采用“基础信息 + 分区(Tab/锚点)”结构，分区按需懒加载（如异常反馈列表）。
- 提交类操作（新增参与人员/设备、执行动作、提交反馈）统一采用：确认 -> loading -> 成功toast -> 局部刷新对应分区数据。