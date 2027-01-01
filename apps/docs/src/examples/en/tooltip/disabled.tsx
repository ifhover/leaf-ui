import { Button, Tooltip } from '@ifhover/leaf-ui';
import { useState } from 'react';

export function TooltipDisabled() {
  const [disabled, setDisabled] = useState(false);

  return (
    <Tooltip content="Toggle the hint" disabled={disabled}>
      <Button onClick={() => setDisabled(!disabled)}>
        {disabled ? 'Enable tooltip' : 'Disable tooltip'}
      </Button>
    </Tooltip>
  );
}
