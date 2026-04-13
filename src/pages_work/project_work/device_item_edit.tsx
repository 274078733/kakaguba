import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button, Card, Input, Modal, Result, Select, message } from 'antd';
import dayjs from 'dayjs';
import { useStore } from '../../store';

const DeviceItemEdit: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const projectId = searchParams.get('projectId');
  const deviceTypeIdParam = searchParams.get('deviceTypeId');
  const itemId = searchParams.get('itemId');
  const from = searchParams.get('from');

  const { projects, deviceTypes, deviceItems, upsertDeviceItem, deleteDeviceItem } = useStore();

  const project = projects.find((p) => p.id === projectId);
  const [deviceTypeId, setDeviceTypeId] = useState<string | undefined>(deviceTypeIdParam || undefined);
  const deviceType = deviceTypes.find((d) => d.id === deviceTypeId);
  const item = useMemo(() => {
    if (!itemId) return undefined;
    return deviceItems.find((x) => x.id === itemId);
  }, [deviceItems, itemId]);

  const [code, setCode] = useState(item?.code || '');

  useEffect(() => {
    if (item?.deviceTypeId) setDeviceTypeId(item.deviceTypeId);
    if (item?.code) setCode(item.code);
  }, [item?.code, item?.deviceTypeId]);

  if (!projectId || !project) {
    return <Result status="404" title="未找到设备信息" subTitle="请从项目详情进入" />;
  }

  if (itemId && !item) {
    return <Result status="404" title="未找到设备" subTitle="该设备可能已被删除" />;
  }

  const backTo = () => {
    if (from) {
      navigate(from, { replace: true });
      return;
    }
    if (deviceTypeId) {
      navigate(
        `/mobile/project-work/device-sn-list?projectId=${encodeURIComponent(projectId)}&deviceTypeId=${encodeURIComponent(deviceTypeId)}`,
        { replace: true }
      );
      return;
    }
    navigate(`/mobile/project-work/detail/${encodeURIComponent(projectId)}`, { replace: true });
  };

  const onSave = () => {
    if (!deviceTypeId) {
      message.warning('请选择设备类型');
      return;
    }
    const trimmed = code.trim();
    if (!trimmed) {
      message.warning('请输入编号');
      return;
    }

    const now = dayjs().format('YYYY-MM-DD HH:mm');
    upsertDeviceItem({
      id: item?.id || String(Date.now()),
      deviceTypeId,
      code: trimmed,
      inboundTime: item?.inboundTime || now,
      status: item?.status || 'in_use',
      projectId,
      projectName: project.name,
    });
    message.success(item ? '已保存' : '已添加');
    backTo();
  };

  const onDelete = () => {
    if (!item) return;
    Modal.confirm({
      title: '确认删除？',
      content: '删除后不可恢复。',
      okText: '删除',
      okButtonProps: { danger: true },
      cancelText: '取消',
      onOk: () => {
        deleteDeviceItem(item.id);
        message.success('已删除');
        backTo();
      },
    });
  };

  return (
    <div style={{ backgroundColor: '#F6F7FB', minHeight: '100%', padding: 16 }}>
      <Card bordered={false} style={{ borderRadius: 12 }} styles={{ body: { padding: 16 } }}>
        <div style={{ fontSize: 16, fontWeight: 700, color: '#1F2329' }}>{item ? '编辑设备' : '添加设备'}</div>
        <div style={{ marginTop: 6, fontSize: 12, color: '#646A73' }}>{project.name}</div>

        <div style={{ marginTop: 16 }}>
          <div style={{ fontSize: 12, color: '#646A73', marginBottom: 6 }}>设备类型</div>
          <Select
            value={deviceTypeId}
            placeholder="请选择设备类型"
            style={{ width: '100%' }}
            options={deviceTypes.map((d) => ({ value: d.id, label: d.name }))}
            onChange={(v) => setDeviceTypeId(v)}
          />
        </div>

        <div style={{ marginTop: 16 }}>
          <div style={{ fontSize: 12, color: '#646A73', marginBottom: 6 }}>编号</div>
          <Input value={code} placeholder="请输入编号" onChange={(e) => setCode(e.target.value)} />
        </div>

        <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <Button type="primary" block style={{ height: 44, borderRadius: 12 }} onClick={onSave}>
            {item ? '保存' : '新增'}
          </Button>
          {item ? (
            <Button danger block style={{ height: 44, borderRadius: 12 }} onClick={onDelete}>
              删除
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

export default DeviceItemEdit;
