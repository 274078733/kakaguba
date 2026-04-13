import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button, Card, Input, Result, Upload, message } from 'antd';
import type { UploadFile } from 'antd/es/upload/interface';
import { useStore } from '../../store';

const fileToDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('read_failed'));
    reader.readAsDataURL(file);
  });

const ExceptionFeedbackAdd: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const projectId = searchParams.get('projectId');
  const from = searchParams.get('from');

  const { projects, addProjectExceptionFeedback } = useStore();
  const project = projects.find((p) => p.id === projectId);

  const [remark, setRemark] = useState('');
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [submitting, setSubmitting] = useState(false);

  if (!projectId || !project) {
    return <Result status="404" title="未找到项目" subTitle="请从项目详情进入" />;
  }

  const backTo = () => {
    navigate(from || `/mobile/project-work/detail/${encodeURIComponent(projectId)}`, { replace: true });
  };

  const submit = async () => {
    const content = remark.trim();
    if (!content) {
      message.warning('请输入备注');
      return;
    }

    setSubmitting(true);
    try {
      const existingUrls = fileList
        .map((f) => (typeof f.url === 'string' ? f.url : undefined))
        .filter(Boolean) as string[];
      const newFiles = fileList.map((f) => f.originFileObj).filter(Boolean) as File[];
      const photos = [...existingUrls, ...(await Promise.all(newFiles.map((f) => fileToDataUrl(f))))];

      addProjectExceptionFeedback(projectId, { content, photos });
      message.success('已提交');
      backTo();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ backgroundColor: '#F6F7FB', minHeight: '100%', padding: 16 }}>
      <Card bordered={false} style={{ borderRadius: 12 }} styles={{ body: { padding: 16 } }}>
        <div style={{ fontSize: 16, fontWeight: 700, color: '#1F2329' }}>新增异常反馈</div>
        <div style={{ marginTop: 6, fontSize: 12, color: '#646A73' }}>{project.name}</div>

        <div style={{ marginTop: 16 }}>
          <div style={{ fontSize: 12, color: '#646A73', marginBottom: 6 }}>图片（可选）</div>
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
          <div style={{ fontSize: 12, color: '#646A73', marginBottom: 6 }}>备注</div>
          <Input.TextArea
            value={remark}
            onChange={(e) => setRemark(e.target.value)}
            placeholder="请输入备注"
            autoSize={{ minRows: 3, maxRows: 6 }}
          />
        </div>

        <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <Button type="primary" block loading={submitting} style={{ height: 44, borderRadius: 12 }} onClick={submit}>
            提交
          </Button>
          <Button block style={{ height: 44, borderRadius: 12 }} onClick={backTo}>
            返回
          </Button>
        </div>
      </Card>
    </div>
  );
};

export default ExceptionFeedbackAdd;

