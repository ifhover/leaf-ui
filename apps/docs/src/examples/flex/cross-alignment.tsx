import { Button, Card, Flex } from '@ifhover/leaf-ui';

export function FlexCrossAlignment() {
  return (
    <Flex direction="column" gap="lg">
      {(['start', 'center', 'end'] as const).map((align) => (
        <Flex key={align} direction="column" gap="sm">
          <span style={{ color: 'var(--leaf-color-text-muted)' }}>{align}</span>
          <Card size="sm">
            <Flex align={align} gap="sm" style={{ minHeight: 80 }}>
              <Button size="xs">一</Button>
              <Button>二</Button>
            </Flex>
          </Card>
        </Flex>
      ))}
    </Flex>
  );
}
