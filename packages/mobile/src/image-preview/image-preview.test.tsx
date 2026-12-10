import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ImagePreview } from './image-preview';
import { MobileImagePreviewProvider, useMobileImagePreview } from './image-preview-provider';

const SAMPLE_IMAGES = [
  'https://example.com/a.jpg',
  'https://example.com/b.jpg',
  'https://example.com/c.jpg',
];

function ImperativeHarness() {
  const preview = useMobileImagePreview();
  return (
    <button
      type="button"
      onClick={() =>
        preview.show({
          images: SAMPLE_IMAGES,
          startPosition: 1,
          closeable: true,
        })
      }
    >
      打开图片预览
    </button>
  );
}

describe('ImagePreview', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('渲染初始页码、指示器圆点，支持点击切换下一张与点击圆点直达', () => {
    const onChange = vi.fn();
    render(
      <ImagePreview open images={SAMPLE_IMAGES} startPosition={0} onChange={onChange} closeable />,
    );

    expect(screen.getByRole('dialog', { name: '图片预览' })).toBeInTheDocument();
    expect(screen.getByText('1 / 3')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '下一张' }));
    expect(onChange).toHaveBeenCalledWith(1);
    expect(screen.getByText('2 / 3')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: '查看第 3 张' }));
    expect(onChange).toHaveBeenCalledWith(2);
    expect(screen.getByText('3 / 3')).toBeInTheDocument();
  });

  it('双击放大到 maxZoom 倍并可再次双击还原，单点关闭按钮触发 onClose', () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    render(<ImagePreview open images={SAMPLE_IMAGES} maxZoom={2.5} closeable onClose={onClose} />);

    const stage = document.querySelector('.leaf-m-image-preview__stage') as HTMLElement;
    const firstImg = screen.getByRole('img', { name: '预览图片 1' });

    fireEvent.click(stage);
    vi.advanceTimersByTime(100);
    fireEvent.click(stage);

    expect(stage).toHaveAttribute('data-zoomed', 'true');
    expect(firstImg.style.transform).toContain('scale(2.5)');

    vi.advanceTimersByTime(300);
    fireEvent.click(stage);
    vi.advanceTimersByTime(100);
    fireEvent.click(stage);
    expect(stage).not.toHaveAttribute('data-zoomed');

    fireEvent.click(screen.getByRole('button', { name: '关闭预览' }));
    expect(onClose).toHaveBeenCalledWith({ index: 0, url: SAMPLE_IMAGES[0] });
  });

  it('支持 MobileImagePreviewProvider 与 useMobileImagePreview 命令式预览', () => {
    render(
      <MobileImagePreviewProvider>
        <ImperativeHarness />
      </MobileImagePreviewProvider>,
    );

    fireEvent.click(screen.getByRole('button', { name: '打开图片预览' }));
    expect(screen.getByText('2 / 3')).toBeInTheDocument();

    act(() => {
      fireEvent.click(screen.getByRole('button', { name: '关闭预览' }));
    });
    expect(screen.getByRole('dialog', { name: '图片预览' })).toHaveAttribute(
      'data-state',
      'closing',
    );
  });
});
