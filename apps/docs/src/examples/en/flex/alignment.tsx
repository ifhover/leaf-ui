import { Button, Flex } from '@ifhover/leaf-ui';

export function FlexAlignment() {
  return (
    <Flex direction="column" gap="lg">
      {(['start', 'center', 'end', 'space-between'] as const).map((justify) => (
        <Flex key={justify} direction="column" gap="sm">
          <span style={{ color: 'var(--leaf-color-text-muted)' }}>{justify}</span>
          <Flex justify={justify} gap="sm" wrap>
            <Button>One</Button>
            <Button>Two</Button>
          </Flex>
        </Flex>
      ))}
    </Flex>
  );
}
