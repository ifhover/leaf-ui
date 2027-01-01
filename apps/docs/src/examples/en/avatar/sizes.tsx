import { Avatar, AvatarGroup, Flex } from '@ifhover/leaf-ui';
import { withBase } from '@rspress/core/runtime';

const sizes = [
  { value: 'sm', label: 'Small' },
  { value: 'md', label: 'Medium' },
  { value: 'lg', label: 'Large' },
] as const;

export function AvatarSizes() {
  return (
    <Flex direction="column" gap="md">
      {sizes.map(({ value, label }) => (
        <Flex key={value} align="center" gap="md">
          <span style={{ minWidth: '4.5em', color: 'var(--leaf-color-text-muted)' }}>{label}</span>
          <AvatarGroup size={value} aria-label={`${label} team member avatars`}>
            <Avatar src={withBase('/media/avatar-an.webp')} alt="An" />
            <Avatar src={withBase('/media/avatar-sakura.webp')} alt="Xiaoman" />
            <Avatar src={withBase('/media/avatar-yue.webp')} alt="Yue" />
          </AvatarGroup>
        </Flex>
      ))}
    </Flex>
  );
}
