## 1.Architecture design
```mermaid
graph TD
  A["User Browser"] --> B["React Frontend Application"]
  B --> C["Supabase SDK"]
  C --> D["Supabase Service"]

  subgraph "Frontend Layer"
      B
  end

  subgraph "Service Layer (Provided by Supabase)"
      D
  end
```

## 2.Technology Description
- Frontend: React@18 + TypeScript + vite + tailwindcss@3
- Backend: Supabase（Auth + PostgreSQL）

## 3.Route definitions
| Route | Purpose |
|-------|---------|
| /notices | 通知公告列表页：展示公告表格与操作入口 |
| /notices/:id | 公告详情页：展示公告完整信息 |
| /notices/:id/edit | 公告编辑页：编辑公告标题与内容 |

## 6.Data model(if applicable)

### 6.1 Data model definition
```mermaid
erDiagram
  NOTICE {
    uuid id PK
    varchar title
    text content
    timestamptz published_at
    varchar status
    uuid updated_by
    timestamptz created_at
    timestamptz updated_at
  }
```

字段说明（与需求对齐）：
- title：列表字段“标题”
- content：列表字段“内容”（前端省略号渲染）
- published_at：列表字段“发布时间”
- status：用于“撤回”实现（如：published/revoked）。若现有系统已有等价状态字段，可复用。

### 6.2 Data Definition Language
Notice Table (notices)
```
-- create table
CREATE TABLE notices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(200) NOT NULL,
  content TEXT NOT NULL,
  published_at TIMESTAMP WITH TIME ZONE,
  status VARCHAR(20) NOT NULL DEFAULT 'published',
  updated_by UUID,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- indexes
CREATE INDEX idx_notices_published_at ON notices(published_at DESC);
CREATE INDEX idx_notices_status ON notices(status);

-- grants (baseline)
GRANT SELECT ON notices TO anon;
GRANT ALL PRIVILEGES ON notices TO authenticated;
```

（可选但推荐）RLS 策略建议：
- 若“通知公告”只允许登录用户访问：关闭 anon 的 SELECT，改为仅 authenticated 可 SELECT。
- 若只有管理员可编辑/撤回/删除：通过用户表/角色字段在 RLS 中限制 UPDATE/DELETE（按现有权限体系落地）。

## Implementation Notes
- 列表展示：使用表格组件渲染字段（标题/内容/发布时间/操作）。
- 内容省略号：对“内容”列使用单行或固定行数截断（CSS：`text-overflow: ellipsis; overflow: hidden; display: -webkit-box; -webkit-line-clamp: N; -webkit-box-orient: vertical;`）。
- 详情：根据 `id` 查询 notices 并展示完整 content。
- 编辑：更新 notices.title 与 notices.content，同时更新 updated_at/updated_by。
- 撤回（二次确认）：确认后执行 UPDATE，将 status 置为 `revoked`（或采用现有等价字段），并刷新列表。
- 删除（二次确认）：确认后执行 DELETE（或若系统要求保留审计，可改为软删字段；以现有规范为准）。
