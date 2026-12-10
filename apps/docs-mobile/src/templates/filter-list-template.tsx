import {
  ActionBar,
  Button,
  Calendar,
  type CalendarValue,
  CheckList,
  CheckListItem,
  type CheckListValue,
  FilterBar,
  type FilterBarTagItem,
  Input,
  NavBar,
  Picker,
  type PickerColumn,
  type PickerOptionValue,
  Popup,
  Result,
  SearchBar,
  Selector,
  type SelectorOption,
  Switch,
  Tag,
  useMobileImagePreview,
  useMobileToast,
} from '@ifhover/leaf-ui-mobile';
import { withBase } from '@rspress/core/runtime';
import { CalendarDays, Heart, SlidersHorizontal, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useTemplateBack } from './use-template-back';
import './templates.scss';

type SortKey = 'default' | 'price-asc' | 'price-desc' | 'latest';
type MediumKey = 'oil' | 'gouache' | 'watercolor' | 'portrait';
type ThemeKey = 'valley' | 'coast' | 'botanical' | 'figure';
type FramingKey = 'wood' | 'unframed' | 'museum' | 'metal';
type CityKey = 'shanghai' | 'hangzhou' | 'chengdu';
type SizeKey = 'a4' | 'a3' | 'a2';
type PricePresetKey = 'under-500' | '500-1200' | 'over-1200';

interface ArtWorkProduct {
  id: string;
  title: string;
  author: string;
  medium: MediumKey;
  theme: ThemeKey;
  framing: FramingKey;
  city: CityKey;
  size: SizeKey;
  price: number;
  inStock: boolean;
  freeReturn: boolean;
  minLeadDays: number;
  publishedOrder: number;
  image: string;
}

interface DrawerFilters {
  pricePreset: PricePresetKey[];
  minPrice: string;
  maxPrice: string;
  themes: ThemeKey[];
  framings: FramingKey[];
  deliveryRange: [Date, Date] | null;
  inStockOnly: boolean;
  freeReturnOnly: boolean;
}

interface FilterCriteria extends DrawerFilters {
  keyword: string;
  sortBy: SortKey;
  mediums: MediumKey[];
  city: 'all' | CityKey;
  size: 'all' | SizeKey;
}

const MS_PER_DAY = 24 * 60 * 60 * 1000;

const MEDIUM_LABEL: Record<MediumKey, string> = {
  oil: '油画版画',
  gouache: '水粉微喷',
  watercolor: '水彩手稿',
  portrait: '肖像研究',
};

const THEME_LABEL: Record<ThemeKey, string> = {
  valley: '山野风景',
  coast: '海岸天际',
  botanical: '植物标本',
  figure: '人物肖像',
};

const FRAMING_LABEL: Record<FramingKey, string> = {
  wood: '实木暖框',
  unframed: '无框卷轴',
  museum: '博物馆卡纸',
  metal: '哑光铝框',
};

const CITY_LABEL: Record<'all' | CityKey, string> = {
  all: '全部城市',
  shanghai: '上海仓',
  hangzhou: '杭州仓',
  chengdu: '成都仓',
};

const SIZE_LABEL: Record<'all' | SizeKey, string> = {
  all: '全部画幅',
  a4: 'A4 小幅',
  a3: 'A3 中幅',
  a2: 'A2 大幅',
};

const SORT_OPTIONS: Array<{ value: SortKey; label: string; description: string }> = [
  { value: 'default', label: '综合推荐', description: '兼顾馆藏热度与近期待发时效' },
  { value: 'price-asc', label: '价格从低到高', description: '优先展示入门价位版画与手稿' },
  { value: 'price-desc', label: '价格从高到低', description: '优先展示大画幅收藏装裱作品' },
  { value: 'latest', label: '最新上架', description: '按近期收录与上新批次排序' },
];

const MEDIUM_OPTIONS: Array<{ value: MediumKey; label: string; description: string }> = [
  { value: 'oil', label: '油画版画', description: '肌理笔触层次饱满' },
  { value: 'gouache', label: '水粉微喷', description: '柔和哑光艺术纸印制' },
  { value: 'watercolor', label: '水彩手稿', description: '通透植物与自然写生' },
  { value: 'portrait', label: '肖像研究', description: '工作室光影习作' },
];

