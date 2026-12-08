import { Card, Flex, Scrollbar } from '@ifhover/leaf-ui';

export function ScrollbarHorizontal() {
  return (
    <Scrollbar orientation="horizontal" aria-label="横向卡片">
      <Flex gap="md" style={{ width: 'max-content' }}>
        {['A', 'B', 'C', 'D', 'E'].map((name) => (
          <Card key={name} title={name} style={{ width: 180, flex: 'none' }}>
            <span>横向浏览内容</span>
          </Card>
        ))}
      </Flex>
    </Scrollbar>
  );
}
