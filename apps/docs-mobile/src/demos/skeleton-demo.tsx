import { Button, Skeleton, SkeletonParagraph } from '@ifhover/leaf-ui-mobile';
import { useState } from 'react';
import { DemoBlock } from '../components/demo-block';

export function SkeletonScene() {
  const [loading, setLoading] = useState(true);

  return (
    <div>
      <DemoBlock title="列表卡片加载切换">
        <div className="leaf-m-demo-stack">
          <Button size="sm" variant="secondary" onClick={() => setLoading((prev) => !prev)}>
            {loading ? '切换为已加载内容' : '重新展示骨架屏'}
          </Button>
          <div className="leaf-m-demo-card" style={{ padding: 14 }}>
            <Skeleton avatar rows={3} loading={loading}>
              <div style={{ fontSize: 14, lineHeight: '21px', color: 'var(--leaf-m-text)' }}>
                订单 #20261213-8821 已完成自动发货，共包含 2 组卡密信息。
              </div>
            </Skeleton>
          </div>
        </div>
      </DemoBlock>

      <DemoBlock title="独立段落占位">
        <div className="leaf-m-demo-card" style={{ padding: 14 }}>
          <SkeletonParagraph rows={4} />
        </div>
      </DemoBlock>
    </div>
  );
}
