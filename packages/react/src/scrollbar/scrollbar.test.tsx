import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { createRef, StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ConfigProvider } from '../config-provider';
import { Scrollbar, ScrollbarControl } from './scrollbar';

let width = 300;
let height = 160;
let scrollWidth = 900;
let scrollHeight = 800;
const callbacks: ResizeObserverCallback[] = [];
const disconnect = vi.fn();

beforeEach(() => {
  width = 300;
  height = 160;
  scrollWidth = 900;
  scrollHeight = 800;
  callbacks.length = 0;
  disconnect.mockClear();
  for (const [property, value] of Object.entries({
    clientWidth: () => width,
    clientHeight: () => height,
    scrollWidth: () => scrollWidth,
    scrollHeight: () => scrollHeight,
  }))
    vi.spyOn(HTMLElement.prototype, property as 'clientWidth', 'get').mockImplementation(value);
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(callback: ResizeObserverCallback) {
        callbacks.push(callback);
      }
      observe() {}
      disconnect = disconnect;
    },
  );
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('Scrollbar', () => {
  it('keeps persistent tracks visible without overflow and lets hidden override them', () => {
    scrollHeight = height;
    scrollWidth = width;
    const { rerender } = render(
      <Scrollbar persistent orientation="vertical" height={160}>
        Short
      </Scrollbar>,
    );
    const root = screen.getByRole('region').parentElement;
    expect(root).toHaveAttribute('data-persistent');
    expect(root).toHaveAttribute('data-orientation', 'vertical');
    expect(screen.getByRole('scrollbar')).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByRole('scrollbar')).toHaveAttribute('tabindex', '-1');
    rerender(
      <Scrollbar persistent scrollbar="hidden">
        Short
      </Scrollbar>,
    );
    expect(root).not.toHaveAttribute('data-persistent');
    expect(screen.queryByRole('scrollbar')).toBeNull();
  });
  it('keeps composite scrollbars independent from public Scrollbar defaults', () => {
    render(
      <ConfigProvider components={{ Scrollbar: { scrollbar: 'hidden', height: 12, size: 'sm' } }}>
        <Scrollbar aria-label="Public viewport">Public</Scrollbar>
        <ScrollbarControl aria-label="Internal viewport">Internal</ScrollbarControl>
      </ConfigProvider>,
    );
    const publicRoot = screen.getByRole('region', { name: 'Public viewport' }).parentElement;
    const internalRoot = screen.getByRole('region', { name: 'Internal viewport' }).parentElement;
    expect(publicRoot).toHaveAttribute('data-scrollbar', 'hidden');
    expect(publicRoot).toHaveStyle({ height: '12px' });
    expect(publicRoot).toHaveClass('leaf-scrollbar--sm');
    expect(internalRoot).toHaveAttribute('data-scrollbar', 'auto');
    expect(internalRoot?.style.height).toBe('');
    expect(internalRoot).not.toHaveClass('leaf-scrollbar--sm');
    expect(internalRoot?.querySelectorAll('[role="scrollbar"]')).toHaveLength(2);
  });
  it('uses a narrower track inset for the small size', () => {
    render(
      <ConfigProvider locale="en-US">
        <Scrollbar aria-label="Dense" height={160} size="sm">
          Items
        </Scrollbar>
      </ConfigProvider>,
    );
    const root = screen.getByRole('region', { name: 'Dense' }).parentElement;
    expect(root).toHaveClass('leaf-scrollbar--sm');
    // Both axes overflow: the vertical track starts 2px in and ends before the 8px cross track.
    expect(screen.getByRole('scrollbar', { name: 'Vertical scrollbar' }).parentElement).toHaveStyle(
      { top: '2px', bottom: '8px' },
    );
    expect(
      screen.getByRole('scrollbar', { name: 'Horizontal scrollbar' }).parentElement,
    ).toHaveStyle({ left: '2px', right: '8px' });
  });
  it('forwards viewport refs, names and scroll events while preserving native wheel behavior', () => {
    const ref = createRef<HTMLDivElement>();
    const onScroll = vi.fn((event) => event.currentTarget);
    const wheel = vi.fn();
    render(
      <Scrollbar
        ref={ref}
        id="projects"
        aria-label="Projects"
        height={160}
        className="wrapper"
        viewportClassName="viewport"
        onScroll={onScroll}
        onWheel={wheel}
      >
        Items
      </Scrollbar>,
    );
    expect(ref.current).toBe(screen.getByRole('region', { name: 'Projects' }));
    expect(ref.current).toHaveClass('leaf-scrollbar__viewport', 'viewport');
    expect(ref.current).toHaveStyle({ height: '100%' });
    expect(ref.current?.parentElement).toHaveClass('wrapper');
    expect(fireEvent.wheel(ref.current as HTMLDivElement, { deltaY: 100, cancelable: true })).toBe(
      true,
    );
    expect(wheel).toHaveBeenCalledOnce();
    fireEvent.scroll(ref.current as HTMLDivElement);
    expect(onScroll.mock.results[0]?.value).toBe(ref.current);
    expect(ref.current?.parentElement).toHaveAttribute('data-scrolling');
    expect(screen.getAllByRole('scrollbar')).toHaveLength(2);
    expect(screen.getAllByRole('scrollbar')[0]).toHaveAttribute('aria-controls', 'projects');
  });

  it('ends mouse scroll feedback on exit while momentum still updates the thumb', async () => {
    const onPointerLeave = vi.fn();
    const onScroll = vi.fn();
    render(
      <Scrollbar orientation="vertical" onPointerLeave={onPointerLeave} onScroll={onScroll}>
        Items
      </Scrollbar>,
    );
    const viewport = screen.getByRole('region');
    const container = viewport.parentElement;
    const bar = screen.getByRole('scrollbar');
    fireEvent.pointerEnter(viewport, { pointerType: 'mouse' });
    fireEvent.scroll(viewport);
    expect(container).toHaveAttribute('data-scrolling');
    fireEvent.pointerLeave(viewport, { pointerType: 'mouse' });
    expect(onPointerLeave).toHaveBeenCalledOnce();
    expect(container).not.toHaveAttribute('data-scrolling');

    viewport.scrollTop = 120;
    fireEvent.scroll(viewport);
    expect(container).not.toHaveAttribute('data-scrolling');
    expect(onScroll).toHaveBeenCalledTimes(2);
    await waitFor(() => expect(bar).toHaveAttribute('aria-valuenow', '120'));

    fireEvent.keyDown(bar, { key: 'ArrowDown' });
    fireEvent.scroll(viewport);
    expect(container).toHaveAttribute('data-scrolling');
    expect(viewport.scrollTop).toBe(160);
  });

  it('updates thumbs for native scrolling, keyboard commands and resize', async () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <ConfigProvider locale="en-US">
        <Scrollbar ref={ref} height={160}>
          Items
        </Scrollbar>
      </ConfigProvider>,
    );
    const vertical = screen.getByRole('scrollbar', { name: 'Vertical scrollbar' });
    expect(vertical).toHaveAttribute('aria-valuemax', '640');
    fireEvent.keyDown(vertical, { key: 'End' });
    await waitFor(() => expect(vertical).toHaveAttribute('aria-valuenow', '640'));
    expect(ref.current?.scrollTop).toBe(640);
    fireEvent.keyDown(vertical, { key: 'Home' });
    await waitFor(() => expect(vertical).toHaveAttribute('aria-valuenow', '0'));
    fireEvent.keyDown(vertical, { key: 'PageDown' });
    await waitFor(() => expect(vertical).toHaveAttribute('aria-valuenow', '160'));
    fireEvent.keyDown(vertical, { key: 'End' });
    fireEvent.keyDown(vertical, { key: 'Home' });
    fireEvent.keyDown(vertical, { key: 'PageDown' });
    expect(ref.current?.scrollTop).toBe(160);
    scrollHeight = 160;
    scrollWidth = 300;
    act(() => callbacks[0]?.([], {} as ResizeObserver));
    await waitFor(() => expect(screen.queryByRole('scrollbar')).not.toBeInTheDocument());
  });

  it('preserves RTL horizontal scrolling and honors axes, hidden bars and header offset', async () => {
    const ref = createRef<HTMLDivElement>();
    const { rerender } = render(
      <ConfigProvider locale="en-US">
        <Scrollbar ref={ref} height={160} viewportStyle={{ direction: 'rtl' }} verticalOffset={44}>
          Items
        </Scrollbar>
      </ConfigProvider>,
    );
    expect(screen.getByRole('scrollbar', { name: 'Vertical scrollbar' }).parentElement).toHaveStyle(
      { top: '48px' },
    );
    fireEvent.keyDown(screen.getByRole('scrollbar', { name: 'Horizontal scrollbar' }), {
      key: 'End',
    });
    await waitFor(() => expect(ref.current?.scrollLeft).toBe(-600));
    rerender(
      <Scrollbar ref={ref} orientation="vertical">
        Items
      </Scrollbar>,
    );
    expect(screen.getAllByRole('scrollbar')).toHaveLength(1);
    rerender(
      <Scrollbar ref={ref} scrollbar="hidden">
        Items
      </Scrollbar>,
    );
    expect(screen.queryByRole('scrollbar')).not.toBeInTheDocument();
    expect(ref.current).toHaveStyle({ overflowY: 'auto' });
  });

  it('cleans observers in StrictMode and supports SSR', () => {
    const ref = createRef<HTMLDivElement>();
    const { unmount } = render(
      <StrictMode>
        <Scrollbar ref={ref} orientation="vertical" maxHeight={160} aria-label="Items">
          Content
        </Scrollbar>
      </StrictMode>,
    );
    expect(ref.current?.parentElement).toHaveClass('leaf-scrollbar');
    expect(ref.current?.parentElement).toHaveStyle({ maxHeight: '160px' });
    expect(ref.current).toHaveStyle({ overflowX: 'hidden' });
    expect(screen.getAllByRole('scrollbar')).toHaveLength(1);
    unmount();
    expect(disconnect).toHaveBeenCalledTimes(2);
    expect(renderToString(<Scrollbar height={160}>Server content</Scrollbar>)).toContain(
      'Server content',
    );
  });
});
