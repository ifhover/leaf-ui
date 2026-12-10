import {
  ActionSheet,
  Button,
  NavBar,
  Result,
  TabBar,
  type TabBarItem,
  TabPanel,
  Tabs,
  useMobileImagePreview,
  useMobileToast,
} from '@ifhover/leaf-ui-mobile';
import { withBase } from '@rspress/core/runtime';
import { Compass, Ellipsis, Heart, MessageCircle, User } from 'lucide-react';
import { useState } from 'react';
import { useTemplateBack } from './use-template-back';
import './templates.scss';

const NAV_FADE_START = 8;
const NAV_MAX_FADE_DISTANCE = 152;

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

// 使用三次平滑阶梯曲线，让导航栏透明度和标题在滚动中舒缓过渡
function smoothstep(t: number): number {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
}

const ARTWORKS = [
  {
    id: 'w1',
    title: '晨雾山谷',
    tag: '油画 · 山野系列',
    url: withBase('/artworks/artwork-valley.png'),
  },
  {
    id: 'w2',
    title: '暮色海湾',
    tag: '水粉 · 海岸线',
    url: withBase('/artworks/artwork-coast.png'),
  },
  {
    id: 'w3',
    title: '植物志手稿',
    tag: '水彩 · 温室植物',
    url: withBase('/artworks/artwork-botanical.png'),
  },
  {
    id: 'w4',
    title: '窗边肖像',
    tag: '人物 · 工作室习作',
    url: withBase('/artworks/artwork-portrait.png'),
  },
];

const profileTabBarItems: readonly TabBarItem[] = [
  { key: 'discover', title: '发现', icon: <Compass size={20} aria-hidden="true" /> },
  { key: 'liked', title: '喜欢', icon: <Heart size={20} aria-hidden="true" /> },
  { key: 'chat', title: '私信', icon: <MessageCircle size={20} aria-hidden="true" /> },
  { key: 'profile', title: '我的', icon: <User size={20} aria-hidden="true" /> },
];

