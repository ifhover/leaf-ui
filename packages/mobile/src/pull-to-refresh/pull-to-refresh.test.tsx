import { act, createEvent, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { PullToRefresh } from './pull-to-refresh';

function dispatchTouch(
  el: HTMLElement,
  type: 'touchstart' | 'touchmove' | 'touchend',
  clientX: number,
  clientY: number,
  cancelable = true,
) {
  const init = {
    bubbles: true,
    cancelable,
    touches: type === 'touchend' ? [] : [{ clientX, clientY } as unknown as Touch],
    changedTouches: [{ clientX, clientY } as unknown as Touch],
  };
  const event =
    type === 'touchstart'
      ? createEvent.touchStart(el, init)
      : type === 'touchmove'
        ? createEvent.touchMove(el, init)
        : createEvent.touchEnd(el, init);
  fireEvent(el, event);
  return event;
}

describe('PullToRefresh', () => {
  it('支持桌面端指针拖拽并在达到阈值松手时触发刷新与状态回位', async () => {
    vi.useFakeTimers();
    try {
      let resolveRefresh: (() => void) | undefined;
      const onRefresh = vi.fn(
        () =>
          new Promise<void>((resolve) => {
            resolveRefresh = resolve;
          }),
      );

      const { container } = render(
        <PullToRefresh threshold={56} completeDelay={400} onRefresh={onRefresh}>
          <div>列表内容</div>
        </PullToRefresh>,
      );

      const root = container.querySelector('.leaf-m-pull-to-refresh') as HTMLElement;

      // 轻微下拉 36px（damped < 56），松手不刷新
      fireEvent.pointerDown(root, { pointerId: 1, pointerType: 'mouse', clientY: 100, button: 0 });
      fireEvent.pointerMove(root, { pointerId: 1, pointerType: 'mouse', clientY: 136 });
      expect(root).toHaveAttribute('data-status', 'pulling');
      expect(screen.getByText('下拉即可刷新')).toBeInTheDocument();
      fireEvent.pointerUp(root, { pointerId: 1, pointerType: 'mouse', clientY: 136 });
      expect(onRefresh).not.toHaveBeenCalled();
      expect(root).toHaveAttribute('data-status', 'normal');

      // 充分下拉 90px（damped > 56），进入释放刷新态并触发刷新
      fireEvent.pointerDown(root, { pointerId: 2, pointerType: 'mouse', clientY: 100, button: 0 });
      fireEvent.pointerMove(root, { pointerId: 2, pointerType: 'mouse', clientY: 190 });
      expect(root).toHaveAttribute('data-status', 'canRelease');
      expect(screen.getByText('释放立即刷新')).toBeInTheDocument();

      fireEvent.pointerUp(root, { pointerId: 2, pointerType: 'mouse', clientY: 190 });
      expect(onRefresh).toHaveBeenCalledTimes(1);
      expect(root).toHaveAttribute('data-status', 'refreshing');
      expect(screen.getByText('正在刷新...')).toBeInTheDocument();

      await act(async () => {
        resolveRefresh?.();
      });

      expect(root).toHaveAttribute('data-status', 'complete');
      expect(screen.getByText('刷新成功')).toBeInTheDocument();

      act(() => {
        vi.advanceTimersByTime(450);
      });
      expect(root).toHaveAttribute('data-status', 'normal');
    } finally {
      vi.useRealTimers();
    }
  });

  it('在真实触控下滑时通过非被动 touchmove 阻止默认滚动并流畅触发刷新，上滑与横滑不拦截', async () => {
    vi.useFakeTimers();
    try {
      let resolveRefresh: (() => void) | undefined;
      const onRefresh = vi.fn(
        () =>
          new Promise<void>((resolve) => {
            resolveRefresh = resolve;
          }),
      );

      const { container } = render(
        <PullToRefresh threshold={56} completeDelay={300} onRefresh={onRefresh}>
          <div>列表内容</div>
        </PullToRefresh>,
      );

      const root = container.querySelector('.leaf-m-pull-to-refresh') as HTMLElement;

      // 向上滑动应放行默认行为，不进入下拉刷新
      dispatchTouch(root, 'touchstart', 100, 200);
      const upMove = dispatchTouch(root, 'touchmove', 100, 150);
      expect(upMove.defaultPrevented).toBe(false);
      expect(root).toHaveAttribute('data-status', 'normal');
      dispatchTouch(root, 'touchend', 100, 150);

      // 横向滑动（如切换页签）应放行默认行为，不进入下拉刷新
      dispatchTouch(root, 'touchstart', 100, 200);
      const horizontalMove = dispatchTouch(root, 'touchmove', 150, 212);
      expect(horizontalMove.defaultPrevented).toBe(false);
      expect(root).toHaveAttribute('data-status', 'normal');
      dispatchTouch(root, 'touchend', 150, 212);

      // 顶部向下触控拖拽，应阻止原生抢占并流转刷新态
      dispatchTouch(root, 'touchstart', 100, 100);
      const smallDown = dispatchTouch(root, 'touchmove', 100, 130);
      expect(smallDown.defaultPrevented).toBe(true);
      expect(root).toHaveAttribute('data-status', 'pulling');

      const largeDown = dispatchTouch(root, 'touchmove', 100, 210);
      expect(largeDown.defaultPrevented).toBe(true);
      expect(root).toHaveAttribute('data-status', 'canRelease');

      dispatchTouch(root, 'touchend', 100, 210);
      expect(onRefresh).toHaveBeenCalledTimes(1);
      expect(root).toHaveAttribute('data-status', 'refreshing');

      await act(async () => {
        resolveRefresh?.();
      });
      expect(root).toHaveAttribute('data-status', 'complete');

      act(() => {
        vi.advanceTimersByTime(350);
      });
      expect(root).toHaveAttribute('data-status', 'normal');
    } finally {
      vi.useRealTimers();
    }
  });

  it('首帧落指出现微小负向抖动时不会被误锁死，继续下滑仍可正常刷新', async () => {
    vi.useFakeTimers();
    try {
      let resolveRefresh: (() => void) | undefined;
      const onRefresh = vi.fn(
        () =>
          new Promise<void>((resolve) => {
            resolveRefresh = resolve;
          }),
      );

      const { container } = render(
        <PullToRefresh threshold={56} completeDelay={300} onRefresh={onRefresh}>
          <div>列表内容</div>
        </PullToRefresh>,
      );

      const root = container.querySelector('.leaf-m-pull-to-refresh') as HTMLElement;

      dispatchTouch(root, 'touchstart', 100, 100);
      // 模拟高刷屏落指首帧 -1.5px 微抖动（绝对值小于死区阈值 6px）
      const jitterMove = dispatchTouch(root, 'touchmove', 100, 98.5);
      expect(jitterMove.defaultPrevented).toBe(false);
      expect(root).toHaveAttribute('data-status', 'normal');

      // 紧接着同一根手指向下拖动
      const downMove = dispatchTouch(root, 'touchmove', 100, 210);
      expect(downMove.defaultPrevented).toBe(true);
      expect(root).toHaveAttribute('data-status', 'canRelease');

      dispatchTouch(root, 'touchend', 100, 210);
      expect(onRefresh).toHaveBeenCalledTimes(1);
      expect(root).toHaveAttribute('data-status', 'refreshing');

      await act(async () => {
        resolveRefresh?.();
      });
      expect(root).toHaveAttribute('data-status', 'complete');

      act(() => {
        vi.advanceTimersByTime(350);
      });
      expect(root).toHaveAttribute('data-status', 'normal');
    } finally {
      vi.useRealTimers();
    }
  });

  it('外层存在局部 overflowY=auto 滚动容器且未溢出时，不会穿透读取 window.scrollY 导致无法下拉', () => {
    const originalScrollY = window.scrollY;
    Object.defineProperty(window, 'scrollY', { value: 240, configurable: true });
    try {
      const onRefresh = vi.fn();
      const { container } = render(
        <div style={{ overflowY: 'auto', height: '500px' }}>
          <PullToRefresh threshold={56} onRefresh={onRefresh}>
            <div>短列表内容</div>
          </PullToRefresh>
        </div>,
      );

      const root = container.querySelector('.leaf-m-pull-to-refresh') as HTMLElement;
      dispatchTouch(root, 'touchstart', 100, 100);
      const downMove = dispatchTouch(root, 'touchmove', 100, 190);
      expect(downMove.defaultPrevented).toBe(true);
      expect(root).toHaveAttribute('data-status', 'canRelease');

      dispatchTouch(root, 'touchend', 100, 190);
      expect(onRefresh).toHaveBeenCalledTimes(1);
    } finally {
      Object.defineProperty(window, 'scrollY', { value: originalScrollY, configurable: true });
    }
  });

  it('顶部落指出现微小正向抖动（+2px）后紧接着向上滑动时，全程不调用 preventDefault 以保证原生滚动不被锁死', () => {
    const onRefresh = vi.fn();
    const { container } = render(
      <PullToRefresh threshold={56} onRefresh={onRefresh}>
        <div>列表内容</div>
      </PullToRefresh>,
    );

    const root = container.querySelector('.leaf-m-pull-to-refresh') as HTMLElement;

    dispatchTouch(root, 'touchstart', 100, 300);
    // 死区内微小正向按压抖动（dy = +2 < 6）绝不调用 preventDefault
    const tinyDownMove = dispatchTouch(root, 'touchmove', 100, 302);
    expect(tinyDownMove.defaultPrevented).toBe(false);
    expect(root).toHaveAttribute('data-status', 'normal');

    // 随后手指向正常上滑滚动（dy = -40）依然必须完全放行原生滚动
    const upScrollMove = dispatchTouch(root, 'touchmove', 100, 260);
    expect(upScrollMove.defaultPrevented).toBe(false);
    expect(root).toHaveAttribute('data-status', 'normal');

    dispatchTouch(root, 'touchend', 100, 260);
    expect(onRefresh).not.toHaveBeenCalled();
  });

  it('当 touchmove 已经不可取消（cancelable=false，浏览器已接管原生滚动）时不强行拉起下拉态', () => {
    const onRefresh = vi.fn();
    const { container } = render(
      <PullToRefresh threshold={56} onRefresh={onRefresh}>
        <div>列表内容</div>
      </PullToRefresh>,
    );

    const root = container.querySelector('.leaf-m-pull-to-refresh') as HTMLElement;

    dispatchTouch(root, 'touchstart', 100, 100);
    const nonCancelableMove = dispatchTouch(root, 'touchmove', 100, 190, false);
    expect(nonCancelableMove.defaultPrevented).toBe(false);
    expect(root).toHaveAttribute('data-status', 'normal');

    dispatchTouch(root, 'touchend', 100, 190);
    expect(onRefresh).not.toHaveBeenCalled();
  });
});
