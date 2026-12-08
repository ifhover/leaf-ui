import { Avatar, Flex } from '@ifhover/leaf-ui';
export function AvatarFallback() {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
        gap: 16,
        alignItems: 'center',
      }}
    >
      <span style={{ color: 'var(--leaf-color-text-muted)' }}>文字回退</span>
      <Flex align="center" wrap>
        <Avatar src="data:image/png;base64,broken" alt="Alex">
          AL
        </Avatar>
      </Flex>
      <span style={{ color: 'var(--leaf-color-text-muted)' }}>默认图标</span>
      <Flex align="center" wrap>
        <Avatar alt="访客" />
      </Flex>
    </div>
  );
}
