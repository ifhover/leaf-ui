import { Avatar, AvatarGroup, Flex } from '@ifhover/leaf-ui';
import { withBase } from '@rspress/core/runtime';

const members = [
  ['小林', 'avatar-lin'],
  ['小屿', 'artwork-coast'],
  ['小悦', 'avatar-yue'],
  ['小满', 'avatar-sakura'],
  ['小宁', 'avatar-ning'],
  ['云川', 'artwork-valley'],
  ['安然', 'avatar-an'],
  ['亦舟', 'avatar-sky'],
  ['南枝', 'artwork-botanical'],
] as const;

export function AvatarTilted() {
  const avatars = members.map(([name, photo]) => (
    <Avatar key={name} alt={name} src={withBase(`/media/${photo}.webp`)} />
  ));

  return (
    <Flex direction="column" gap={40}>
      <AvatarGroup variant="tilted" size={68} aria-label="项目成员">
        {avatars.slice(0, 4)}
      </AvatarGroup>
      <AvatarGroup variant="tilted" size={68} maxCount={3} aria-label="团队成员">
        {avatars}
      </AvatarGroup>
    </Flex>
  );
}