export function ProfileTemplateScene() {
  const toast = useMobileToast();
  const preview = useMobileImagePreview();
  const handleBack = useTemplateBack();

  const [followed, setFollowed] = useState(false);
  const [activeTab, setActiveTab] = useState('works');
  const [moreOpen, setMoreOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  const navBgOpacity = smoothstep(scrollProgress);
  const navTitleOpacity = smoothstep(clamp01((scrollProgress - 0.42) / 0.58));

  const previewUrls = ARTWORKS.map((item) => item.url);

  return (
    <div className="leaf-m-tpl leaf-m-tpl-profile">
      <div className="leaf-m-tpl-profile__floating-nav">
        <NavBar
          title="林清禾"
          backgroundOpacity={navBgOpacity}
          titleOpacity={navTitleOpacity}
          safeAreaInsetTop
          onBack={handleBack}
          right={
            <button
              type="button"
              className="leaf-m-tpl__nav-icon-btn"
              aria-label="更多操作"
              onClick={() => setMoreOpen(true)}
            >
              <Ellipsis size={18} strokeWidth={1.8} aria-hidden="true" />
            </button>
          }
        />
      </div>

      <div
        className="leaf-m-demo-scroll-pane"
        data-testid="tpl-profile-scroll"
        onScroll={(event) => {
          const el = event.currentTarget;
          const maxScroll = Math.max(0, el.scrollHeight - el.clientHeight);
          const fadeDistance = Math.min(
            NAV_MAX_FADE_DISTANCE,
            Math.max(64, maxScroll - NAV_FADE_START - 8),
          );
          const raw = maxScroll > 0 ? clamp01((el.scrollTop - NAV_FADE_START) / fadeDistance) : 0;
          const quantized = Math.round(raw * 200) / 200;
          if (quantized !== scrollProgress) {
            setScrollProgress(quantized);
          }
        }}
      >
        <section className="leaf-m-tpl-profile__hero">
          <div className="leaf-m-tpl-profile__banner-wrap">
            <img
              src={withBase('/artworks/artwork-valley.png')}
              alt="主页背景画作"
              className="leaf-m-tpl-profile__banner"
            />
          </div>
          <div className="leaf-m-tpl-profile__info">
            <div className="leaf-m-tpl-profile__head-row">
              <img
                src={withBase('/artworks/artwork-portrait.png')}
                alt="林清禾头像"
                className="leaf-m-tpl-profile__avatar"
              />
              <div className="leaf-m-tpl-profile__actions">
                <Button size="sm" variant="secondary" onClick={() => toast.show('已打开私信会话')}>
                  发私信
                </Button>
                <Button
                  size="sm"
                  variant={followed ? 'soft' : 'primary'}
                  onClick={() => {
                    const next = !followed;
                    setFollowed(next);
                    toast.success(next ? '已关注林清禾' : '已取消关注');
                  }}
                >
                  {followed ? '已关注' : '关注'}
                </Button>
              </div>
            </div>

            <h2 className="leaf-m-tpl-profile__name">林清禾</h2>
            <p className="leaf-m-tpl-profile__bio">
              数字插画与界面设计研究者 · 收藏自然光影与极简秩序
            </p>

            <div className="leaf-m-tpl-profile__stats">
              <div>
                <div className="leaf-m-tpl-profile__stat-val">24</div>
                <div className="leaf-m-tpl-profile__stat-label">公开作品</div>
              </div>
              <div>
                <div className="leaf-m-tpl-profile__stat-val">{followed ? '1,801' : '1,800'}</div>
                <div className="leaf-m-tpl-profile__stat-label">关注者</div>
              </div>
              <div>
                <div className="leaf-m-tpl-profile__stat-val">9.4k</div>
                <div className="leaf-m-tpl-profile__stat-label">获赞与收藏</div>
              </div>
            </div>
          </div>
        </section>

        <Tabs activeKey={activeTab} onChange={setActiveTab}>
          <TabPanel itemKey="works" title="作品集 (4)">
            <div className="leaf-m-tpl-profile__grid">
              {ARTWORKS.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  className="leaf-m-tpl-profile__work-btn"
                  aria-label={`预览作品：${item.title}`}
                  onClick={() => preview.show({ images: previewUrls, startPosition: idx })}
                >
                  <img src={item.url} alt={item.title} className="leaf-m-tpl-profile__work-img" />
                  <div className="leaf-m-tpl-profile__work-meta">
                    <div className="leaf-m-tpl-profile__work-title">{item.title}</div>
                    <div className="leaf-m-tpl-profile__work-tag">{item.tag}</div>
                  </div>
                </button>
              ))}
            </div>
          </TabPanel>

          <TabPanel itemKey="favorites" title="收藏夹">
            <div className="leaf-m-tpl-result-wrap">
              <Result
                status="empty"
                compact
                title="暂无公开收藏"
                description="收藏的灵感画作默认仅个人可见"
                extra={
                  <Button size="sm" variant="secondary" onClick={() => setActiveTab('works')}>
                    回到作品集
                  </Button>
                }
              />
            </div>
          </TabPanel>
        </Tabs>
      </div>

      <div className="leaf-m-tpl__bottom">
        <TabBar
          items={profileTabBarItems}
          defaultActiveKey="profile"
          bordered={false}
          safeArea={false}
          onChange={(nextKey) => {
            if (nextKey !== 'profile') {
              const title = profileTabBarItems.find((item) => item.key === nextKey)?.title;
              toast.show(`当前仅演示主页模板（「${String(title)}」占位）`);
            }
          }}
        />
      </div>

      <ActionSheet
        open={moreOpen}
        title="主页选项"
        actions={[
          { key: 'share', label: '分享主页名片' },
          { key: 'copy', label: '复制主页链接' },
        ]}
        onClose={() => setMoreOpen(false)}
        onSelect={(action) => {
          toast.success(`已执行：${String(action.label)}`);
        }}
      />
    </div>
  );
}
