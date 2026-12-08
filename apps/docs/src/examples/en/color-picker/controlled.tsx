import { ColorPicker, Flex } from '@ifhover/leaf-ui';
import { useState } from 'react';

export function ColorPickerControlled() {
  const [color, setColor] = useState('#1e964f');

  return (
    <Flex direction="column" gap="md" align="start">
      <ColorPicker
        value={color}
        onChange={setColor}
        allowClear
        showText
        aria-label="Clearable color"
      />
      <span role="status" style={{ color: 'var(--leaf-color-text-muted)' }}>
        Current color: {color || 'Empty'}
      </span>
    </Flex>
  );
}
