import React from 'react';
import { Table, Tag, Typography, Space, Button, Input, Modal, Form, DatePicker, Select, Row, Col, message, Dropdown, TimePicker } from 'antd';
import { PlusOutlined, SearchOutlined, EnvironmentOutlined } from '@ant-design/icons';
import { useStore } from '../../store';
import { Project } from '../../types';
import dayjs, { Dayjs } from 'dayjs';
import { useNavigate } from 'react-router-dom';

const { Title, Text, Paragraph } = Typography;
const { RangePicker } = DatePicker;

const ProjectList: React.FC = () => {
  const navigate = useNavigate();
  const { projects } = useStore();
  const [keyword, setKeyword] = React.useState('');
  const [dateRange, setDateRange] = React.useState<[Dayjs | null, Dayjs | null] | null>(null);
  const [statusFilter, setStatusFilter] = React.useState<string | undefined>(undefined);
  const [completionFilter, setCompletionFilter] = React.useState<boolean | undefined>(undefined);
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [isMapModalOpen, setIsMapModalOpen] = React.useState(false);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = React.useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = React.useState(false);
  const [editingProject, setEditingProject] = React.useState<Project | null>(null);
  const [confirmingProject, setConfirmingProject] = React.useState<Project | null>(null);
  const [deletingProject, setDeletingProject] = React.useState<Project | null>(null);
  const [form] = Form.useForm();
  const [confirmForm] = Form.useForm();

  const handleViewDetail = (project: Project) => {
    navigate(`/project/detail/${project.id}`);
  };

  const handleEdit = (project: Project) => {
    setEditingProject(project);
    form.setFieldsValue({
      ...project,
      dates: [dayjs(project.startTime), dayjs(project.endTime)],
      manager: project.managerId,
      punchCheckInTime: project.punchCheckInTime ? dayjs(project.punchCheckInTime, 'HH:mm') : dayjs('09:00', 'HH:mm'),
      punchCheckOutTime: project.punchCheckOutTime ? dayjs(project.punchCheckOutTime, 'HH:mm') : dayjs('18:00', 'HH:mm'),
    });
    setIsModalOpen(true);
  };

  const handleDelete = (project: Project) => {
    setDeletingProject(project);
    setIsDeleteModalOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (deletingProject) {
      const { setProjects, projects: allProjects } = useStore.getState();
      const updatedProjects = allProjects.filter(p => p.id !== deletingProject.id);
      setProjects(updatedProjects);
      message.success(`项目 "${deletingProject.name}" 已删除`);
      setIsDeleteModalOpen(false);
    }
  };

  const handleAdd = () => {
    setEditingProject(null);
    form.resetFields();
    form.setFieldsValue({
      punchCheckInTime: dayjs('09:00', 'HH:mm'),
      punchCheckOutTime: dayjs('18:00', 'HH:mm'),
    });
    setIsModalOpen(true);
  };

  const handleOpenMap = () => {
    setIsMapModalOpen(true);
  };

  const handlePickLocation = (location: string) => {
    const currentLocations = form.getFieldValue('locations') || [];
    if (!currentLocations.includes(location)) {
      form.setFieldsValue({
        locations: [...currentLocations, location]
      });
    }
    setIsMapModalOpen(false);
    message.success(`已选择地点: ${location}`);
  };

  const handleOk = () => {
    form.validateFields().then((values) => {
      const { setProjects, projects: allProjects, users } = useStore.getState();

      const startTime = dayjs(values.dates?.[0]).format('YYYY-MM-DD');
      const endTime = dayjs(values.dates?.[1]).format('YYYY-MM-DD');
      const managerId = String(values.manager);
      const managerName = users.find((u) => u.id === managerId)?.name || '未知';

      const punchCheckInTime = values.punchCheckInTime ? dayjs(values.punchCheckInTime).format('HH:mm') : '09:00';
      const punchCheckOutTime = values.punchCheckOutTime ? dayjs(values.punchCheckOutTime).format('HH:mm') : '18:00';

      if (editingProject) {
        setProjects(
          allProjects.map((p) =>
            p.id === editingProject.id
              ? {
                ...p,
                name: String(values.name || '').trim(),
                managerId,
                managerName,
                startTime,
                endTime,
                locations: (values.locations || []) as string[],
                description: values.description,
                punchCheckInTime,
                punchCheckOutTime,
              }
              : p
          )
        );
        message.success('修改成功');
      } else {
        const item: Project = {
          id: String(Date.now()),
          name: String(values.name || '').trim(),
          managerId,
          managerName,
          startTime,
          endTime,
          locations: (values.locations || []) as string[],
          status: 'pending',
          description: values.description,
          completionConfirmed: false,
          punchCheckInTime,
          punchCheckOutTime,
        };
        setProjects([item, ...allProjects]);
        message.success('创建成功');
      }
      setIsModalOpen(false);
      form.resetFields();
    });
  };

  const handleConfirmCompletion = (project: Project) => {
    setConfirmingProject(project);
    confirmForm.setFieldsValue({
      completionConfirmed: project.completionConfirmed !== false,
    });
    setIsConfirmModalOpen(true);
  };

  const handleConfirmOk = () => {
    confirmForm.validateFields().then((values) => {
      if (confirmingProject) {
        const { setProjects, projects: allProjects, currentUser } = useStore.getState();
        const updatedProjects = allProjects.map(p =>
          p.id === confirmingProject.id
            ? {
              ...p,
              completionConfirmed: values.completionConfirmed,
              completionTime: values.completionConfirmed ? dayjs().format('YYYY-MM-DD HH:mm:ss') : undefined,
              completionConfirmedById: values.completionConfirmed ? currentUser.id : undefined,
              completionConfirmedByName: values.completionConfirmed ? currentUser.name : undefined,
            }
            : p
        );
        setProjects(updatedProjects);
        message.success(`项目 "${confirmingProject.name}" 完工状态已更新`);
        setIsConfirmModalOpen(false);
        setConfirmingProject(null);
        confirmForm.resetFields();
      }
    });
  };

  const columns = [
    {
      title: '项目名称',
      dataIndex: 'name',
      key: 'name',
      render: (text: string, record: Project) => (
        <Text
          strong
          onClick={() => handleViewDetail(record)}
          style={{ cursor: 'pointer' }}
        >
          {text}
        </Text>
      ),
    },
    {
      title: '项目地点',
      dataIndex: 'locations',
      key: 'locations',
      render: (locations: string[]) => (
        <Space wrap size={[0, 4]}>
          {locations.map(loc => <Tag key={loc} style={{ fontSize: 12 }}>{loc}</Tag>)}
        </Space>
      ),
    },
    {
      title: '项目负责人',
      dataIndex: 'managerName',
      key: 'managerName',
    },
    {
      title: '开始日期',
      dataIndex: 'startTime',
      key: 'startTime',
      sorter: (a: any, b: any) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime(),
    },
    {
      title: '结束日期',
      dataIndex: 'endTime',
      key: 'endTime',
      sorter: (a: any, b: any) => new Date(a.endTime).getTime() - new Date(b.endTime).getTime(),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={status === 'active' ? 'processing' : status === 'completed' ? 'success' : 'default'}>
          {status === 'active' ? '进行中' : status === 'completed' ? '已完结' : '待开始'}
        </Tag>
      ),
      filters: [
        { text: '待开始', value: 'pending' },
        { text: '进行中', value: 'active' },
        { text: '已完结', value: 'completed' },
      ],
      onFilter: (value: any, record: any) => record.status === value,
    },
    {
      title: '完工确认',
      dataIndex: 'completionConfirmed',
      key: 'completionConfirmed',
      render: (confirmed: boolean) => (
        <Tag color={confirmed ? 'success' : 'warning'}>
          {confirmed ? '已确认' : '未确认'}
        </Tag>
      ),
    },
    {
      title: '操作',
      key: 'actions',
      render: (_: any, record: Project) => {
        const actionItems = [
          {
            key: 'confirm',
            label: '完工确认',
            onClick: () => handleConfirmCompletion(record),
          },
          {
            key: 'delete',
            label: <span style={{ color: '#ff4d4f' }}>删除项目</span>,
            onClick: () => handleDelete(record),
          },
        ];

        return (
          <Space size="middle">
            <Button type="link" size="small" onClick={() => handleViewDetail(record)}>详情</Button>
            <Button type="link" size="small" onClick={() => handleEdit(record)}>编辑</Button>
            <Dropdown menu={{ items: actionItems }} placement="bottomRight" trigger={['click']}>
              <Button type="link" size="small">更多</Button>
            </Dropdown>
          </Space>
        );
      },
    },
  ];

  const filteredProjects = React.useMemo(() => {
    return projects.filter((p) => {
      if (keyword.trim()) {
        const k = keyword.trim().toLowerCase();
        if (!p.name.toLowerCase().includes(k)) return false;
      }

      if (statusFilter) {
        if (p.status !== statusFilter) return false;
      }

      if (completionFilter !== undefined) {
        if ((p.completionConfirmed ?? false) !== completionFilter) return false;
      }

      if (dateRange && (dateRange[0] || dateRange[1])) {
        const start = dateRange[0];
        const end = dateRange[1];
        const projectStart = dayjs(p.startTime);
        const projectEnd = dayjs(p.endTime);

        if (start && projectEnd.isBefore(start, 'day')) return false;
        if (end && projectStart.isAfter(end, 'day')) return false;
      }

      return true;
    });
  }, [projects, keyword, statusFilter, completionFilter, dateRange]);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <Title level={4} style={{ margin: 0 }}>项目管理</Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
          新建项目
        </Button>
      </div>

      <div style={{ marginBottom: 24 }}>
        <Space wrap size="middle">
          <Input
            placeholder="搜索项目名称"
            prefix={<SearchOutlined />}
            style={{ width: 240 }}
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            allowClear
          />
          <RangePicker
            style={{ width: 300 }}
            value={dateRange ?? undefined}
            onChange={(v) => setDateRange(v ? [v[0], v[1]] : null)}
            allowClear
          />
          <Select
            placeholder="项目状态"
            style={{ width: 160 }}
            allowClear
            value={statusFilter}
            onChange={(v) => setStatusFilter(v)}
          >
            <Select.Option value="pending">待开始</Select.Option>
            <Select.Option value="active">进行中</Select.Option>
            <Select.Option value="completed">已完结</Select.Option>
            <Select.Option value="cancelled">已取消</Select.Option>
          </Select>
          <Select
            placeholder="完工确认"
            style={{ width: 160 }}
            allowClear
            value={completionFilter}
            onChange={(v) => setCompletionFilter(v)}
          >
            <Select.Option value={true}>已确认</Select.Option>
            <Select.Option value={false}>未确认</Select.Option>
          </Select>
        </Space>
      </div>

      <Table
        columns={columns}
        dataSource={filteredProjects}
        rowKey="id"
        pagination={{ pageSize: 10 }}
      />

      <Modal
        title={editingProject ? "编辑项目" : "创建新项目"}
        open={isModalOpen}
        onOk={handleOk}
        onCancel={() => setIsModalOpen(false)}
        width={600}
        okText="确定"
        cancelText="取消"
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item name="name" label="项目名称" rules={[{ required: true, message: '请输入项目名称' }]}>
            <Input placeholder="请输入项目名称" />
          </Form.Item>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="manager" label="项目负责人" rules={[{ required: true, message: '请选择负责人' }]}>
                <Select placeholder="请选择负责人">
                  <Select.Option value="1">项目经理 A</Select.Option>
                  <Select.Option value="2">项目经理 B</Select.Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="dates" label="项目起止时间" rules={[{ required: true, message: '请选择时间' }]}>
                <RangePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="punchCheckInTime" label="项目上班打卡时间" rules={[{ required: true, message: '请选择上班时间' }]}>
                <TimePicker format="HH:mm" style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="punchCheckOutTime" label="项目下班打卡时间" rules={[{ required: true, message: '请选择下班时间' }]}>
                <TimePicker format="HH:mm" style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item label="项目地点" required>
            <div style={{ display: 'flex', gap: 8 }}>
              <Form.Item name="locations" noStyle rules={[{ required: true, message: '请选择或输入地点' }]}>
                <Select mode="tags" placeholder="输入地点并回车，或点击地图选择" style={{ flex: 1 }} />
              </Form.Item>
              <Button icon={<EnvironmentOutlined />} onClick={handleOpenMap}>地图选择</Button>
            </div>
          </Form.Item>
          <Form.Item name="description" label="项目描述">
            <Input.TextArea rows={4} placeholder="请输入项目描述" />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="地图选择地点"
        open={isMapModalOpen}
        onCancel={() => setIsMapModalOpen(false)}
        footer={null}
        width={800}
      >
        <div style={{ marginBottom: 16 }}>
          <Input.Search placeholder="搜索地点名称" style={{ width: '100%' }} />
        </div>
        <div style={{
          height: 400,
          background: '#FFFFFF',
          borderRadius: 8,
          position: 'relative',
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          border: '1px solid #CBD5E1'
        }}>
          <img
            src="https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=abstract+city+map+blueprint+style+with+pins+and+landmarks+light+blue+theme&image_size=landscape_4_3"
            alt="Map"
            style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.7 }}
          />

          {/* Mock Map Markers */}
          <div
            style={{ position: 'absolute', top: '30%', left: '40%', cursor: 'pointer', textAlign: 'center' }}
            onClick={() => handlePickLocation('国家会展中心')}
          >
            <EnvironmentOutlined style={{ fontSize: 24, color: '#ff4d4f' }} />
            <div style={{ background: 'white', padding: '2px 8px', borderRadius: 4, boxShadow: '0 2px 4px rgba(0,0,0,0.1)', fontSize: 12, marginTop: 4 }}>国家会展中心</div>
          </div>

          <div
            style={{ position: 'absolute', top: '60%', left: '60%', cursor: 'pointer', textAlign: 'center' }}
            onClick={() => handlePickLocation('新国际博览中心')}
          >
            <EnvironmentOutlined style={{ fontSize: 24, color: '#ff4d4f' }} />
            <div style={{ background: 'white', padding: '2px 8px', borderRadius: 4, boxShadow: '0 2px 4px rgba(0,0,0,0.1)', fontSize: 12, marginTop: 4 }}>新国际博览中心</div>
          </div>

          <div
            style={{ position: 'absolute', top: '20%', left: '70%', cursor: 'pointer', textAlign: 'center' }}
            onClick={() => handlePickLocation('世博展览馆')}
          >
            <EnvironmentOutlined style={{ fontSize: 24, color: '#ff4d4f' }} />
            <div style={{ background: 'white', padding: '2px 8px', borderRadius: 4, boxShadow: '0 2px 4px rgba(0,0,0,0.1)', fontSize: 12, marginTop: 4 }}>世博展览馆</div>
          </div>

          <div style={{ position: 'absolute', bottom: 16, left: 16, background: 'rgba(255,255,255,0.9)', padding: '8px 12px', borderRadius: 4, fontSize: 12 }}>
            提示：点击地图上的标记点可快速选择地点
          </div>
        </div>
      </Modal>

      <Modal
        title="项目完工确认"
        open={isConfirmModalOpen}
        onOk={handleConfirmOk}
        onCancel={() => setIsConfirmModalOpen(false)}
        width={600}
        okText="确定"
        cancelText="取消"
      >
        <div style={{ marginBottom: 24, padding: '16px', background: '#F8FAFC', borderRadius: 8 }}>
          <Text type="secondary">正在为项目进行完工状态确认：</Text>
          <div style={{ marginTop: 8 }}>
            <Text strong style={{ fontSize: 16 }}>{confirmingProject?.name}</Text>
          </div>
        </div>
        <Form form={confirmForm} layout="vertical">
          <Form.Item
            name="completionConfirmed"
            label="确认状态"
            rules={[{ required: true }]}
          >
            <Select placeholder="请选择完工状态">
              <Select.Option value={true}>已确认完工</Select.Option>
              <Select.Option value={false}>未确认完工</Select.Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="确认删除项目"
        open={isDeleteModalOpen}
        onOk={handleDeleteConfirm}
        onCancel={() => setIsDeleteModalOpen(false)}
        width={600}
        okText="确认删除"
        cancelText="取消"
        okButtonProps={{ danger: true }}
      >
        <div style={{ padding: '16px 0' }}>
          <div style={{ marginBottom: 24, padding: '16px', background: '#FFF1F0', borderRadius: 8, border: '1px solid #FFA39E' }}>
            <Text type="danger" strong style={{ fontSize: 16, display: 'block', marginBottom: 8 }}>警告：此操作不可逆！</Text>
            <Text>您正在尝试删除项目：<Text strong>{deletingProject?.name}</Text></Text>
            <div style={{ marginTop: 8 }}>
              <Text type="secondary">删除后，该项目的所有关联任务、人员分配和设备记录都将被永久移除。</Text>
            </div>
          </div>
          <Paragraph>
            请确认您是否真的要删除此项目？
          </Paragraph>
        </div>
      </Modal>
    </div>
  );
};

export default ProjectList;
