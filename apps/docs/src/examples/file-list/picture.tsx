import { FileList } from '@ifhover/leaf-ui';
import { withBase } from '@rspress/core/runtime';

export function FileListPicture() {
  return (
    <FileList
      listType="picture"
      items={[
        {
          uid: 'valley',
          name: '雾中山谷.webp',
          size: 51450,
          url: withBase('/media/artwork-valley.webp'),
        },
        {
          uid: 'coast',
          name: '海岸灯塔.webp',
          size: 60984,
          url: withBase('/media/artwork-coast.webp'),
        },
        {
          uid: 'botanical',
          name: '白山茶.webp',
          size: 27692,
          url: withBase('/media/artwork-botanical.webp'),
        },
      ]}
    />
  );
}
