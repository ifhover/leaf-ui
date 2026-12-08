import { ButtonGroup, ButtonGroupItem, Flex } from '@ifhover/leaf-ui';
import { useState } from 'react';

export function ButtonGroupBasic() {
  const [action, setAction] = useState('');

  return (
    <Flex direction="column" gap="sm" align="start">
      <ButtonGroup aria-label="视图操作">
        <ButtonGroupItem onClick={() => setAction('上一步')}>上一步</ButtonGroupItem>
        <ButtonGroupItem onClick={() => setAction('重置')}>重置</ButtonGroupItem>
        <ButtonGroupItem onClick={() => setAction('下一步')}>下一步</ButtonGroupItem>
      </ButtonGroup>
      {action && (
        <span role="status" style={{ color: 'var(--leaf-color-text-muted)' }}>
          已触发：{action}
        </span>
      )}
    </Flex>
  );
}
