import { Card, Flex } from '@ifhover/leaf-ui';

export function CardVariants() {
  return (
    <Flex direction="column" gap="md">
      <Card variant="outline" title="带边框">
        设计稿与会议记录。
      </Card>
      <Card variant="muted" title="浅灰底无边框">
        设计稿与会议记录。
      </Card>
    </Flex>
  );
}
