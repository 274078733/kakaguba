import React, { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Card, List, Result, Tag } from 'antd';
import dayjs from 'dayjs';
import { useStore } from '../../store';

type AssetStatus = 'maintenance' | 'borrowed' | 'scrapped';

const statusText: Record<AssetStatus, string> = {
  maintenance: '维护中',
  borrowed: '外借',
  scrapped: '报废',
};

const MobileTongJiBaoBiaoAssetDetail: React.FC = () => {
  const [searchParams] = useSearchParams();
  const status = searchParams.get('status') as AssetStatus | null;
  const month = searchParams.get('month');
  const date = searchParams.get('date');

  const { deviceItems, deviceTypes, deviceItemEvents } = useStore();

  const range = useMemo(() => {
    if (date) {
      const d = dayjs(date);
      if (!d.isValid()) return null;
      return { start: d.startOf('day'), end: d.endOf('day') };
    }
    if (month) {
      const m = dayjs(`${month}-01`);
      if (!m.isValid()) return null;
      return { start: m.startOf('month'), end: m.endOf('month') };
    }
    const now = dayjs();
    return { start: now.startOf('month'), end: now.endOf('month') };
  }, [date, month]);

  const typeNameById = useMemo(() => new Map(deviceTypes.map((t) => [t.id, t.name])), [deviceTypes]);
  const deviceById = useMemo(() => new Map(deviceItems.map((d) => [d.id, d])), [deviceItems]);

  const rows = useMemo(() => {
    if (!status || !range) return [] as any[];

    const overlap = (startTime: string, endTime?: string) => {
      const s = dayjs(startTime);
      const e = endTime ? dayjs(endTime) : undefined;
      if (!s.isValid()) return false;
      if (e && e.isValid()) {
        return !(e.isBefore(range.start, 'day') || s.isAfter(range.end, 'day'));
      }
      return !s.isAfter(range.end, 'day');
    };

    if (status === 'scrapped') {
      return deviceItems
        .filter((d) => d.scrappedTime)
        .filter((d) => {
          const t = dayjs(d.scrappedTime as string);
          if (!t.isValid()) return false;
          return (t.isAfter(range.start) || t.isSame(range.start, 'day')) && (t.isBefore(range.end) || t.isSame(range.end, 'day'));
        })
        .map((d) => ({
          key: d.id,
          deviceTypeName: typeNameById.get(d.deviceTypeId) || '未知类型',
          code: d.code,
          startTime: d.scrappedTime,
        }))
        .sort((a, b) => String(a.startTime).localeCompare(String(b.startTime)));
    }

    const eventType = status === 'maintenance' ? 'maintenance' : 'borrowed';
    return deviceItemEvents
      .filter((e) => e.type === eventType)
      .filter((e) => overlap(e.startTime, e.endTime))
      .map((e) => {
        const d = deviceById.get(e.deviceItemId);
        return {
          key: e.id,
          deviceTypeName: d ? typeNameById.get(d.deviceTypeId) || '未知类型' : '未知类型',
          code: d?.code || e.deviceItemId,
          startTime: e.startTime,
        };
      })
      .sort((a, b) => String(a.startTime).localeCompare(String(b.startTime)));
  }, [deviceItemEvents, deviceItems, deviceById, range, status, typeNameById]);

  if (!status || !range) {
    return <Result status="404" title="缺少参数" subTitle="请从统计报表进入" />;
  }

  const title = `${statusText[status]}明细`;

  return (
    <div style={{ backgroundColor: '#F6F7FB', minHeight: '100%', padding: 16 }}>
      <Card bordered={false} style={{ borderRadius: 12, marginBottom: 12 }} styles={{ body: { padding: 16 } }}>
        <div style={{ fontSize: 16, fontWeight: 700, color: '#1F2329' }}>{title}</div>
        <div style={{ marginTop: 6, fontSize: 12, color: '#646A73' }}>{`范围：${range.start.format('YYYY-MM-DD')} 至 ${range.end.format('YYYY-MM-DD')}`}</div>
        <div style={{ marginTop: 6, fontSize: 12, color: '#646A73' }}>{`数量：${rows.length}`}</div>
      </Card>

      <Card bordered={false} style={{ borderRadius: 12 }} styles={{ body: { padding: 0 } }}>
        <List
          dataSource={rows}
          locale={{ emptyText: '暂无数据' }}
          renderItem={(r: any) => (
            <List.Item style={{ padding: '14px 16px' }}>
              <div style={{ width: '100%' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                  <div style={{ fontSize: 14, fontWeight: 600, color: '#1F2329' }}>{`${r.deviceTypeName} - ${r.code}`}</div>
                  <Tag style={{ marginInlineEnd: 0 }} color={status === 'scrapped' ? 'error' : 'warning'}>
                    {statusText[status]}
                  </Tag>
                </div>
                <div style={{ marginTop: 8, fontSize: 12, color: '#646A73' }}>{`开始时间：${r.startTime || '-'}`}</div>
              </div>
            </List.Item>
          )}
        />
      </Card>
    </div>
  );
};

export default MobileTongJiBaoBiaoAssetDetail;

