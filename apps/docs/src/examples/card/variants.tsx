import { Card, Flex } from '@ifhover/leaf-ui';

export function CardVariants() {
  return (
    <Flex direction="column" gap="md">
      <Card title="默认底色">设计稿与会议记录。</Card>
      <Card variant="muted" title="浅灰底">
        设计稿与会议记录。
      </Card>
    </Flex>
  );
}