const SPEC_COLUMNS: PickerColumn[] = [
  [
    { label: '全部城市', value: 'all' },
    { label: '上海仓', value: 'shanghai' },
    { label: '杭州仓', value: 'hangzhou' },
    { label: '成都仓', value: 'chengdu' },
  ],
  [
    { label: '全部画幅', value: 'all' },
    { label: 'A4 小幅', value: 'a4', hint: '21×30cm' },
    { label: 'A3 中幅', value: 'a3', hint: '30×42cm' },
    { label: 'A2 大幅', value: 'a2', hint: '42×59cm' },
  ],
];

const PRICE_PRESET_OPTIONS: readonly SelectorOption<PricePresetKey>[] = [
  { label: '500 以下', value: 'under-500' },
  { label: '500 - 1,200', value: '500-1200' },
  { label: '1,200 以上', value: 'over-1200' },
];

const PRICE_PRESET_RANGE: Record<PricePresetKey, [number, number | null]> = {
  'under-500': [0, 499],
  '500-1200': [500, 1200],
  'over-1200': [1201, null],
};

const THEME_OPTIONS: readonly SelectorOption<ThemeKey>[] = [
  { label: '山野风景', value: 'valley' },
  { label: '海岸天际', value: 'coast' },
  { label: '植物标本', value: 'botanical' },
  { label: '人物肖像', value: 'figure' },
];

const FRAMING_OPTIONS: readonly SelectorOption<FramingKey>[] = [
  { label: '实木暖框', value: 'wood' },
  { label: '无框卷轴', value: 'unframed' },
  { label: '博物馆卡纸', value: 'museum' },
  { label: '哑光铝框', value: 'metal' },
];

const INITIAL_DRAWER_FILTERS: DrawerFilters = {
  pricePreset: [],
  minPrice: '',
  maxPrice: '',
  themes: [],
  framings: [],
  deliveryRange: null,
  inStockOnly: false,
  freeReturnOnly: false,
};

const CATALOG_ITEMS: ArtWorkProduct[] = [
  {
    id: 'art-1',
    title: '晨雾山谷与金色光线',
    author: '陈屿',
    medium: 'oil',
    theme: 'valley',
    framing: 'wood',
    city: 'hangzhou',
    size: 'a2',
    price: 1480,
    inStock: true,
    freeReturn: true,
    minLeadDays: 2,
    publishedOrder: 8,
    image: withBase('/artworks/artwork-valley.png'),
  },
  {
    id: 'art-2',
    title: '暮色海湾礁石速写',
    author: '沈初',
    medium: 'gouache',
    theme: 'coast',
    framing: 'museum',
    city: 'shanghai',
    size: 'a3',
    price: 760,
    inStock: true,
    freeReturn: true,
    minLeadDays: 1,
    publishedOrder: 7,
    image: withBase('/artworks/artwork-coast.png'),
  },
  {
    id: 'art-3',
    title: '温室白色山茶花手稿',
    author: '周南',
    medium: 'watercolor',
    theme: 'botanical',
    framing: 'unframed',
    city: 'hangzhou',
    size: 'a4',
    price: 320,
    inStock: true,
    freeReturn: true,
    minLeadDays: 1,
    publishedOrder: 6,
    image: withBase('/artworks/artwork-botanical.png'),
  },
  {
    id: 'art-4',
    title: '窗边逆光肖像研究 #04',
    author: '林清禾',
    medium: 'portrait',
    theme: 'figure',
    framing: 'metal',
    city: 'shanghai',
    size: 'a3',
    price: 920,
    inStock: false,
    freeReturn: true,
    minLeadDays: 4,
    publishedOrder: 9,
    image: withBase('/artworks/artwork-portrait.png'),
  },
  {
    id: 'art-5',
    title: '深林湖畔微风 · 限量版',
    author: '陆白',
    medium: 'oil',
    theme: 'valley',
    framing: 'museum',
    city: 'chengdu',
    size: 'a2',
    price: 1880,
    inStock: false,
    freeReturn: false,
    minLeadDays: 6,
    publishedOrder: 5,
    image: withBase('/artworks/artwork-valley.png'),
  },
  {
    id: 'art-6',
    title: '南岸灯塔晴日海风',
    author: '苏墨',
    medium: 'gouache',
    theme: 'coast',
    framing: 'wood',
    city: 'shanghai',
    size: 'a4',
    price: 460,
    inStock: true,
    freeReturn: true,
    minLeadDays: 2,
    publishedOrder: 4,
    image: withBase('/artworks/artwork-coast.png'),
  },
  {
    id: 'art-7',
    title: '静物玻璃瓶与叶脉写生',
    author: '周南',
    medium: 'watercolor',
    theme: 'botanical',
    framing: 'wood',
    city: 'chengdu',
    size: 'a3',
    price: 640,
    inStock: true,
    freeReturn: false,
    minLeadDays: 2,
    publishedOrder: 3,
    image: withBase('/artworks/artwork-botanical.png'),
  },
  {
    id: 'art-8',
    title: '盛夏光斑青年侧面像',
    author: '林清禾',
    medium: 'portrait',
    theme: 'figure',
    framing: 'unframed',
    city: 'hangzhou',
    size: 'a4',
    price: 280,
    inStock: false,
    freeReturn: true,
    minLeadDays: 3,
    publishedOrder: 10,
    image: withBase('/artworks/artwork-portrait.png'),
  },
];

