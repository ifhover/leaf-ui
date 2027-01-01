import { Button, useImagePreview } from '@ifhover/leaf-ui';
import { withBase } from '@rspress/core/runtime';

const image = {
  src: withBase('/media/artwork-valley.webp'),
  alt: '雾中山谷',
  width: 512,
  height: 512,
};

export function ImageBasic() {
  const { preview } = useImagePreview();
  return <Button onClick={() => preview(image)}>预览图片</Button>;
}
