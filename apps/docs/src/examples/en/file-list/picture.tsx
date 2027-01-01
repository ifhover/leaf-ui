import { FileList } from '@ifhover/leaf-ui';
import { withBase } from '@rspress/core/runtime';

export function FileListPicture() {
  return (
    <FileList
      listType="picture"
      items={[
        {
          uid: 'valley',
          name: 'Misty valley.webp',
          size: 51450,
          url: withBase('/media/artwork-valley.webp'),
        },
        {
          uid: 'coast',
          name: 'Coastal light.webp',
          size: 60984,
          url: withBase('/media/artwork-coast.webp'),
        },
        {
          uid: 'botanical',
          name: 'White camellias.webp',
          size: 27692,
          url: withBase('/media/artwork-botanical.webp'),
        },
      ]}
    />
  );
}
