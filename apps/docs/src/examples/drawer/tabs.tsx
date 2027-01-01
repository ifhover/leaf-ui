import { Button, Drawer } from '@ifhover/leaf-ui';
import { useState } from 'react';

export function DrawerTabs() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setOpen(true)}>查看服务详情</Button>
      <Drawer
        open={open}
        title="API 网关"
        onClose={() => setOpen(false)}
        tabs={{
          items: [
            {
              key: 'overview',
              label: '概览',
              children: (
                <dl
                  style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: 12, margin: 0 }}
                >
                  <dt>区域</dt>
                  <dd style={{ margin: 0 }}>cn-east-1</dd>
                  <dt>版本</dt>
                  <dd style={{ margin: 0 }}>v2.4.0</dd>
                  <dt>负责人</dt>
                  <dd style={{ margin: 0 }}>基础平台组</dd>
                </dl>
              ),
            },
            {
              key: 'changelog',
              label: '变更记录',
              children: <p>最近一次发布启用了连接池自动缩容。</p>,
            },
          ],
        }}
      />
    </>
  );
}
