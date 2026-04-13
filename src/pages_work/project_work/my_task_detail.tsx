import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button, Card, Input, Result, Tag, Upload, message } from 'antd';
import type { UploadFile } from 'antd/es/upload/interface';
import { CameraOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { useStore } from '../../store';

const statusColor: Record<string, string> = {
  todo: 'default',
  doing: 'processing',
  done: 'success',
};

const statusText: Record<string, string> = {
  todo: '未完成',
  doing: '未完成',
  done: '已完成',
};

const fileToDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('read_failed'));
    reader.readAsDataURL(file);
  });

const MobileMyTaskDetail: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const taskId = searchParams.get('taskId');
  const from = searchParams.get('from');

  const { currentUser, projects, projectWorkTasks, completeProjectWorkTask } = useStore();

  const task = useMemo(() => {
    if (!taskId) return undefined;
    return projectWorkTasks.find((t) => t.id === taskId && t.assigneeUserId === currentUser.id);
  }, [currentUser.id, projectWorkTasks, taskId]);

  const project = useMemo(() => {
    if (!task) return undefined;
    return projects.find((p) => p.id === task.projectId);
  }, [projects, task]);

  const [remark, setRemark] = useState('');
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const nextRemark = task?.completionRemark || '';
    const nextFiles: UploadFile[] = (task?.completionPhotos || []).map((url, idx) => ({
      uid: `${task?.id || 't'}-photo-${idx}`,
      name: `photo_${idx + 1}.jpg`,
      status: 'done',
      url,
    }));
    setRemark(nextRemark);
    setFileList(nextFiles);
  }, [task?.completionPhotos, task?.completionRemark, task?.id]);

  if (!taskId) {
    return <Result status="404" title="未找到任务" subTitle="请从我的任务进入" />;
  }

  if (!task) {
    return <Result status="404" title="未找到任务" subTitle="该任务可能已被删除或不属于你" />;
  }

  const backTo = () => {
    if (from) {
      navigate(from, { replace: true });
      return;
    }
    navigate('/mobile/project-work/my-tasks', { replace: true });
  };

  const submit = async () => {
    const existingUrls = fileList
      .map((f) => (typeof f.url === 'string' ? f.url : undefined))
      .filter(Boolean) as string[];
    const newFiles = fileList.map((f) => f.originFileObj).filter(Boolean) as File[];

    if (existingUrls.length === 0 && newFiles.length === 0) {
      message.warning('请先拍照上传至少 1 张图片');
      return;
    }

    setSubmitting(true);
    try {
      const photos = [...existingUrls, ...(await Promise.all(newFiles.map((f) => fileToDataUrl(f))))];
      completeProjectWorkTask(task.id, { photos, remark: remark.trim() || undefined });
      message.success(task.status === 'done' ? '已保存' : '已完成');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ backgroundColor: '#F6F7FB', minHeight: '100%', padding: 16 }}>
      <Card bordered={false} style={{ borderRadius: 12, marginBottom: 12 }} styles={{ body: { padding: 16 } }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'flex-start' }}>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 16, fontWeight: 700, color: '#1F2329' }}>{task.title}</div>
            <div style={{ marginTop: 6, fontSize: 14, color: '#1F2329' }}>{project?.name || '未知项目'}</div>
            {task.completedAt ? (
              <div style={{ marginTop: 4, fontSize: 12, color: '#646A73' }}>{`完成：${dayjs(task.completedAt).format('YYYY-MM-DD HH:mm')}`}</div>
            ) : null}
          </div>
          <Tag color={statusColor[task.status] || 'default'} style={{ marginInlineEnd: 0, whiteSpace: 'nowrap' }}>
            {statusText[task.status] || '未完成'}
          </Tag>
        </div>
      </Card>

      <Card bordered={false} style={{ borderRadius: 12 }} styles={{ body: { padding: 16 } }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: '#1F2329' }}>完成情况</div>
        <div style={{ marginTop: 8, fontSize: 12, color: '#646A73' }}>照片必填，备注选填</div>

        <div style={{ marginTop: 12 }}>
          <Upload
            listType="picture-card"
            fileList={fileList}
            accept="image/*"
            capture="environment"
            beforeUpload={() => false}
            onChange={({ fileList: next }) => setFileList(next.slice(0, 6))}
          >
            {fileList.length >= 6 ? null : (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                <CameraOutlined />
                <div style={{ fontSize: 12 }}>拍照</div>
              </div>
            )}
          </Upload>
        </div>

        <Input.TextArea
          value={remark}
          onChange={(e) => setRemark(e.target.value)}
          placeholder="填写备注（选填）"
          autoSize={{ minRows: 3, maxRows: 6 }}
          style={{ marginTop: 12 }}
        />

        <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <Button type="primary" block loading={submitting} style={{ height: 44, borderRadius: 12 }} onClick={submit}>
            {task.status === 'done' ? '保存修改' : '完成确认'}
          </Button>
          <Button block style={{ height: 44, borderRadius: 12 }} onClick={backTo}>
            返回
          </Button>
        </div>
      </Card>
    </div>
  );
};

export default MobileMyTaskDetail;
