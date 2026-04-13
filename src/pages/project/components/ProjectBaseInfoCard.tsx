import React from 'react';
import { Card, Space, Tag, Typography } from 'antd';
import { Project } from '../../../types';

const { Text } = Typography;

const ProjectBaseInfoCard: React.FC<{ project: Project }> = ({ project }) => {
  return (
    <Card>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center' }}>
        <div>
          <Text type="secondary">项目负责人：</Text>
          <Text>{project.managerName}</Text>
        </div>
        <div>
          <Text type="secondary">项目周期：</Text>
          <Text>
            {project.startTime} ~ {project.endTime}
          </Text>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <Text type="secondary">项目地点：</Text>
          {(project.locations || []).length === 0 ? (
            <Text type="secondary">-</Text>
          ) : (
            <Space wrap size={[8, 8]}>
              {(project.locations || []).map((loc) => (
                <Tag key={loc}>{loc}</Tag>
              ))}
            </Space>
          )}
        </div>
        <div style={{ minWidth: 420, flex: '1 1 420px' }}>
          <Text type="secondary">项目描述：</Text>
          <Text>{project.description || '暂无备注说明'}</Text>
        </div>
      </div>
    </Card>
  );
};

export default ProjectBaseInfoCard;
