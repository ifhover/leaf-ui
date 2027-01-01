import { Button, useImagePreview } from '@ifhover/leaf-ui';
import { withBase } from '@rspress/core/runtime';

const items = [
  { src: withBase('/media/artwork-valley.webp'), alt: '雾中山谷' },
  { src: withBase('/media/artwork-coast.webp'), alt: '海岸灯塔' },
  { src: withBase('/media/artwork-botanical.webp'), alt: '白山茶' },
].map((item) => ({ ...item, width: 512, height: 512 }));

export function ImageService() {
  const { preview } = useImagePreview();

  return (
    <Button onClick={() => preview(items, { index: 1, downloadable: true })}>
      从第二张开始预览
    </Button>
  );
}
