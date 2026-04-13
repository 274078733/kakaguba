import React, { useEffect, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { Card } from 'antd';
import { useStore } from '../../store';

const AnnouncementDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { notices, markNoticeRead } = useStore();

  const notice = useMemo(() => notices.find((n) => n.id === id), [id, notices]);

  useEffect(() => {
    if (id) markNoticeRead(id);
  }, [id, markNoticeRead]);

  return (
    <div style={{ backgroundColor: '#F6F7FB', minHeight: '100%', padding: 16 }}>
      <Card bordered={false} style={{ borderRadius: 12 }} styles={{ body: { padding: 16 } }}>
        <div style={{ fontSize: 18, fontWeight: 700, color: '#1F2329' }}>{notice?.title || '公告详情'}</div>
        <div style={{ marginTop: 8, fontSize: 12, color: '#646A73' }}>{notice?.publishedAt || ''}</div>
        <div style={{ marginTop: 14, fontSize: 14, color: '#1F2329', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>
          {notice?.content || '内容为空'}
        </div>
      </Card>
    </div>
  );
};

export default AnnouncementDetail;

