import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button, Card, Input, Modal, Result, Upload, message } from 'antd';
import type { UploadFile } from 'antd/es/upload/interface';
import { useStore } from '../../store';
import { ProjectWorkTaskProcessRecord } from '../../types';

const fileToDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('read_failed'));
    reader.readAsDataURL(file);
  });

const TaskRecordEdit: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const taskId = searchParams.get('taskId');
  const recordId = searchParams.get('recordId');
  const from = searchParams.get('from');

  const {
    currentUser,
    projectWorkTasks,
    addProjectWorkTaskProcessRecord,
    updateProjectWorkTaskProcessRecord,
    deleteProjectWorkTaskProcessRecord,
  } = useStore();

  const task = useMemo(() => {
    if (!taskId) return undefined;
    return projectWorkTasks.find((t) => t.id === taskId && t.assigneeUserId === currentUser.id);
  }, [currentUser.id, projectWorkTasks, taskId]);

  const record = useMemo(() => {
    if (!task || !recordId) return undefined;
    return ((task.processRecords || []) as ProjectWorkTaskProcessRecord[]).find((r) => r.id === recordId);
  }, [recordId, task]);

  const isEdit = Boolean(recordId);

  const [text, setText] = useState('');
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!record) {
      if (!isEdit) {
        setText('');
        setFileList([]);
      }
      return;
    }
    setText(record.text || '');
    setFileList(
      (record.photos || []).map((url, idx) => ({
        uid: `${record.id}-photo-${idx}`,
        name: `photo_${idx + 1}.jpg`,
        status: 'done',
        url,
      }))
    );
  }, [isEdit, record]);

  if (!taskId) {
    return <Result status="404" title="未找到任务" subTitle="请从任务详情进入" />;
  }

  if (!task) {
    return <Result status="404" title="未找到任务" subTitle="该任务可能已被删除或不属于你" />;
  }

  if (task.status !== 'doing') {
    return (
      <Result
        status="403"
        title="暂不可填报"
        subTitle={task.status === 'todo' ? '请先在任务详情中确认任务后再新增过程记录' : '任务已完成，仅可查看'}
        extra={
          <Button
            type="primary"
            onClick={() => navigate(from || `/mobile/project-work/my-task/detail?taskId=${encodeURIComponent(task.id)}`, { replace: true })}
          >
            返回任务详情
          </Button>
        }
      />
    );
  }

  if (isEdit && !record) {
    return <Result status="404" title="未找到记录" subTitle="该记录可能已被删除" />;
  }

  const backTo = () => {
    navigate(from || `/mobile/project-work/my-task/detail?taskId=${encodeURIComponent(task.id)}`, { replace: true });
  };

  const save = async () => {
    const valueText = text.trim();
    const existingUrls = fileList
      .map((f) => (typeof f.url === 'string' ? f.url : undefined))
      .filter(Boolean) as string[];
    const newFiles = fileList.map((f) => f.originFileObj).filter(Boolean) as File[];

    if (!valueText) {
      message.warning('请填写过程说明');
      return;
    }

    if (existingUrls.length === 0 && newFiles.length === 0) {
      message.warning('请至少上传 1 张图片');
      return;
    }

    setSubmitting(true);
    try {
      const photos = [...existingUrls, ...(await Promise.all(newFiles.map((f) => fileToDataUrl(f))))];
      if (isEdit && recordId) {
        const res = updateProjectWorkTaskProcessRecord(task.id, recordId, { text: valueText, photos });
        if (!res.ok) {
          message.warning(res.message);
          return;
        }
        message.success(res.message);
      } else {
        const res = addProjectWorkTaskProcessRecord(task.id, { text: valueText, photos });
        if (!res.ok) {
          message.warning(res.message);
          return;
        }
        message.success(res.message);
      }
      backTo();
    } finally {
      setSubmitting(false);
    }
  };

  const remove = () => {
    if (!recordId) return;
    Modal.confirm({
      title: '确认删除该记录？',
      okText: '删除',
      cancelText: '取消',
      okButtonProps: { danger: true },
      onOk: () => {
        const res = deleteProjectWorkTaskProcessRecord(task.id, recordId);
        if (!res.ok) {
          message.warning(res.message);
          return;
        }
        message.success(res.message);
        backTo();
      },
    });
  };

  return (
    <div style={{ backgroundColor: '#F6F7FB', minHeight: '100%', padding: 16 }}>
      <Card bordered={false} style={{ borderRadius: 12 }} styles={{ body: { padding: 16 } }}>
        <div style={{ fontSize: 16, fontWeight: 700, color: '#1F2329' }}>{isEdit ? '编辑过程记录' : '新增过程记录'}</div>
        <div style={{ marginTop: 6, fontSize: 12, color: '#646A73' }}>{task.title}</div>

        <div style={{ marginTop: 16 }}>
          <div style={{ fontSize: 12, color: '#646A73', marginBottom: 6 }}>图片（必填）</div>
          <Upload
            listType="picture-card"
            fileList={fileList}
            accept="image/*"
            capture="environment"
            beforeUpload={() => false}
            onChange={({ fileList: next }) => setFileList(next.slice(0, 6))}
          >
            {fileList.length >= 6 ? null : <div style={{ fontSize: 12 }}>上传</div>}
          </Upload>
        </div>

        <div style={{ marginTop: 12 }}>
          <div style={{ fontSize: 12, color: '#646A73', marginBottom: 6 }}>过程说明（必填）</div>
          <Input.TextArea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="请描述本次任务执行过程..."
            autoSize={{ minRows: 4, maxRows: 8 }}
          />
        </div>

        <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <Button type="primary" block loading={submitting} style={{ height: 44, borderRadius: 12 }} onClick={save}>
            保存
          </Button>
          {isEdit ? (
            <Button danger block style={{ height: 44, borderRadius: 12 }} onClick={remove}>
              删除记录
            </Button>
          ) : null}
          <Button block style={{ height: 44, borderRadius: 12 }} onClick={backTo}>
            返回
          </Button>
        </div>
      </Card>
    </div>
  );
};

export default TaskRecordEdit;

