import { Avatar, AvatarGroup } from '@ifhover/leaf-ui';
import { withBase } from '@rspress/core/runtime';

export function ExtensionDemo() {
  return (
    <AvatarGroup maxCount={3} aria-label="Team members">
      <Avatar src={withBase('/media/avatar-lin.webp')} alt="Lin" />
      <Avatar src={withBase('/media/avatar-yue.webp')} alt="Yue" />
      <Avatar src={withBase('/media/avatar-an.webp')} alt="An" />
      <Avatar src={withBase('/media/artwork-coast.webp')} alt="Isla" />
      <Avatar src={withBase('/media/avatar-sky.webp')} alt="Yizhou" />
    </AvatarGroup>
  );
}
