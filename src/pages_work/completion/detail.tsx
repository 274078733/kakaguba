import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Descriptions, Tag, Button, Input, message, Result, Space, Modal, Form } from 'antd';
import { useStore } from '../../store';

const CompletionDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { mobileCompletions, confirmMobileCompletion } = useStore() as any;

  const [form] = Form.useForm();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const item = mobileCompletions?.find((c: any) => c.id === id);

  if (!item) {
    return <Result status="404" title="未找到该完工确认记录" subTitle="记录可能已被删除" />;
  }

  const handleConfirm = () => {
    setIsModalOpen(true);
  };

  const handleModalOk = async () => {
    try {
      const values = await form.validateFields();
      confirmMobileCompletion(item.id, {
        opinion: values.opinion,
        isApproved: true
      });
      message.success('已确认完工');
      setIsModalOpen(false);
      navigate(-1);
    } catch (e) {
      console.log('Validation Failed:', e);
    }
  };

  const handleModalCancel = () => {
    setIsModalOpen(false);
    form.resetFields();
  };

  return (
    <div style={{ backgroundColor: '#f8f8f8', minHeight: '100%', padding: '16px' }}>
      <Card 
        bordered={false} 
        style={{ borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.04)', marginBottom: 16 }}
      >
        <div style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 16, color: '#333' }}>
          {item.title}
        </div>
        <Descriptions column={1} labelStyle={{ color: '#888' }} contentStyle={{ color: '#333' }}>
          <Descriptions.Item label="所属项目">{item.projectName || item.projectId}</Descriptions.Item>
          <Descriptions.Item label="发起人">{item.creatorName}</Descriptions.Item>
          <Descriptions.Item label="发起时间">{item.createdAt}</Descriptions.Item>
          <Descriptions.Item label="确认状态">
            <Tag color={item.status === 'pending' ? 'processing' : 'success'}>
              {item.status === 'pending' ? '待确认' : '已确认'}
            </Tag>
          </Descriptions.Item>
        </Descriptions>
      </Card>

      <Card 
        bordered={false} 
        title="完工详情描述" 
        style={{ borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.04)', marginBottom: 16 }}
      >
        <div style={{ fontSize: 14, color: '#555', lineHeight: 1.6 }}>
          {item.description || '项目各项任务均已按要求完成，设备运行正常，现场已清理完毕，特申请完工确认。'}
        </div>
      </Card>

      {item.status === 'pending' ? (
        <div style={{ marginTop: 24 }}>
          <Button 
            type="primary" 
            block 
            size="large" 
            onClick={handleConfirm}
            style={{ height: 48, borderRadius: 8, backgroundColor: '#faad14', borderColor: '#faad14' }}
          >
            确认完工
          </Button>
        </div>
      ) : (
        <Card 
          bordered={false} 
          title="确认信息" 
          style={{ borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}
        >
          <Descriptions column={1} labelStyle={{ color: '#888' }} contentStyle={{ color: '#333' }}>
            <Descriptions.Item label="确认人">{item.confirmerName || '当前用户'}</Descriptions.Item>
            <Descriptions.Item label="确认时间">{item.confirmedAt}</Descriptions.Item>
            <Descriptions.Item label="确认意见">{item.opinion || '同意'}</Descriptions.Item>
          </Descriptions>
        </Card>
      )}

      <Modal 
        title="完工确认" 
        open={isModalOpen} 
        onOk={handleModalOk} 
        onCancel={handleModalCancel}
        okText="提交确认"
        cancelText="取消"
        centered
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item 
            name="opinion" 
            label="确认意见" 
            initialValue="同意完工"
            rules={[{ required: true, message: '请输入确认意见' }]}
          >
            <Input.TextArea rows={4} placeholder="请输入确认意见" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default CompletionDetail;
