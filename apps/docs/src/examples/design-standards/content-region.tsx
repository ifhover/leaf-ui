import { Button, Card, CardTitle, Flex } from '@ifhover/leaf-ui';
import { useState } from 'react';

export function ContentRegion() {
  const [saved, setSaved] = useState(false);
  return (
    <Flex direction="column" gap="lg">
      <CardTitle level={2} size="lg" description="集中维护项目说明与交付资料。">
        项目资料
      </CardTitle>
      <Card title="发布说明">
        <Flex direction="column" gap="md">
          <span>本次更新包含组件用法与接入说明。</span>
          <Flex align="center" justify="space-between" gap="sm" wrap>
            <span role="status" style={{ color: 'var(--leaf-color-text-muted)' }}>
              {saved ? '已保存' : '更改尚未保存'}
            </span>
            <Button variant="solid" onClick={() => setSaved(true)}>
              保存更改
            </Button>
          </Flex>
        </Flex>
      </Card>
    </Flex>
  );
}
