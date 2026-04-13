## 1.Architecture design
```mermaid
graph TD
  A["User Browser"] --> B["React Frontend Application"]
  B --> C["Supabase JS SDK"]
  C --> D["Supabase Service"]

  subgraph "Frontend Layer"
    B
  end

  subgraph "Service Layer (Provided by Supabase)"
    D
  end
```

## 2.Technology Description
- Frontend: React@18 + vite + TypeScript + tailwindcss@3
- Backend: Supabase (PostgreSQL via Supabase JS SDK)

## 3.Route definitions
| Route | Purpose |
|-------|---------|
| /devices | 设备管理列表页：展示设备类型汇总与入口 |
| /devices/:deviceTypeId | 设备详情页：按状态TAB展示设备清单并可编辑 |

## 6.Data model(if applicable)

### 6.1 Data model definition
```mermaid
erDiagram
  DEVICE_TYPE ||--o{ DEVICE_ITEM : contains

  DEVICE_TYPE {
    uuid id
    string name
    string description
    datetime created_at
    datetime updated_at
  }

  DEVICE_ITEM {
    uuid id
    uuid device_type_id
    string code
    string status
    string scrap_note
    datetime created_at
    datetime updated_at
  }
```

### 6.2 Data Definition Language
Device Types (device_types)
```sql
-- create table
CREATE TABLE device_types (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  description TEXT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- create index
CREATE INDEX idx_device_types_name ON device_types (name);
```

Device Items (device_items)
```sql
-- create table
CREATE TABLE device_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  device_type_id UUID NOT NULL,
  code VARCHAR(100) NOT NULL,
  status VARCHAR(30) NOT NULL,
  scrap_note TEXT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- logical foreign key (no physical FK constraint by default)
-- device_items.device_type_id references device_types.id

-- create index
CREATE UNIQUE INDEX uq_device_items_type_code ON device_items (device_type_id, code);
CREATE INDEX idx_device_items_type_status ON device_items (device_type_id, status);
CREATE INDEX idx_device_items_code ON device_items (code);
```

Permissions (basic Supabase role grants)
```sql
-- basic read access
GRANT SELECT ON device_types TO anon;
GRANT SELECT ON device_items TO anon;

-- full access for logged-in users
GRANT ALL PRIVILEGES ON device_types TO authenticated;
GRANT ALL PRIVILEGES ON device_items TO authenticated;
```

Notes
- 状态字段（device_items.status）建议在前端与数据库保持一致的枚举值集合（例如：可用/在用/维修/报废），并用于详情页TAB切分。
- 报废备注（scrap_note）仅在报废状态下必填的校验逻辑建议由前端表单实现（并可在数据库层追加 CHECK 约束作为增强，若后续需要）。
- 若该模块需要限制编辑权限，建议启用 RLS 并为 authenticated 角色配置按业务规则的策略（本方案默认由项目既有权限体系或后续补充）。