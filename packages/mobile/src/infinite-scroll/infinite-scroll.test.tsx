import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { InfiniteScroll } from './infinite-scroll';

describe('InfiniteScroll', () => {
  it('hasMore 为 false 时展示结束提示且不触发加载', () => {
    const loadMore = vi.fn();
    render(<InfiniteScroll hasMore={false} loadMore={loadMore} noMoreText="已经到底啦" />);

    expect(screen.getByText('已经到底啦')).toBeInTheDocument();
    expect(loadMore).not.toHaveBeenCalled();
  });

  it('滚动进入阈值区域触发 loadMore，并在失败后支持点击重试', async () => {
    let shouldFail = true;
    const loadMore = vi.fn(async () => {
      if (shouldFail) {
        throw new Error('network');
      }
    });

    const { container } = render(
      <div style={{ overflowY: 'auto', height: '300px' }} data-testid="scroller">
        <InfiniteScroll hasMore threshold={100} loadMore={loadMore} />
      </div>,
    );

    const scroller = screen.getByTestId('scroller');
    const sentinel = container.querySelector('.leaf-m-infinite-scroll') as HTMLElement;

    vi.spyOn(scroller, 'getBoundingClientRect').mockReturnValue({
      top: 0,
      bottom: 300,
      left: 0,
      right: 300,
      width: 300,
      height: 300,
      x: 0,
      y: 0,
      toJSON: () => {},
    });
    vi.spyOn(sentinel, 'getBoundingClientRect').mockReturnValue({
      top: 350,
      bottom: 398,
      left: 0,
      right: 300,
      width: 300,
      height: 48,
      x: 0,
      y: 350,
      toJSON: () => {},
    });

    await act(async () => {
      fireEvent.scroll(scroller);
    });

    expect(loadMore).toHaveBeenCalledTimes(1);
    await waitFor(() => {
      expect(screen.getByRole('button', { name: '加载失败，点击重试' })).toBeInTheDocument();
    });

    // 失败态下再次滚动不会自动死循环重连，只有点击重试才再次请求
    fireEvent.scroll(scroller);
    expect(loadMore).toHaveBeenCalledTimes(1);

    shouldFail = false;
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: '加载失败，点击重试' }));
    });
    expect(loadMore).toHaveBeenCalledTimes(2);
  });

  it('disabled 为 true 时暂停触底加载并暴露 data-disabled，解除后恢复响应', async () => {
    const loadMore = vi.fn(async () => {});
    const { container, rerender } = render(
      <div style={{ overflowY: 'auto', height: '300px' }} data-testid="scroller">
        <InfiniteScroll hasMore disabled threshold={100} loadMore={loadMore} />
      </div>,
    );

    const scroller = screen.getByTestId('scroller');
    const sentinel = container.querySelector('.leaf-m-infinite-scroll') as HTMLElement;

    expect(sentinel).toHaveAttribute('data-disabled', 'true');

    vi.spyOn(scroller, 'getBoundingClientRect').mockReturnValue({
      top: 0,
      bottom: 300,
      left: 0,
      right: 300,
      width: 300,
      height: 300,
      x: 0,
      y: 0,
      toJSON: () => {},
    });
    vi.spyOn(sentinel, 'getBoundingClientRect').mockReturnValue({
      top: 320,
      bottom: 368,
      left: 0,
      right: 300,
      width: 300,
      height: 48,
      x: 0,
      y: 320,
      toJSON: () => {},
    });

    await act(async () => {
      fireEvent.scroll(scroller);
    });
    expect(loadMore).not.toHaveBeenCalled();

    rerender(
      <div style={{ overflowY: 'auto', height: '300px' }} data-testid="scroller">
        <InfiniteScroll hasMore disabled={false} threshold={100} loadMore={loadMore} />
      </div>,
    );

    expect(sentinel).not.toHaveAttribute('data-disabled');
    await act(async () => {
      fireEvent.scroll(scroller);
    });
    expect(loadMore).toHaveBeenCalledTimes(1);
  });

  it('单次加载后若列表增高但哨兵仍在阈值内，下一帧自动安全补检直到超出阈值', async () => {
    vi.useFakeTimers();
    try {
      let sentinelTop = 200;
      const loadMore = vi.fn(async () => {
        if (loadMore.mock.calls.length === 1) {
          sentinelTop = 260;
        } else {
          sentinelTop = 460;
        }
      });

      const { container } = render(
        <div style={{ overflowY: 'auto', height: '300px' }} data-testid="scroller">
          <InfiniteScroll hasMore threshold={100} loadMore={loadMore} />
        </div>,
      );

      const scroller = screen.getByTestId('scroller');
      const sentinel = container.querySelector('.leaf-m-infinite-scroll') as HTMLElement;

      vi.spyOn(scroller, 'getBoundingClientRect').mockReturnValue({
        top: 0,
        bottom: 300,
        left: 0,
        right: 300,
        width: 300,
        height: 300,
        x: 0,
        y: 0,
        toJSON: () => {},
      });
      vi.spyOn(sentinel, 'getBoundingClientRect').mockImplementation(() => ({
        top: sentinelTop,
        bottom: sentinelTop + 48,
        left: 0,
        right: 300,
        width: 300,
        height: 48,
        x: 0,
        y: sentinelTop,
        toJSON: () => {},
      }));

      await act(async () => {
        fireEvent.scroll(scroller);
      });
      expect(loadMore).toHaveBeenCalledTimes(1);

      // 推进下一帧动画回调，触发自动补检第 2 页
      await act(async () => {
        vi.advanceTimersByTime(32);
      });
      expect(loadMore).toHaveBeenCalledTimes(2);

      // 哨兵已经离开阈值区域（460 - 300 > 100），再推进帧数不再触发第 3 次加载
      await act(async () => {
        vi.advanceTimersByTime(32);
      });
      expect(loadMore).toHaveBeenCalledTimes(2);
    } finally {
      vi.useRealTimers();
    }
  });
});
