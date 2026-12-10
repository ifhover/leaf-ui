import { ImagePreview, useMobileImagePreview } from '@ifhover/leaf-ui-mobile';
import { withBase } from '@rspress/core/runtime';
import { useState } from 'react';
import { DemoBlock, DemoCell, DemoGroup } from '../components/demo-block';

const ARTWORK_TITLES = [
  '晨光山谷 · 现代印象派油画',
  '地中海灯塔 · 水粉丙烯画作',
  '白山茶与青瓶 · 岩彩静物画',
  '暖阳林间 · 油画风艺术人像',
];

export function ImagePreviewScene() {
  const previewApi = useMobileImagePreview();
  const [openDeclarative, setOpenDeclarative] = useState(false);
  const [startIdx, setStartIdx] = useState(0);
  const [withClose, setWithClose] = useState(false);

  const images = [
    withBase('/artworks/artwork-valley.png'),
    withBase('/artworks/artwork-coast.png'),
    withBase('/artworks/artwork-botanical.png'),
    withBase('/artworks/artwork-portrait.png'),
  ];

  const openAt = (idx: number, showClose = false) => {
    setStartIdx(idx);
    setWithClose(showClose);
    setOpenDeclarative(true);
  };

  return (
    <div>
      <DemoBlock title="点击艺术画作预览（支持左右滑动与双击放大）">
        <div
          className="leaf-m-demo-card"
          style={{
            padding: 12,
            display: 'grid',
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
            gap: 10,
          }}
        >
          {images.map((src, idx) => (
            <button
              key={src}
              type="button"
              onClick={() => openAt(idx, true)}
              style={{
                display: 'block',
                padding: 0,
                border: 0,
                borderRadius: 10,
                overflow: 'hidden',
                aspectRatio: '1 / 1',
                background: 'var(--leaf-m-surface-muted)',
                cursor: 'pointer',
              }}
            >
              <img
                src={src}
                alt={ARTWORK_TITLES[idx]}
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
              />
            </button>
          ))}
        </div>
      </DemoBlock>

      <DemoBlock title="功能配置">
        <DemoGroup>
          <DemoCell
            title="命令式预览（第 2 张起）"
            onClick={() => previewApi.show({ images, startPosition: 1 })}
          />
          <DemoCell title="显示关闭按钮" onClick={() => openAt(0, true)} />
          <DemoCell
            title="带画作说明页脚"
            onClick={() =>
              previewApi.show({
                images,
                startPosition: 0,
                closeable: true,
                renderFooter: ({ index }) => (
                  <div
                    style={{
                      textAlign: 'center',
                      marginBottom: 10,
                      fontSize: 13,
                      color: 'rgb(255 255 255 / 0.88)',
                    }}
                  >
                    {ARTWORK_TITLES[index]}
                  </div>
                ),
              })
            }
          />
        </DemoGroup>
      </DemoBlock>

      <ImagePreview
        open={openDeclarative}
        images={images}
        startPosition={startIdx}
        closeable={withClose}
        onClose={() => setOpenDeclarative(false)}
        renderFooter={({ index }) => (
          <div
            style={{
              textAlign: 'center',
              marginBottom: 10,
              fontSize: 13,
              color: 'rgb(255 255 255 / 0.88)',
            }}
          >
            {ARTWORK_TITLES[index]}
          </div>
        )}
      />
    </div>
  );
}
