import { Avatar } from '@ifhover/leaf-ui';
import { withBase } from '@rspress/core/runtime';

export function AvatarImage() {
  return (
    <Avatar src={withBase('/media/artwork-coast.webp')} alt="小屿">
      屿
    </Avatar>
  );
}
