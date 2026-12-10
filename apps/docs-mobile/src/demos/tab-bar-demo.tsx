import { TabBar, type TabBarItem } from '@ifhover/leaf-ui-mobile';
import { Bell, Compass, Home, User } from 'lucide-react';
import { useState } from 'react';
import { DemoBlock } from '../components/demo-block';

const basicItems: TabBarItem[] = [
  { key: 'home', title: '首页', icon: <Home size={20} aria-hidden="true" /> },
  { key: 'discover', title: '发现', icon: <Compass size={20} aria-hidden="true" />, badge: true },
  { key: 'notice', title: '消息', icon: <Bell size={20} aria-hidden="true" />, badge: 8 },
  { key: 'mine', title: '我的', icon: <User size={20} aria-hidden="true" /> },
];

const overloadItems: TabBarItem[] = [
  { key: 'home', title: '首页', icon: <Home size={20} aria-hidden="true" /> },
  { key: 'notice', title: '通知', icon: <Bell size={20} aria-hidden="true" />, badge: 128 },
  { key: 'mine', title: '账户', icon: <User size={20} aria-hidden="true" />, disabled: true },
];

export function TabBarScene() {
  const [activeKey, setActiveKey] = useState('home');

  return (
    <div>
      <DemoBlock title="基础与徽标状态">
        <div className="leaf-m-demo-card">
          <TabBar
            items={basicItems}
            activeKey={activeKey}
            onChange={setActiveKey}
            safeArea={false}
          />
        </div>
        <div className="leaf-m-demo-result">当前选中导航：{activeKey}</div>
      </DemoBlock>

      <DemoBlock title="99+ 折叠与禁用项">
        <div className="leaf-m-demo-card">
          <TabBar items={overloadItems} defaultActiveKey="home" safeArea={false} />
        </div>
      </DemoBlock>
    </div>
  );
}
