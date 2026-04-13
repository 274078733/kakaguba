import React from 'react';
import { Button, Card, Empty, Space, Tag, Typography } from 'antd';
import { useNavigate, useParams } from 'react-router-dom';
import { useStore } from '../../store';

const { Paragraph, Text, Title } = Typography;

const NoticeDetail: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { notices } = useStore();

  const notice = React.useMemo(() => notices.find((n) => n.id === id), [id, notices]);

  if (!notice) {
    return (
      <Card>
        <Empty description="公告不存在或已删除" />
        <div style={{ marginTop: 16 }}>
          <Button onClick={() => navigate('/notices')}>返回列表</Button>
        </div>
      </Card>
    );
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
        <div>
          <Title level={4} style={{ margin: 0 }}>{notice.title}</Title>
          <Space size={12} style={{ marginTop: 8 }}>
            <Text type="secondary">发布时间：{notice.publishedAt}</Text>
            {notice.status === 'unpublished' ? <Tag>未发布</Tag> : <Tag color="blue">已发布</Tag>}
          </Space>
        </div>
        <Space>
          <Button onClick={() => navigate('/notices')}>返回</Button>
          <Button type="primary" onClick={() => navigate(`/notices/${notice.id}/edit`)}>编辑</Button>
        </Space>
      </div>

      <Card>
        <Paragraph style={{ whiteSpace: 'pre-wrap', marginBottom: 0 }}>{notice.content}</Paragraph>
      </Card>
    </div>
  );
};

export default NoticeDetail;

