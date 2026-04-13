## 1. 架构设计

```mermaid
graph TD
  A[管理员浏览器] --> B[React PC管理端]
  C[员工微信] --> D[微信小程序端]
  B --> E[Supabase客户端]
  D --> E
  E --> F[Supabase服务]
  F --> G[PostgreSQL数据库]
  F --> H[对象存储]
  
  subgraph "前端层"
    B
    D
  end
  
  subgraph "服务层"
    F
  end
  
  subgraph "数据层"
    G
    H
  end
```

## 2. 技术描述
- **前端框架**: React@18 + TypeScript + Vite
- **UI框架**: Ant Design@5 + TailwindCSS@3
- **初始化工具**: create-vite
- **后端服务**: Supabase (BaaS)
- **数据库**: PostgreSQL (Supabase提供)
- **文件存储**: Supabase Storage
- **状态管理**: React Context + Zustand
- **路由**: React Router@6
- **地图服务**: 腾讯地图API (微信小程序) + 高德地图API (PC端)

## 3. 路由定义
| 路由 | 用途 |
|-------|---------|
| /login | 管理员登录页面 |
| /dashboard | 控制台首页 |
| /attendance | 考勤管理模块 |
| /attendance/records | 打卡记录 |
| /attendance/field | 外勤考勤 |
| /attendance/overtime | 加班审批 |
| /project | 项目管理模块 |
| /project/list | 项目列表 |
| /project/create | 创建项目 |
| /project/detail/:id | 项目详情 |
| /equipment | 设备管理模块 |
| /equipment/list | 设备台账 |
| /equipment/inventory | 库存管理 |
| /equipment/maintenance | 维保记录 |
| /staff | 人员管理 |
| /approval | 审批中心 |
| /settings | 系统设置 |

## 4. 数据模型

### 4.1 核心数据模型
```mermaid
erDiagram
  COMPANY ||--o{ USER : employs
  USER ||--o{ ATTENDANCE : records
  USER ||--o{ PROJECT_MEMBER : participates
  PROJECT ||--o{ PROJECT_MEMBER : contains
  PROJECT ||--o{ TASK : includes
  PROJECT ||--o{ PROJECT_EQUIPMENT : uses
  EQUIPMENT ||--o{ PROJECT_EQUIPMENT : allocated
  EQUIPMENT ||--o{ MAINTENANCE : requires
  USER ||--o{ LEAVE_REQUEST : submits
  USER ||--o{ OVERTIME_REQUEST : applies

  COMPANY {
    uuid id PK
    string name
    json settings
    timestamp created_at
  }

  USER {
    uuid id PK
    string email UK
    string name
    string role
    uuid company_id FK
    json attendance_settings
    boolean is_active
    timestamp created_at
  }

  ATTENDANCE {
    uuid id PK
    uuid user_id FK
    string type
    point location
    string address
    json photo_metadata
    timestamp check_time
    boolean is_valid
  }

  PROJECT {
    uuid id PK
    string name
    uuid manager_id FK
    timestamp start_time
    timestamp end_time
    json locations
    string status
    timestamp created_at
  }

  TASK {
    uuid id PK
    uuid project_id FK
    string name
    uuid leader_id FK
    json work_stages
    string status
  }

  EQUIPMENT {
    uuid id PK
    string name
    string model
    string status
    json specifications
    string photo_url
    integer total_quantity
    integer available_quantity
  }

  LEAVE_REQUEST {
    uuid id PK
    uuid user_id FK
    timestamp start_date
    timestamp end_date
    string type
    string status
    json approval_chain
  }
```

### 4.2 数据定义语言

