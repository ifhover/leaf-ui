import { Button, Flex } from '@ifhover/leaf-ui';

export function ButtonSizes() {
  return (
    <Flex align="end" justify="center" gap="lg" wrap>
      {(['xs', 'sm', 'md'] as const).map((size) => (
        <Flex key={size} direction="column" align="center" gap="sm">
          <Button size={size}>保存</Button>
          <code>{size}</code>
        </Flex>
      ))}
    </Flex>
  );
}
