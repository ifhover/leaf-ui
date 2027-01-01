import { Button, useImagePreview } from '@ifhover/leaf-ui';
import { withBase } from '@rspress/core/runtime';

const items = [
  { src: withBase('/media/artwork-valley.webp'), alt: 'Misty valley' },
  { src: withBase('/media/artwork-coast.webp'), alt: 'Coastal light' },
  { src: withBase('/media/artwork-botanical.webp'), alt: 'White camellias' },
].map((item) => ({ ...item, width: 512, height: 512 }));

export function ImageService() {
  const { preview } = useImagePreview();

  return (
    <Button onClick={() => preview(items, { index: 1, downloadable: true })}>
      Start with the second image
    </Button>
  );
}
