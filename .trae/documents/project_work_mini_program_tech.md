## 1.Architecture design
```mermaid
graph TD
  A["用户（微信小程序）"] --> B["小程序前端（Taro/React）"]
  B --> C["Supabase JS SDK"]
  C --> D["Supabase Auth"]
  C --> E["Supabase Database (PostgreSQL)"]
  C --> F["Supabase Storage（任务照片）"]

  subgraph "Frontend Layer"
    B
  end

  subgraph "Service Layer (Provided by Supabase)"
    D
    E
    F
  end
```

## 2.Technology Description
- Frontend: Taro(React) + React@18 + TypeScript
- State: Zustand（或等价轻量状态管理）
- UI: 小程序原生组件 + 轻量组件库（可选）
- Backend: Supabase（Auth + PostgreSQL + Storage）

## 3.Route definitions
| Route | Purpose |
|-------|---------|
| /pages/workbench/index | 工作台中“项目工作”入口区域（现有工作台页内改名/改入口展示） |
| /pages/project-work/project-list | 项目列表页 |
| /pages/project-work/project-detail?id=:projectId | 项目详情页（TAB：我的任务/项目信息） |
| /pages/project-work/device-list?projectId=:projectId | 设备列表页 |
| /pages/project-work/device-sn-list?deviceId=:deviceId | 设备编号列表页 |

## 6.Data model(if applicable)

### 6.1 Data model definition
```mermaid
erDiagram
  PROJECT ||--o{ TASK : "contains"
  PROJECT ||--o{ DEVICE : "has"
  DEVICE ||--o{ DEVICE_SN : "includes"
  TASK ||--o{ TASK_COMPLETION : "has"

  PROJECT {
    uuid id
    string name
    string status
    string summary
    datetime updated_at
  }

  TASK {
    uuid id
    uuid project_id
    uuid assignee_user_id
    string title
    string status
    datetime due_at
    datetime updated_at
  }

  TASK_COMPLETION {
    uuid id
    uuid task_id
    uuid user_id
    string remark
    string photo_urls
    datetime completed_at
  }

  DEVICE {
    uuid id
    uuid project_id
    string name
    string model
    string category
    string status
  }

  DEVICE_SN {
    uuid id
    uuid device_id
    string sn
    string status
    string location
  }
```

### 6.2 Data Definition Language
> 说明：不强制物理外键约束，使用逻辑外键字段（project_id/device_id/task_id）。

Projects（projects）
```sql
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  status TEXT DEFAULT 'active',
  summary TEXT DEFAULT '',
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

GRANT SELECT ON projects TO anon;
GRANT ALL PRIVILEGES ON projects TO authenticated;
```

Tasks（tasks）
```sql
CREATE TABLE tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL,
  assignee_user_id UUID NOT NULL,
  title TEXT NOT NULL,
  status TEXT DEFAULT 'todo' CHECK (status IN ('todo','doing','done')),
  due_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_tasks_project_id ON tasks(project_id);
CREATE INDEX idx_tasks_assignee_user_id ON tasks(assignee_user_id);

GRANT SELECT ON tasks TO anon;
GRANT ALL PRIVILEGES ON tasks TO authenticated;
```

Task Completions（task_completions）
```sql
CREATE TABLE task_completions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id UUID NOT NULL,
  user_id UUID NOT NULL,
  remark TEXT DEFAULT '',
  photo_urls JSONB NOT NULL DEFAULT '[]'::jsonb,
  completed_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_task_completions_task_id ON task_completions(task_id);

GRANT SELECT ON task_completions TO anon;
GRANT ALL PRIVILEGES ON task_completions TO authenticated;
```

Devices（devices）
```sql
CREATE TABLE devices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL,
  name TEXT NOT NULL,
  model TEXT DEFAULT '',
  category TEXT DEFAULT '',
  status TEXT DEFAULT 'active'
);

CREATE INDEX idx_devices_project_id ON devices(project_id);

GRANT SELECT ON devices TO anon;
GRANT ALL PRIVILEGES ON devices TO authenticated;
```

Device SN list（device_sns）
```sql
CREATE TABLE device_sns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  device_id UUID NOT NULL,
  sn TEXT NOT NULL,
  status TEXT DEFAULT 'in_use',
  location TEXT DEFAULT ''
);

CREATE INDEX idx_device_sns_device_id ON device_sns(device_id);
CREATE UNIQUE INDEX uniq_device_sns_device_sn ON device_sns(device_id, sn);

GRANT SELECT ON device_sns TO anon;
GRANT ALL PRIVILEGES ON device_sns TO authenticated;
```

Storage（任务完成照片）
- Bucket: task-photos
- 文件命名建议：`{projectId}/{taskId}/{completionId}/{timestamp}_{n}.jpg`
