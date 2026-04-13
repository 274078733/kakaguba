import React, { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button, Card, Modal, Result, Tag, message } from 'antd';
import { useStore } from '../../store';

const TaskDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { mobileTasks, completeMobileTask, updateMobileTaskStatus } = useStore();
  const [completeOpen, setCompleteOpen] = useState(false);
  const [remark, setRemark] = useState('');

  const task = useMemo(() => (mobileTasks as any[]).find((t) => t.id === id), [id, mobileTasks]);

  if (!task) {
    return <Result status="404" title="未找到该任务" subTitle="任务可能已被删除" />;
  }

  return (
    <div style={{ backgroundColor: '#F6F7FB', minHeight: '100%', padding: 16 }}>
      <Card bordered={false} style={{ borderRadius: 12 }} styles={{ body: { padding: 16 } }}>
        <div style={{ fontSize: 18, fontWeight: 700, color: '#1F2329' }}>{task.title}</div>
        <div style={{ marginTop: 8, fontSize: 12, color: '#646A73' }}>{task.projectName || task.projectId}</div>
        <div style={{ marginTop: 12, fontSize: 14, color: '#1F2329', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>
          {task.description || '暂无描述'}
        </div>

        <div style={{ marginTop: 12 }}>
          <Tag color={task.status === 'todo' ? 'default' : task.status === 'doing' ? 'processing' : 'success'}>
            {task.status === 'todo' ? '待办' : task.status === 'doing' ? '进行中' : '已完成'}
          </Tag>
        </div>

        {task.status !== 'done' && (
          <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
            {task.status === 'todo' && (
              <Button
                block
                style={{ height: 44, borderRadius: 12 }}
                onClick={() => {
                  updateMobileTaskStatus(task.id, 'doing');
                  message.success('已开始任务');
                }}
              >
                开始任务
              </Button>
            )}
            <Button
              type="primary"
              block
              style={{ height: 44, borderRadius: 12 }}
              onClick={() => {
                setRemark('');
                setCompleteOpen(true);
              }}
            >
              标记完成
            </Button>
          </div>
        )}

        {task.status === 'done' && (
          <div style={{ marginTop: 14, fontSize: 12, color: '#646A73' }}>
            <div>完成时间：{task.completedAt || '—'}</div>
            <div style={{ marginTop: 6 }}>备注：{task.remark || '—'}</div>
          </div>
        )}

        <Button block style={{ marginTop: 12, height: 44, borderRadius: 12 }} onClick={() => navigate(-1)}>
          返回
        </Button>
      </Card>

      <Modal
        title="完成任务"
        open={completeOpen}
        okText="确认"
        cancelText="取消"
        onCancel={() => setCompleteOpen(false)}
        onOk={() => {
          completeMobileTask(task.id, { remark });
          message.success('已标记完成');
          setCompleteOpen(false);
        }}
      >
        <div style={{ fontSize: 13, color: '#646A73', marginBottom: 8 }}>可选填写备注说明</div>
        <textarea
          value={remark}
          onChange={(e) => setRemark(e.target.value)}
          rows={4}
          style={{ width: '100%', borderRadius: 8, border: '1px solid #E6E8EB', padding: 10, resize: 'none' }}
        />
      </Modal>
    </div>
  );
};

export default TaskDetail;
