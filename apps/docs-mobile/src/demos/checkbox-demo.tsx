import { Checkbox, CheckboxGroup, type CheckboxValue } from '@ifhover/leaf-ui-mobile';
import { useState } from 'react';
import { DemoBlock } from '../components/demo-block';

const CHAR_OPTIONS = [
  { label: '大写字母 A-Z', value: 'upper' },
  { label: '小写字母 a-z', value: 'lower' },
  { label: '数字 0-9', value: 'digit' },
];

export function CheckboxScene() {
  const [selected, setSelected] = useState<CheckboxValue[]>(['upper', 'digit']);

  const allChecked = selected.length === CHAR_OPTIONS.length;
  const indeterminate = selected.length > 0 && selected.length < CHAR_OPTIONS.length;

  return (
    <div>
      <DemoBlock title="顶部全选半选与列表勾选">
        <div
          className="leaf-m-demo-card"
          style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 12 }}
        >
          <Checkbox
            checked={allChecked}
            indeterminate={indeterminate}
            onChange={(checked) =>
              setSelected(checked ? CHAR_OPTIONS.map((item) => item.value) : [])
            }
          >
            全选生成规则
          </Checkbox>
          <div style={{ height: 1, background: 'var(--leaf-m-divider)' }} />
          <CheckboxGroup value={selected} onChange={setSelected} options={CHAR_OPTIONS} />
        </div>
      </DemoBlock>

      <DemoBlock title="圆角方形与横向排列">
        <div className="leaf-m-demo-card" style={{ padding: 14 }}>
          <CheckboxGroup
            direction="horizontal"
            shape="rounded"
            size="sm"
            defaultValue={['sms']}
            options={[
              { label: '站内信', value: 'inbox' },
              { label: '短信提醒', value: 'sms' },
              { label: '邮件通知', value: 'email' },
            ]}
          />
        </div>
      </DemoBlock>
    </div>
  );
}
