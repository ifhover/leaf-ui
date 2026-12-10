import {
  InfiniteScroll,
  PullToRefresh,
  Result,
  SearchBar,
  TabBar,
  type TabBarItem,
  TabPanel,
  Tabs,
  useMobileImagePreview,
  useMobileToast,
} from '@ifhover/leaf-ui-mobile';
import { withBase } from '@rspress/core/runtime';
import { Bell, Compass, Heart, Sparkles, User } from 'lucide-react';
import { useMemo, useState } from 'react';
import './templates.scss';

interface FeedPost {
  id: string;
  category: 'landscape' | 'botanical' | 'portrait';
  title: string;
  summary: string;
  image: string;
  author: string;
  time: string;
  likes: number;
}

const BASE_POSTS: FeedPost[] = [
  {
    id: 'p1',
    category: 'landscape',
    title: '晨雾山谷与金色光线',
    summary: '在低对比浅灰表面上呈现细腻色彩层次，保持移动端阅读时的舒展节奏。',
    image: withBase('/artworks/artwork-valley.png'),
    author: '陈屿',
    time: '10 分钟前',
    likes: 128,
  },
  {
    id: 'p2',
    category: 'landscape',
    title: '暮色海湾礁石速写',
    summary: '结合渐进式高斯模糊弹层与轻量卡片间距，让图像视觉始终处于焦点中心。',
    image: withBase('/artworks/artwork-coast.png'),
    author: '沈初',
    time: '36 分钟前',
    likes: 94,
  },
  {
    id: 'p3',
    category: 'botanical',
    title: '植物标本馆 · 春意光影',
    summary: '柔和过渡与克制对比度同样适合多图浏览和沉浸式图片预览交互。',
    image: withBase('/artworks/artwork-botanical.png'),
    author: '周南',
    time: '2 小时前',
    likes: 76,
  },
  {
    id: 'p4',
    category: 'portrait',
    title: '画室肖像研究 #04',
    summary: '卡片底部的圆形头像与轻量状态操作区维持统一的触控热区高度。',
    image: withBase('/artworks/artwork-portrait.png'),
    author: '林清禾',
    time: '4 小时前',
    likes: 153,
  },
];

const EXTRA_POSTS: FeedPost[] = [
  {
    id: 'p5',
    category: 'landscape',
    title: '海湾天际线 · 潮汐记忆',
    summary: '触底自动追加的新一批策展图文卡片，延续顶部搜索过滤与下拉刷新逻辑。',
    image: withBase('/artworks/artwork-coast.png'),
    author: '苏墨',
    time: '昨天',
    likes: 61,
  },
  {
    id: 'p6',
    category: 'botanical',
    title: '静物温室的午后光线',
    summary: '适合搭建资讯列表、画报推荐及轻量内容社区的信息流骨架。',
    image: withBase('/artworks/artwork-botanical.png'),
    author: '陆白',
    time: '昨天',
    likes: 88,
  },
];

const feedTabBarItems: readonly TabBarItem[] = [
  { key: 'discover', title: '发现', icon: <Compass size={20} aria-hidden="true" /> },
  {
    key: 'inspiration',
    title: '灵感',
    badge: true,
    icon: <Sparkles size={20} aria-hidden="true" />,
  },
  { key: 'notice', title: '消息', badge: 3, icon: <Bell size={20} aria-hidden="true" /> },
  { key: 'mine', title: '我的', icon: <User size={20} aria-hidden="true" /> },
];

