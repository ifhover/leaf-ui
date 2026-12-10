import { Selector, type SelectorOption, type SelectorValue } from '@ifhover/leaf-ui-mobile';
import { useState } from 'react';
import { DemoBlock } from '../components/demo-block';

const planOptions: SelectorOption[] = [
  { label: '基础版', value: 'basic', description: '免费使用' },
  { label: '专业版', value: 'pro', description: '¥29 / 月' },
  { label: '团队版', value: 'team', description: '¥99 / 月' },
  { label: '企业定制', value: 'enterprise', disabled: true },
];

const tagOptions: SelectorOption[] = [
  { label: '上午配送', value: 'am' },
  { label: '周末送达', value: 'weekend' },
  { label: '无接触放门口', value: 'door' },
  { label: '需要发票', value: 'invoice' },
  { label: '加急处理', value: 'urgent' },
];

export function SelectorScene() {
  const [plan, setPlan] = useState<SelectorValue[]>(['pro']);
  const [tags, setTags] = useState<SelectorValue[]>(['weekend', 'door']);

  return (
    <div>
      <DemoBlock title="单选（网格卡片）">
        <div className="leaf-m-demo-card" style={{ padding: 14 }}>
          <Selector options={planOptions} columns={2} value={plan} onChange={setPlan} />
        </div>
      </DemoBlock>

      <DemoBlock title="多选（流式胶囊标签）">
        <div className="leaf-m-demo-card" style={{ padding: 14 }}>
          <Selector
            multiple
            columns={0}
            shape="pill"
            options={tagOptions}
            value={tags}
            onChange={setTags}
          />
        </div>
        <div className="leaf-m-demo-result">当前标签：{tags.join('、') || '未选择'}</div>
      </DemoBlock>
    </div>
  );
}
