import React, { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button, Card, Input, Radio, Result, Upload, message } from 'antd';
import type { UploadFile } from 'antd/es/upload/interface';
import { CameraOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { useStore } from '../../store';

const fileToDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('read_failed'));
    reader.readAsDataURL(file);
  });

const ProjectComplete: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const projectId = searchParams.get('projectId');

  const { currentUser, projects, projectWorkTasks, confirmProjectCompletion } = useStore();
  const project = useMemo(() => projects.find((p) => p.id === projectId), [projectId, projects]);

  const taskSummary = useMemo(() => {
    if (!projectId) return { total: 0, done: 0, allDone: false };
    const list = projectWorkTasks.filter((t) => t.projectId === projectId);
    const total = list.length;
    const done = list.filter((t) => t.status === 'done').length;
    return { total, done, allDone: total > 0 && done === total };
  }, [projectId, projectWorkTasks]);

  const undone = taskSummary.total - taskSummary.done;

  const [resultType, setResultType] = useState<'ok' | 'exception' | null>(null);
  const [remark, setRemark] = useState('');
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [submitting, setSubmitting] = useState(false);

  if (!projectId || !project) {
    return <Result status="404" title="未找到项目" subTitle="请从项目详情进入" />;
  }

  const submit = async () => {
    if (!resultType) {
      message.warning('请选择确认结果');
      return;
    }

    const now = dayjs().format('YYYY-MM-DD HH:mm:ss');
    setSubmitting(true);
    try {
      if (resultType === 'ok') {
        confirmProjectCompletion(projectId, {
          completionConfirmed: true,
          completionTime: now,
          completionConfirmedById: currentUser.id,
          completionConfirmedByName: currentUser.name,
          exceptionNote: undefined,
          exceptionPhotos: undefined,
          exceptionTime: undefined,
        });
      } else {
        const existingUrls = fileList
          .map((f) => (typeof f.url === 'string' ? f.url : undefined))
          .filter(Boolean) as string[];
        const newFiles = fileList.map((f) => f.originFileObj).filter(Boolean) as File[];
        const photos = [...existingUrls, ...(await Promise.all(newFiles.map((f) => fileToDataUrl(f))))];

        confirmProjectCompletion(projectId, {
          completionConfirmed: true,
          completionTime: now,
          completionConfirmedById: currentUser.id,
          completionConfirmedByName: currentUser.name,
          exceptionNote: remark.trim() || undefined,
          exceptionPhotos: photos.length ? photos : undefined,
          exceptionTime: now,
        });
      }

      message.success('已确认');
      navigate(`/mobile/project-work/detail/${encodeURIComponent(projectId)}`, { replace: true });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ backgroundColor: '#F6F7FB', minHeight: '100%', padding: 16 }}>
      <Card bordered={false} style={{ borderRadius: 12, marginBottom: 12 }} styles={{ body: { padding: 16 } }}>
        <div style={{ fontSize: 16, fontWeight: 700, color: '#1F2329' }}>完工确认</div>
        <div style={{ marginTop: 6, fontSize: 12, color: '#646A73' }}>{project.name}</div>
        <div style={{ marginTop: 6, fontSize: 12, color: '#646A73' }}>
          完成情况：任务总数
          <span style={{ fontWeight: 700, color: '#1F2329' }}>{taskSummary.total}</span>
          ，已完成
          <span style={{ fontWeight: 700, color: '#20B26B' }}>{taskSummary.done}</span>
          ，未完成
          <span style={{ fontWeight: 700, color: '#FF4D4F' }}>{undone}</span>
        </div>
      </Card>

      <Card bordered={false} style={{ borderRadius: 12 }} styles={{ body: { padding: 16 } }}>
        <div style={{ fontSize: 12, color: '#646A73', marginBottom: 10 }}>确认结果</div>
        <Radio.Group
          value={resultType || undefined}
          onChange={(e) => setResultType(e.target.value)}
          options={[
            { label: '无异常', value: 'ok' },
            { label: '有异常', value: 'exception' },
          ]}
          optionType="button"
          buttonStyle="solid"
        />

        {resultType === 'exception' ? (
          <div style={{ marginTop: 16 }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#1F2329' }}>异常说明</div>
            <div style={{ marginTop: 8, fontSize: 12, color: '#646A73' }}>照片可上传，备注选填</div>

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
          </div>
        ) : null}

        <Button
          type="primary"
          block
          loading={submitting}
          style={{ height: 44, borderRadius: 12, marginTop: 16 }}
          onClick={submit}
        >
          提交
        </Button>
      </Card>
    </div>
  );
};

export default ProjectComplete;
