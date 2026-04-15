import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Badge, Card, List } from 'antd';
import { useStore } from '../../store';

const MessageIndex: React.FC = () => {
  const navigate = useNavigate();
  const { systemMessages, systemMessageReadIds, markSystemMessageRead } = useStore();

  const systemUnreadCount = useMemo(() => {
    return systemMessages.filter((m) => !systemMessageReadIds.includes(m.id)).length;
  }, [systemMessageReadIds, systemMessages]);

  return (
    <div style={{ backgroundColor: '#F6F7FB', minHeight: '100%', padding: 16 }}>
      <Card bordered={false} style={{ borderRadius: 12 }} styles={{ body: { padding: 0 } }}>
        <List
          dataSource={systemMessages}
          locale={{ emptyText: '暂无系统消息' }}
          renderItem={(item) => {
            const unread = !systemMessageReadIds.includes(item.id);
            return (
              <List.Item
                style={{ padding: '14px 16px', cursor: 'pointer' }}
                onClick={() => {
                  markSystemMessageRead(item.id);
                  if (item.bizType === 'project_work_task' && item.bizId) {
                    navigate(`/mobile/project-work/my-task/detail?taskId=${encodeURIComponent(item.bizId)}&from=${encodeURIComponent('/mobile/message')}`);
                    return;
                  }
                  navigate(`/mobile/message/system/${item.id}`);
                }}
              >
                <List.Item.Meta
                  title={
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <Badge dot={unread}>
                        <span style={{ fontSize: 14, fontWeight: 600, color: '#1F2329' }}>{item.title}</span>
                      </Badge>
                    </div>
                  }
                  description={<span style={{ fontSize: 12, color: '#646A73' }}>{item.createdAt}</span>}
                />
              </List.Item>
            );
          }}
        />
      </Card>
    </div>
  );
};

export default MessageIndex;
