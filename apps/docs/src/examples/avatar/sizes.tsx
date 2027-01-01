import { Avatar, AvatarGroup, Flex } from '@ifhover/leaf-ui';
import { withBase } from '@rspress/core/runtime';

const sizes = [
  { value: 'sm', label: '小' },
  { value: 'md', label: '中' },
  { value: 'lg', label: '大' },
] as const;

export function AvatarSizes() {
  return (
    <Flex direction="column" gap="md">
      {sizes.map(({ value, label }) => (
        <Flex key={value} align="center" gap="md">
          <span style={{ minWidth: '1em', color: 'var(--leaf-color-text-muted)' }}>{label}</span>
          <AvatarGroup size={value} aria-label={`${label}号团队成员头像`}>
            <Avatar src={withBase('/media/avatar-an.webp')} alt="安然" />
            <Avatar src={withBase('/media/avatar-sakura.webp')} alt="小满" />
            <Avatar src={withBase('/media/avatar-yue.webp')} alt="小悦" />
          </AvatarGroup>
        </Flex>
      ))}
    </Flex>
  );
}
