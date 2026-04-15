import React, { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button, Card, DatePicker, Input, Modal, Result, Select, message } from 'antd';
import dayjs from 'dayjs';
import { useStore } from '../../store';

const { RangePicker } = DatePicker;

const TaskExecutionEdit: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const projectId = searchParams.get('projectId');
  const taskId = searchParams.get('taskId');
  const from = searchParams.get('from');

  const { projects, users, projectWorkTasks, addProjectWorkTask, updateProjectWorkTask, deleteProjectWorkTask } = useStore();
  const project = projects.find((p) => p.id === projectId);

  const task = useMemo(() => {
    if (!taskId) return undefined;
    return projectWorkTasks.find((t) => t.id === taskId);
  }, [projectWorkTasks, taskId]);

  const activeUsers = useMemo(() => users.filter((u) => u.status === 'active'), [users]);

  const [title, setTitle] = useState(task?.title || '');
  const [assigneeUserId, setAssigneeUserId] = useState<string | undefined>(task?.assigneeUserId);
  const [memberIds, setMemberIds] = useState<string[]>(task?.memberIds || []);
  const [period, setPeriod] = useState<any>(
    task?.startTime && task?.endTime ? [dayjs(task.startTime), dayjs(task.endTime)] : undefined
  );

  if (!projectId || !project) {
    return <Result status="404" title="未找到项目" subTitle="请从项目详情进入" />;
  }

  if (taskId && !task) {
    return <Result status="404" title="未找到任务" subTitle="该任务可能已被删除" />;
  }

  const backTo = () => {
    navigate(from || `/mobile/project-work/detail/${encodeURIComponent(projectId)}`, { replace: true });
  };

  const onSave = () => {
    const trimmed = title.trim();
    if (!trimmed) {
      message.warning('请输入任务名称');
      return;
    }
    if (!assigneeUserId) {
      message.warning('请选择任务负责人');
      return;
    }

    if (!period || !period[0] || !period[1]) {
      message.warning('请选择任务执行周期');
      return;
    }

    const startTime = dayjs(period[0]).format('YYYY-MM-DD HH:mm');
    const endTime = dayjs(period[1]).format('YYYY-MM-DD HH:mm');

    if (task) {
      updateProjectWorkTask(task.id, { title: trimmed, assigneeUserId, memberIds, startTime, endTime });
      message.success('已保存');
      backTo();
      return;
    }

    addProjectWorkTask({ projectId, title: trimmed, assigneeUserId, memberIds, status: 'todo', startTime, endTime });
    message.success('已新增');
    backTo();
  };

  const onDelete = () => {
    if (!task) return;
    Modal.confirm({
      title: '确认删除？',
      content: '删除后不可恢复。',
      okText: '删除',
      okButtonProps: { danger: true },
      cancelText: '取消',
      onOk: () => {
        deleteProjectWorkTask(task.id);
        message.success('已删除');
        backTo();
      },
    });
  };

  return (
    <div style={{ backgroundColor: '#F6F7FB', minHeight: '100%', padding: 16 }}>
      <Card bordered={false} style={{ borderRadius: 12 }} styles={{ body: { padding: 16 } }}>
        <div style={{ fontSize: 16, fontWeight: 700, color: '#1F2329' }}>{task ? '编辑任务' : '新增任务'}</div>
        <div style={{ marginTop: 6, fontSize: 12, color: '#646A73' }}>{project.name}</div>

        <div style={{ marginTop: 16 }}>
          <div style={{ fontSize: 12, color: '#646A73', marginBottom: 6 }}>任务名称</div>
          <Input value={title} placeholder="请输入任务名称" onChange={(e) => setTitle(e.target.value)} />
        </div>

        <div style={{ marginTop: 16 }}>
          <div style={{ fontSize: 12, color: '#646A73', marginBottom: 6 }}>任务负责人</div>
          <Select
            value={assigneeUserId}
            placeholder="请选择任务负责人"
            style={{ width: '100%' }}
            options={activeUsers.map((u) => ({ value: u.id, label: u.name }))}
            onChange={(v) => setAssigneeUserId(v)}
          />
        </div>

        <div style={{ marginTop: 16 }}>
          <div style={{ fontSize: 12, color: '#646A73', marginBottom: 6 }}>任务成员（可选）</div>
          <Select
            mode="multiple"
            value={memberIds}
            placeholder="可选择多个成员"
            style={{ width: '100%' }}
            options={activeUsers.map((u) => ({ value: u.id, label: u.name }))}
            onChange={(v) => setMemberIds(v)}
          />
        </div>

        <div style={{ marginTop: 16 }}>
          <div style={{ fontSize: 12, color: '#646A73', marginBottom: 6 }}>任务执行周期</div>
          <RangePicker
            value={period}
            showTime={{ format: 'HH:mm' }}
            format="YYYY-MM-DD HH:mm"
            style={{ width: '100%' }}
            onChange={(v) => setPeriod(v)}
          />
        </div>

        <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <Button type="primary" block style={{ height: 44, borderRadius: 12 }} onClick={onSave}>
            {task ? '保存' : '新增'}
          </Button>
          {task ? (
            <Button danger block style={{ height: 44, borderRadius: 12 }} onClick={onDelete}>
              删除
            </Button>
          ) : null}
          <Button block style={{ height: 44, borderRadius: 12 }} onClick={backTo}>
            返回
          </Button>
        </div>
      </Card>
    </div>
  );
};

export default TaskExecutionEdit;
