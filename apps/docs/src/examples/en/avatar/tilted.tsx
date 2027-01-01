import { Avatar, AvatarGroup, Flex } from '@ifhover/leaf-ui';
import { withBase } from '@rspress/core/runtime';

const members = [
  ['Lin', 'avatar-lin'],
  ['Isla', 'artwork-coast'],
  ['Yue', 'avatar-yue'],
  ['Xiaoman', 'avatar-sakura'],
  ['Ning', 'avatar-ning'],
  ['Yun', 'artwork-valley'],
  ['An', 'avatar-an'],
  ['Yizhou', 'avatar-sky'],
  ['Zhi', 'artwork-botanical'],
] as const;

export function AvatarTilted() {
  const avatars = members.map(([name, photo]) => (
    <Avatar key={name} alt={name} src={withBase(`/media/${photo}.webp`)} />
  ));

  return (
    <Flex direction="column" gap={40}>
      <AvatarGroup variant="tilted" size={68} aria-label="Project members">
        {avatars.slice(0, 4)}
      </AvatarGroup>
      <AvatarGroup variant="tilted" size={68} maxCount={3} aria-label="Team members">
        {avatars}
      </AvatarGroup>
    </Flex>
  );
}
