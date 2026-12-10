import { Button, Tag, useMobileToast } from '@ifhover/leaf-ui-mobile';
import { Check, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { DemoBlock } from '../components/demo-block';

const DEFAULT_FILTERS = ['¥500 - 1,200', '油画版画', '现货直发', '实木暖框'];

export function TagScene() {
  const toast = useMobileToast();
  const [closableList, setClosableList] = useState<string[]>(DEFAULT_FILTERS);

  return (
    <div>
      <DemoBlock title="语义色调">
        <div
          className="leaf-m-demo-card"
          style={{ padding: 14, display: 'flex', flexWrap: 'wrap', gap: 8 }}
        >
          <Tag>默认中性</Tag>
          <Tag tone="primary">品牌主色</Tag>
          <Tag tone="success" icon={<Check size={11} strokeWidth={2.3} />}>
            已完成
          </Tag>
          <Tag tone="warning">待审核</Tag>
          <Tag tone="danger">异常提醒</Tag>
        </div>
      </DemoBlock>

      <DemoBlock title="外观风格与尺寸">
        <div
          className="leaf-m-demo-card"
          style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <Tag tone="primary" variant="soft">
              浅底柔和
            </Tag>
            <Tag tone="primary" variant="solid">
              实心强调
            </Tag>
            <Tag tone="primary" variant="outline">
              细线描边
            </Tag>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
            <Tag tone="primary" shape="pill" icon={<Sparkles size={11} strokeWidth={2} />}>
              胶囊标签
            </Tag>
            <Tag size="sm">紧凑 sm</Tag>
            <Tag size="sm" tone="primary">
              现货 · 1 日发
            </Tag>
            <Tag size="sm" tone="danger" variant="outline">
              限量版
            </Tag>
          </div>
        </div>
      </DemoBlock>

      <DemoBlock title="可关闭交互标签">
        <div
          className="leaf-m-demo-card"
          style={{ padding: 14, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}
        >
          {closableList.length > 0 ? (
            closableList.map((label) => (
              <Tag
                key={label}
                tone="primary"
                shape="pill"
                closable
                closeAriaLabel={`移除标签 ${label}`}
                onClose={() => {
                  setClosableList((prev) => prev.filter((item) => item !== label));
                  toast.show(`已移除「${label}」`);
                }}
              >
                {label}
              </Tag>
            ))
          ) : (
            <Button size="sm" variant="secondary" onClick={() => setClosableList(DEFAULT_FILTERS)}>
              重新填充标签
            </Button>
          )}
        </div>
      </DemoBlock>
    </div>
  );
}
