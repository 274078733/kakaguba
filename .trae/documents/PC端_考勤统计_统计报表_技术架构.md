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
- Frontend: React@18 + TypeScript + vite
- Backend: Supabase（Auth 可选；Database 用于报表数据查询）
- Excel导出: xlsx（SheetJS）

## 3.Route definitions
| Route | Purpose |
|-------|---------|
| /attendance/statistics | 考勤统计概览页（新增“统计报表”入口） |
| /attendance/statistics/report | 统计报表页（月份切换、汇总与员工明细、导出Excel） |

## 6.Data model(if applicable)

### 6.1 Data model definition
```mermaid
erDiagram
  ATTENDANCE_MONTH_SUMMARY ||--o{ ATTENDANCE_EMPLOYEE_MONTH_STATS : "aggregates"

  ATTENDANCE_MONTH_SUMMARY {
    uuid id
    string month_yyyymm
    int metric_1_count
    int metric_2_count
    int metric_3_count
    int metric_4_count
    int metric_5_count
    int metric_6_count
    timestamptz created_at
    timestamptz updated_at
  }

  ATTENDANCE_EMPLOYEE_MONTH_STATS {
    uuid id
    string month_yyyymm
    string employee_id
    string employee_name
    int metric_1_count
    int metric_2_count
    int metric_3_count
    int metric_4_count
    int metric_5_count
    int metric_6_count
    timestamptz created_at
    timestamptz updated_at
  }
```

### 6.2 Data Definition Language
ATTENDANCE_MONTH_SUMMARY（月度汇总，6项人次）
```
CREATE TABLE attendance_month_summary (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  month_yyyymm VARCHAR(7) NOT NULL,
  metric_1_count INTEGER NOT NULL DEFAULT 0,
  metric_2_count INTEGER NOT NULL DEFAULT 0,
  metric_3_count INTEGER NOT NULL DEFAULT 0,
  metric_4_count INTEGER NOT NULL DEFAULT 0,
  metric_5_count INTEGER NOT NULL DEFAULT 0,
  metric_6_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
CREATE UNIQUE INDEX idx_attendance_month_summary_month ON attendance_month_summary(month_yyyymm);

GRANT SELECT ON attendance_month_summary TO anon;
GRANT ALL PRIVILEGES ON attendance_month_summary TO authenticated;
```

ATTENDANCE_EMPLOYEE_MONTH_STATS（员工月度明细，6项次数）
```
CREATE TABLE attendance_employee_month_stats (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  month_yyyymm VARCHAR(7) NOT NULL,
  employee_id VARCHAR(64) NOT NULL,
  employee_name VARCHAR(128) NOT NULL,
  metric_1_count INTEGER NOT NULL DEFAULT 0,
  metric_2_count INTEGER NOT NULL DEFAULT 0,
  metric_3_count INTEGER NOT NULL DEFAULT 0,
  metric_4_count INTEGER NOT NULL DEFAULT 0,
  metric_5_count INTEGER NOT NULL DEFAULT 0,
  metric_6_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
CREATE INDEX idx_attendance_employee_month_stats_month ON attendance_employee_month_stats(month_yyyymm);
CREATE INDEX idx_attendance_employee_month_stats_employee ON attendance_employee_month_stats(employee_id);

GRANT SELECT ON attendance_employee_month_stats TO anon;
GRANT ALL PRIVILEGES ON attendance_employee_month_stats TO authenticated;
```