import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Badge, Card, Input, List } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import { useStore } from '../../store';

const AnnouncementList: React.FC = () => {
  const navigate = useNavigate();
  const { notices, noticeReadIds } = useStore();
  const [q, setQ] = useState('');

  const list = useMemo(() => {
    const keyword = q.trim();
    const source = notices
      .filter((n) => n.status === 'published')
      .slice()
      .sort((a, b) => (String(a.publishedAt || '') > String(b.publishedAt || '') ? -1 : 1));
    if (!keyword) return source;
    return source.filter((n) => (n.title || '').includes(keyword) || (n.content || '').includes(keyword));
  }, [notices, q]);

  return (
    <div style={{ backgroundColor: '#F6F7FB', minHeight: '100%', padding: 16 }}>
      <Card bordered={false} style={{ borderRadius: 12, marginBottom: 12 }} styles={{ body: { padding: 16 } }}>
        <Input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="搜索公告"
          prefix={<SearchOutlined style={{ color: '#A8ADB4' }} />}
          style={{ borderRadius: 12, height: 40 }}
        />
      </Card>

      <Card bordered={false} style={{ borderRadius: 12 }} styles={{ body: { padding: 0 } }}>
        <List
          dataSource={list}
          locale={{ emptyText: '暂无公告' }}
          renderItem={(item) => {
            const unread = !noticeReadIds.includes(item.id);
            return (
              <List.Item
                style={{ padding: '14px 16px', cursor: 'pointer' }}
                onClick={() => navigate(`/mobile/message/announcement/${item.id}`)}
              >
                <List.Item.Meta
                  title={
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <Badge dot={unread}>
                        <span style={{ fontSize: 14, fontWeight: 600, color: '#1F2329' }}>{item.title}</span>
                      </Badge>
                    </div>
                  }
                  description={<span style={{ fontSize: 12, color: '#646A73' }}>{item.publishedAt || ''}</span>}
                />
              </List.Item>
            );
          }}
        />
      </Card>
    </div>
  );
};

export default AnnouncementList;