```sql
-- 用户表
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(100) NOT NULL,
  role VARCHAR(20) NOT NULL CHECK (role IN ('admin', 'project_manager', 'task_leader', 'staff')),
  company_id UUID REFERENCES companies(id),
  attendance_settings JSONB DEFAULT '{}',
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 考勤记录表
CREATE TABLE attendance_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) NOT NULL,
  type VARCHAR(20) NOT NULL CHECK (type IN ('office', 'field', 'overtime')),
  location GEOGRAPHY(POINT, 4326),
  address TEXT,
  photo_url TEXT,
  photo_metadata JSONB DEFAULT '{}',
  check_time TIMESTAMP WITH TIME ZONE NOT NULL,
  project_id UUID REFERENCES projects(id),
  task_id UUID REFERENCES tasks(id),
  is_valid BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 项目表
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(200) NOT NULL,
  manager_id UUID REFERENCES users(id) NOT NULL,
  start_time TIMESTAMP WITH TIME ZONE NOT NULL,
  end_time TIMESTAMP WITH TIME ZONE NOT NULL,
  locations JSONB DEFAULT '[]',
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'completed', 'cancelled')),
  completion_notes TEXT,
  completion_photos JSONB DEFAULT '[]',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 设备表
CREATE TABLE equipment (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(200) NOT NULL,
  model VARCHAR(100),
  status VARCHAR(20) DEFAULT 'available' CHECK (status IN ('available', 'in_use', 'maintenance', 'retired')),
  specifications JSONB DEFAULT '{}',
  photo_url TEXT,
  total_quantity INTEGER DEFAULT 1,
  available_quantity INTEGER DEFAULT 1,
  purchase_date DATE,
  warranty_info JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 项目设备关联表
CREATE TABLE project_equipment (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES projects(id) NOT NULL,
  equipment_id UUID REFERENCES equipment(id) NOT NULL,
  allocated_quantity INTEGER NOT NULL,
  allocated_by UUID REFERENCES users(id),
  allocated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  returned_quantity INTEGER DEFAULT 0,
  return_notes TEXT,
  return_photos JSONB DEFAULT '[]'
);

-- 请假申请表
CREATE TABLE leave_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  leave_type VARCHAR(20) NOT NULL CHECK (leave_type IN ('sick', 'personal', 'annual', 'compensatory')),
  reason TEXT,
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  approval_chain JSONB DEFAULT '[]',
  current_approver UUID REFERENCES users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 加班申请表
CREATE TABLE overtime_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) NOT NULL,
  overtime_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  total_minutes INTEGER NOT NULL,
  overtime_type VARCHAR(20) NOT NULL CHECK (overtime_type IN ('weekday', 'weekend', 'holiday')),
  reason TEXT,
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  approval_chain JSONB DEFAULT '[]',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引
CREATE INDEX idx_attendance_user_date ON attendance_records(user_id, check_time DESC);
CREATE INDEX idx_attendance_project ON attendance_records(project_id);
CREATE INDEX idx_projects_manager ON projects(manager_id);
CREATE INDEX idx_projects_status ON projects(status);
CREATE INDEX idx_equipment_status ON equipment(status);
CREATE INDEX idx_leave_requests_user ON leave_requests(user_id);
CREATE INDEX idx_overtime_requests_user ON overtime_requests(user_id);

-- 权限设置
GRANT SELECT ON ALL TABLES TO anon;
GRANT ALL PRIVILEGES ON ALL TABLES TO authenticated;
```

## 5. 业务逻辑设计

### 5.1 考勤业务规则
- 正常考勤：在公司设定范围内打卡有效
- 外勤考勤：必须在项目地点范围内，与项目任务关联
- 加班计算：精确到分钟，满8小时可兑换1天调休
- 调休有效期：6个月，逾期可折算加班费

### 5.2 设备管理规则
- 设备状态：available(闲置)、in_use(使用中)、maintenance(维保中)、retired(已报废)
- 项目选择设备时，只能选择available状态的设备
- 设备归还时需要检查状态，异常需拍照记录
- 维保记录24小时内更新，月底账实核对

### 5.3 审批流程
- 请假审批：3天以内直接主管审批，3天以上需要部门经理审批
- 加班审批：组长初审 + 部门经理终审
- 调休审批：检查时间冲突，同项目多人调休风险提示

## 6. 性能优化
- 使用Supabase的实时订阅功能，实现考勤数据实时更新
- 图片存储使用Supabase Storage，自动压缩优化
- 地理位置查询使用PostGIS的空间索引优化
- 分页加载大量数据，避免一次性加载过多记录