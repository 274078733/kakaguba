import React from 'react';
import { Button, Card, Input, List, message, Typography } from 'antd';
import { useNavigate } from 'react-router-dom';
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet';
import { useStore } from '../../store';
import type { ProjectLocation } from '../../types';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

const { Text } = Typography;

L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

type LatLng = { lat: number; lng: number };

const createId = () => `${Date.now()}_${Math.floor(Math.random() * 1_000_000)}`;

const toShortName = (address: string) => {
  const head = address.split(',')[0]?.trim();
  return head || address;
};

const CenterController: React.FC<{ center: LatLng }> = ({ center }) => {
  const map = useMap();

  React.useEffect(() => {
    map.setView(center, map.getZoom(), { animate: true });
  }, [center, map]);

  return null;
};

const MobileLocationPicker: React.FC = () => {
  const navigate = useNavigate();
  const { projectCreateDraft, setProjectCreateDraft } = useStore();

  const [center, setCenter] = React.useState<LatLng>({ lat: 39.9042, lng: 116.4074 });
  const [locating, setLocating] = React.useState(false);

  const [keyword, setKeyword] = React.useState('');
  const [searching, setSearching] = React.useState(false);
  const [suggestions, setSuggestions] = React.useState<ProjectLocation[]>([]);

  const [selected, setSelected] = React.useState<ProjectLocation[]>(() => projectCreateDraft.locations ?? []);

  React.useEffect(() => {
    setSelected(projectCreateDraft.locations ?? []);
  }, [projectCreateDraft.locations]);

  const locate = React.useCallback(() => {
    if (!('geolocation' in navigator)) {
      message.warning('当前环境不支持定位');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCenter({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocating(false);
      },
      () => {
        setLocating(false);
        message.warning('定位失败，可继续手动搜索或地图选点');
      },
      { enableHighAccuracy: true, timeout: 8000 },
    );
  }, []);

  React.useEffect(() => {
    locate();
  }, [locate]);

  const upsertSelected = React.useCallback((loc: ProjectLocation) => {
    setSelected((prev) => {
      const duplicated = prev.some((p) => {
        const dLat = Math.abs(p.latitude - loc.latitude);
        const dLng = Math.abs(p.longitude - loc.longitude);
        if (dLat < 0.00003 && dLng < 0.00003) return true;
        if (p.address === loc.address) return true;
        return false;
      });
      if (duplicated) return prev;
      return [...prev, loc];
    });
  }, []);

  const reverseGeocode = React.useCallback(async (lat: number, lng: number) => {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(
      String(lat),
    )}&lon=${encodeURIComponent(String(lng))}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('reverse geocode failed');
    const data = await res.json();
    const address = String(data?.display_name || '');
    return address;
  }, []);

  const search = React.useCallback(async (q: string) => {
    const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=6&q=${encodeURIComponent(q)}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('search failed');
    const data = (await res.json()) as any[];
    return data
      .map((x) => {
        const lat = Number(x?.lat);
        const lng = Number(x?.lon);
        const address = String(x?.display_name || '');
        const name = String(x?.name || x?.display_name || '');
        if (!Number.isFinite(lat) || !Number.isFinite(lng) || !address) return null;
        const item: ProjectLocation = {
          id: createId(),
          name: name ? toShortName(name) : toShortName(address),
          address,
          latitude: lat,
          longitude: lng,
          source: 'search',
        };
        return item;
      })
      .filter(Boolean) as ProjectLocation[];
  }, []);

  React.useEffect(() => {
    const q = keyword.trim();
    if (q.length < 2) {
      setSuggestions([]);
      return;
    }

    const timer = window.setTimeout(async () => {
      try {
        setSearching(true);
        const list = await search(q);
        setSuggestions(list);
      } catch {
        setSuggestions([]);
      } finally {
        setSearching(false);
      }
    }, 350);

    return () => window.clearTimeout(timer);
  }, [keyword, search]);

  const handleMapClick = React.useCallback(
    async (lat: number, lng: number) => {
      const tempId = createId();
      const temp: ProjectLocation = {
        id: tempId,
        name: '定位中…',
        address: '定位中…',
        latitude: lat,
        longitude: lng,
        source: 'map_tap',
      };
      setSelected((prev) => [...prev, temp]);
      setCenter({ lat, lng });

      try {
        const address = await reverseGeocode(lat, lng);
        setSelected((prev) =>
          prev.map((p) =>
            p.id === tempId
              ? {
                ...p,
                address,
                name: toShortName(address),
              }
              : p,
          ),
        );
      } catch {
        setSelected((prev) =>
          prev.map((p) =>
            p.id === tempId
              ? {
                ...p,
                address: '获取地址失败',
                name: '未知地点',
              }
              : p,
          ),
        );
      }
    },
    [reverseGeocode],
  );

  const MapClickBinder: React.FC = () => {
    const map = useMap();
    React.useEffect(() => {
      const onClick = (e: any) => {
        const lat = Number(e?.latlng?.lat);
        const lng = Number(e?.latlng?.lng);
        if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;
        handleMapClick(lat, lng);
      };
      map.on('click', onClick);
      return () => {
        map.off('click', onClick);
      };
    }, [map]);

    return null;
  };

  const handlePickSuggestion = (loc: ProjectLocation) => {
    upsertSelected(loc);
    setCenter({ lat: loc.latitude, lng: loc.longitude });
    setKeyword('');
    setSuggestions([]);
  };

  const handleDelete = (id: string) => {
    setSelected((prev) => prev.filter((x) => x.id !== id));
  };

  const handleClear = () => {
    setSelected([]);
  };

  const handleConfirm = () => {
    if (!selected.length) {
      message.warning('请至少选择1个地点');
      return;
    }
    setProjectCreateDraft({ locations: selected });
    navigate(-1);
  };

  return (
    <div style={{ backgroundColor: '#F6F7FB', minHeight: '100%', padding: 12 }}>
      <Card bordered={false} style={{ borderRadius: 12, marginBottom: 12 }} styles={{ body: { padding: 12 } }}>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <Input
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="输入地址/关键词"
            allowClear
          />
          <Button onClick={locate} loading={locating} style={{ borderRadius: 10 }}>
            定位
          </Button>
        </div>

        {keyword.trim().length >= 2 && suggestions.length > 0 && (
          <div style={{ marginTop: 10 }}>
            <List
              size="small"
              bordered
              loading={searching}
              dataSource={suggestions}
              renderItem={(item) => (
                <List.Item onClick={() => handlePickSuggestion(item)} style={{ cursor: 'pointer' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <Text style={{ fontSize: 13, fontWeight: 600, color: '#1F2329' }}>{item.name || '地点'}</Text>
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      {item.address}
                    </Text>
                  </div>
                </List.Item>
              )}
              style={{ borderRadius: 10, overflow: 'hidden' }}
            />
          </div>
        )}
        {keyword.trim().length >= 2 && suggestions.length === 0 && (
          <div style={{ marginTop: 10 }}>
            <Text type="secondary" style={{ fontSize: 12 }}>
              {searching ? '搜索中…' : '未找到匹配地址，可继续输入或直接地图选点'}
            </Text>
          </div>
        )}
      </Card>

      <Card bordered={false} style={{ borderRadius: 12, marginBottom: 12 }} styles={{ body: { padding: 0 } }}>
        <div style={{ height: 360, borderRadius: 12, overflow: 'hidden' }}>
          <MapContainer center={center} zoom={14} style={{ width: '100%', height: '100%' }}>
            <CenterController center={center} />
            <MapClickBinder />
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution="&copy; OpenStreetMap contributors"
            />
            {selected.map((p, idx) => (
              <Marker key={p.id} position={[p.latitude, p.longitude]}>
                <Popup>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <Text style={{ fontSize: 13, fontWeight: 700 }}>{`地点 ${idx + 1}`}</Text>
                    <Text style={{ fontSize: 12 }}>{p.address}</Text>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
      </Card>

      <Card bordered={false} style={{ borderRadius: 12 }} styles={{ body: { padding: 12 } }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
          <Text style={{ fontSize: 14, fontWeight: 700, color: '#1F2329' }}>{`已选地点（${selected.length}）`}</Text>
          <Button danger type="text" disabled={!selected.length} onClick={handleClear}>
            清空
          </Button>
        </div>

        <List
          size="small"
          dataSource={selected}
          locale={{ emptyText: '点击地图或搜索地址来添加地点' }}
          renderItem={(item, index) => (
            <List.Item
              actions={[
                <Button key="del" type="text" danger onClick={() => handleDelete(item.id)}>
                  删除
                </Button>,
              ]}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Text style={{ fontSize: 13, fontWeight: 600, color: '#1F2329' }}>{`${index + 1}. ${item.name || '地点'}`}</Text>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  {item.address}
                </Text>
              </div>
            </List.Item>
          )}
        />

        <div style={{ marginTop: 12 }}>
          <Button type="primary" block size="large" disabled={!selected.length} onClick={handleConfirm} style={{ height: 44, borderRadius: 12 }}>
            确认
          </Button>
        </div>
      </Card>
    </div>
  );
};

export default MobileLocationPicker;

