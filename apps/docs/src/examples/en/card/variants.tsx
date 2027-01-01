import { Card, Flex } from '@ifhover/leaf-ui';

export function CardVariants() {
  return (
    <Flex direction="column" gap="md">
      <Card title="Default">Design files and meeting notes.</Card>
      <Card variant="muted" title="Muted">
        Design files and meeting notes.
      </Card>
    </Flex>
  );
}
