import {
  ActionSheet,
  Button,
  Form,
  FormGroup,
  FormItem,
  ImageUploader,
  type ImageUploaderRef,
  type ImageUploadItem,
  Input,
  NavBar,
  Picker,
  type PickerColumn,
  type PickerOptionValue,
  Switch,
  useMobileConfirm,
  useMobileToast,
} from '@ifhover/leaf-ui-mobile';
import { withBase } from '@rspress/core/runtime';
import { Ellipsis } from 'lucide-react';
import { useRef, useState } from 'react';
import { useTemplateBack } from './use-template-back';
import './templates.scss';

const languageOptions: PickerColumn = [
  { label: '简体中文', value: 'zh-CN' },
  { label: '繁體中文', value: 'zh-TW' },
  { label: 'English', value: 'en-US' },
];

const dateFormatMap = {
  ymd: 'YYYY-MM-DD',
  mdy: 'MM/DD/YYYY',
  cn: 'YYYY年MM月DD日',
} as const;

export function SettingsTemplateScene() {
  const toast = useMobileToast();
  const { confirm } = useMobileConfirm();
  const handleBack = useTemplateBack();
  const avatarRef = useRef<ImageUploaderRef>(null);

  const [avatar, setAvatar] = useState<ImageUploadItem[]>(() => [
    { key: 'avatar', url: withBase('/artworks/artwork-portrait.png'), name: 'AVATAR.png' },
  ]);
  const [nickname, setNickname] = useState('林清禾');
  const [bio, setBio] = useState('保持克制，打磨日常体验');
  const [notifyEnabled, setNotifyEnabled] = useState(true);
  const [dataSaver, setDataSaver] = useState(false);

  const [langOpen, setLangOpen] = useState(false);
  const [language, setLanguage] = useState<PickerOptionValue[]>(['zh-CN']);

  const [dateSheetOpen, setDateSheetOpen] = useState(false);
  const [dateFormat, setDateFormat] = useState<keyof typeof dateFormatMap>('ymd');

  const [logoutSheetOpen, setLogoutSheetOpen] = useState(false);
  const [cacheSize, setCacheSize] = useState('42.6 MB');

  const languageLabel = languageOptions.find((item) => item.value === language[0])?.label;

  return (
    <div className="leaf-m-tpl">
      <div className="leaf-m-tpl__top">
        <NavBar
          height={54}
          safeAreaInsetTop
          onBack={handleBack}
          left={
            <div className="leaf-m-tpl-settings__nav-user">
              <img
                src={avatar[0]?.url ?? withBase('/artworks/artwork-portrait.png')}
                alt="林清禾"
                className="leaf-m-tpl-settings__nav-avatar"
              />
              <div className="leaf-m-tpl-settings__nav-meta">
                <div className="leaf-m-tpl-settings__nav-name">{nickname || '未命名用户'}</div>
                <div className="leaf-m-tpl-settings__nav-email">linqinghe@leaf-ui.dev</div>
              </div>
            </div>
          }
          right={
            <button
              type="button"
              className="leaf-m-tpl__nav-icon-btn"
              aria-label="更多操作"
              onClick={() => toast.show('账户已通过双重验证')}
            >
              <Ellipsis size={18} strokeWidth={1.8} aria-hidden="true" />
            </button>
          }
        />
      </div>

      <div className="leaf-m-demo-scroll-pane">
        <Form surface="white">
          <FormGroup title="个人资料">
            <FormItem label="头像" center onClick={() => avatarRef.current?.trigger()}>
              <ImageUploader
                ref={avatarRef}
                value={avatar}
                onChange={setAvatar}
                maxCount={1}
                itemSize={42}
                shape="circle"
                actionSheetTitle="更换头像"
              />
            </FormItem>
            <FormItem label="昵称">
              <Input value={nickname} onChange={setNickname} placeholder="请输入昵称" />
            </FormItem>
            <FormItem label="个性签名">
              <Input value={bio} onChange={setBio} placeholder="一句话介绍自己" />
            </FormItem>
          </FormGroup>

          <FormGroup title="偏好与通知">
            <FormItem label="推送通知" center>
              <Switch checked={notifyEnabled} onChange={setNotifyEnabled} />
            </FormItem>
            <FormItem label="省流模式" center>
              <Switch checked={dataSaver} onChange={setDataSaver} />
            </FormItem>
            <FormItem label="显示语言" onClick={() => setLangOpen(true)}>
              {languageLabel}
            </FormItem>
            <FormItem label="日期格式" onClick={() => setDateSheetOpen(true)}>
              {dateFormatMap[dateFormat]}
            </FormItem>
          </FormGroup>

          <FormGroup title="存储与安全">
            <FormItem
              label="清理缓存"
              extra={
                <span style={{ fontSize: 13, color: 'var(--leaf-m-text-muted)' }}>{cacheSize}</span>
              }
              onClick={async () => {
                const ok = await confirm({
                  title: '清理本地缓存',
                  description: `确定清理当前 ${cacheSize} 的图片与临时缓存数据吗？`,
                  confirmText: '清理',
                  showCancel: true,
                });
                if (ok) {
                  setCacheSize('0 B');
                  toast.success('缓存已清理');
                }
              }}
            />
            <FormItem label="账号与隐私" onClick={() => toast.show('隐私状态正常')}>
              已开启保护
            </FormItem>
          </FormGroup>
        </Form>

        <div className="leaf-m-tpl-settings__logout">
          <Button block variant="secondary" onClick={() => setLogoutSheetOpen(true)}>
            退出登录
          </Button>
        </div>
      </div>

      <Picker
        open={langOpen}
        title="选择显示语言"
        options={languageOptions}
        value={language}
        onClose={() => setLangOpen(false)}
        onConfirm={(nextVal) => {
          setLanguage(nextVal);
          setLangOpen(false);
          toast.success('语言已更新');
        }}
      />

      <ActionSheet
        open={dateSheetOpen}
        title="选择默认日期格式"
        actions={[
          { key: 'ymd', label: 'YYYY-MM-DD', description: '国际标准格式（示例：2026-12-10）' },
          { key: 'mdy', label: 'MM/DD/YYYY', description: '斜杠紧凑格式（示例：12/10/2026）' },
          { key: 'cn', label: 'YYYY年MM月DD日', description: '中文阅读格式' },
        ]}
        onClose={() => setDateSheetOpen(false)}
        onSelect={(action) => {
          setDateFormat(action.key as keyof typeof dateFormatMap);
        }}
      />

      <ActionSheet
        open={logoutSheetOpen}
        title="退出当前账号"
        description="退出后需要重新验证身份才能同步云端配置"
        actions={[{ key: 'confirm', label: '确认退出登录', danger: true }]}
        onClose={() => setLogoutSheetOpen(false)}
        onSelect={() => {
          toast.show('已退出演示登录状态');
        }}
      />
    </div>
  );
}
