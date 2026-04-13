import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Card, List, Select, Tabs, Tag } from 'antd';
import { useStore } from '../../store';

type MobileTaskStatus = 'todo' | 'doing' | 'done';

type MobileTask = {
  id: string;
  projectId: string;
  projectName?: string;
  title: string;
  description?: string;
  status: MobileTaskStatus;
};

const TaskList: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const projectIdParam = searchParams.get('projectId');
  const { projects, mobileTasks } = useStore();
  const [activeProject, setActiveProject] = useState<string | undefined>(projectIdParam || undefined);

  useEffect(() => {
    if (projectIdParam) {
      setActiveProject(projectIdParam);
      return;
    }
    if (!activeProject && projects.length > 0) setActiveProject(projects[0].id);
  }, [activeProject, projectIdParam, projects]);

  const tasks = mobileTasks as MobileTask[];

  const currentProjectTasks = useMemo(() => {
    if (!activeProject) return tasks;
    return tasks.filter((t) => t.projectId === activeProject);
  }, [activeProject, tasks]);

  const todoTasks = currentProjectTasks.filter((t) => t.status === 'todo');
  const doingTasks = currentProjectTasks.filter((t) => t.status === 'doing');
  const doneTasks = currentProjectTasks.filter((t) => t.status === 'done');

  const handleProjectChange = (value: string) => {
    setActiveProject(value);
  };

  const renderTaskList = (data: MobileTask[]) => (
    <List
      itemLayout="horizontal"
      dataSource={data}
      renderItem={item => (
        <List.Item 
          onClick={() => navigate(`/mobile/task/detail/${item.id}`)}
          style={{ padding: '14px 16px', cursor: 'pointer' }}
        >
          <List.Item.Meta
            title={<span style={{ fontWeight: 600, fontSize: 14, color: '#1F2329' }}>{item.title}</span>}
            description={
              <div style={{ marginTop: 8, display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                <span style={{ color: '#646A73', fontSize: 12, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {item.projectName || ''}
                </span>
                <Tag color={item.status === 'todo' ? 'default' : item.status === 'doing' ? 'processing' : 'success'}>
                  {item.status === 'todo' ? '待办' : item.status === 'doing' ? '进行中' : '已完成'}
                </Tag>
              </div>
            }
          />
        </List.Item>
      )}
    />
  );

  return (
    <div style={{ backgroundColor: '#F6F7FB', minHeight: '100%', padding: 16 }}>
      <Card bordered={false} style={{ borderRadius: 12, marginBottom: 12 }} styles={{ body: { padding: 16 } }}>
        <Select
          style={{ width: '100%' }}
          placeholder="请选择项目"
          value={activeProject}
          onChange={handleProjectChange}
          options={projects.map((p) => ({ value: p.id, label: p.name }))}
        />
      </Card>

      <Card bordered={false} style={{ borderRadius: 12 }} styles={{ body: { padding: 0 } }}>
        <Tabs
          defaultActiveKey="todo"
          items={[
            { key: 'todo', label: `待办 (${todoTasks.length})`, children: renderTaskList(todoTasks) },
            { key: 'doing', label: `进行中 (${doingTasks.length})`, children: renderTaskList(doingTasks) },
            { key: 'done', label: `已完成 (${doneTasks.length})`, children: renderTaskList(doneTasks) },
          ]}
        />
      </Card>
    </div>
  );
};

export default TaskList;
