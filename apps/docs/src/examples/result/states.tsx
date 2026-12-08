import { Button, Flex, Result } from '@ifhover/leaf-ui';
import { useState } from 'react';

export function ResultStates() {
  const [created, setCreated] = useState(false);
  const [retried, setRetried] = useState(false);

  return (
    <Flex direction="column" gap="lg">
      <Flex direction="column" gap="sm">
        <span style={{ color: 'var(--leaf-color-text-muted)' }}>空数据</span>
        <Result
          status="empty"
          title="还没有项目"
          description="创建的项目会显示在这里。"
          extra={
            <Button variant="solid" onClick={() => setCreated(true)}>
              创建项目
            </Button>
          }
        />
        {created && <span role="status">项目已创建</span>}
      </Flex>
      <Flex direction="column" gap="sm">
        <span style={{ color: 'var(--leaf-color-text-muted)' }}>成功</span>
        <Result status="success" title="项目已创建" description="现在可以开始添加项目内容。" />
      </Flex>
      <Flex direction="column" gap="sm">
        <span style={{ color: 'var(--leaf-color-text-muted)' }}>警告</span>
        <Result status="warning" title="存储空间即将用完" description="请清理不需要的内容。" />
      </Flex>
      <Flex direction="column" gap="sm">
        <span style={{ color: 'var(--leaf-color-text-muted)' }}>危险</span>
        <Result
          status="danger"
          title="发布未完成"
          description="请检查连接后重试。"
          extra={<Button onClick={() => setRetried(true)}>重试</Button>}
        />
        {retried && <span role="status">重试已完成</span>}
      </Flex>
    </Flex>
  );
}