function startOfToday(): Date {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  return date;
}

function formatMonthDay(date: Date): string {
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${m}/${d}`;
}

function parsePriceBound(raw: string): number | null {
  if (!raw.trim()) return null;
  const num = Number(raw);
  return Number.isFinite(num) && num >= 0 ? num : null;
}

function filterAndSortItems(items: ArtWorkProduct[], criteria: FilterCriteria): ArtWorkProduct[] {
  const trimmed = criteria.keyword.trim().toLowerCase();
  const minInput = parsePriceBound(criteria.minPrice);
  const maxInput = parsePriceBound(criteria.maxPrice);

  let effectiveMin = minInput;
  let effectiveMax = maxInput;
  if (criteria.pricePreset.length > 0 && effectiveMin === null && effectiveMax === null) {
    const presetKey = criteria.pricePreset[0];
    if (presetKey) {
      const [presetMin, presetMax] = PRICE_PRESET_RANGE[presetKey];
      effectiveMin = presetMin;
      effectiveMax = presetMax;
    }
  }

  let maxAllowedLeadDays: number | null = null;
  if (criteria.deliveryRange) {
    const today = startOfToday().getTime();
    const endDate = new Date(criteria.deliveryRange[1]);
    endDate.setHours(0, 0, 0, 0);
    maxAllowedLeadDays = Math.max(0, Math.round((endDate.getTime() - today) / MS_PER_DAY));
  }

  const filtered = items.filter((item) => {
    if (trimmed) {
      const haystack = [
        item.title,
        item.author,
        MEDIUM_LABEL[item.medium],
        THEME_LABEL[item.theme],
        FRAMING_LABEL[item.framing],
        CITY_LABEL[item.city],
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(trimmed)) return false;
    }
    if (criteria.mediums.length > 0 && !criteria.mediums.includes(item.medium)) return false;
    if (criteria.city !== 'all' && item.city !== criteria.city) return false;
    if (criteria.size !== 'all' && item.size !== criteria.size) return false;
    if (effectiveMin !== null && item.price < effectiveMin) return false;
    if (effectiveMax !== null && item.price > effectiveMax) return false;
    if (criteria.themes.length > 0 && !criteria.themes.includes(item.theme)) return false;
    if (criteria.framings.length > 0 && !criteria.framings.includes(item.framing)) return false;
    if (criteria.inStockOnly && !item.inStock) return false;
    if (criteria.freeReturnOnly && !item.freeReturn) return false;
    if (maxAllowedLeadDays !== null && item.minLeadDays > maxAllowedLeadDays) return false;
    return true;
  });

  const sorted = [...filtered];
  if (criteria.sortBy === 'price-asc') {
    sorted.sort((a, b) => a.price - b.price);
  } else if (criteria.sortBy === 'price-desc') {
    sorted.sort((a, b) => b.price - a.price);
  } else if (criteria.sortBy === 'latest') {
    sorted.sort((a, b) => b.publishedOrder - a.publishedOrder);
  }
  return sorted;
}

function countActiveDrawerFilters(filters: DrawerFilters): number {
  let count = 0;
  if (filters.pricePreset.length > 0 || filters.minPrice.trim() || filters.maxPrice.trim()) {
    count += 1;
  }
  count += filters.themes.length;
  count += filters.framings.length;
  if (filters.deliveryRange) count += 1;
  if (filters.inStockOnly) count += 1;
  if (filters.freeReturnOnly) count += 1;
  return count;
}

export function FilterListTemplateScene() {
  const toast = useMobileToast();
  const preview = useMobileImagePreview();
  const handleBack = useTemplateBack();

  const [keyword, setKeyword] = useState('');
  const [sortBy, setSortBy] = useState<SortKey>('default');
  const [mediums, setMediums] = useState<MediumKey[]>([]);
  const [city, setCity] = useState<'all' | CityKey>('all');
  const [size, setSize] = useState<'all' | SizeKey>('all');
  const [drawerFilters, setDrawerFilters] = useState<DrawerFilters>(INITIAL_DRAWER_FILTERS);

  const [sortPopupOpen, setSortPopupOpen] = useState(false);
  const [mediumPopupOpen, setMediumPopupOpen] = useState(false);
  const [mediumDraft, setMediumDraft] = useState<MediumKey[]>([]);
  const [specPickerOpen, setSpecPickerOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [draftFilters, setDraftFilters] = useState<DrawerFilters>(INITIAL_DRAWER_FILTERS);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [likedIds, setLikedIds] = useState<string[]>(['art-2']);

  const today = useMemo(() => startOfToday(), []);

  const filteredItems = useMemo(
    () =>
      filterAndSortItems(CATALOG_ITEMS, {
        keyword,
        sortBy,
        mediums,
        city,
        size,
        ...drawerFilters,
      }),
    [keyword, sortBy, mediums, city, size, drawerFilters],
  );

  const draftMatchCount = useMemo(
    () =>
      filterAndSortItems(CATALOG_ITEMS, {
        keyword,
        sortBy,
        mediums,
        city,
        size,
        ...draftFilters,
      }).length,
    [keyword, sortBy, mediums, city, size, draftFilters],
  );

  const activeDrawerCount = useMemo(() => countActiveDrawerFilters(drawerFilters), [drawerFilters]);

  const activeChips = useMemo<FilterBarTagItem[]>(() => {
    const chips: FilterBarTagItem[] = [];
    if (keyword.trim()) {
      chips.push({
        key: 'keyword',
        label: `关键词：${keyword.trim()}`,
        onRemove: () => setKeyword(''),
      });
    }
    if (sortBy !== 'default') {
      const sortLabel = SORT_OPTIONS.find((item) => item.value === sortBy)?.label ?? '排序';
      chips.push({
        key: 'sort',
        label: sortLabel,
        onRemove: () => setSortBy('default'),
      });
    }
    for (const medium of mediums) {
      chips.push({
        key: `medium-${medium}`,
        label: MEDIUM_LABEL[medium],
        onRemove: () => setMediums((prev) => prev.filter((item) => item !== medium)),
      });
    }
    if (city !== 'all') {
      chips.push({
        key: 'city',
        label: CITY_LABEL[city],
        onRemove: () => setCity('all'),
      });
    }
    if (size !== 'all') {
      chips.push({
        key: 'size',
        label: SIZE_LABEL[size],
        onRemove: () => setSize('all'),
      });
    }
    if (drawerFilters.minPrice.trim() || drawerFilters.maxPrice.trim()) {
      const minText = drawerFilters.minPrice.trim() || '0';
      const maxText = drawerFilters.maxPrice.trim() || '不限';
      chips.push({
        key: 'price-custom',
        label: `¥${minText} - ${maxText}`,
        onRemove: () => setDrawerFilters((prev) => ({ ...prev, minPrice: '', maxPrice: '' })),
      });
    } else if (drawerFilters.pricePreset.length > 0) {
      const presetKey = drawerFilters.pricePreset[0];
      const presetLabel = PRICE_PRESET_OPTIONS.find((item) => item.value === presetKey)?.label;
      if (presetLabel) {
        chips.push({
          key: 'price-preset',
          label: `¥${String(presetLabel)}`,
          onRemove: () => setDrawerFilters((prev) => ({ ...prev, pricePreset: [] })),
        });
      }
    }
    for (const theme of drawerFilters.themes) {
      chips.push({
        key: `theme-${theme}`,
        label: THEME_LABEL[theme],
        onRemove: () =>
          setDrawerFilters((prev) => ({
            ...prev,
            themes: prev.themes.filter((item) => item !== theme),
          })),
      });
    }
    for (const framing of drawerFilters.framings) {
      chips.push({
        key: `framing-${framing}`,
        label: FRAMING_LABEL[framing],
        onRemove: () =>
          setDrawerFilters((prev) => ({
            ...prev,
            framings: prev.framings.filter((item) => item !== framing),
          })),
      });
    }
    if (drawerFilters.deliveryRange) {
      chips.push({
        key: 'delivery',
        label: `${formatMonthDay(drawerFilters.deliveryRange[0])}-${formatMonthDay(drawerFilters.deliveryRange[1])} 可达`,
        onRemove: () => setDrawerFilters((prev) => ({ ...prev, deliveryRange: null })),
      });
    }
    if (drawerFilters.inStockOnly) {
      chips.push({
        key: 'in-stock',
        label: '仅看现货',
        onRemove: () => setDrawerFilters((prev) => ({ ...prev, inStockOnly: false })),
      });
    }
    if (drawerFilters.freeReturnOnly) {
      chips.push({
        key: 'free-return',
        label: '7 天无理由',
        onRemove: () => setDrawerFilters((prev) => ({ ...prev, freeReturnOnly: false })),
      });
    }
    return chips;
  }, [keyword, sortBy, mediums, city, size, drawerFilters]);

  const resetAllFilters = () => {
    setKeyword('');
    setSortBy('default');
    setMediums([]);
    setMediumDraft([]);
    setCity('all');
    setSize('all');
    setDrawerFilters(INITIAL_DRAWER_FILTERS);
    setDraftFilters(INITIAL_DRAWER_FILTERS);
  };

  const sortText =
    sortBy === 'default'
      ? '综合'
      : (SORT_OPTIONS.find((item) => item.value === sortBy)?.label.replace('价格', '') ?? '综合');
  const firstMedium = mediums[0];
  const mediumText =
    mediums.length === 0
      ? '媒介'
      : mediums.length === 1 && firstMedium
        ? MEDIUM_LABEL[firstMedium]
        : `媒介(${mediums.length})`;
  const specText =
    city === 'all' && size === 'all'
      ? '规格'
      : [city !== 'all' ? CITY_LABEL[city] : '', size !== 'all' ? SIZE_LABEL[size] : '']
          .filter(Boolean)
          .join('·');

  const galleryUrls = useMemo(() => filteredItems.map((item) => item.image), [filteredItems]);

  const toggleLike = (id: string) => {
    setLikedIds((prev) => {
      const nextLiked = !prev.includes(id);
      if (nextLiked) toast.success('已加入心愿单');
      return nextLiked ? [...prev, id] : prev.filter((item) => item !== id);
    });
  };

  return (
    <div className="leaf-m-tpl">
      <div className="leaf-m-tpl__top">
        <NavBar
          title="多维筛选"
          safeAreaInsetTop
          onBack={handleBack}
          right={
            activeChips.length > 0 ? (
              <button
                type="button"
                className="leaf-m-tpl-filter__nav-reset"
                onClick={() => {
                  resetAllFilters();
                  toast.show('已重置全部筛选条件');
                }}
              >
                重置
              </button>
            ) : null
          }
        />

        <SearchBar
          value={keyword}
          onChange={setKeyword}
          shape="pill"
          showCancel
          placeholder="搜索作品、作者或材质"
        />

        <FilterBar
          items={[
            {
              key: 'sort',
              label: sortText,
              active: sortBy !== 'default',
              open: sortPopupOpen,
              onClick: () => setSortPopupOpen(true),
            },
            {
              key: 'medium',
              label: mediumText,
              active: mediums.length > 0,
              open: mediumPopupOpen,
              onClick: () => {
                setMediumDraft(mediums);
                setMediumPopupOpen(true);
              },
            },
            {
              key: 'spec',
              label: specText,
              active: city !== 'all' || size !== 'all',
              open: specPickerOpen,
              onClick: () => setSpecPickerOpen(true),
            },
            {
              key: 'drawer',
              label: '筛选',
              active: activeDrawerCount > 0,
              open: drawerOpen,
              badge: activeDrawerCount,
              icon: <SlidersHorizontal size={13} strokeWidth={2} />,
              iconPosition: 'left',
              onClick: () => {
                setDraftFilters(drawerFilters);
                setDrawerOpen(true);
              },
            },
          ]}
          tags={activeChips}
          onClearTags={resetAllFilters}
        />
      </div>

      <div className="leaf-m-demo-scroll-pane" data-testid="tpl-filter-scroll">
        <div className="leaf-m-tpl-filter__summary" data-testid="tpl-filter-summary">
          <span>共筛选出 {filteredItems.length} 件作品</span>
          <span>{SORT_OPTIONS.find((item) => item.value === sortBy)?.label}</span>
        </div>

        {filteredItems.length > 0 ? (
          <div className="leaf-m-tpl-filter__list" data-testid="tpl-filter-list">
            {filteredItems.map((item, idx) => {
              const liked = likedIds.includes(item.id);
              return (
                <article key={item.id} className="leaf-m-tpl-filter__card">
                  <button
                    type="button"
                    className="leaf-m-tpl-filter__thumb-btn"
                    aria-label={`预览作品：${item.title}`}
                    onClick={() => preview.show({ images: galleryUrls, startPosition: idx })}
                  >
                    <img src={item.image} alt={item.title} className="leaf-m-tpl-filter__thumb" />
                  </button>

                  <div className="leaf-m-tpl-filter__meta">
                    <h3 className="leaf-m-tpl-filter__item-title">{item.title}</h3>
                    <div className="leaf-m-tpl-filter__item-sub">
                      {item.author} · {CITY_LABEL[item.city]} · {SIZE_LABEL[item.size]}
                    </div>
                    <div className="leaf-m-tpl-filter__tags">
                      <Tag size="sm">{MEDIUM_LABEL[item.medium]}</Tag>
                      <Tag size="sm">{FRAMING_LABEL[item.framing]}</Tag>
                      <Tag size="sm" tone={item.inStock ? 'primary' : 'neutral'}>
                        {item.inStock
                          ? `现货 · ${item.minLeadDays} 日发`
                          : `定制 · ${item.minLeadDays} 日发`}
                      </Tag>
                    </div>
                    <div className="leaf-m-tpl-filter__price-row">
                      <span className="leaf-m-tpl-filter__price">
                        ¥{item.price.toLocaleString()}
                      </span>
                      <button
                        type="button"
                        className="leaf-m-tpl-filter__fav-btn"
                        aria-label={liked ? `取消收藏 ${item.title}` : `收藏 ${item.title}`}
                        data-liked={liked ? 'true' : undefined}
                        onClick={() => toggleLike(item.id)}
                      >
                        <Heart
                          size={14}
                          fill={liked ? 'currentColor' : 'none'}
                          aria-hidden="true"
                        />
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
              title="没有符合条件的作品"
              description="试试放宽价格区间或移除部分筛选标签"
              extra={
                <Button size="sm" variant="secondary" onClick={resetAllFilters}>
                  重置全部筛选
                </Button>
              }
            />
          </div>
        )}
      </div>

      <Popup open={sortPopupOpen} position="bottom" round onClose={() => setSortPopupOpen(false)}>
        <div className="leaf-m-tpl-filter__sheet">
          <div className="leaf-m-tpl-filter__sheet-head">排序方式</div>
          <CheckList
            inset={false}
            surface="white"
            value={[sortBy]}
            onChange={(nextVal: CheckListValue[]) => {
              const nextSort = nextVal[0] as SortKey | undefined;
              if (nextSort) {
                setSortBy(nextSort);
                setSortPopupOpen(false);
              }
            }}
          >
            {SORT_OPTIONS.map((option) => (
              <CheckListItem
                key={option.value}
                value={option.value}
                title={option.label}
                description={option.description}
              />
            ))}
          </CheckList>
        </div>
      </Popup>

      <Popup
        open={mediumPopupOpen}
        position="bottom"
        round
        onClose={() => setMediumPopupOpen(false)}
      >
        <div className="leaf-m-tpl-filter__sheet">
          <div className="leaf-m-tpl-filter__sheet-head">选择作品媒介（可多选）</div>
          <CheckList
            multiple
            inset={false}
            surface="white"
            value={mediumDraft}
            onChange={(nextVal) => setMediumDraft(nextVal as MediumKey[])}
          >
            {MEDIUM_OPTIONS.map((option) => (
              <CheckListItem
                key={option.value}
                value={option.value}
                title={option.label}
                description={option.description}
              />
            ))}
          </CheckList>
          <ActionBar bordered safeArea={false} layout="equal">
            <Button block variant="secondary" onClick={() => setMediumDraft([])}>
              清空已选
            </Button>
            <Button
              block
              onClick={() => {
                setMediums(mediumDraft);
                setMediumPopupOpen(false);
              }}
            >
              确定{mediumDraft.length > 0 ? `(${mediumDraft.length})` : ''}
            </Button>
          </ActionBar>
        </div>
      </Popup>

      <Picker
        open={specPickerOpen}
        title="选择发货地与画幅"
        columns={SPEC_COLUMNS}
        columnHeaders={['发货地', '画幅尺寸']}
        value={[city, size]}
        onClose={() => setSpecPickerOpen(false)}
        onConfirm={(nextVal: PickerOptionValue[]) => {
          setCity((nextVal[0] as 'all' | CityKey) ?? 'all');
          setSize((nextVal[1] as 'all' | SizeKey) ?? 'all');
          setSpecPickerOpen(false);
        }}
      />

      <Popup open={drawerOpen} position="right" round onClose={() => setDrawerOpen(false)}>
        <div className="leaf-m-tpl-filter__drawer" data-testid="tpl-filter-drawer">
          <div className="leaf-m-tpl-filter__drawer-head">
            <span className="leaf-m-tpl-filter__drawer-title">全部筛选</span>
            <button
              type="button"
              className="leaf-m-tpl-filter__drawer-close"
              aria-label="关闭筛选面板"
              onClick={() => setDrawerOpen(false)}
            >
              <X size={16} strokeWidth={2} aria-hidden="true" />
            </button>
          </div>

          <div className="leaf-m-tpl-filter__drawer-body">
            <section className="leaf-m-tpl-filter__section">
              <h4 className="leaf-m-tpl-filter__section-title">价格区间（元）</h4>
              <Selector
                options={PRICE_PRESET_OPTIONS}
                shape="pill"
                columns={0}
                showCheckMark={false}
                value={draftFilters.pricePreset}
                onChange={(nextVal) =>
                  setDraftFilters((prev) => ({
                    ...prev,
                    pricePreset: nextVal,
                    minPrice: '',
                    maxPrice: '',
                  }))
                }
              />
              <div className="leaf-m-tpl-filter__price-inputs">
                <Input
                  type="number"
                  variant="filled"
                  align="center"
                  placeholder="最低价"
                  aria-label="最低价格"
                  value={draftFilters.minPrice}
                  onChange={(val) =>
                    setDraftFilters((prev) => ({ ...prev, pricePreset: [], minPrice: val }))
                  }
                />
                <span className="leaf-m-tpl-filter__price-dash" aria-hidden="true">
                  -
                </span>
                <Input
                  type="number"
                  variant="filled"
                  align="center"
                  placeholder="最高价"
                  aria-label="最高价格"
                  value={draftFilters.maxPrice}
                  onChange={(val) =>
                    setDraftFilters((prev) => ({ ...prev, pricePreset: [], maxPrice: val }))
                  }
                />
              </div>
            </section>

            <section className="leaf-m-tpl-filter__section">
              <h4 className="leaf-m-tpl-filter__section-title">画作主题（多选）</h4>
              <Selector
                multiple
                shape="pill"
                columns={0}
                showCheckMark={false}
                options={THEME_OPTIONS}
                value={draftFilters.themes}
                onChange={(nextVal) => setDraftFilters((prev) => ({ ...prev, themes: nextVal }))}
              />
            </section>

            <section className="leaf-m-tpl-filter__section">
              <h4 className="leaf-m-tpl-filter__section-title">装裱工艺（多选）</h4>
              <Selector
                multiple
                columns={2}
                options={FRAMING_OPTIONS}
                value={draftFilters.framings}
                onChange={(nextVal) => setDraftFilters((prev) => ({ ...prev, framings: nextVal }))}
              />
            </section>

            <section className="leaf-m-tpl-filter__section">
              <h4 className="leaf-m-tpl-filter__section-title">期望送达时间</h4>
              <div className="leaf-m-tpl-filter__date-row">
                <button
                  type="button"
                  className="leaf-m-tpl-filter__date-btn"
                  data-selected={draftFilters.deliveryRange ? 'true' : undefined}
                  onClick={() => setCalendarOpen(true)}
                >
                  <CalendarDays size={15} strokeWidth={1.8} aria-hidden="true" />
                  <span>
                    {draftFilters.deliveryRange
                      ? `${formatMonthDay(draftFilters.deliveryRange[0])} 至 ${formatMonthDay(draftFilters.deliveryRange[1])}`
                      : '不限日期范围'}
                  </span>
                </button>
                {draftFilters.deliveryRange ? (
                  <button
                    type="button"
                    className="leaf-m-tpl-filter__date-clear"
                    aria-label="清除期望送达时间"
                    onClick={() => setDraftFilters((prev) => ({ ...prev, deliveryRange: null }))}
                  >
                    <X size={13} aria-hidden="true" />
                  </button>
                ) : null}
              </div>
            </section>

            <section className="leaf-m-tpl-filter__section">
              <h4 className="leaf-m-tpl-filter__section-title">服务与库存</h4>
              <div className="leaf-m-tpl-filter__switch-list">
                <div className="leaf-m-tpl-filter__switch-row">
                  <span>仅看现货直发</span>
                  <Switch
                    aria-label="仅看现货直发"
                    checked={draftFilters.inStockOnly}
                    onChange={(checked) =>
                      setDraftFilters((prev) => ({ ...prev, inStockOnly: checked }))
                    }
                  />
                </div>
                <div className="leaf-m-tpl-filter__switch-row">
                  <span>支持 7 天无理由退换</span>
                  <Switch
                    aria-label="支持 7 天无理由退换"
                    checked={draftFilters.freeReturnOnly}
                    onChange={(checked) =>
                      setDraftFilters((prev) => ({ ...prev, freeReturnOnly: checked }))
                    }
                  />
                </div>
              </div>
            </section>
          </div>

          <ActionBar bordered safeArea={false} layout="weighted">
            <Button
              block
              variant="secondary"
              onClick={() => setDraftFilters(INITIAL_DRAWER_FILTERS)}
            >
              重置
            </Button>
            <Button
              block
              onClick={() => {
                setDrawerFilters(draftFilters);
                setDrawerOpen(false);
              }}
            >
              查看 {draftMatchCount} 件作品
            </Button>
          </ActionBar>
        </div>
      </Popup>

      <Calendar
        open={calendarOpen}
        mode="range"
        allowSameDay
        min={today}
        title="期望送达日期区间"
        value={draftFilters.deliveryRange}
        onClose={() => setCalendarOpen(false)}
        onConfirm={(nextVal: CalendarValue) => {
          if (Array.isArray(nextVal) && nextVal.length === 2) {
            setDraftFilters((prev) => ({ ...prev, deliveryRange: nextVal }));
          }
          setCalendarOpen(false);
        }}
      />
    </div>
  );
}
