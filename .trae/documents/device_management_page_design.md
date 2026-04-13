# 设备管理模块 - 页面设计说明（Desktop-first）

## Global Styles（全局设计规范）
- Layout 基准：页面最大内容宽度 1200px，左右留白 24px；列表/表格区域优先使用 CSS Grid + sticky header。
- Typography：
  - H1 20px/28px，H2 16px/24px，正文 14px/22px，辅助文字 12px/18px。
- Color tokens（建议）：
  - --bg: #F7F8FA（页面背景）
  - --surface: #FFFFFF（卡片/表格背景）
  - --text: #1F2329（主文字）
  - --muted: #646A73（次文字）
  - --border: #E5E6EB（边框）
  - --primary: #1677FF（主按钮）
  - --danger: #F53F3F（警示/报废相关）
- Button：主按钮实心；次按钮描边；hover 透明度 -8%；disabled 40% 透明。
- Form：输入框高度 32px；表单项上下间距 12px；错误提示红色 12px。
- Responsive：
  - >=1200：两侧留白固定；表格展示完整列。
  - 768~1199：适度隐藏“更新时间”等次要列；操作合并为“更多”。
  - <768（可选）：表格降级为卡片列表（本模块以桌面端优先）。

---

## Page 1：设备管理（列表）

### Meta Information
- Title：设备管理
- Description：设备类型与设备台账管理，按状态汇总与快速编辑。
- Open Graph：og:title=设备管理，og:type=website

### Layout
- 顶部为全宽页面标题区；下方为单列内容区（卡片容器）。
- 主要采用 Flex（工具条）+ Table/Grid（列表）组合。

### Page Structure
1) Page Header（标题区）
2) Filter & Actions Bar（筛选与操作区）
3) Device Type Table（设备模块列表）
4) Edit Drawer/Modal（编辑设备类型抽屉/弹窗）

### Sections & Components
1. Page Header
   - 左侧：H1“设备管理”
   - 右侧：可选说明文本（展示口径：按状态统计）

2. Filter & Actions Bar
   - 搜索框：placeholder“搜索设备类型”
   - 排序：下拉（默认：最近更新）
   - 主操作：按钮“新增设备类型”（如果你希望严格仅编辑既有类型，可隐藏该按钮；默认展示以支持最小闭环）

3. Device Type Table（核心）
   - 表头建议：设备类型｜总数｜（按状态的数量列若干）｜更新时间｜操作
   - 行点击：进入设备详情页
   - 操作列：
     - 链接/按钮“详情”
     - 按钮“编辑类型”（打开抽屉/弹窗）

4. Edit Drawer/Modal：编辑设备类型
   - 形式：右侧抽屉（宽 420px），适合边看列表边编辑
   - 字段：设备类型名称（必填）、描述（可选）
   - Footer：取消 / 保存
   - 校验：名称必填；重复名称提示（如后端返回唯一性错误）

---

## Page 2：设备详情（按状态TAB）

### Meta Information
- Title：设备详情 - {设备类型名称}
- Description：按设备状态查看与维护设备清单（编号/状态/报废备注）。
- Open Graph：og:title=设备详情

### Layout
- 上方信息区 + 下方内容区（TAB + 表格）。
- TAB 下的列表区使用 Table（sticky header）+ 行内编辑/弹窗编辑。

### Page Structure
1) Breadcrumb + Header（面包屑与头部）
2) Summary Strip（统计摘要）
3) Tabs（按状态）
4) List Toolbar（清单工具条）
5) Device Item Table（设备清单）
6) Edit Drawer/Modal（编辑设备条目）

### Sections & Components
1. Breadcrumb + Header
   - 面包屑：设备管理 / {设备类型}
   - 标题：H1 {设备类型名称}
   - 右侧操作：按钮“编辑类型”（复用类型抽屉/弹窗）

2. Summary Strip
   - 使用横向卡片/标签：总数、各状态数量（与TAB口径一致）
   - 若空间不足：折叠到“更多统计”弹层

3. Tabs（状态TAB）
   - TAB 文案：使用状态名称（来源：系统预置/枚举）
   - TAB 右侧可显示数量（可选）：例如“可用(12)”
   - 交互：切换TAB后保留搜索关键字；默认滚动回表格顶部

4. List Toolbar
   - 搜索框：placeholder“按编号搜索”
   - 主操作：按钮“新增设备”（打开编辑条目弹窗，status 默认取当前TAB）

5. Device Item Table（核心清单）
   - 列：编号｜状态｜报废备注｜更新时间｜操作
   - 报废备注展示：非报废状态显示“—”；报废状态突出显示（可用 danger 色标签）
   - 操作：编辑（打开条目弹窗）

6. Edit Drawer/Modal：新增/编辑设备条目
   - 形式：居中弹窗（宽 520px）或右侧抽屉（与类型一致也可）
   - 字段：
     - 编号（必填）
     - 状态（必填，下拉；默认=当前TAB）
     - 报废备注（当状态=报废时必填；否则禁用/隐藏）
   - Footer：取消 / 保存
   - 保存成功：关闭弹窗，刷新当前TAB列表与摘要统计

### Interaction States
- Loading：TAB 切换与保存后列表区域 skeleton
- Empty：当前状态无数据时显示空状态文案“暂无该状态设备，可新增” + 新增按钮
- Error：保存失败展示顶部 toast + 表单字段级提示（如编号重复）