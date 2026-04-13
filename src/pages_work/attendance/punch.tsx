import React, { useMemo, useState } from 'react';
import { Button, Card, Input, Tag, Upload, message } from 'antd';
import type { UploadFile } from 'antd/es/upload/interface';
import { useSearchParams } from 'react-router-dom';
import dayjs from 'dayjs';
import { ReloadOutlined } from '@ant-design/icons';
import { useStore } from '../../store';

const AttendancePunch: React.FC = () => {
  const [searchParams] = useSearchParams();
  const modeParam = searchParams.get('mode');
  const area: 'office' | 'field' = modeParam === 'field' ? 'field' : 'office';

  const { currentUser, mobileAttendanceRecords, punchFieldAttendance, punchOfficeAttendance } = useStore();
  const [loading, setLoading] = useState(false);
  const [inRange, setInRange] = useState(true);
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [remark, setRemark] = useState('');
  const todayKey = dayjs().format('YYYY-MM-DD');

  const todayRecord = useMemo(() => {
    return mobileAttendanceRecords
      .filter((r) => r.userId === currentUser.id && r.type === (area === 'office' ? 'office' : 'field') && r.checkTime.startsWith(todayKey))
      .sort((a, b) => (a.checkTime > b.checkTime ? -1 : 1))[0];
  }, [area, currentUser.id, mobileAttendanceRecords, todayKey]);

  const checkIn = todayRecord?.checkInTime;
  const checkOut = todayRecord?.checkOutTime;

  const done = !!checkOut;
  const btnText = checkOut ? '更新打卡' : '打卡';

  const areaLabel = area === 'office' ? '办公区' : '外勤';
  const effectiveInRange = area === 'field' ? true : inRange;

  const fileToDataUrl = (file: File) =>
    new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('read_failed'));
      reader.readAsDataURL(file);
    });

  const refreshRange = async () => {
    setLoading(true);
    try {
      setInRange(Math.random() > 0.2);
      message.success('已刷新定位');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ backgroundColor: '#F6F7FB', minHeight: '100%', padding: 16 }}>
      <Card bordered={false} style={{ borderRadius: 12, marginBottom: 12 }} styles={{ body: { padding: 16 } }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ fontSize: 16, fontWeight: 600, color: '#1F2329' }}>今日打卡</div>
          {done ? (
            <Tag color="success" style={{ marginInlineEnd: 0 }}>
              今日已完成
            </Tag>
          ) : null}
        </div>
        <div style={{ display: 'flex', gap: 12, marginTop: 16 }}>
          <div style={{ flex: 1, background: '#fff', borderRadius: 12, padding: 12, border: '1px solid #E6E8EB' }}>
            <div style={{ fontSize: 12, color: '#646A73' }}>上班</div>
            <div style={{ fontSize: 18, fontWeight: 600, color: '#1F2329', marginTop: 6 }}>
              {checkIn ? dayjs(checkIn).format('HH:mm:ss') : '—'}
            </div>
          </div>
          <div style={{ flex: 1, background: '#fff', borderRadius: 12, padding: 12, border: '1px solid #E6E8EB' }}>
            <div style={{ fontSize: 12, color: '#646A73' }}>下班</div>
            <div style={{ fontSize: 18, fontWeight: 600, color: '#1F2329', marginTop: 6 }}>
              {checkOut ? dayjs(checkOut).format('HH:mm:ss') : '—'}
            </div>
          </div>
        </div>
      </Card>

      {area === 'field' ? (
        <Card bordered={false} style={{ borderRadius: 12, marginBottom: 12 }} styles={{ body: { padding: 16 } }}>
          <div style={{ fontSize: 12, color: '#646A73', marginBottom: 10 }}>外勤打卡信息</div>
          <div style={{ marginBottom: 12 }}>
            <Upload
              listType="picture-card"
              fileList={fileList}
              accept="image/*"
              capture="environment"
              beforeUpload={() => false}
              onChange={({ fileList: next }) => setFileList(next.slice(0, 1))}
            >
              {fileList.length >= 1 ? null : <div style={{ fontSize: 12 }}>上传照片</div>}
            </Upload>
          </div>
          <Input.TextArea
            value={remark}
            onChange={(e) => setRemark(e.target.value)}
            placeholder="备注（选填）"
            autoSize={{ minRows: 3, maxRows: 5 }}
          />
        </Card>
      ) : null}

      <Button
        type="primary"
        block
        size="large"
        disabled={!effectiveInRange}
        loading={loading}
        onClick={async () => {
          setLoading(true);
          try {
            if (area === 'office') {
              const r = punchOfficeAttendance('check_out');
              if (!r.ok) message.warning(r.message);
              else message.success(r.message);
              return;
            }

            const photoFile = fileList[0]?.originFileObj;
            if (!photoFile) {
              message.warning('请先上传照片');
              return;
            }
            const photoUrl = await fileToDataUrl(photoFile as File);
            const r = punchFieldAttendance('check_out', { photoUrl, remark: remark.trim() || undefined });
            if (!r.ok) message.warning(r.message);
            else message.success(r.message);
          } finally {
            setLoading(false);
          }
        }}
        style={{ height: 44, borderRadius: 12 }}
      >
        {btnText}
      </Button>

      <div style={{ marginTop: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 12, color: '#646A73' }}>
            打卡地点：{area === 'office' ? '公司总部（示例）' : '外勤打卡点（示例）'}
          </span>
          <Button type="link" size="small" icon={<ReloadOutlined />} loading={loading} onClick={refreshRange}>
            刷新
          </Button>
        </div>
        <div style={{ marginTop: 6, fontSize: 12, color: '#646A73', textAlign: 'center' }}>
          <Tag color={area === 'office' ? 'processing' : 'warning'} style={{ marginInlineEnd: 6 }}>
            {areaLabel}
          </Tag>
          <Tag color={effectiveInRange ? 'success' : 'error'} style={{ marginInlineEnd: 0 }}>
            {effectiveInRange ? '在打卡范围内' : '不在打卡范围内'}
          </Tag>
        </div>
      </div>
    </div>
  );
};

export default AttendancePunch;
