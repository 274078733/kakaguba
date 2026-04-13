import React, { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Card, List, Result, Tag } from 'antd';
import { useStore } from '../../store';

const MobileTongJiBaoBiaoProjects: React.FC = () => {
  const [searchParams] = useSearchParams();
  const status = searchParams.get('status');
  const { projects } = useStore();

  const title = status === 'completed' ? '已完成项目' : '进行中项目';
  const targetStatus = status === 'completed' ? 'completed' : 'active';

  const rows = useMemo(() => {
    return projects
      .filter((p) => p.status === targetStatus)
      .slice()
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
  }, [projects, targetStatus]);

  const projectStatusColor: Record<string, string> = {
    pending: 'default',
    active: 'processing',
    completed: 'success',
    cancelled: 'error',
  };

  const projectStatusText: Record<string, string> = {
    pending: '待开始',
    active: '进行中',
    completed: '已完成',
    cancelled: '已取消',
  };

  if (!status) {
    return <Result status="404" title="缺少参数" subTitle="请从统计报表进入" />;
  }

  return (
    <div style={{ backgroundColor: '#F6F7FB', minHeight: '100%', padding: 16 }}>
      <Card bordered={false} style={{ borderRadius: 12, marginBottom: 12 }} styles={{ body: { padding: 16 } }}>
        <div style={{ fontSize: 16, fontWeight: 700, color: '#1F2329' }}>{title}</div>
        <div style={{ marginTop: 6, fontSize: 12, color: '#646A73' }}>{`数量：${rows.length}`}</div>
      </Card>

      <Card bordered={false} style={{ borderRadius: 12 }} styles={{ body: { padding: 0 } }}>
        <List
          dataSource={rows}
          locale={{ emptyText: '暂无项目' }}
          renderItem={(p) => (
            <List.Item style={{ padding: '14px 16px' }}>
              <div style={{ width: '100%' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                  <div style={{ fontSize: 14, fontWeight: 600, color: '#1F2329' }}>{p.name}</div>
                  <Tag style={{ marginInlineEnd: 0 }} color={projectStatusColor[p.status] || 'default'}>
                    {projectStatusText[p.status] || p.status}
                  </Tag>
                </div>
                <div style={{ marginTop: 8, fontSize: 12, color: '#646A73', lineHeight: 1.6 }}>
                  {`负责人：${p.managerName}  项目周期：${p.startTime} - ${p.endTime}`}
                </div>
                {p.completionConfirmed ? (
                  <div style={{ marginTop: 6, fontSize: 12, color: '#646A73' }}>{`完工确认：已确认${p.completionTime ? `（${p.completionTime}）` : ''}`}</div>
                ) : (
                  <div style={{ marginTop: 6, fontSize: 12, color: '#646A73' }}>完工确认：未确认</div>
                )}
              </div>
            </List.Item>
          )}
        />
      </Card>
    </div>
  );
};

export default MobileTongJiBaoBiaoProjects;

