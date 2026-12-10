import {
  Button,
  CheckList,
  CheckListItem,
  FilterBar,
  type FilterBarTagItem,
  Popup,
  useMobileToast,
} from '@ifhover/leaf-ui-mobile';
import { SlidersHorizontal } from 'lucide-react';
import { useState } from 'react';
import { DemoBlock } from '../components/demo-block';

const INITIAL_TAGS = [
  { key: 'price', label: '¥500 - 1,200' },
  { key: 'coast', label: '海岸天际' },
  { key: 'framing', label: '博物馆卡纸' },
  { key: 'stock', label: '仅看现货' },
  { key: 'spec', label: '杭州仓 · A3 中幅' },
];

const SORT_LABELS: Record<string, string> = {
  default: '综合推荐',
  'price-asc': '价格从低到高',
  'price-desc': '价格从高到低',
};

export function FilterBarScene() {
  const toast = useMobileToast();
  const [sortKey, setSortKey] = useState('default');
  const [sortOpen, setSortOpen] = useState(false);
  const [onlyStock, setOnlyStock] = useState(true);
  const [tags, setTags] = useState(INITIAL_TAGS);

  const tagItems: FilterBarTagItem[] = tags.map((tag) => ({
    key: tag.key,
    label: tag.label,
    onRemove: () => {
      setTags((prev) => prev.filter((item) => item.key !== tag.key));
      if (tag.key === 'stock') setOnlyStock(false);
    },
  }));

  return (
    <div>
      <DemoBlock title="筛选条搭配横向滚动条件芯片与固定清空">
        <FilterBar
          items={[
            {
              key: 'sort',
              label: sortKey === 'default' ? '排序' : (SORT_LABELS[sortKey] ?? '排序'),
              active: sortKey !== 'default',
              open: sortOpen,
              onClick: () => setSortOpen(true),
            },
            {
              key: 'stock',
              label: '仅看现货',
              active: onlyStock,
              icon: null,
              onClick: () => {
                const next = !onlyStock;
                setOnlyStock(next);
                setTags((prev) =>
                  next
                    ? prev.some((t) => t.key === 'stock')
                      ? prev
                      : [...prev, { key: 'stock', label: '仅看现货' }]
                    : prev.filter((t) => t.key !== 'stock'),
                );
              },
            },
            {
              key: 'disabled',
              label: '附近自提',
              disabled: true,
            },
            {
              key: 'more',
              label: '筛选',
              active: tags.length > 0,
              badge: tags.length,
              icon: <SlidersHorizontal size={13} strokeWidth={2} />,
              iconPosition: 'left',
              onClick: () => toast.show(`当前生效 ${tags.length} 项条件`),
            },
          ]}
          tags={tagItems}
          onClearTags={() => {
            setSortKey('default');
            setOnlyStock(false);
            setTags([]);
          }}
        />

        {tags.length === 0 ? (
          <div style={{ padding: '12px 16px 0' }}>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                setOnlyStock(true);
                setTags(INITIAL_TAGS);
              }}
            >
              恢复多选溢出演示
            </Button>
          </div>
        ) : (
          <div className="leaf-m-demo-result">
            横向滑动上方已选条件标签，左右可滚动边缘会自动渐显半透明阴影，右侧「清空」始终固定。
          </div>
        )}
      </DemoBlock>

      <Popup open={sortOpen} position="bottom" round onClose={() => setSortOpen(false)}>
        <div style={{ padding: '12px 0 8px' }}>
          <CheckList
            inset={false}
            surface="white"
            value={[sortKey]}
            onChange={(val) => {
              const next = String(val[0] ?? 'default');
              setSortKey(next);
              setSortOpen(false);
            }}
          >
            <CheckListItem value="default" title="综合推荐" />
            <CheckListItem value="price-asc" title="价格从低到高" />
            <CheckListItem value="price-desc" title="价格从高到低" />
          </CheckList>
        </div>
      </Popup>
    </div>
  );
}