export function FeedTemplateScene() {
  const toast = useMobileToast();
  const preview = useMobileImagePreview();

  const [keyword, setKeyword] = useState('');
  const [category, setCategory] = useState('all');
  const [posts, setPosts] = useState<FeedPost[]>(BASE_POSTS);
  const [hasMore, setHasMore] = useState(true);
  const [likedIds, setLikedIds] = useState<string[]>(['p1']);
  const [bottomTab, setBottomTab] = useState('discover');

  const filteredPosts = useMemo(() => {
    const trimmed = keyword.trim().toLowerCase();
    return posts.filter((post) => {
      if (category !== 'all' && post.category !== category) return false;
      if (!trimmed) return true;
      return (
        post.title.toLowerCase().includes(trimmed) ||
        post.summary.toLowerCase().includes(trimmed) ||
        post.author.toLowerCase().includes(trimmed)
      );
    });
  }, [posts, category, keyword]);

  const galleryUrls = useMemo(() => filteredPosts.map((item) => item.image), [filteredPosts]);

  const handleRefresh = () =>
    new Promise<void>((resolve) => {
      setTimeout(() => {
        setPosts(BASE_POSTS);
        setHasMore(true);
        toast.success('内容流已更新');
        resolve();
      }, 650);
    });

  const handleLoadMore = () =>
    new Promise<void>((resolve) => {
      setTimeout(() => {
        setPosts((prev) => [...prev, ...EXTRA_POSTS]);
        setHasMore(false);
        resolve();
      }, 550);
    });

  const toggleLike = (id: string) => {
    setLikedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  return (
    <div className="leaf-m-tpl">
      <div className="leaf-m-tpl__top">
        <div className="leaf-m-tpl-feed__search">
          <SearchBar
            value={keyword}
            onChange={setKeyword}
            shape="pill"
            showCancel
            placeholder="搜索画作、作者或主题"
          />
        </div>
        <Tabs activeKey={category} onChange={setCategory}>
          <TabPanel itemKey="all" title="推荐" />
          <TabPanel itemKey="landscape" title="风景" />
          <TabPanel itemKey="botanical" title="植物" />
          <TabPanel itemKey="portrait" title="人物" />
        </Tabs>
      </div>

      <div className="leaf-m-demo-scroll-pane" data-testid="tpl-feed-scroll">
        <PullToRefresh onRefresh={handleRefresh}>
          {filteredPosts.length > 0 ? (
            <div className="leaf-m-tpl-feed__list">
              {filteredPosts.map((post, idx) => {
                const liked = likedIds.includes(post.id);
                return (
                  <article key={post.id} className="leaf-m-tpl-feed__card">
                    <button
                      type="button"
                      className="leaf-m-tpl-feed__cover-btn"
                      aria-label={`预览图片：${post.title}`}
                      onClick={() => preview.show({ images: galleryUrls, startPosition: idx })}
                    >
                      <img src={post.image} alt={post.title} className="leaf-m-tpl-feed__cover" />
                    </button>
                    <div className="leaf-m-tpl-feed__body">
                      <h3 className="leaf-m-tpl-feed__title">{post.title}</h3>
                      <p className="leaf-m-tpl-feed__summary">{post.summary}</p>
                      <div className="leaf-m-tpl-feed__foot">
                        <div className="leaf-m-tpl-feed__author">
                          <img
                            src={withBase('/artworks/artwork-portrait.png')}
                            alt={post.author}
                            className="leaf-m-tpl-feed__avatar"
                          />
                          <span>
                            {post.author} · {post.time}
                          </span>
                        </div>
                        <button
                          type="button"
                          className="leaf-m-tpl-feed__like"
                          data-liked={liked ? 'true' : undefined}
                          onClick={() => toggleLike(post.id)}
                        >
                          <Heart
                            size={13}
                            fill={liked ? 'currentColor' : 'none'}
                            aria-hidden="true"
                          />
                          <span>{post.likes + (liked ? 1 : 0)}</span>
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="leaf-m-tpl-result-wrap">
              <Result
                status="empty"
                compact
                title="没有匹配内容"
                description="试试调整顶部搜索关键词或切换分类标签"
              />
            </div>
          )}

          {filteredPosts.length > 0 && category === 'all' && !keyword.trim() ? (
            <InfiniteScroll hasMore={hasMore} threshold={80} loadMore={handleLoadMore} />
          ) : null}
        </PullToRefresh>
      </div>

      <div className="leaf-m-tpl__bottom">
        <TabBar
          items={feedTabBarItems}
          activeKey={bottomTab}
          bordered={false}
          safeArea={false}
          onChange={(nextKey) => {
            setBottomTab(nextKey);
            const label = feedTabBarItems.find((item) => item.key === nextKey)?.title;
            if (typeof label === 'string') {
              toast.show(`切换到「${label}」`);
            }
          }}
        />
      </div>
    </div>
  );
}
