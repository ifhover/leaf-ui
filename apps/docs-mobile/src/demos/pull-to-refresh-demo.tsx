import {
  InfiniteScroll,
  PullToRefresh,
  TabPanel,
  Tabs,
  useMobileToast,
} from '@ifhover/leaf-ui-mobile';
import { useRef, useState } from 'react';
import { DemoBlock } from '../components/demo-block';

const PTR_ROW_IDS = ['1', '2', '3', '4', '5', '6'];
const COMBINED_PAGE_SIZE = 18;
const COMBINED_STEP = 6;
const COMBINED_MAX_ITEMS = 32;

interface ListRow {
  id: string;
  label: string;
}

function createBatchRows(batch: number, start: number, count: number): ListRow[] {
  return Array.from({ length: count }, (_, idx) => {
    const num = start + idx;
    return {
      id: `b${batch}-${num}`,
      label: `第 ${batch} 批动态内容 · 条目 #${num}`,
    };
  });
}

function BasicPullToRefreshPanel() {
  const toast = useMobileToast();
  const [refreshCount, setRefreshCount] = useState(0);

  const handleRefresh = () =>
    new Promise<void>((resolve) => {
      setTimeout(() => {
        setRefreshCount((prev) => prev + 1);
        toast.success('列表已更新');
        resolve();
      }, 800);
    });

  return (
    <div className="leaf-m-demo-scroll-pane" data-testid="ptr-basic-scroll">
      <PullToRefresh onRefresh={handleRefresh} style={{ minHeight: '100%' }}>
        <DemoBlock title="在列表顶部向下拖拽">
          <div className="leaf-m-demo-card">
            {PTR_ROW_IDS.map((rowId, idx) => (
              <div
                key={rowId}
                style={{
                  padding: '14px 16px',
                  fontSize: 14,
                  lineHeight: '22px',
                  borderBottom:
                    idx < PTR_ROW_IDS.length - 1 ? '1px solid var(--leaf-m-divider)' : 'none',
                  color: 'var(--leaf-m-text)',
                }}
              >
                第 {refreshCount + 1} 批动态内容 · 条目 {rowId}
              </div>
            ))}
          </div>
          <div className="leaf-m-demo-result">已成功刷新次数：{refreshCount}</div>
        </DemoBlock>
      </PullToRefresh>
    </div>
  );
}

function CombinedRefreshAndLoadPanel() {
  const toast = useMobileToast();
  const [refreshKey, setRefreshKey] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [rows, setRows] = useState<ListRow[]>(() => createBatchRows(1, 1, COMBINED_PAGE_SIZE));

  // 使用批次、版本号与刷新锁，防止刷新过程中触底翻页并发回写旧批次数据
  const batchRef = useRef(1);
  const refreshingRef = useRef(false);
  const versionRef = useRef(0);

  const hasMore = rows.length < COMBINED_MAX_ITEMS;

  const handleCombinedRefresh = () =>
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
        setRows(createBatchRows(nextBatch, 1, COMBINED_PAGE_SIZE));
        setRefreshKey((prev) => prev + 1);
        refreshingRef.current = false;
        setRefreshing(false);
        toast.success('已刷新至最新数据');
        resolve();
      }, 750);
    });

  const handleCombinedLoadMore = () =>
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
        setRows((prev) => {
          const remaining = COMBINED_MAX_ITEMS - prev.length;
          if (remaining <= 0) return prev;
          const nextCount = Math.min(COMBINED_STEP, remaining);
          return [...prev, ...createBatchRows(activeBatch, prev.length + 1, nextCount)];
        });
        resolve();
      }, 600);
    });

  return (
    <div className="leaf-m-demo-scroll-pane" data-testid="ptr-combined-scroll">
      <PullToRefresh onRefresh={handleCombinedRefresh}>
        <DemoBlock title="下拉重置与触底续传">
          <div className="leaf-m-demo-card" data-testid="ptr-infinite-list">
            {rows.map((item, idx) => (
              <div
                key={item.id}
                style={{
                  padding: '13px 16px',
                  fontSize: 14,
                  lineHeight: '22px',
                  borderBottom: idx < rows.length - 1 ? '1px solid var(--leaf-m-divider)' : 'none',
                  color: 'var(--leaf-m-text)',
                }}
              >
                {item.label}
              </div>
            ))}
          </div>

          <InfiniteScroll
            key={refreshKey}
            disabled={refreshing}
            hasMore={hasMore}
            threshold={100}
            loadMore={handleCombinedLoadMore}
          />
        </DemoBlock>
      </PullToRefresh>
    </div>
  );
}

export function PullToRefreshScene() {
  return (
    <Tabs className="leaf-m-demo-fill-tabs" defaultActiveKey="basic">
      <TabPanel itemKey="basic" title="基础刷新">
        <BasicPullToRefreshPanel />
      </TabPanel>
      <TabPanel itemKey="combined" title="搭配触底加载">
        <CombinedRefreshAndLoadPanel />
      </TabPanel>
    </Tabs>
  );
}
