import React, { useMemo, useRef, useState } from 'react';
import { Avatar, Button, Card, Drawer, message } from 'antd';
import { useStore } from '../../store';
import { useNavigate } from 'react-router-dom';

const ProfileEdit: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser, updateMyProfile } = useStore();
  const albumInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);

  const previewAvatar = useMemo(() => {
    return currentUser.avatar;
  }, [currentUser.avatar]);

  const handlePick = (kind: 'album' | 'camera') => {
    if (kind === 'album') albumInputRef.current?.click();
    if (kind === 'camera') cameraInputRef.current?.click();
  };

  const handleFile = async (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      message.warning('请选择图片文件');
      return;
    }
    const reader = new FileReader();
    const dataUrl: string = await new Promise((resolve, reject) => {
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('read_failed'));
      reader.readAsDataURL(file);
    });
    updateMyProfile({ avatar: dataUrl });
    message.success('头像已更新');
    setSheetOpen(false);
  };

  const getMobileContainer = () => {
    return document.getElementById('mobile-shell') || document.body;
  };

  return (
    <div style={{ backgroundColor: '#F6F7FB', minHeight: '100%', padding: 16 }}>
      <Card bordered={false} style={{ borderRadius: 12 }} styles={{ body: { padding: 16 } }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div
            style={{ flexShrink: 0, cursor: 'pointer' }}
            onClick={() => setSheetOpen(true)}
          >
            <Avatar
              src={previewAvatar}
              size={72}
              style={{ backgroundColor: '#2B6EF2' }}
            >
              {(currentUser.name || '').slice(0, 1)}
            </Avatar>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 16, fontWeight: 700, color: '#1F2329' }}>{currentUser.name}</div>
            <div style={{ fontSize: 13, color: '#646A73', marginTop: 8 }}>{currentUser.phone || '—'}</div>
          </div>
        </div>

        <div style={{ marginTop: 16, fontSize: 12, color: '#646A73' }}>点击头像可更换</div>

        <Button
          block
          style={{ marginTop: 16, height: 44, borderRadius: 12 }}
          onClick={() => {
            navigate('/mobile/me/password');
          }}
        >
          修改密码
        </Button>

        <input
          ref={albumInputRef}
          type="file"
          accept="image/*"
          style={{ display: 'none' }}
          onChange={(e) => {
            void handleFile(e.target.files?.[0]);
            e.currentTarget.value = '';
          }}
        />
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          style={{ display: 'none' }}
          onChange={(e) => {
            void handleFile(e.target.files?.[0]);
            e.currentTarget.value = '';
          }}
        />

        <Drawer
          open={sheetOpen}
          placement="bottom"
          height={220}
          closable={false}
          getContainer={getMobileContainer}
          onClose={() => setSheetOpen(false)}
          styles={{
            body: { padding: 16 },
            header: { display: 'none' },
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <Button block style={{ height: 44, borderRadius: 12 }} onClick={() => handlePick('album')}>
              从相册选择
            </Button>
            <Button block style={{ height: 44, borderRadius: 12 }} onClick={() => handlePick('camera')}>
              拍照
            </Button>
            <Button block style={{ height: 44, borderRadius: 12 }} onClick={() => setSheetOpen(false)}>
              取消
            </Button>
          </div>
        </Drawer>
      </Card>
    </div>
  );
};

export default ProfileEdit;
