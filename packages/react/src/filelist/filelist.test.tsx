import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StrictMode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { ConfigProvider } from '../config-provider';
import { type FileItem, FileList, type FileListProps } from './filelist';
import { fileExtension, fileKind, fileName, safeFileUrl } from './model';

const view = (items: readonly FileItem[], props: Partial<FileListProps> = {}) => (
  <StrictMode>
    <ConfigProvider locale="en-US">
      <FileList items={items} {...props} />
    </ConfigProvider>
  </StrictMode>
);

describe('FileList', () => {
  it('distinguishes common formats by extension or MIME and keeps marks stable across statuses', () => {
    const items: FileItem[] = [
      { url: '/files/REPORT.PDF?download=1' },
      {
        name: 'Report',
        type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      },
      {
        name: 'Slides',
        type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      },
      { name: 'Data.CSV' },
      { originFile: new File([], 'notes.txt') },
      { name: 'source.ts', type: 'text/plain' },
      { name: 'unknown' },
    ];
    const { container, rerender } = render(view(items));
    const marks = () =>
      Array.from(container.querySelectorAll('.leaf-file-list__icon'), (icon) =>
        icon.querySelector('.leaf-file-list__mark')?.getAttribute('data-format'),
      );
    const formats = ['pdf', 'document', 'presentation', 'sheet', 'text', 'code', undefined];
    expect(marks()).toEqual(formats);
    rerender(view(items.map((item) => ({ ...item, status: 'error' }))));
    expect(marks()).toEqual(formats);
  });

  it('falls back for failed thumbnails and retries when the same file gets a new URL', () => {
    const file = { uid: 'photo', url: '/missing.png' };
    const { container, rerender } = render(view([file], { listType: 'picture' }));
    const thumbnail = container.querySelector('img');
    expect(thumbnail).toHaveAttribute('src', '/missing.png');
    fireEvent.error(thumbnail as HTMLImageElement);
    expect(container.querySelector('img')).toBeNull();
    expect(container.querySelector('.leaf-file-list__icon svg')).not.toBeNull();
    rerender(view([{ ...file, url: '/available.png' }], { listType: 'picture' }));
    expect(container.querySelector('img')).toHaveAttribute('src', '/available.png');
    rerender(view([file], { listType: 'picture' }));
    expect(container.querySelector('img')).toHaveAttribute('src', '/missing.png');
    rerender(view([{ ...file, url: '/available.png' }]));
    expect(container.querySelector('img')).toBeNull();
  });

  it('shares the gallery with picture cards and returns focus to the preview action', async () => {
    const files = [
      { name: 'mist.webp', url: '/mist.webp' },
      { name: 'notes.pdf', url: '/notes.pdf' },
      { name: 'coast.webp', url: '/coast.webp' },
    ];
    const props = { listType: 'picture-card', downloadable: false } as const;
    const { rerender } = render(view(files, props));
    const opener = screen.getByRole('button', { name: 'Preview coast.webp' });
    await userEvent.click(opener);
    const gallery = within(await screen.findByRole('dialog', { name: 'Image preview' }));
    expect(gallery.getByRole('img', { name: 'coast.webp' })).toHaveAttribute('src', '/coast.webp');
    const list = within(gallery.getByRole('navigation', { name: 'Image list' }));
    expect(list.getAllByRole('button')).toHaveLength(2);
    expect(list.getByRole('button', { name: 'View image 2: coast.webp' })).toHaveAttribute(
      'aria-current',
      'true',
    );
    expect(gallery.queryByRole('button', { name: 'Download image' })).toBeNull();
    await userEvent.click(list.getByRole('button', { name: 'View image 1: mist.webp' }));
    rerender(view([...files].reverse(), props));
    expect(list.getByRole('button', { name: 'View image 2: mist.webp' })).toHaveAttribute(
      'aria-current',
      'true',
    );
    expect(gallery.getByRole('img', { name: 'mist.webp' })).toHaveAttribute('src', '/mist.webp');
    await userEvent.click(gallery.getByRole('button', { name: 'Close preview' }));
    await waitFor(() => expect(opener).toHaveFocus());
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it.each(['picture', 'picture-card'] as const)(
    'opens %s thumbnails through their own preview button',
    async (listType) => {
      const files = [{ url: '/first.webp' }, { url: '/last.webp' }];
      const { container, rerender } = render(view(files, { listType }));
      const thumbnail = () => {
        const image = container.querySelector('img[src="/last.webp"]');
        if (!image) throw new Error('Missing file thumbnail');
        return image;
      };
      const action = screen.getByRole('button', { name: 'Preview last.webp' });
      await userEvent.click(thumbnail());
      expect(await screen.findByRole('dialog')).toHaveAccessibleDescription('2 of 2');
      await userEvent.keyboard('{Escape}');
      await waitFor(() => expect(action).toHaveFocus());
      const onPreview = vi.fn();
      rerender(view(files, { listType, onPreview }));
      await userEvent.click(thumbnail());
      expect(onPreview).toHaveBeenCalledExactlyOnceWith(files[1]);
      for (const props of [
        { disabled: true },
        { previewable: false },
        { renderActions: () => null },
      ]) {
        rerender(view(files, { listType, onPreview, ...props }));
        await userEvent.click(thumbnail());
      }
      expect(onPreview).toHaveBeenCalledOnce();
      expect(screen.queryByRole('dialog')).toBeNull();
    },
  );

  it('distinguishes files sharing a URL and closes when the previewed entry is removed', async () => {
    const files = [
      { name: 'first.jpg', url: '/same.jpg' },
      { name: 'second.jpg', url: '/same.jpg' },
    ];
    const { rerender } = render(view(files));
    await userEvent.click(screen.getByRole('button', { name: 'Preview second.jpg' }));
    expect(await screen.findByRole('dialog')).toHaveAccessibleDescription('2 of 2');
    rerender(view(files.slice(0, 1)));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    rerender(view(files));
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('waits for removal, prevents duplicate requests, and lets the affected row retry after rejection', async () => {
    let reject: (reason: Error) => void = () => {};
    const onRemove = vi.fn(
      () =>
        new Promise<boolean>((_, fail) => {
          reject = fail;
        }),
    );
    const files = [
      { uid: 'one', name: 'one.pdf' },
      { uid: 'two', name: 'two.pdf' },
    ];
    render(view(files, { removable: true, onRemove }));
    const remove = screen.getByRole('button', { name: 'Remove one.pdf' });
    fireEvent.click(remove);
    fireEvent.click(remove);
    expect(onRemove).toHaveBeenCalledOnce();
    expect(remove).toBeDisabled();
    expect(remove.closest('li')).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByRole('button', { name: 'Remove two.pdf' })).toBeEnabled();
    await act(async () => reject(new Error('Please try again.')));
    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent('Please try again.');
    expect(alert.closest('li')).toHaveTextContent('one.pdf');
    expect(
      within(screen.getAllByRole('listitem')[1] as HTMLElement).queryByRole('alert'),
    ).toBeNull();
    expect(remove).toBeEnabled();
    onRemove.mockImplementationOnce(async () => false);
    await userEvent.click(remove);
    await waitFor(() => expect(remove).toBeEnabled());
    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.getByText('one.pdf')).toBeInTheDocument();
  });

  it('keeps a file row and its feedback when the preceding file is removed', async () => {
    const files = [{ url: '/first.pdf' }, { url: '/second.pdf' }];
    const props = {
      removable: true,
      onRemove: async () => {
        throw new Error('Not removed.');
      },
    };
    const { rerender } = render(view(files, props));
    await userEvent.click(screen.getByRole('button', { name: 'Remove second.pdf' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Not removed.');
    const row = screen.getByText('second.pdf').closest('li');
    rerender(view(files.slice(1), props));
    expect(screen.getByText('second.pdf').closest('li')).toBe(row);
    expect(screen.getByRole('alert')).toHaveTextContent('Not removed.');
  });

  it('disables built-in actions and honors custom action rendering and callbacks', async () => {
    const files = [{ uid: 'photo', name: 'photo.png', url: '/photo.png' }];
    const onPreview = vi.fn(),
      onDownload = vi.fn(),
      onRemove = vi.fn();
    const { rerender } = render(
      view(files, { disabled: true, removable: true, onPreview, onRemove }),
    );
    for (const button of screen.getAllByRole('button')) expect(button).toBeDisabled();
    const download = screen.getByRole('link', { name: 'Download photo.png' });
    expect(download).toHaveAttribute('aria-disabled', 'true');
    expect(download).not.toHaveAttribute('href');
    await userEvent.click(screen.getByRole('button', { name: 'Preview photo.png' }));
    expect(onPreview).not.toHaveBeenCalled();
    rerender(view(files, { onPreview, onDownload }));
    await userEvent.click(screen.getByRole('button', { name: 'Preview photo.png' }));
    await userEvent.click(screen.getByRole('button', { name: 'Download photo.png' }));
    expect(onPreview).toHaveBeenCalledWith(files[0]);
    expect(onDownload).toHaveBeenCalledWith(files[0]);
    expect(screen.queryByRole('dialog')).toBeNull();
    rerender(view(files, { renderActions: () => null }));
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.queryByRole('link')).toBeNull();
  });

  it('exposes a bounded progress value and displays upload errors beside their file', () => {
    const files = [
      { uid: 'upload', name: 'video.mp4', status: 'uploading' as const, percent: -20 },
      {
        uid: 'error',
        name: 'archive.zip',
        status: 'error' as const,
        error: 'Connection interrupted.',
      },
    ];
    const { rerender } = render(view(files));
    expect(screen.getByRole('progressbar', { name: 'Upload progress video.mp4' })).toHaveAttribute(
      'aria-valuenow',
      '0',
    );
    expect(screen.getByText('Connection interrupted.').closest('li')).toHaveTextContent(
      'archive.zip',
    );
    for (const [percent, value] of [
      [120, '100'],
      [Number.NaN, '0'],
      [42.4, '42'],
    ] as const) {
      rerender(view([{ ...files[0], percent }]));
      expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', value);
    }
  });

  it('eases sparse reports in the row while exposing the actual progress immediately', () => {
    vi.useFakeTimers();
    try {
      const row = (percent: number) =>
        view([{ uid: 'upload', name: 'video.mp4', status: 'uploading', percent }]);
      const { rerender, unmount } = render(row(0));
      const progress = screen.getByRole('progressbar');
      const advance = (ms: number) => act(() => void vi.advanceTimersByTime(ms));
      advance(1000);
      rerender(row(20));
      expect(progress).toHaveAttribute('aria-valuenow', '20');
      expect(screen.getByText('Uploading 0%')).toBeInTheDocument();
      advance(500);
      expect(screen.getByText(/^Uploading [5-9]%$/)).toBeInTheDocument();
      advance(500);
      expect(screen.getByText(/^Uploading 1[5-9]%$/)).toBeInTheDocument();
      rerender(row(40));
      advance(500);
      expect(screen.getByText(/^Uploading 2[5-9]%$/)).toBeInTheDocument();
      advance(1000);
      expect(screen.getByText('Uploading 40%')).toBeInTheDocument();
      rerender(row(0));
      expect(screen.getByText('Uploading 0%')).toBeInTheDocument();
      unmount();
    } finally {
      vi.useRealTimers();
    }
  });

  it('finishes or holds the particle fill during exit and cancels a pending fade on retry', () => {
    const file = { uid: 'upload', name: 'video.mp4' };
    const uploading = { ...file, status: 'uploading' as const, percent: 50 };
    const { container, rerender } = render(view([{ ...file, status: 'done' }]));
    expect(container.querySelector('.leaf-file-list__progress')).toBeNull();

    rerender(view([uploading]));
    const layer = screen.getByRole('progressbar');
    layer.style.transitionDuration = '320ms';
    const fill = layer.querySelector('.leaf-file-list__fill');
    rerender(view([{ ...file, status: 'error', error: 'Connection lost.' }]));
    expect(screen.queryByRole('progressbar')).toBeNull();
    const reason = screen.getByText('Connection lost.');
    expect(reason.closest('.leaf-file-list__status')).toHaveAttribute('data-status', 'error');
    expect(container.querySelector('.leaf-file-list__error')).toBeNull();
    expect(fill).toHaveStyle({ width: '50%' });
    expect(layer).toHaveAttribute('aria-hidden', 'true');

    rerender(view([{ ...uploading, percent: 0 }]));
    fireEvent.transitionEnd(layer, { propertyName: 'opacity' });
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0');
    rerender(view([{ ...file, status: 'done' }]));
    expect(screen.queryByRole('progressbar')).toBeNull();
    expect(layer.closest('li')).not.toHaveAttribute('aria-busy');
    expect(fill).toHaveStyle({ width: '100%' });
    fireEvent.transitionEnd(layer, { propertyName: 'opacity' });
    expect(layer).not.toBeInTheDocument();
  });

  it('allows safe inline data and blob URLs while blocking executable schemes and scripted SVGs', () => {
    const cleanSvg = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><rect width="16" height="16" fill="#ccc"/></svg>',
    )}`;
    const scriptedSvg = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"/>',
    )}`;
    expect(safeFileUrl(cleanSvg)).toBe(cleanSvg);
    expect(safeFileUrl('data:text/plain;charset=utf-8,hello')).toBe(
      'data:text/plain;charset=utf-8,hello',
    );
    expect(safeFileUrl('blob:https://example.com/123')).toBe('blob:https://example.com/123');
    expect(safeFileUrl('javascript:alert(1)')).toBeUndefined();
    expect(safeFileUrl('vbscript:msgbox(1)')).toBeUndefined();
    expect(safeFileUrl('data:text/html,<script>alert(1)</script>')).toBeUndefined();
    expect(safeFileUrl(scriptedSvg)).toBeUndefined();
    expect(fileName({ url: 'data:text/plain;charset=utf-8,hello' })).toBe('File');
    expect(fileExtension({ name: '.gitignore' })).toBe('');
    expect(fileKind({ name: 'export', type: 'application/pdf' })).toBe('document');

    const { container } = render(
      view(
        [
          { uid: 'clean', name: 'clean.svg', url: cleanSvg },
          { uid: 'unsafe', name: 'unsafe.svg', url: scriptedSvg },
          { uid: 'remote', name: 'remote.pdf', url: 'https://example.com/remote.pdf' },
        ],
        { listType: 'picture-card' },
      ),
    );
    const items = container.querySelectorAll('.leaf-file-list__item');
    expect(items[0]?.querySelector('img')).toHaveAttribute('src', cleanSvg);
    expect(items[0]?.querySelector('.leaf-file-list__glyph')).toBeNull();
    expect(items[1]?.querySelector('img')).toBeNull();
    expect(items[1]?.querySelector('.leaf-file-list__extension')).toHaveTextContent('SVG');
    expect(screen.getByRole('link', { name: 'Download clean.svg' })).not.toHaveAttribute('target');
    expect(screen.getByRole('link', { name: 'Download remote.pdf' })).toHaveAttribute(
      'target',
      '_blank',
    );
  });
});
