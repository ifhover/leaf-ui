import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { Fragment, type ReactNode, StrictMode, useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ConfigProvider } from '../config-provider';
import { Modal } from '../modal';
import { ImagePreviewControl } from './image';
import { useImagePreview } from './provider';
import type { ImagePreviewItem } from './types';
import { ImageViewer } from './viewer';

const items = [
  { src: '/one.png', alt: 'First' },
  { src: '/two.png', alt: 'Second' },
  { src: '/three.png', alt: 'Third' },
] as const satisfies readonly ImagePreviewItem[];
function Region({ children }: { children: ReactNode }) {
  return <ConfigProvider theme={{ motion: false }}>{children}</ConfigProvider>;
}
function currentImage() {
  const image = screen
    .getByRole('dialog')
    .querySelector<HTMLImageElement>('.leaf-image-viewer__image:not([aria-hidden])');
  if (!image) throw new Error('Missing preview image');
  return image;
}
async function canvas() {
  await screen.findByRole('dialog', { name: '图片预览' });
  const image = currentImage();
  fireEvent.load(image);
  return image;
}
function button(name: string) {
  return screen.getByRole('button', { name });
}
beforeEach(() => {
  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() })),
  );
  vi.stubGlobal(
    'PointerEvent',
    class extends MouseEvent {
      pointerId: number;
      pointerType: string;
      isPrimary: boolean;
      constructor(type: string, options: PointerEventInit = {}) {
        super(type, options);
        this.pointerId = options.pointerId ?? 0;
        this.pointerType = options.pointerType ?? 'mouse';
        this.isPrimary = options.isPrimary ?? true;
      }
    },
  );
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('self-contained image preview', () => {
  it('opens directly to a picture card with a single row of thumbnails and navigation', async () => {
    render(
      <Region>
        <ImageViewer open items={items} onClose={() => {}} />
      </Region>,
    );
    await screen.findByRole('dialog');
    expect(screen.queryByRole('toolbar')).toBeNull();
    expect(screen.getByRole('status', { name: '图片' })).toBeInTheDocument();
    const strip = screen.getByRole('navigation', { name: '图片列表' });
    expect(within(strip).getAllByRole('button')).toHaveLength(items.length);
    expect(button('查看第 1 张图片: First')).toHaveAttribute('aria-current', 'true');
    expect(screen.getAllByRole('button')).toHaveLength(items.length + 3);
    expect(currentImage()).toHaveAttribute('fetchpriority', 'high');
    await canvas();
    expect(screen.queryByRole('status')).toBeNull();
  });
  it('keeps the decoded picture visible while loading and dissolves it over the new image', async () => {
    render(
      <ConfigProvider theme={{ motion: true }}>
        <ImageViewer open items={items} onClose={() => {}} />
      </ConfigProvider>,
    );
    const first = await canvas();
    const fade = { transitionProperty: 'opacity', onfinish: null as (() => void) | null };
    Object.defineProperty(first, 'getAnimations', { value: () => [fade] });
    fireEvent.click(button('下一张'));
    const second = currentImage();
    let decoded = () => {};
    second.decode = () =>
      new Promise<void>((resolve) => {
        decoded = resolve;
      });
    fireEvent.load(second);
    expect(first).toHaveAttribute('data-loaded');
    expect(first).not.toHaveAttribute('data-leaving');
    expect(first).toHaveAttribute('aria-hidden', 'true');
    expect(second).toHaveAttribute('data-pending');
    expect(screen.queryByRole('status')).toBeNull();
    await act(async () => decoded());
    expect(first).toHaveAttribute('data-leaving');
    expect(second).toHaveAttribute('data-loaded');
    expect(second).not.toHaveAttribute('data-pending');
    act(() => fade.onfinish?.());
    expect(first).not.toBeInTheDocument();
    expect(currentImage()).toBe(second);
  });
  it('ignores late decodes and swaps only when ready with motion disabled', async () => {
    render(
      <Region>
        <ImageViewer open items={items} onClose={() => {}} />
      </Region>,
    );
    const first = await canvas();
    fireEvent.click(button('下一张'));
    let decoded = () => {};
    const second = currentImage();
    second.decode = () =>
      new Promise<void>((resolve) => {
        decoded = resolve;
      });
    fireEvent.load(second);
    fireEvent.click(button('下一张'));
    const third = currentImage();
    await act(async () => decoded());
    expect(second).not.toBeInTheDocument();
    expect(first).toBeInTheDocument();
    expect(third).toHaveAttribute('data-pending');
    fireEvent.load(third);
    expect(first).not.toBeInTheDocument();
    expect(currentImage()).toBe(third);
    expect(third).toHaveAttribute('data-loaded');
  });
  it('reverses an ongoing dissolve when returning to the original', async () => {
    render(
      <ConfigProvider theme={{ motion: true }}>
        <ImageViewer open items={items} onClose={() => {}} />
      </ConfigProvider>,
    );
    const first = await canvas();
    const fade = { transitionProperty: 'opacity', onfinish: null as (() => void) | null };
    Object.defineProperty(first, 'getAnimations', { value: () => [fade] });
    fireEvent.click(button('下一张'));
    const second = await canvas();
    fireEvent.click(button('上一张'));
    expect(currentImage()).toBe(first);
    expect(first).not.toHaveAttribute('aria-hidden');
    expect(second).toBeInTheDocument();
    act(() => fade.onfinish?.());
    expect(first).not.toHaveAttribute('data-leaving');
    expect(second).not.toBeInTheDocument();
  });
  it('skips superseded requests while the current pair is dissolving', async () => {
    const pictures = [...items, { src: '/four.png', alt: 'Fourth' }];
    render(
      <ConfigProvider theme={{ motion: true }}>
        <ImageViewer open items={pictures} onClose={() => {}} />
      </ConfigProvider>,
    );
    const first = await canvas();
    const fade = { transitionProperty: 'opacity', onfinish: null as (() => void) | null };
    Object.defineProperty(first, 'getAnimations', { value: () => [fade] });
    fireEvent.click(button('下一张'));
    const second = await canvas();
    fireEvent.click(button('下一张'));
    const third = await canvas();
    expect(third).toHaveAttribute('data-pending');
    fireEvent.click(button('下一张'));
    const last = await canvas();
    expect(third).not.toBeInTheDocument();
    expect(second).toHaveAttribute('data-loaded');
    act(() => fade.onfinish?.());
    expect(currentImage()).toBe(last);
    expect(last).toHaveAttribute('data-loaded');
    expect(second).not.toBeInTheDocument();
    expect(first).not.toBeInTheDocument();
  });
  it('retains the last good picture behind a load error and lets the failed item retry', async () => {
    render(
      <Region>
        <ImageViewer open items={items} onClose={() => {}} />
      </Region>,
    );
    const first = await canvas();
    fireEvent.click(button('下一张'));
    fireEvent.error(currentImage());
    expect(first).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('图片加载失败');
    fireEvent.click(button('上一张'));
    expect(currentImage()).toBe(first);
    fireEvent.click(button('下一张'));
    expect(await canvas()).toHaveAttribute('src', '/two.png');
    expect(screen.queryByRole('alert')).toBeNull();
    expect(first).not.toBeInTheDocument();
  });
  it('wraps navigation and reports changes without repeating the initial index', async () => {
    const changed = vi.fn();
    render(
      <Region>
        <ImageViewer open items={items} index={2} onIndexChange={changed} onClose={() => {}} />
      </Region>,
    );
    expect(await canvas()).toHaveAttribute('src', '/three.png');
    fireEvent.click(button('下一张'));
    expect(await canvas()).toHaveAttribute('src', '/one.png');
    fireEvent.click(button('上一张'));
    expect(await canvas()).toHaveAttribute('src', '/three.png');
    expect(changed.mock.calls).toEqual([[0], [2]]);
  });
  it('preserves the loaded image during controlled index writeback and locale updates', async () => {
    function Gallery() {
      const [index, setIndex] = useState(0);
      return (
        <ImageViewer
          open
          items={items.map((item) => ({ ...item }))}
          index={index}
          onIndexChange={setIndex}
          onClose={() => {}}
        />
      );
    }
    const { rerender } = render(
      <StrictMode>
        <ConfigProvider theme={{ motion: false }}>
          <Gallery />
        </ConfigProvider>
      </StrictMode>,
    );
    await canvas();
    const dialog = screen.getByRole('dialog');
    fireEvent.click(button('下一张'));
    const image = await canvas();
    rerender(
      <StrictMode>
        <ConfigProvider locale="en-US" theme={{ motion: false }}>
          <Gallery />
        </ConfigProvider>
      </StrictMode>,
    );
    expect(screen.getByRole('dialog')).toBe(dialog);
    expect(currentImage()).toBe(image);
    expect(image).toHaveAttribute('data-loaded', 'true');
    expect(button('View image 2: Second')).toHaveAttribute('aria-current', 'true');
  });
  it('uses the thumbnail sources for the list and selects duplicate originals by position', async () => {
    render(
      <Region>
        <ImageViewer
          open
          items={[items[0], { ...items[0], alt: 'Copy', thumbnailSrc: '/copy-thumb.png' }]}
          onClose={() => {}}
        />
      </Region>,
    );
    await canvas();
    const copy = button('查看第 2 张图片: Copy');
    expect(copy.querySelector('img')).toHaveAttribute('src', '/copy-thumb.png');
    fireEvent.click(copy);
    expect(await canvas()).toHaveAttribute('src', '/one.png');
    expect(currentImage()).toHaveAttribute('alt', 'Copy');
    expect(copy).toHaveAttribute('aria-current', 'true');
    expect(button('查看第 1 张图片: First')).not.toHaveAttribute('aria-current');
  });
  it('warms at most two adjacent originals at low priority only after the current image loads', async () => {
    const preloads: HTMLImageElement[] = [];
    vi.stubGlobal(
      'Image',
      class extends window.Image {
        constructor() {
          super();
          preloads.push(this);
        }
      },
    );
    render(
      <Region>
        <ImageViewer open items={items} onClose={() => {}} />
      </Region>,
    );
    await screen.findByRole('dialog');
    expect(preloads).toHaveLength(0);
    await canvas();
    expect(preloads.map((image) => image.getAttribute('src')).sort()).toEqual([
      '/three.png',
      '/two.png',
    ]);
    expect(preloads.every((image) => image.fetchPriority === 'low')).toBe(true);
  });
  it('syncs the selected thumbnail with external index and source changes', async () => {
    const props = { open: true, onClose: () => {} };
    const { rerender } = render(
      <Region>
        <ImageViewer {...props} items={items} />
      </Region>,
    );
    await canvas();
    fireEvent.click(screen.getByRole('button', { name: '查看第 3 张图片: Third' }));
    const image = await canvas();
    rerender(
      <Region>
        <ImageViewer
          {...props}
          index={1}
          items={[items[2], { src: '/updated.png', alt: 'Updated' }]}
        />
      </Region>,
    );
    expect(await canvas()).toHaveAttribute('src', '/updated.png');
    expect(screen.getByRole('button', { name: '查看第 2 张图片: Updated' })).toHaveAttribute(
      'aria-current',
      'true',
    );
    expect(image.isConnected).toBe(false);
  });
  it('switches only on a deliberate horizontal touch swipe and ignores cancellation', async () => {
    const closed = vi.fn();
    render(
      <Region>
        <ImageViewer open items={items} onClose={closed} />
      </Region>,
    );
    const image = await canvas();
    const touch = { pointerType: 'touch', pointerId: 1, clientX: 180, clientY: 100 };
    fireEvent.pointerDown(image, touch);
    fireEvent.pointerCancel(image, touch);
    fireEvent.pointerUp(image, { ...touch, clientX: 20 });
    fireEvent.pointerDown(image, touch);
    fireEvent.pointerUp(image, { ...touch, clientX: 90, clientY: 250 });
    fireEvent.pointerDown(image, touch);
    fireEvent.pointerUp(image, { ...touch, clientX: 160 });
    expect(currentImage()).toBe(image);
    fireEvent.pointerDown(image, touch);
    fireEvent.pointerUp(image, { ...touch, clientX: 60 });
    expect(await canvas()).toHaveAttribute('src', '/two.png');
    expect(closed).not.toHaveBeenCalled();
  });
  it('moves the current thumbnail and focus together in RTL reading order', async () => {
    render(
      <ConfigProvider direction="rtl" theme={{ motion: false }}>
        <ImageViewer open items={items} onClose={() => {}} />
      </ConfigProvider>,
    );
    await canvas();
    const first = button('查看第 1 张图片: First');
    first.focus();
    fireEvent.keyDown(first, { key: 'ArrowLeft' });
    const second = button('查看第 2 张图片: Second');
    expect(second).toHaveFocus();
    expect(currentImage()).toHaveAttribute('src', '/two.png');
    fireEvent.keyDown(second, { key: 'ArrowRight' });
    expect(first).toHaveFocus();
  });
  it('renders only a bounded thumbnail window for a large gallery', async () => {
    const many = Array.from({ length: 10000 }, (_, index) => ({ src: `/${index}.png` }));
    render(
      <Region>
        <ImageViewer open index={5000} items={many} onClose={() => {}} />
      </Region>,
    );
    await screen.findByRole('dialog');
    expect(screen.getByRole('navigation').querySelectorAll('img').length).toBeLessThanOrEqual(11);
    expect(screen.getByRole('dialog').querySelectorAll('.leaf-image-viewer__image')).toHaveLength(
      1,
    );
    expect(screen.getByRole('dialog')).toHaveAccessibleDescription('第 5001 张，共 10000 张');
    const selected = screen.getByRole('button', { name: '查看第 5001 张图片' });
    selected.focus();
    for (let index = 0; index < 8; index++)
      fireEvent.keyDown(document.activeElement ?? selected, { key: 'ArrowRight' });
    expect(screen.getByRole('button', { name: '查看第 5009 张图片' })).toHaveFocus();
  });
  it('keeps looping navigation when thumbnails are hidden and closes with Escape', async () => {
    const closed = vi.fn();
    render(
      <Region>
        <ImageViewer open items={items} thumbnails={false} onClose={closed} />
      </Region>,
    );
    await canvas();
    expect(screen.queryByRole('navigation')).toBeNull();
    const previous = button('上一张');
    const next = button('下一张');
    fireEvent.click(previous);
    expect(await canvas()).toHaveAttribute('src', '/three.png');
    fireEvent.click(next);
    expect(await canvas()).toHaveAttribute('src', '/one.png');
    fireEvent.click(next);
    expect(await canvas()).toHaveAttribute('src', '/two.png');
    expect(closed).not.toHaveBeenCalled();
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
    expect(closed).toHaveBeenCalledOnce();
  });
  it('keeps the closing surface mounted through the final fade and completes once', async () => {
    const closed = vi.fn();
    render(
      <ConfigProvider theme={{ motion: true }}>
        <ImageViewer open items={items} onClose={closed} />
      </ConfigProvider>,
    );
    await canvas();
    const dialog = screen.getByRole('dialog');
    fireEvent.click(screen.getByRole('button', { name: '关闭预览' }));
    expect(dialog).toHaveAttribute('data-state', 'closing');
    expect(closed).not.toHaveBeenCalled();
    fireEvent.transitionEnd(dialog, { propertyName: 'opacity' });
    await waitFor(() => expect(closed).toHaveBeenCalledOnce());
    expect(screen.queryByRole('dialog')).toBeNull();
  });
  it('shows only a close button for a single image and dismisses only on the backdrop', async () => {
    render(
      <Region>
        <ImageViewer open items={[items[0]]} onClose={() => {}} />
      </Region>,
    );
    const image = await canvas();
    expect(screen.queryByRole('navigation')).toBeNull();
    expect(screen.getAllByRole('button')).toHaveLength(1);
    expect(button('关闭预览')).toBeInTheDocument();
    fireEvent.click(image);
    const dialog = screen.getByRole('dialog');
    fireEvent.click(dialog);
    expect(dialog).not.toBeInTheDocument();
  });
  it('cancels downloads on navigation, hides exclusions and offers an original link on failure', async () => {
    const fetcher = vi.fn((_url: string, _options: RequestInit) => new Promise<Response>(() => {}));
    vi.stubGlobal('fetch', fetcher);
    render(
      <Region>
        <ImageViewer
          open
          downloadable
          items={[items[0], { ...items[1], download: false }, items[2]]}
          onClose={() => {}}
        />
      </Region>,
    );
    await canvas();
    fireEvent.click(button('下载图片'));
    const signal = fetcher.mock.calls[0]?.[1].signal;
    fireEvent.click(button('下一张'));
    expect(signal?.aborted).toBe(true);
    expect(screen.queryByRole('button', { name: '下载图片' })).toBeNull();
    fireEvent.click(button('下一张'));
    fetcher.mockRejectedValueOnce(new Error('CORS'));
    fireEvent.click(button('下载图片'));
    expect(await screen.findByRole('alert')).toHaveTextContent('下载失败');
    expect(screen.getByRole('link', { name: '打开原图' })).toHaveAttribute('href', '/three.png');
  });
  it('shows loading failures without losing navigation', async () => {
    render(
      <Region>
        <ImageViewer open items={items} onClose={() => {}} />
      </Region>,
    );
    await screen.findByRole('dialog');
    fireEvent.error(currentImage());
    expect(screen.getByRole('alert')).toHaveTextContent('图片加载失败');
    fireEvent.click(button('下一张'));
    expect(await canvas()).toHaveAttribute('src', '/two.png');
    expect(screen.queryByRole('alert')).toBeNull();
  });
  it('replaces identical-image sessions and releases body locks on StrictMode unmount', async () => {
    const closed = vi.fn();
    const props = { open: true, items, onClose: closed };
    const { rerender, unmount } = render(
      <StrictMode>
        <Region>
          <ImageViewer {...props} session={Symbol()} />
        </Region>
      </StrictMode>,
    );
    const image = await canvas();
    rerender(
      <StrictMode>
        <Region>
          <ImageViewer {...props} session={Symbol()} />
        </Region>
      </StrictMode>,
    );
    expect(await canvas()).not.toBe(image);
    expect(screen.getAllByRole('dialog')).toHaveLength(1);
    unmount();
    expect(document.documentElement.style.overflow).not.toBe('hidden');
    expect(closed).not.toHaveBeenCalled();
  });
  it('connects the actual service to navigation, external close and focus return', async () => {
    const changed = vi.fn();
    const closed = vi.fn();
    let close = () => {};
    function Caller() {
      const { preview } = useImagePreview();
      return (
        <button
          type="button"
          onClick={() => {
            close = preview(items, { onIndexChange: changed, onClose: closed });
          }}
        >
          Open gallery
        </button>
      );
    }
    render(
      <Region>
        <Caller />
      </Region>,
    );
    const opener = screen.getByRole('button', { name: 'Open gallery' });
    opener.focus();
    fireEvent.click(opener);
    await canvas();
    fireEvent.click(button('下一张'));
    expect(await canvas()).toHaveAttribute('src', '/two.png');
    expect(changed).toHaveBeenCalledExactlyOnceWith(1);
    act(close);
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(closed).toHaveBeenCalledOnce();
    expect(opener).toHaveFocus();
  });
  it('returns focus after unmount and does not repeat external close callbacks', async () => {
    const closed = vi.fn();
    const { rerender } = render(
      <Region>
        <Fragment key="fixture">
          <button type="button">Opener</button>
          {null}
        </Fragment>
      </Region>,
    );
    const opener = screen.getByRole('button', { name: 'Opener' });
    opener.focus();
    rerender(
      <Region>
        <Fragment key="fixture">
          <button type="button">Opener</button>
          <ImagePreviewControl open items={items} returnFocus={opener} onClose={closed} />
        </Fragment>
      </Region>,
    );
    await canvas();
    rerender(
      <Region>
        <Fragment key="fixture">
          <button type="button">Opener</button>
          {null}
        </Fragment>
      </Region>,
    );
    await waitFor(() => expect(opener).toHaveFocus());
    expect(document.documentElement.style.overflow).not.toBe('hidden');
    expect(closed).not.toHaveBeenCalled();
  });
  it('stacks the preview viewer above an already-open modal without token overrides', async () => {
    function Example() {
      const { preview } = useImagePreview();
      return (
        <Modal open title="Order snapshot">
          <button type="button" onClick={() => preview([items[0]])}>
            Preview photo
          </button>
        </Modal>
      );
    }
    render(
      <Region>
        <Example />
      </Region>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Preview photo' }));
    const viewer = await screen.findByRole('dialog', { name: '图片预览' });
    expect(viewer.style.zIndex).toBe('calc(var(--leaf-z-index-modal, 1100) + 2)');
  });
});
