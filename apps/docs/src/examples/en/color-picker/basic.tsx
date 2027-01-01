import { ColorPicker, Flex } from '@ifhover/leaf-ui';

export function ColorPickerBasic() {
  return (
    <Flex align="center" gap="md" wrap>
      <ColorPicker aria-label="Brand color" />
      <ColorPicker variant="muted" aria-label="Accent color" />
    </Flex>
  );
}
