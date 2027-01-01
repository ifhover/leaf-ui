import { Button, Tooltip } from '@ifhover/leaf-ui';
import { useState } from 'react';

export function TooltipDisabled() {
  const [disabled, setDisabled] = useState(false);

  return (
    <Tooltip content="切换提示状态" disabled={disabled}>
      <Button onClick={() => setDisabled(!disabled)}>{disabled ? '启用提示' : '禁用提示'}</Button>
    </Tooltip>
  );
}
