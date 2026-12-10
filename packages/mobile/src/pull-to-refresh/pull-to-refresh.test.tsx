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

      // 轻微下拉 36px（指数阻尼后 < 56），松手不刷新
      fireEvent.pointerDown(root, { pointerId: 1, pointerType: 'mouse', clientY: 100, button: 0 });
      fireEvent.pointerMove(root, { pointerId: 1, pointerType: 'mouse', clientY: 136 });
      expect(root).toHaveAttribute('data-status', 'pulling');
      expect(screen.getByText('下拉即可刷新')).toBeInTheDocument();
      fireEvent.pointerUp(root, { pointerId: 1, pointerType: 'mouse', clientY: 136 });
      expect(onRefresh).not.toHaveBeenCalled();
      expect(root).toHaveAttribute('data-status', 'normal');

      // 充分下拉 130px（指数阻尼后约 62.3px >= 56），进入释放刷新态并触发刷新
      fireEvent.pointerDown(root, { pointerId: 2, pointerType: 'mouse', clientY: 100, button: 0 });
      fireEvent.pointerMove(root, { pointerId: 2, pointerType: 'mouse', clientY: 230 });
      expect(root).toHaveAttribute('data-status', 'canRelease');
      expect(screen.getByText('释放立即刷新')).toBeInTheDocument();

      fireEvent.pointerUp(root, { pointerId: 2, pointerType: 'mouse', clientY: 230 });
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

      const largeDown = dispatchTouch(root, 'touchmove', 100, 230);
      expect(largeDown.defaultPrevented).toBe(true);
      expect(root).toHaveAttribute('data-status', 'canRelease');

      dispatchTouch(root, 'touchend', 100, 230);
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

      // 紧接着同一根手指向下拖动（充分下拉超过阈值）
      const downMove = dispatchTouch(root, 'touchmove', 100, 230);
      expect(downMove.defaultPrevented).toBe(true);
      expect(root).toHaveAttribute('data-status', 'canRelease');

      dispatchTouch(root, 'touchend', 100, 230);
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
      const downMove = dispatchTouch(root, 'touchmove', 100, 230);
      expect(downMove.defaultPrevented).toBe(true);
      expect(root).toHaveAttribute('data-status', 'canRelease');

      dispatchTouch(root, 'touchend', 100, 230);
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
    const nonCancelableMove = dispatchTouch(root, 'touchmove', 100, 230, false);
    expect(nonCancelableMove.defaultPrevented).toBe(false);
    expect(root).toHaveAttribute('data-status', 'normal');

    dispatchTouch(root, 'touchend', 100, 230);
    expect(onRefresh).not.toHaveBeenCalled();
  });

  it('具备指数渐进阻尼效果：后续等距下拉增量严格小于前段并收敛于最大拉距内', () => {
    const { container } = render(
      <PullToRefresh threshold={56} headHeight={48}>
        <div>列表内容</div>
      </PullToRefresh>,
    );

    const root = container.querySelector('.leaf-m-pull-to-refresh') as HTMLElement;
    dispatchTouch(root, 'touchstart', 100, 100);

    // 前 60px 有效下拉（100 -> 106 死区 + 60 = 166）
    dispatchTouch(root, 'touchmove', 100, 166);
    const offset1 = Number.parseFloat(root.style.getPropertyValue('--leaf-m-ptr-pull'));

    // 再下拉 60px（166 -> 226）
    dispatchTouch(root, 'touchmove', 100, 226);
    const offset2 = Number.parseFloat(root.style.getPropertyValue('--leaf-m-ptr-pull'));

    expect(offset1).toBeGreaterThan(0);
    expect(offset2 - offset1).toBeGreaterThan(0);
    expect(offset2 - offset1).toBeLessThan(offset1);

    // 超大位移应平滑收敛在最大拉距 116px 内
    dispatchTouch(root, 'touchmove', 100, 900);
    const offsetMax = Number.parseFloat(root.style.getPropertyValue('--leaf-m-ptr-pull'));
    expect(offsetMax).toBeGreaterThan(100);
    expect(offsetMax).toBeLessThanOrEqual(116);

    dispatchTouch(root, 'touchend', 100, 900);
  });

  it('回弹归零使用平滑过渡且回弹期间保留完成态展示，避免瞬间消失闪动', async () => {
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
        <PullToRefresh threshold={56} headHeight={48} completeDelay={400} onRefresh={onRefresh}>
          <div>列表内容</div>
        </PullToRefresh>,
      );

      const root = container.querySelector('.leaf-m-pull-to-refresh') as HTMLElement;
      dispatchTouch(root, 'touchstart', 100, 100);
      dispatchTouch(root, 'touchmove', 100, 230);
      dispatchTouch(root, 'touchend', 100, 230);

      await act(async () => {
        resolveRefresh?.();
      });
      expect(root).toHaveAttribute('data-status', 'complete');

      // 经过 completeDelay (400ms) 进入回弹归零阶段
      act(() => {
        vi.advanceTimersByTime(420);
      });
      expect(root).toHaveAttribute('data-status', 'normal');

      // 回弹中段（推进 160ms）：仍保留完成态视觉和中间位移/透明度，不闪烁突变
      act(() => {
        vi.advanceTimersByTime(160);
      });
      expect(root).toHaveAttribute('data-active', 'true');
      expect(root).toHaveAttribute('data-display-status', 'complete');
      expect(screen.getByText('刷新成功')).toBeInTheDocument();

      const midPull = Number.parseFloat(root.style.getPropertyValue('--leaf-m-ptr-pull'));
      const midOpacity = Number.parseFloat(
        root.style.getPropertyValue('--leaf-m-ptr-head-opacity'),
      );
      expect(midPull).toBeGreaterThan(0);
      expect(midPull).toBeLessThan(48);
      expect(midOpacity).toBeGreaterThan(0);
      expect(midOpacity).toBeLessThan(1);

      // 推进足够时间使 480ms rAF 回弹完成
      act(() => {
        vi.advanceTimersByTime(420);
      });
      expect(Number.parseFloat(root.style.getPropertyValue('--leaf-m-ptr-pull'))).toBe(0);
      expect(root).not.toHaveAttribute('data-active');
      expect(root).toHaveAttribute('data-display-status', 'normal');
    } finally {
      vi.useRealTimers();
    }
  });

  it('回弹归零途中再次接手下拉会从当前位置无缝衔接，轻点松手不拖拉则继续回弹归零', () => {
    vi.useFakeTimers();
    try {
      const { container } = render(
        <PullToRefresh threshold={56} headHeight={48}>
          <div>列表内容</div>
        </PullToRefresh>,
      );

      const root = container.querySelector('.leaf-m-pull-to-refresh') as HTMLElement;

      // 轻微下拉未达阈值后松手触发回弹
      dispatchTouch(root, 'touchstart', 100, 100);
      dispatchTouch(root, 'touchmove', 100, 180);
      dispatchTouch(root, 'touchend', 100, 180);

      // 回弹推进 160ms 至半途
      act(() => {
        vi.advanceTimersByTime(160);
      });
      const midPull = Number.parseFloat(root.style.getPropertyValue('--leaf-m-ptr-pull'));
      expect(midPull).toBeGreaterThan(0);

      // 回弹中途重新接手向下拖动，偏移应从当前位置递增而非重置回 0
      dispatchTouch(root, 'touchstart', 100, 100);
      dispatchTouch(root, 'touchmove', 100, 140);
      const resumedPull = Number.parseFloat(root.style.getPropertyValue('--leaf-m-ptr-pull'));
      expect(resumedPull).toBeGreaterThan(midPull);

      // 松手并让回弹彻底归零
      dispatchTouch(root, 'touchend', 100, 140);
      act(() => {
        vi.advanceTimersByTime(600);
      });
      expect(Number.parseFloat(root.style.getPropertyValue('--leaf-m-ptr-pull'))).toBe(0);
      expect(root).not.toHaveAttribute('data-active');

      // 再次轻拉后松手回弹中途仅轻点不拖动，仍能恢复回弹归零不卡死
      dispatchTouch(root, 'touchstart', 100, 100);
      dispatchTouch(root, 'touchmove', 100, 180);
      dispatchTouch(root, 'touchend', 100, 180);
      act(() => {
        vi.advanceTimersByTime(160);
      });
      expect(Number.parseFloat(root.style.getPropertyValue('--leaf-m-ptr-pull'))).toBeGreaterThan(
        0,
      );

      dispatchTouch(root, 'touchstart', 100, 100);
      dispatchTouch(root, 'touchend', 100, 100);
      act(() => {
        vi.advanceTimersByTime(600);
      });
      expect(Number.parseFloat(root.style.getPropertyValue('--leaf-m-ptr-pull'))).toBe(0);
      expect(root).not.toHaveAttribute('data-active');
    } finally {
      vi.useRealTimers();
    }
  });

  it('从加载中切换到成功时图标与文字同步呈现交叉渐变过渡，并在过渡完成后清理退出层', async () => {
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
        <PullToRefresh threshold={56} completeDelay={450} onRefresh={onRefresh}>
          <div>列表内容</div>
        </PullToRefresh>,
      );

      const root = container.querySelector('.leaf-m-pull-to-refresh') as HTMLElement;
      dispatchTouch(root, 'touchstart', 100, 100);
      dispatchTouch(root, 'touchmove', 100, 230);
      dispatchTouch(root, 'touchend', 100, 230);

      expect(root).toHaveAttribute('data-status', 'refreshing');

      await act(async () => {
        resolveRefresh?.();
      });

      // 加载中退出层与成功态进入层同时叠加呈现交叉渐变
      const exitingContent = container.querySelector(
        '.leaf-m-pull-to-refresh__content--exiting[data-phase-status="refreshing"]',
      );
      const enteringContent = container.querySelector(
        '.leaf-m-pull-to-refresh__content--entering[data-phase-status="complete"]',
      );
      expect(exitingContent).not.toBeNull();
      expect(exitingContent).toHaveAttribute('aria-hidden', 'true');
      expect(exitingContent).toHaveTextContent('正在刷新...');

      expect(enteringContent).not.toBeNull();
      expect(enteringContent).toHaveTextContent('刷新成功');
      expect(
        enteringContent?.querySelector('.leaf-m-pull-to-refresh__icon--complete'),
      ).not.toBeNull();

      // 260ms 后退出层完成淡出并被卸载清理
      act(() => {
        vi.advanceTimersByTime(260);
      });
      expect(container.querySelector('.leaf-m-pull-to-refresh__content--exiting')).toBeNull();
      expect(
        container.querySelector('.leaf-m-pull-to-refresh__content[data-phase-status="complete"]'),
      ).not.toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });

  it('内部子滚动区域尚未回到顶部时，向下滑动不劫持手势', () => {
    const onRefresh = vi.fn();
    const { container } = render(
      <PullToRefresh threshold={56} onRefresh={onRefresh}>
        <div data-testid="inner-scroll" style={{ overflowY: 'auto', height: '200px' }}>
          内部滚动内容
        </div>
      </PullToRefresh>,
    );

    const root = container.querySelector('.leaf-m-pull-to-refresh') as HTMLElement;
    const innerScroll = screen.getByTestId('inner-scroll');
    Object.defineProperty(innerScroll, 'scrollTop', { value: 20, configurable: true });

    dispatchTouch(innerScroll, 'touchstart', 100, 100);
    const downMove = dispatchTouch(innerScroll, 'touchmove', 100, 230);
    expect(downMove.defaultPrevented).toBe(false);
    expect(root).toHaveAttribute('data-status', 'normal');

    dispatchTouch(innerScroll, 'touchend', 100, 230);
    expect(onRefresh).not.toHaveBeenCalled();
  });
});
