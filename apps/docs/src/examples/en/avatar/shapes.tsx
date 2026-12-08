import { Avatar, Flex } from '@ifhover/leaf-ui';
export function AvatarShapes() {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
        gap: 16,
        alignItems: 'center',
      }}
    >
      <span style={{ color: 'var(--leaf-color-text-muted)' }}>Circle</span>
      <Flex align="center" wrap>
        <Avatar shape="circle" alt="Leaf">
          LF
        </Avatar>
      </Flex>
      <span style={{ color: 'var(--leaf-color-text-muted)' }}>Square</span>
      <Flex align="center" wrap>
        <Avatar shape="square" alt="Leaf">
          LF
        </Avatar>
      </Flex>
    </div>
  );
}
