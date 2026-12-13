import { Segmented } from '@ifhover/leaf-ui-mobile';
import { useState } from 'react';
import { DemoBlock } from '../components/demo-block';

export function SegmentedScene() {
  const [marketMode, setMarketMode] = useState<'promo' | 'coupon'>('promo');
  const [range, setRange] = useState<'7d' | '30d' | '90d' | 'year'>('30d');

  return (
    <div>
      <DemoBlock title="通栏模式切换">
        <div className="leaf-m-demo-card" style={{ padding: 14 }}>
          <Segmented
            block
            value={marketMode}
            onChange={setMarketMode}
            options={[
              { label: '促销活动', value: 'promo' },
              { label: '优惠码', value: 'coupon' },
            ]}
          />
        </div>
        <div className="leaf-m-demo-result">
          当前视图：{marketMode === 'promo' ? '促销活动列表' : '优惠码管理'}
        </div>
      </DemoBlock>

      <DemoBlock title="紧凑尺寸与禁用项">
        <div className="leaf-m-demo-card" style={{ padding: 14 }}>
          <Segmented
            size="sm"
            value={range}
            onChange={setRange}
            options={[
              { label: '近 7 天', value: '7d' },
              { label: '近 30 天', value: '30d' },
              { label: '近 90 天', value: '90d' },
              { label: '年度', value: 'year', disabled: true },
            ]}
          />
        </div>
      </DemoBlock>
    </div>
  );
}
