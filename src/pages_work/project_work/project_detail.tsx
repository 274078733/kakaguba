import React, { useMemo } from 'react';
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Avatar, Button, Card, Dropdown, Image, List, Modal, Popconfirm, Result, Space, Tabs, Tag, message } from 'antd';
import { EllipsisOutlined } from '@ant-design/icons';
import { useStore } from '../../store';

const projectStatusColor: Record<string, string> = {
  pending: 'default',
  active: 'processing',
  completed: 'success',
  cancelled: 'error',
};

const projectStatusText: Record<string, string> = {
  pending: '未开始',
  active: '进行中',
  completed: '已完成',
  cancelled: '已取消',
};

const ProjectWorkDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const tabParam = searchParams.get('tab');
  const activeTab = tabParam === 'my' ? 'executions' : tabParam || 'executions';
  const {
    currentUser,
    projects,
    users,
    projectWorkTasks,
    deviceTypes,
    deviceItems,
    clearProjectLegacyException,
    deleteProjectWorkTask,
    removeProjectExceptionFeedback,
  } = useStore();

  const project = projects.find((p) => p.id === id);

  const myTasks = useMemo(() => {
    if (!id) return [];
    return projectWorkTasks
      .filter((t) => t.projectId === id && t.assigneeUserId === currentUser.id)
      .sort((a, b) => (a.status === b.status ? (String(a.dueAt || '') > String(b.dueAt || '') ? 1 : -1) : a.status > b.status ? 1 : -1));
  }, [currentUser.id, id, projectWorkTasks]);

  const allTasks = useMemo(() => {
    if (!id) return [];
    const list = projectWorkTasks.filter((t) => t.projectId === id);
    return list
      .slice()
      .sort((a, b) => (a.status === b.status ? a.title.localeCompare(b.title) : a.status > b.status ? 1 : -1));
  }, [id, projectWorkTasks]);

  const deviceTypeItems = useMemo(() => {
    if (!id) return [];
    const inProject = deviceItems.filter((x) => x.projectId === id);
    const grouped = new Map<string, number>();
    for (const item of inProject) grouped.set(item.deviceTypeId, (grouped.get(item.deviceTypeId) || 0) + 1);

    return Array.from(grouped.entries())
      .map(([deviceTypeId, count]) => {
        const dt = deviceTypes.find((x) => x.id === deviceTypeId);
        return { deviceTypeId, name: dt?.name || '未知设备类型', count };
      })
      .sort((a, b) => b.count - a.count);
  }, [deviceItems, deviceTypes, id]);

  const usersById = useMemo(() => new Map(users.map((u) => [u.id, u])), [users]);

  const participantRows = useMemo(() => {
    const ids = new Set<string>();
    allTasks.forEach((t) => {
      if (t.assigneeUserId) ids.add(t.assigneeUserId);
      (t.memberIds || []).forEach((id) => ids.add(id));
    });
    return Array.from(ids)
      .map((id) => {
        const u = usersById.get(id);
        const isManager = id === project.managerId;
        const isLeader = allTasks.some((t) => t.assigneeUserId === id);
        const role = isManager ? '项目负责人' : isLeader ? '任务负责人' : '普通员工';
        return { id, name: u?.name || '未知成员', avatar: u?.avatar, role };
      })
      .sort((a, b) => {
        const order = (r: string) => (r === '项目负责人' ? 0 : r === '任务负责人' ? 1 : 2);
        const oa = order(a.role);
        const ob = order(b.role);
        if (oa !== ob) return oa - ob;
        return a.name.localeCompare(b.name);
      });
  }, [allTasks, project.managerId, usersById]);

  const exceptionFeedbacks = useMemo(() => {
    const list = [...(project.exceptionFeedbacks || [])];
    if (project.exceptionNote || (project.exceptionPhotos || []).length > 0) {
      list.push({
        id: `legacy_${project.id}`,
        content: project.exceptionNote || '-',
        photos: project.exceptionPhotos || [],
        createdAt: project.exceptionTime || project.completionTime || '-',
        createdById: project.completionConfirmedById || project.managerId,
        createdByName: project.completionConfirmedByName || project.managerName,
      });
    }
    return list.sort((a, b) => (a.createdAt > b.createdAt ? -1 : a.createdAt < b.createdAt ? 1 : 0));
  }, [project.exceptionFeedbacks, project.exceptionNote, project.exceptionPhotos, project.exceptionTime, project.completionTime, project.completionConfirmedById, project.completionConfirmedByName, project.id, project.managerId, project.managerName]);

  if (!project || !id) {
    return <Result status="404" title="未找到该项目" subTitle="该项目可能已被删除" />;
  }

  return (
    <div style={{ backgroundColor: '#F6F7FB', minHeight: '100%', padding: 16 }}>
      <Card bordered={false} style={{ borderRadius: 12, marginBottom: 12 }} styles={{ body: { padding: 16 } }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
          <div style={{ fontSize: 18, fontWeight: 700, color: '#1F2329' }}>{project.name}</div>
          <Tag color={projectStatusColor[project.status] || 'default'}>{projectStatusText[project.status] || '未知'}</Tag>
        </div>
        <div style={{ marginTop: 8, fontSize: 12, color: '#646A73' }}>{`负责人：${project.managerName}`}</div>
        <div style={{ marginTop: 4, fontSize: 12, color: '#646A73' }}>{`${project.startTime} ~ ${project.endTime}`}</div>
        {project.description ? (
          <div style={{ marginTop: 8, fontSize: 12, color: '#646A73', lineHeight: 1.5 }}>{project.description}</div>
        ) : null}
        {(project.locations || []).length > 0 ? (
          <div style={{ marginTop: 6, fontSize: 12, color: '#646A73' }}>{`地点：${(project.locations || []).join('、')}`}</div>
        ) : null}

        <div style={{ height: 1, background: '#E6E8EB', marginTop: 12 }} />

        {project.completionConfirmed ? (
          <div style={{ marginTop: 12, fontSize: 13, color: '#646A73' }}>
            当前项目已完工确认{project.completionTime ? `（${project.completionTime}）` : ''}
          </div>
        ) : (
          <div style={{ marginTop: 12 }}>
            <Button
              type="primary"
              block
              style={{ height: 44, borderRadius: 12 }}
              onClick={() => navigate(`/mobile/project-work/project-complete?projectId=${encodeURIComponent(project.id)}`)}
            >
              完工确认
            </Button>
          </div>
        )}
      </Card>

      <Card bordered={false} style={{ borderRadius: 12 }} styles={{ body: { padding: 0 } }}>
        <Tabs
          activeKey={activeTab}
          onChange={(k) => {
            const next = new URLSearchParams(searchParams);
            next.set('tab', k);
            navigate(`${location.pathname}?${next.toString()}`, { replace: true });
          }}
          tabBarStyle={{ padding: '0 16px', marginBottom: 0 }}
          items={[
            {
              key: 'executions',
              label: <span style={{ whiteSpace: 'nowrap' }}>任务执行</span>,
              children: (
                <div>
                  <div style={{ padding: 16, paddingBottom: 0 }}>
                    <Button
                      block
                      style={{ height: 44, borderRadius: 12 }}
                      onClick={() => {
                        const from = `${location.pathname}${location.search}`;
                        navigate(
                          `/mobile/project-work/task-execution-edit?projectId=${encodeURIComponent(project.id)}&from=${encodeURIComponent(from)}`
                        );
                      }}
                    >
                      新增任务
                    </Button>
                  </div>

                  <List
                    dataSource={allTasks}
                    locale={{ emptyText: '暂无任务' }}
                    renderItem={(t) => {
                      const leaderName = usersById.get(t.assigneeUserId)?.name || '未设置';
                      const members = (t.memberIds || [])
                        .map((uid) => usersById.get(uid)?.name)
                        .filter(Boolean) as string[];
                      const memberText = members.length ? members.join('、') : '-';
                      const periodText = t.startTime && t.endTime ? `${t.startTime} ~ ${t.endTime}` : '-';

                      return (
                        <List.Item
                          style={{ padding: '14px 16px' }}
                          actions={[
                            <Dropdown
                              key="more"
                              trigger={['click']}
                              menu={{
                                items: [
                                  { key: 'edit', label: '编辑' },
                                  { key: 'delete', label: <span style={{ color: '#FF4D4F' }}>删除</span> },
                                ],
                                onClick: ({ key }) => {
                                  if (key === 'edit') {
                                    const from = `${location.pathname}${location.search}`;
                                    navigate(
                                      `/mobile/project-work/task-execution-edit?projectId=${encodeURIComponent(project.id)}&taskId=${encodeURIComponent(t.id)}&from=${encodeURIComponent(from)}`
                                    );
                                  }
                                  if (key === 'delete') {
                                    Modal.confirm({
                                      title: '确认删除该任务？',
                                      content: '删除后不可恢复。',
                                      okText: '删除',
                                      cancelText: '取消',
                                      okButtonProps: { danger: true },
                                      onOk: () => {
                                        deleteProjectWorkTask(t.id);
                                        message.success('已删除任务');
                                      },
                                    });
                                  }
                                },
                              }}
                            >
                              <Button type="text" icon={<EllipsisOutlined />} onClick={(e) => e.stopPropagation()} />
                            </Dropdown>,
                          ]}
                        >
                          <div
                            style={{ width: '100%', cursor: 'pointer' }}
                            onClick={() => {
                              const from = `${location.pathname}${location.search}`;
                              navigate(
                                `/mobile/project-work/task-execution-detail?taskId=${encodeURIComponent(t.id)}&from=${encodeURIComponent(from)}`
                              );
                            }}
                          >
                            <div style={{ fontSize: 14, fontWeight: 600, color: '#1F2329' }}>{t.title}</div>
                            <div style={{ marginTop: 6, display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12, color: '#646A73' }}>
                              <div>{`任务负责人：${leaderName}`}</div>
                              <div>{`任务成员：${memberText}`}</div>
                              <div>{`任务执行周期：${periodText}`}</div>
                            </div>
                          </div>
                        </List.Item>
                      );
                    }}
                  />
                </div>
              ),
            },
            {
              key: 'members',
              label: <span style={{ whiteSpace: 'nowrap' }}>参与人员</span>,
              children: (
                <div>
                  <List
                    dataSource={participantRows}
                    locale={{ emptyText: '暂无参与人员' }}
                    renderItem={(m) => (
                      <List.Item
                        style={{ padding: '14px 16px' }}
                      >
                        <List.Item.Meta
                          avatar={
                            <Avatar src={m.avatar} size={32}>
                              {m.name?.slice(-2) || '成员'}
                            </Avatar>
                          }
                          title={<div style={{ fontSize: 14, fontWeight: 600, color: '#1F2329' }}>{m.name}</div>}
                          description={<div style={{ marginTop: 6, fontSize: 12, color: '#646A73' }}>{m.role}</div>}
                        />
                      </List.Item>
                    )}
                  />
                </div>
              ),
            },
            {
              key: 'devices',
              label: <span style={{ whiteSpace: 'nowrap' }}>使用设备</span>,
              children: (
                <div>
                  <div style={{ padding: 16, paddingBottom: 0 }}>
                    <Button
                      block
                      style={{ height: 44, borderRadius: 12 }}
                      onClick={() => {
                        const from = `${location.pathname}${location.search}`;
                        navigate(
                          `/mobile/project-work/device-item-edit?projectId=${encodeURIComponent(project.id)}&from=${encodeURIComponent(from)}`
                        );
                      }}
                    >
                      新增设备
                    </Button>
                  </div>

                  <div style={{ padding: 16, paddingTop: 12 }}>
                    {deviceTypeItems.length === 0 ? (
                      <div style={{ fontSize: 12, color: '#646A73' }}>暂无设备</div>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                        {deviceTypeItems.map((d) => (
                          <div
                            key={d.deviceTypeId}
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              gap: 12,
                              cursor: 'pointer',
                              padding: '10px 12px',
                              borderRadius: 10,
                              background: '#F5F7FA',
                            }}
                            onClick={() =>
                              navigate(
                                `/mobile/project-work/device-sn-list?projectId=${encodeURIComponent(project.id)}&deviceTypeId=${encodeURIComponent(d.deviceTypeId)}`
                              )
                            }
                          >
                            <div style={{ fontSize: 13, color: '#1F2329' }}>{d.name}</div>
                            <div style={{ fontSize: 13, color: '#646A73' }}>{`${d.count} 台`}</div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ),
            },
            {
              key: 'exceptions',
              label: <span style={{ whiteSpace: 'nowrap' }}>异常反馈</span>,
              children: (
                <div>
                  <div style={{ padding: 16, paddingBottom: 0 }}>
                    <Button
                      block
                      style={{ height: 44, borderRadius: 12 }}
                      onClick={() => {
                        const from = `${location.pathname}${location.search}`;
                        navigate(
                          `/mobile/project-work/exception-feedback-add?projectId=${encodeURIComponent(project.id)}&from=${encodeURIComponent(from)}`
                        );
                      }}
                    >
                      新增反馈
                    </Button>
                  </div>

                  {exceptionFeedbacks.length === 0 ? (
                    <div style={{ padding: 16, fontSize: 12, color: '#646A73' }}>暂无异常反馈</div>
                  ) : (
                    <List
                      dataSource={exceptionFeedbacks}
                      renderItem={(fb) => (
                        <List.Item style={{ padding: '14px 16px' }}>
                          <div style={{ width: '100%' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center' }}>
                              <Space size={8}>
                                <div style={{ fontSize: 14, fontWeight: 600, color: '#1F2329' }}>{fb.createdByName}</div>
                                <div style={{ fontSize: 12, color: '#646A73' }}>{fb.createdAt}</div>
                              </Space>

                              <Popconfirm
                                title="确认删除这条异常反馈？"
                                okText="删除"
                                cancelText="取消"
                                okButtonProps={{ danger: true }}
                                onConfirm={() => {
                                  if (fb.id.startsWith('legacy_')) {
                                    clearProjectLegacyException(project.id);
                                  } else {
                                    removeProjectExceptionFeedback(project.id, fb.id);
                                  }
                                  message.success('已删除异常反馈');
                                }}
                              >
                                <Button type="link" danger style={{ paddingInline: 0 }}>
                                  删除
                                </Button>
                              </Popconfirm>
                            </div>

                            <div style={{ marginTop: 8, fontSize: 12, color: '#1F2329', lineHeight: 1.6 }}>
                              {fb.content || '-'}
                            </div>

                            {fb.photos && fb.photos.length > 0 ? (
                              <div style={{ marginTop: 10 }}>
                                <Image.PreviewGroup>
                                  <Space wrap size={[10, 10]}>
                                    {fb.photos.map((url, idx) => (
                                      <Image
                                        key={`${fb.id}_${idx}`}
                                        width={96}
                                        height={96}
                                        src={url}
                                        style={{ borderRadius: 10, objectFit: 'cover', border: '1px solid #CBD5E1' }}
                                      />
                                    ))}
                                  </Space>
                                </Image.PreviewGroup>
                              </div>
                            ) : null}
                          </div>
                        </List.Item>
                      )}
                    />
                  )}
                </div>
              ),
            },
          ]}
        />
      </Card>

    </div>
  );
};

export default ProjectWorkDetail;
