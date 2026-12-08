import { Card, Flex, Scrollbar } from '@ifhover/leaf-ui';

export function ScrollbarHorizontal() {
  return (
    <Scrollbar orientation="horizontal" aria-label="Horizontal cards">
      <Flex gap="md" style={{ width: 'max-content' }}>
        {['A', 'B', 'C', 'D', 'E'].map((name) => (
          <Card key={name} title={name} style={{ width: 180, flex: 'none' }}>
            <span>Scroll horizontally</span>
          </Card>
        ))}
      </Flex>
    </Scrollbar>
  );
}
