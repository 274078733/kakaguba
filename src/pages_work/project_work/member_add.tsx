import React, { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button, Card, Result, Select, message } from 'antd';
import { useStore } from '../../store';

const MemberAdd: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const projectId = searchParams.get('projectId');
  const from = searchParams.get('from');

  const { projects, users, addProjectMembers } = useStore();
  const project = projects.find((p) => p.id === projectId);

  const activeUsers = useMemo(() => users.filter((u) => u.status === 'active'), [users]);
  const existingIdSet = useMemo(() => new Set((project?.members || []).map((m) => m.id)), [project?.members]);

  const options = useMemo(() => {
    return activeUsers.filter((u) => !existingIdSet.has(u.id)).map((u) => ({ value: u.id, label: u.name }));
  }, [activeUsers, existingIdSet]);

  const [userIds, setUserIds] = useState<string[]>([]);

  if (!projectId || !project) {
    return <Result status="404" title="未找到项目" subTitle="请从项目详情进入" />;
  }

  const backTo = () => {
    navigate(from || `/mobile/project-work/detail/${encodeURIComponent(projectId)}`, { replace: true });
  };

  const onSave = () => {
    if (!userIds.length) {
      message.warning('请选择人员');
      return;
    }
    addProjectMembers(project.id, userIds);
    message.success('已新增人员');
    backTo();
  };

  return (
    <div style={{ backgroundColor: '#F6F7FB', minHeight: '100%', padding: 16 }}>
      <Card bordered={false} style={{ borderRadius: 12 }} styles={{ body: { padding: 16 } }}>
        <div style={{ fontSize: 16, fontWeight: 700, color: '#1F2329' }}>新增人员</div>
        <div style={{ marginTop: 6, fontSize: 12, color: '#646A73' }}>{project.name}</div>

        <div style={{ marginTop: 16 }}>
          <div style={{ fontSize: 12, color: '#646A73', marginBottom: 6 }}>选择人员</div>
          <Select
            mode="multiple"
            value={userIds}
            placeholder="请选择参与人员"
            style={{ width: '100%' }}
            options={options}
            onChange={(v) => setUserIds(v)}
          />
        </div>

        <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <Button type="primary" block style={{ height: 44, borderRadius: 12 }} onClick={onSave}>
            确认新增
          </Button>
          <Button block style={{ height: 44, borderRadius: 12 }} onClick={backTo}>
            返回
          </Button>
        </div>
      </Card>
    </div>
  );
};

export default MemberAdd;

