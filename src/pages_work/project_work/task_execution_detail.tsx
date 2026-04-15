import React, { useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Avatar, Button, Card, Image, List, Result, Space, Tag, Typography } from 'antd';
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

const MobileProjectWorkTaskExecutionDetail: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const taskId = searchParams.get('taskId');
  const from = searchParams.get('from');

  const { projects, users, projectWorkTasks } = useStore();

  const task = useMemo(() => {
    if (!taskId) return undefined;
    return projectWorkTasks.find((t) => t.id === taskId);
  }, [projectWorkTasks, taskId]);

  const project = useMemo(() => {
    if (!task) return undefined;
    return projects.find((p) => p.id === task.projectId);
  }, [projects, task]);

  const usersById = useMemo(() => new Map(users.map((u) => [u.id, u])), [users]);

  const records = useMemo(() => {
    const list = ((task?.processRecords || []) as ProjectWorkTaskProcessRecord[]).slice();
    return list.sort((a, b) => (String(a.createdAt || '') > String(b.createdAt || '') ? -1 : 1));
  }, [task?.processRecords]);

  if (!taskId) {
    return <Result status="404" title="未找到任务" subTitle="请从项目详情进入" />;
  }

  if (!task) {
    return <Result status="404" title="未找到任务" subTitle="该任务可能已被删除" />;
  }

  const leader = usersById.get(task.assigneeUserId);
  const memberNames = (task.memberIds || []).map((id) => usersById.get(id)?.name).filter(Boolean) as string[];

  const backTo = () => {
    navigate(from || `/mobile/project-work/detail/${encodeURIComponent(task.projectId)}`, { replace: true });
  };

  const completionEntry = task.completionRemark || (task.completionPhotos || []).length ? {
    submitterName: leader?.name || '任务负责人',
    createdAt: task.completedAt || '-',
    remark: task.completionRemark || '',
    photos: task.completionPhotos || [],
    kind: 'completion',
  } : null;

  const entryRows = [
    ...records.map((r) => ({
      id: r.id,
      submitterName: r.createdByName || (r.createdById ? usersById.get(r.createdById)?.name : undefined) || leader?.name || '未知',
      createdAt: r.createdAt,
      remark: r.text,
      photos: r.photos || [],
      kind: 'record' as const,
      updatedAt: r.updatedAt,
    })),
    ...(completionEntry ? [{ ...completionEntry, id: 'completion' }] : []),
  ].filter(Boolean) as Array<{
    id: string;
    submitterName: string;
    createdAt: string;
    remark: string;
    photos: string[];
    kind: 'record' | 'completion';
    updatedAt?: string;
  }>;

  return (
    <div style={{ backgroundColor: '#F6F7FB', minHeight: '100%', padding: 16 }}>
      <Card bordered={false} style={{ borderRadius: 12, marginBottom: 12 }} styles={{ body: { padding: 16 } }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'flex-start' }}>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 16, fontWeight: 700, color: '#1F2329' }}>{task.title}</div>
            <div style={{ marginTop: 6, fontSize: 12, color: '#646A73' }}>{project?.name || '未知项目'}</div>
          </div>
          <Tag color={statusColor[task.status] || 'default'} style={{ marginInlineEnd: 0, whiteSpace: 'nowrap' }}>
            {statusText[task.status] || '待处理'}
          </Tag>
        </div>

        <div style={{ marginTop: 10, fontSize: 12, color: '#646A73', display: 'flex', flexDirection: 'column', gap: 4 }}>
          <div>{`任务负责人：${leader?.name || '未设置'}`}</div>
          <div>{`任务成员：${memberNames.length ? memberNames.join('、') : '-'}`}</div>
          {task.startTime && task.endTime ? <div>{`任务执行周期：${task.startTime} ~ ${task.endTime}`}</div> : null}
          {task.confirmedAt ? <div>{`确认时间：${task.confirmedAt}`}</div> : null}
          {task.completedAt ? <div>{`完成时间：${task.completedAt}`}</div> : null}
        </div>
      </Card>

      <Card bordered={false} style={{ borderRadius: 12 }} styles={{ body: { padding: 16 } }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: '#1F2329' }}>任务完成详情</div>
        <div style={{ marginTop: 8, fontSize: 12, color: '#646A73' }}>反馈记录可能有多条，按时间倒序展示。</div>

        {entryRows.length === 0 ? (
          <div style={{ marginTop: 12, padding: 12, borderRadius: 10, background: '#F8FAFC', color: '#646A73', fontSize: 12 }}>
            暂无完成记录
          </div>
        ) : (
          <List
            style={{ marginTop: 12 }}
            dataSource={entryRows}
            split
            renderItem={(it) => (
              <List.Item style={{ paddingLeft: 0, paddingRight: 0 }}>
                <div style={{ width: '100%' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'flex-start' }}>
                    <Space size={10} align="start">
                      <Avatar size={28}>{it.submitterName.slice(-1)}</Avatar>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: 13, fontWeight: 600, color: '#1F2329' }}>{it.submitterName}</div>
                        <div style={{ marginTop: 4, fontSize: 12, color: '#8C8C8C' }}>
                          {dayjs(it.createdAt).isValid() ? dayjs(it.createdAt).format('YYYY-MM-DD HH:mm') : it.createdAt}
                          {it.kind === 'completion' ? '（完成确认）' : it.updatedAt ? '（已编辑）' : ''}
                        </div>
                      </div>
                    </Space>
                  </div>

                  {it.remark ? <div style={{ marginTop: 8, fontSize: 13, color: '#1F2329', lineHeight: 1.6 }}>{it.remark}</div> : null}

                  {it.photos && it.photos.length > 0 ? (
                    <div style={{ marginTop: 10 }}>
                      <Image.PreviewGroup>
                        <Space wrap size={[8, 8]}>
                          {it.photos.map((p) => (
                            <Image
                              key={p}
                              width={76}
                              height={76}
                              src={p}
                              style={{ objectFit: 'cover', borderRadius: 10, border: '1px solid #E6E8EB' }}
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

        <div style={{ marginTop: 16 }}>
          <Button block style={{ height: 44, borderRadius: 12 }} onClick={backTo}>
            返回
          </Button>
        </div>
        <Text type="secondary" style={{ fontSize: 12, display: 'block', marginTop: 10 }}>
          注：这里展示任务过程记录与完成确认信息。
        </Text>
      </Card>
    </div>
  );
};

export default MobileProjectWorkTaskExecutionDetail;
