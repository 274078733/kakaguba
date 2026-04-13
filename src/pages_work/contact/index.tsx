import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useParams } from 'react-router-dom';
import { Avatar, Card, List } from 'antd';
import { RightOutlined } from '@ant-design/icons';
import { useStore } from '../../store';

const ContactIndex: React.FC = () => {
  const navigate = useNavigate();
  const { users } = useStore();
  const params = useParams();
  const currentDept = useMemo(() => {
    const raw = params.dept;
    if (!raw) return null;
    try {
      return decodeURIComponent(raw);
    } catch {
      return raw;
    }
  }, [params.dept]);

  const activeUsers = useMemo(() => users.filter((u) => u.status === 'active'), [users]);
  const totalCount = useMemo(() => activeUsers.length, [activeUsers]);

  const departments = useMemo(() => {
    const map = new Map<string, number>();
    for (const u of activeUsers) {
      const dept = (u.department || '').trim() || '未分配部门';
      map.set(dept, (map.get(dept) || 0) + 1);
    }
    return Array.from(map.entries())
      .map(([dept, count]) => ({ dept, count }))
      .sort((a, b) => a.dept.localeCompare(b.dept, 'zh-CN'));
  }, [activeUsers]);

  const deptMembers = useMemo(() => {
    if (!currentDept) return [];
    const normalizedDept = currentDept.trim();
    return activeUsers
      .filter((u) => ((u.department || '').trim() || '未分配部门') === normalizedDept)
      .slice()
      .sort((a, b) => (a.name || '').localeCompare(b.name || '', 'zh-CN'));
  }, [activeUsers, currentDept]);

  return (
    <div style={{ backgroundColor: '#F6F7FB', minHeight: '100%', padding: 16 }}>
      {currentDept ? (
        <>
          {deptMembers.length === 0 ? (
            <Card
              bordered={false}
              style={{ borderRadius: 12 }}
              styles={{ body: { padding: 24, textAlign: 'center', color: '#646A73' } }}
            >
              暂无员工
            </Card>
          ) : (
            <Card bordered={false} style={{ borderRadius: 12 }} styles={{ body: { padding: 0 } }}>
              <List
                dataSource={deptMembers}
                renderItem={(item) => (
                  <List.Item
                  style={{ padding: '16px 16px', cursor: 'pointer' }}
                    onClick={() => navigate(`/mobile/contact/detail/${item.id}`)}
                  >
                    <List.Item.Meta
                      avatar={
                        <Avatar src={item.avatar} style={{ backgroundColor: '#2B6EF2' }}>
                          {(item.name || '').slice(0, 1)}
                        </Avatar>
                      }
                      title={<span style={{ fontSize: 14, fontWeight: 600, color: '#1F2329' }}>{item.name}</span>}
                      description={<span style={{ fontSize: 12, color: '#646A73' }}>{item.phone || '—'}</span>}
                    />
                  </List.Item>
                )}
              />
            </Card>
          )}
        </>
      ) : (
        <Card bordered={false} style={{ borderRadius: 12 }} styles={{ body: { padding: 0 } }}>
          <List
            dataSource={departments}
            locale={{ emptyText: '暂无部门' }}
            footer={
              departments.length > 0 ? (
                <div style={{ padding: '12px 16px', textAlign: 'center', fontSize: 12, color: '#646A73' }}>
                  共 {totalCount} 人
                </div>
              ) : null
            }
            renderItem={(dept) => (
              <List.Item
                style={{ padding: '16px 16px', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                onClick={() => navigate(`/mobile/contact/dept/${encodeURIComponent(dept.dept)}`)}
              >
                <div style={{ flex: 1, fontSize: 14, fontWeight: 600, color: '#1F2329' }}>
                  {dept.dept}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', color: '#646A73' }}>
                  <span style={{ fontSize: 14, marginRight: 8 }}>{dept.count} 人</span>
                  <RightOutlined style={{ fontSize: 12 }} />
                </div>
              </List.Item>
            )}
          />
        </Card>
      )}
    </div>
  );
};

export default ContactIndex;
