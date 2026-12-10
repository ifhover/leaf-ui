import {
  Button,
  InfiniteScroll,
  PullToRefresh,
  TabPanel,
  Tabs,
  useMobileToast,
} from '@ifhover/leaf-ui-mobile';
import { useRef, useState } from 'react';
import { DemoBlock } from '../components/demo-block';

const PAGE_SIZE = 18;
const STEP_SIZE = 6;
const MAX_ITEMS = 36;

interface InfiniteRow {
  id: string;
  label: string;
}

function createInfiniteRows(batch: number, start: number, count: number): InfiniteRow[] {
  return Array.from({ length: count }, (_, idx) => {
    const num = start + idx;
    return {
      id: `b${batch}-${num}`,
      label: `第 ${batch} 批 · 列表数据 #${num}`,
    };
  });
}

function InfiniteRowList({ items, testId }: { items: InfiniteRow[]; testId: string }) {
  return (
    <div className="leaf-m-demo-card" data-testid={testId}>
      {items.map((item, idx) => (
        <div
          key={item.id}
          style={{
            padding: '13px 16px',
            fontSize: 14,
            lineHeight: '22px',
            borderBottom: idx < items.length - 1 ? '1px solid var(--leaf-m-divider)' : 'none',
            color: 'var(--leaf-m-text)',
          }}
        >
          {item.label}
        </div>
      ))}
    </div>
  );
}

function BasicInfiniteScrollPanel() {
  const [items, setItems] = useState<InfiniteRow[]>(() => createInfiniteRows(1, 1, PAGE_SIZE));
  const hasMore = items.length < MAX_ITEMS;

  const handleLoadMore = () =>
    new Promise<void>((resolve) => {
      setTimeout(() => {
        setItems((prev) => {
          const remaining = MAX_ITEMS - prev.length;
          if (remaining <= 0) return prev;
          const nextCount = Math.min(STEP_SIZE, remaining);
          return [...prev, ...createInfiniteRows(1, prev.length + 1, nextCount)];
        });
        resolve();
      }, 600);
    });

  return (
    <div className="leaf-m-demo-scroll-pane" data-testid="inf-basic-scroll">
      <DemoBlock title="原生滚动触底自动加载">
        <InfiniteRowList items={items} testId="infinite-scroll-basic-list" />
        <InfiniteScroll hasMore={hasMore} threshold={100} loadMore={handleLoadMore} />
      </DemoBlock>
    </div>
  );
}

function ErrorRetryInfiniteScrollPanel() {
  const [resetKey, setResetKey] = useState(0);
  const [items, setItems] = useState<InfiniteRow[]>(() => createInfiniteRows(1, 1, PAGE_SIZE));
  const shouldFailRef = useRef(true);
  const versionRef = useRef(0);

  const hasMore = items.length < MAX_ITEMS;

  const handleLoadMore = () =>
    new Promise<void>((resolve, reject) => {
      const requestVersion = versionRef.current;
      setTimeout(() => {
        if (versionRef.current !== requestVersion) {
          resolve();
          return;
        }
        if (shouldFailRef.current) {
          shouldFailRef.current = false;
          reject(new Error('mock failed'));
          return;
        }
        setItems((prev) => {
          const remaining = MAX_ITEMS - prev.length;
          if (remaining <= 0) return prev;
          const nextCount = Math.min(STEP_SIZE, remaining);
          return [...prev, ...createInfiniteRows(1, prev.length + 1, nextCount)];
        });
        resolve();
      }, 600);
    });

  return (
    <div className="leaf-m-demo-scroll-pane" data-testid="inf-error-scroll">
      <DemoBlock title="首次触底模拟失败，点击后重试续传">
        <div style={{ padding: '0 16px 10px' }}>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              versionRef.current += 1;
              shouldFailRef.current = true;
              setItems(createInfiniteRows(1, 1, PAGE_SIZE));
              setResetKey((prev) => prev + 1);
            }}
          >
            重新模拟失败
          </Button>
        </div>

        <InfiniteRowList items={items} testId="infinite-scroll-error-list" />
        <InfiniteScroll
          key={resetKey}
          hasMore={hasMore}
          threshold={100}
          loadMore={handleLoadMore}
        />
      </DemoBlock>
    </div>
  );
}

function CombinedInfiniteScrollPanel() {
  const toast = useMobileToast();
  const [refreshKey, setRefreshKey] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [items, setItems] = useState<InfiniteRow[]>(() => createInfiniteRows(1, 1, PAGE_SIZE));

  const batchRef = useRef(1);
  const refreshingRef = useRef(false);
  const versionRef = useRef(0);

  const hasMore = items.length < MAX_ITEMS;

  const handleLoadMore = () =>
    new Promise<void>((resolve) => {
      if (refreshingRef.current) {
        resolve();
        return;
      }
      const requestVersion = versionRef.current;
      const activeBatch = batchRef.current;

      setTimeout(() => {
        if (refreshingRef.current || versionRef.current !== requestVersion) {
          resolve();
          return;
        }
        setItems((prev) => {
          const remaining = MAX_ITEMS - prev.length;
          if (remaining <= 0) return prev;
          const nextCount = Math.min(STEP_SIZE, remaining);
          return [...prev, ...createInfiniteRows(activeBatch, prev.length + 1, nextCount)];
        });
        resolve();
      }, 650);
    });

  const handleRefresh = () =>
    new Promise<void>((resolve) => {
      refreshingRef.current = true;
      setRefreshing(true);
      versionRef.current += 1;
      const currentVersion = versionRef.current;

      setTimeout(() => {
        if (versionRef.current !== currentVersion) {
          refreshingRef.current = false;
          setRefreshing(false);
          resolve();
          return;
        }
        const nextBatch = batchRef.current + 1;
        batchRef.current = nextBatch;
        setItems(createInfiniteRows(nextBatch, 1, PAGE_SIZE));
        setRefreshKey((prev) => prev + 1);
        refreshingRef.current = false;
        setRefreshing(false);
        toast.success('已刷新列表');
        resolve();
      }, 750);
    });

  return (
    <div className="leaf-m-demo-scroll-pane" data-testid="inf-combined-scroll">
      <PullToRefresh onRefresh={handleRefresh}>
        <DemoBlock title="下拉刷新搭配触底加载">
          <InfiniteRowList items={items} testId="infinite-scroll-combined-list" />
          <InfiniteScroll
            key={refreshKey}
            disabled={refreshing}
            hasMore={hasMore}
            threshold={100}
            loadMore={handleLoadMore}
          />
        </DemoBlock>
      </PullToRefresh>
    </div>
  );
}

export function InfiniteScrollScene() {
  return (
    <Tabs className="leaf-m-demo-fill-tabs" defaultActiveKey="basic">
      <TabPanel itemKey="basic" title="基础用法">
        <BasicInfiniteScrollPanel />
      </TabPanel>
      <TabPanel itemKey="error" title="失败重试">
        <ErrorRetryInfiniteScrollPanel />
      </TabPanel>
      <TabPanel itemKey="combined" title="搭配下拉刷新">
        <CombinedInfiniteScrollPanel />
      </TabPanel>
    </Tabs>
  );
}
