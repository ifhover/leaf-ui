import { TabPanel, Tabs } from '@ifhover/leaf-ui-mobile';
import { useState } from 'react';
import { DemoBlock } from '../components/demo-block';

const categoryTabs = [
  { key: 'all', title: '全部', badge: 6, children: '展示全部分类动态内容' },
  { key: 'design', title: '设计规范', children: '展示移动端设计准则更新' },
  { key: 'component', title: '组件生态', badge: true, children: '展示全新表单与交互组件' },
  { key: 'disabled', title: '敬请期待', disabled: true, children: '' },
];

const scrollTabs = Array.from({ length: 7 }, (_, idx) => ({
  key: `tab-${idx + 1}`,
  title: `分类 ${idx + 1}`,
  children: `当前选中：分类 ${idx + 1}`,
}));

export function TabsScene() {
  const [activeKey, setActiveKey] = useState('all');

  return (
    <div>
      <DemoBlock title="基础与徽标指示">
        <div className="leaf-m-demo-card">
          <Tabs activeKey={activeKey} onChange={setActiveKey}>
            {categoryTabs.map((item) => (
              <TabPanel
                key={item.key}
                itemKey={item.key}
                title={item.title}
                badge={item.badge}
                disabled={item.disabled}
              >
                <div
                  style={{ padding: '18px 16px', fontSize: 14, color: 'var(--leaf-m-text-muted)' }}
                >
                  {item.children}
                </div>
              </TabPanel>
            ))}
          </Tabs>
        </div>
      </DemoBlock>

      <DemoBlock title="多标签横向滑动">
        <div className="leaf-m-demo-card">
          <Tabs
            scrollable
            defaultActiveKey="tab-1"
            items={scrollTabs.map((item) => ({
              ...item,
              children: (
                <div
                  style={{ padding: '18px 16px', fontSize: 14, color: 'var(--leaf-m-text-muted)' }}
                >
                  {item.children}
                </div>
              ),
            }))}
          />
        </div>
      </DemoBlock>
    </div>
  );
}
