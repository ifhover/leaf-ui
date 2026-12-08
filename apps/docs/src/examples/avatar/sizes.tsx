import { Avatar, AvatarGroup, Flex } from '@ifhover/leaf-ui';
import { Fragment } from 'react';

const sizes = [
  { value: 'sm', label: '小' },
  { value: 'md', label: '中' },
  { value: 'lg', label: '大' },
] as const;

export function AvatarSizes() {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
        gap: 16,
        alignItems: 'center',
      }}
    >
      {sizes.map(({ value, label }) => (
        <Fragment key={value}>
          <span style={{ color: 'var(--leaf-color-text-muted)' }}>{label}</span>
          <Flex align="center" wrap>
            <AvatarGroup size={value} aria-label={`${label}号团队成员头像`}>
              {['Ada', 'Ben', 'Cara'].map((name) => (
                <Avatar key={name} alt={name}>
                  {name.slice(0, 1)}
                </Avatar>
              ))}
            </AvatarGroup>
          </Flex>
        </Fragment>
      ))}
    </div>
  );
}
