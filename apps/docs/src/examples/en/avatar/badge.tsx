import { Avatar, AvatarGroup } from '@ifhover/leaf-ui';
import { withBase } from '@rspress/core/runtime';
import { BadgeCheck, Circle } from 'lucide-react';

export function AvatarBadge() {
  return (
    <AvatarGroup size="lg" aria-label="Team members">
      <Avatar
        src={withBase('/media/avatar-lin.webp')}
        alt="Lin, online"
        badge={
          <Circle
            size={18}
            fill="var(--leaf-color-success)"
            color="var(--leaf-color-surface)"
            strokeWidth={3}
          />
        }
      />
      <Avatar
        src={withBase('/media/avatar-sakura.webp')}
        alt="Xiaoman, verified"
        badge={
          <BadgeCheck
            size={22}
            fill="var(--leaf-color-primary)"
            color="var(--leaf-color-on-primary)"
          />
        }
      />
      <Avatar src={withBase('/media/avatar-yue.webp')} alt="Yue" />
    </AvatarGroup>
  );
}
