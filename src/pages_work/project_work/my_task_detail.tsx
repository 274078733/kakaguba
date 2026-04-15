import React, { useMemo, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Button, Card, Dropdown, List, Modal, Result, Space, Tag, Typography, message } from 'antd';
import { EllipsisOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { useStore } from '../../store';
import { ProjectWorkTaskProcessRecord } from '../../types';

const { Text } = Typography;

const statusColor: Record<string, string> = {
  todo: 'default',
  doing: 'processing',
  done: 'success',
};

const statusText: Record<string, string> = {
  todo: '待确认',
  doing: '进行中',
  done: '已完成',
};

const MobileMyTaskDetail: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const taskId = searchParams.get('taskId');
  const from = searchParams.get('from');

  const {
    currentUser,
    projects,
    projectWorkTasks,
    confirmProjectWorkTask,
    deleteProjectWorkTaskProcessRecord,
    completeProjectWorkTask,
  } = useStore();

  const task = useMemo(() => {
    if (!taskId) return undefined;
    return projectWorkTasks.find((t) => t.id === taskId && t.assigneeUserId === currentUser.id);
  }, [currentUser.id, projectWorkTasks, taskId]);

  const project = useMemo(() => {
    if (!task) return undefined;
    return projects.find((p) => p.id === task.projectId);
  }, [projects, task]);

  const records = useMemo(() => {
    const list = ((task?.processRecords || []) as ProjectWorkTaskProcessRecord[]).slice();
    return list.sort((a, b) => (String(a.createdAt || '') > String(b.createdAt || '') ? -1 : 1));
  }, [task?.processRecords]);

  const [confirming, setConfirming] = useState(false);
  const [completing, setCompleting] = useState(false);

  if (!taskId) {
    return <Result status="404" title="未找到任务" subTitle="请从我的任务进入" />;
  }

  if (!task) {
    return <Result status="404" title="未找到任务" subTitle="该任务可能已被删除或不属于你" />;
  }

  const backTo = () => {
    if (from) {
      navigate(from, { replace: true });
      return;
    }
    navigate('/mobile/project-work/my-tasks', { replace: true });
  };

  const canEdit = task.status === 'doing';
  const canComplete = task.status === 'doing' && records.length >= 1;

  const goAdd = () => {
    const back = `${location.pathname}${location.search}`;
    navigate(
      `/mobile/project-work/task-record-edit?taskId=${encodeURIComponent(task.id)}&from=${encodeURIComponent(back)}`
    );
  };

  const goEdit = (recordId: string) => {
    const back = `${location.pathname}${location.search}`;
    navigate(
      `/mobile/project-work/task-record-edit?taskId=${encodeURIComponent(task.id)}&recordId=${encodeURIComponent(recordId)}&from=${encodeURIComponent(back)}`
    );
  };

  const doConfirm = async () => {
    if (confirming) return;
    setConfirming(true);
    try {
      const res = confirmProjectWorkTask(task.id);
      if (!res.ok) {
        message.warning(res.message);
        return;
      }
      message.success(res.message);
    } finally {
      setConfirming(false);
    }
  };

  const doDelete = (recordId: string) => {
    Modal.confirm({
      title: '确认删除该记录？',
      okText: '删除',
      cancelText: '取消',
      okButtonProps: { danger: true },
      onOk: () => {
        const res = deleteProjectWorkTaskProcessRecord(task.id, recordId);
        if (!res.ok) {
          message.warning(res.message);
          return;
        }
        message.success(res.message);
      },
    });
  };

  const doComplete = async () => {
    if (completing) return;
    Modal.confirm({
      title: '确认完成该任务？',
      content: '完成后将不可继续新增/编辑过程记录。',
      okText: '确认完成',
      cancelText: '取消',
      onOk: async () => {
        setCompleting(true);
        try {
          const res = completeProjectWorkTask(task.id);
          if (!res.ok) {
            message.warning(res.message);
            return;
          }
          message.success(res.message);
        } finally {
          setCompleting(false);
        }
      },
    });
  };

  return (
    <div style={{ backgroundColor: '#F6F7FB', minHeight: '100%', padding: 16 }}>
      <Card bordered={false} style={{ borderRadius: 12, marginBottom: 12 }} styles={{ body: { padding: 16 } }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'flex-start' }}>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 16, fontWeight: 700, color: '#1F2329' }}>{task.title}</div>
            <div style={{ marginTop: 6, fontSize: 14, color: '#1F2329' }}>{project?.name || '未知项目'}</div>
            {task.startTime && task.endTime ? (
              <div style={{ marginTop: 4, fontSize: 12, color: '#646A73' }}>{`任务执行周期：${task.startTime} ~ ${task.endTime}`}</div>
            ) : null}
            {task.status !== 'todo' && task.confirmedAt ? (
              <div style={{ marginTop: 4, fontSize: 12, color: '#646A73' }}>{`确认：${dayjs(task.confirmedAt).format('YYYY-MM-DD HH:mm')}`}</div>
            ) : null}
            {task.completedAt ? (
              <div style={{ marginTop: 4, fontSize: 12, color: '#646A73' }}>{`完成：${dayjs(task.completedAt).format('YYYY-MM-DD HH:mm')}`}</div>
            ) : null}
          </div>
          <Tag color={statusColor[task.status] || 'default'} style={{ marginInlineEnd: 0, whiteSpace: 'nowrap' }}>
            {statusText[task.status] || '待处理'}
          </Tag>
        </div>
      </Card>

      {task.status === 'todo' ? (
        <Card bordered={false} style={{ borderRadius: 12, marginBottom: 12 }} styles={{ body: { padding: 16 } }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: '#1F2329' }}>确认任务</div>
          <div style={{ marginTop: 8, fontSize: 12, color: '#646A73', lineHeight: 1.6 }}>
            收到任务后请先确认，确认后才可以新增/编辑/删除过程记录，并进行最终完成确认。
          </div>
          <div style={{ marginTop: 12 }}>
            <Button type="primary" block loading={confirming} style={{ height: 44, borderRadius: 12 }} onClick={doConfirm}>
              确认任务
            </Button>
          </div>
        </Card>
      ) : null}

      <Card bordered={false} style={{ borderRadius: 12, marginBottom: 12 }} styles={{ body: { padding: 16 } }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: '#1F2329' }}>过程记录</div>
          <Button disabled={!canEdit} onClick={goAdd} style={{ borderRadius: 10 }}>
            新增记录
          </Button>
        </div>
        <div style={{ marginTop: 8, fontSize: 12, color: '#646A73' }}>
          {task.status === 'todo' ? '请先确认任务后再填报。' : task.status === 'done' ? '任务已完成，仅可查看记录。' : '支持多条过程记录。'}
        </div>

        {records.length === 0 ? (
          <div style={{ marginTop: 12, padding: 12, borderRadius: 10, background: '#F8FAFC', color: '#646A73', fontSize: 12 }}>
            暂无记录{canEdit ? '，请点击右上角“新增记录”添加。' : '。'}
          </div>
        ) : (
          <List
            style={{ marginTop: 12 }}
            dataSource={records}
            split
            renderItem={(r) => (
              <List.Item
                style={{ paddingLeft: 0, paddingRight: 0 }}
                actions={
                  canEdit
                    ? [
                        <Dropdown
                          key="more"
                          trigger={['click']}
                          menu={{
                            items: [
                              { key: 'edit', label: '编辑' },
                              { key: 'delete', label: <span style={{ color: '#FF4D4F' }}>删除</span> },
                            ],
                            onClick: ({ key }) => {
                              if (key === 'edit') goEdit(r.id);
                              if (key === 'delete') doDelete(r.id);
                            },
                          }}
                        >
                          <Button type="text" icon={<EllipsisOutlined />} onClick={(e) => e.stopPropagation()} />
                        </Dropdown>,
                      ]
                    : undefined
                }
              >
                <div
                  style={{ display: 'flex', gap: 12, width: '100%', cursor: canEdit ? 'pointer' : 'default' }}
                  onClick={canEdit ? () => goEdit(r.id) : undefined}
                >
                  <div style={{ width: 64, height: 64, borderRadius: 10, overflow: 'hidden', background: '#EEF2FF', flex: '0 0 auto' }}>
                    {r.photos?.[0] ? (
                      <img src={r.photos[0]} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : null}
                  </div>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ fontSize: 13, color: '#1F2329', lineHeight: 1.5, wordBreak: 'break-word' }}>{r.text}</div>
                    <div style={{ marginTop: 6, fontSize: 12, color: '#8C8C8C' }}>
                      {dayjs(r.createdAt).isValid() ? dayjs(r.createdAt).format('YYYY-MM-DD HH:mm') : r.createdAt}
                      {r.updatedAt ? `（已编辑）` : ''}
                    </div>
                  </div>
                </div>
              </List.Item>
            )}
          />
        )}
      </Card>

      <Card bordered={false} style={{ borderRadius: 12 }} styles={{ body: { padding: 16 } }}>
        <Space direction="vertical" size={10} style={{ width: '100%' }}>
          <Button
            type="primary"
            block
            disabled={!canComplete}
            loading={completing}
            style={{ height: 44, borderRadius: 12 }}
            onClick={doComplete}
          >
            完成确认
          </Button>
          {!canComplete ? (
            <Text type="secondary" style={{ fontSize: 12 }}>
              {task.status === 'todo'
                ? '请先确认任务'
                : task.status === 'done'
                  ? '任务已完成'
                  : '至少新增 1 条过程记录后才能完成确认'}
            </Text>
          ) : null}
          <Button block style={{ height: 44, borderRadius: 12 }} onClick={backTo}>
            返回
          </Button>
        </Space>
      </Card>
    </div>
  );
};

export default MobileMyTaskDetail;
