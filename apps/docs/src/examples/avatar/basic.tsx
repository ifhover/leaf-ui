import { Avatar, AvatarGroup, Flex } from '@ifhover/leaf-ui';
import { withBase } from '@rspress/core/runtime';
import { BadgeCheck, Circle } from 'lucide-react';

export function AvatarBasic() {
  const avatars = [
    <Avatar
      key="lin"
      src={withBase('/media/avatar-lin.webp')}
      alt="小林，在线"
      badge={
        <Circle
          size={18}
          fill="var(--leaf-color-success)"
          color="var(--leaf-color-surface)"
          strokeWidth={3}
        />
      }
    />,
    <Avatar key="coast" src={withBase('/media/artwork-coast.webp')} alt="小屿" />,
    <Avatar key="yue" src={withBase('/media/avatar-yue.webp')} alt="小悦" />,
    <Avatar
      key="sakura"
      src={withBase('/media/avatar-sakura.webp')}
      alt="小满，已认证"
      badge={
        <BadgeCheck
          size={22}
          fill="var(--leaf-color-primary)"
          color="var(--leaf-color-on-primary)"
        />
      }
    />,
  ];

  return (
    <Flex direction="column" align="center" gap="lg">
      <AvatarGroup size="lg" aria-label="团队成员">
        {avatars}
      </AvatarGroup>
      <AvatarGroup variant="tilted" size="lg" aria-label="团队成员（交错彩框）">
        {avatars}
      </AvatarGroup>
    </Flex>
  );
}
