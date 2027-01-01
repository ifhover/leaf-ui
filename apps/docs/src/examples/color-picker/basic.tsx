import { ColorPicker, Flex } from '@ifhover/leaf-ui';

export function ColorPickerBasic() {
  return (
    <Flex align="center" gap="md" wrap>
      <ColorPicker aria-label="品牌颜色" />
      <ColorPicker variant="muted" aria-label="辅助颜色" />
    </Flex>
  );
}
