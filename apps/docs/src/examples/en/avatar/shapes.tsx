import { Avatar, Flex } from '@ifhover/leaf-ui';
import { withBase } from '@rspress/core/runtime';

export function AvatarShapes() {
  const src = withBase('/media/avatar-ning.webp');
  return (
    <Flex align="center" gap="md" wrap>
      <Avatar src={src} alt="Ning" shape="circle" />
      <Avatar src={src} alt="Ning" shape="square" />
      <Avatar src={src} alt="Ning" radius={0} />
    </Flex>
  );
}
