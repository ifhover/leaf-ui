import { Flex, LinkButton } from '@ifhover/leaf-ui';
import { useState } from 'react';

export function LinkButtonBasic() {
  const [count, setCount] = useState(0);

  return (
    <Flex direction="column" gap="sm" align="start">
      <Flex align="center" gap={16} wrap>
        <LinkButton href="#api">查看 API 文档</LinkButton>
        <LinkButton onClick={() => setCount((current) => current + 1)}>执行行内操作</LinkButton>
      </Flex>
      {count > 0 && (
        <span role="status" style={{ color: 'var(--leaf-color-text-muted)' }}>
          已触发 {count} 次操作
        </span>
      )}
    </Flex>
  );
}
