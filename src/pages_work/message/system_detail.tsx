import React, { useEffect, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button, Card } from 'antd';
import { useStore } from '../../store';

const SystemMessageDetail: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { systemMessages, markSystemMessageRead } = useStore();

  const item = useMemo(() => systemMessages.find((m) => m.id === id), [id, systemMessages]);

  useEffect(() => {
    if (id) markSystemMessageRead(id);
  }, [id, markSystemMessageRead]);

  const jump = () => {
    if (!item?.bizType || !item.bizId) return;
    if (item.bizType === 'request') {
      navigate('/mobile/request');
      return;
    }
    if (item.bizType === 'task') {
      navigate(`/mobile/task/detail/${item.bizId}`);
      return;
    }
    if (item.bizType === 'project_work_task') {
      navigate(`/mobile/project-work/my-task/detail?taskId=${encodeURIComponent(item.bizId)}&from=${encodeURIComponent('/mobile/message')}`);
      return;
    }
    if (item.bizType === 'project') {
      navigate(`/mobile/project/detail/${item.bizId}`);
      return;
    }
    if (item.bizType === 'notice') {
      navigate(`/mobile/message/announcement/${item.bizId}`);
    }
  };

  return (
    <div style={{ backgroundColor: '#F6F7FB', minHeight: '100%', padding: 16 }}>
      <Card bordered={false} style={{ borderRadius: 12 }} styles={{ body: { padding: 16 } }}>
        <div style={{ fontSize: 18, fontWeight: 700, color: '#1F2329' }}>{item?.title || '系统消息详情'}</div>
        <div style={{ marginTop: 8, fontSize: 12, color: '#646A73' }}>{item?.createdAt || ''}</div>
        <div style={{ marginTop: 14, fontSize: 14, color: '#1F2329', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>
          {item?.content || '内容为空'}
        </div>

        {item?.bizType && item.bizId && (
          <Button type="primary" block style={{ marginTop: 16, height: 44, borderRadius: 12 }} onClick={jump}>
            查看相关内容
          </Button>
        )}
      </Card>
    </div>
  );
};

export default SystemMessageDetail;
