import { ColorPicker, Flex } from '@ifhover/leaf-ui';
import { useState } from 'react';

export function ColorPickerControlled() {
  const [color, setColor] = useState('#1e964f');

  return (
    <Flex direction="column" gap="md" align="start">
      <ColorPicker value={color} onChange={setColor} allowClear showText aria-label="可清除颜色" />
      <span role="status" style={{ color: 'var(--leaf-color-text-muted)' }}>
        当前颜色：{color || '未选择'}
      </span>
    </Flex>
  );
}
