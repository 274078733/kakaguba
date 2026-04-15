import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, List, Tag } from 'antd';
import { useStore } from '../../store';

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

const MobileMyTasks: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser, projects, projectWorkTasks } = useStore();

  const groups = useMemo(() => {
    const mine = projectWorkTasks
      .filter((t) => t.assigneeUserId === currentUser.id)
      .slice()
      .sort((a, b) => {
        if (a.projectId !== b.projectId) return String(a.projectId).localeCompare(String(b.projectId));
        if (a.status !== b.status) return a.status > b.status ? 1 : -1;
        return a.title.localeCompare(b.title);
      });

    const byProject = new Map<string, typeof mine>();
    mine.forEach((t) => {
      const arr = byProject.get(t.projectId) || [];
      arr.push(t);
      byProject.set(t.projectId, arr);
    });

    return Array.from(byProject.entries())
      .map(([projectId, tasks]) => {
        const projectName = projects.find((p) => p.id === projectId)?.name || '未知项目';
        const todoCount = tasks.filter((t) => t.status !== 'done').length;
        return { projectId, projectName, todoCount, tasks };
      })
      .sort((a, b) => b.todoCount - a.todoCount);
  }, [currentUser.id, projectWorkTasks, projects]);

  return (
    <div style={{ backgroundColor: '#F6F7FB', minHeight: '100%', padding: 16 }}>
      {groups.length === 0 ? (
        <Card bordered={false} style={{ borderRadius: 12 }} styles={{ body: { padding: 16 } }}>
          <div style={{ fontSize: 12, color: '#646A73' }}>暂无分配给你的任务</div>
        </Card>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {groups.map((g) => (
            <Card
              key={g.projectId}
              bordered={false}
              style={{ borderRadius: 12 }}
              styles={{ body: { padding: 0 } }}
            >
              <div style={{ padding: '14px 16px', display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: '#1F2329' }}>{g.projectName}</div>
                <div style={{ fontSize: 12, color: '#646A73' }}>{`待办 ${g.todoCount}`}</div>
              </div>

              <List
                dataSource={g.tasks}
                renderItem={(t) => (
                  <List.Item
                    style={{ padding: '16px 16px', cursor: 'pointer' }}
                    onClick={() => {
                      const from = `/mobile/project-work/my-tasks`;
                      navigate(`/mobile/project-work/my-task/detail?taskId=${encodeURIComponent(t.id)}&from=${encodeURIComponent(from)}`);
                    }}
                    extra={
                      <Tag color={statusColor[t.status] || 'default'} style={{ marginInlineEnd: 0 }}>
                        {statusText[t.status] || '待处理'}
                      </Tag>
                    }
                  >
                    <div style={{ width: '100%' }}>
                      <div style={{ fontSize: 13, color: '#1F2329' }}>{t.title}</div>
                      {t.startTime && t.endTime ? (
                        <div style={{ marginTop: 6, fontSize: 12, color: '#646A73' }}>{`任务执行周期：${t.startTime} ~ ${t.endTime}`}</div>
                      ) : null}
                    </div>
                  </List.Item>
                )}
              />
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default MobileMyTasks;
