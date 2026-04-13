import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, List, Tag } from 'antd';
import { useStore } from '../../store';

const statusColor: Record<string, string> = {
  done: 'success',
  undone: 'default',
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
                      <Tag color={t.status === 'done' ? statusColor.done : statusColor.undone} style={{ marginInlineEnd: 0 }}>
                        {t.status === 'done' ? '已完成' : '未完成'}
                      </Tag>
                    }
                  >
                    <div style={{ fontSize: 13, color: '#1F2329' }}>{t.title}</div>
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
