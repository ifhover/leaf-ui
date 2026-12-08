import { ColorPicker, Flex } from '@ifhover/leaf-ui';
export function Capabilities({ english = false }) {
  return (
    <Flex align="center" gap="md">
      <Flex direction="column" gap="sm" align="center">
        <span>{english ? 'Solid color' : '纯色'}</span>
        <ColorPicker showText />
      </Flex>
      <Flex direction="column" gap="sm" align="center">
        <span>
          {english ? 'Gradient: select, add or remove stops' : '渐变：选择、添加或移除色标'}
        </span>
        <ColorPicker
          mode="gradient"
          showText
          defaultValue="linear-gradient(90deg, #1e964f 0%, #83cf9e 100%)"
        />
      </Flex>
    </Flex>
  );
}
