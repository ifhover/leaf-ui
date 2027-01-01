import { Avatar, AvatarGroup } from '@ifhover/leaf-ui';
import { withBase } from '@rspress/core/runtime';

export function ExtensionDemo() {
  return (
    <AvatarGroup maxCount={3} aria-label="团队成员">
      <Avatar src={withBase('/media/avatar-lin.webp')} alt="小林" />
      <Avatar src={withBase('/media/avatar-yue.webp')} alt="小悦" />
      <Avatar src={withBase('/media/avatar-an.webp')} alt="安然" />
      <Avatar src={withBase('/media/artwork-coast.webp')} alt="小屿" />
      <Avatar src={withBase('/media/avatar-sky.webp')} alt="亦舟" />
    </AvatarGroup>
  );
}
