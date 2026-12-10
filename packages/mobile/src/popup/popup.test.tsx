import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MobilePortalProvider } from '../shared/portal';
import { Popup } from './popup';

describe('Popup', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });
  it('默认渲染底部零内边距纯容器浮层与三层渐进式高斯模糊遮罩', () => {
    render(
      <Popup open>
        <div>浮层内容</div>
      </Popup>,
    );

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('data-position', 'bottom');
    expect(screen.getByText('浮层内容')).toBeInTheDocument();
    expect(dialog.querySelector('.leaf-m-popup__header')).toBeNull();
    expect(dialog.querySelector('.leaf-m-popup__handle')).toBeNull();

    const backdrop = document.querySelector('.leaf-m-backdrop');
    expect(backdrop).toHaveAttribute('data-variant', 'gradient');
    expect(backdrop).toHaveAttribute('data-direction', 'bottom');
    expect(backdrop?.querySelectorAll('.leaf-m-backdrop__blur')).toHaveLength(3);
  });

  it('支持切换遮罩模糊变体与弹出方向', () => {
    render(
      <Popup open position="center" maskBlur="uniform">
        <div>居中内容</div>
      </Popup>,
    );

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('data-position', 'center');

    const backdrop = document.querySelector('.leaf-m-backdrop');
    expect(backdrop).toHaveAttribute('data-variant', 'uniform');
    expect(backdrop).toHaveAttribute('data-direction', 'center');
    expect(backdrop?.querySelectorAll('.leaf-m-backdrop__blur')).toHaveLength(1);
  });

  it('点击遮罩、按下 Escape 与点击悬浮关闭按钮时触发关闭回调', () => {
    const onClose = vi.fn();
    render(
      <Popup open onClose={onClose} closable>
        <div>内容</div>
      </Popup>,
    );

    const backdrop = document.querySelector('.leaf-m-backdrop') as HTMLElement;
    fireEvent.click(backdrop);
    expect(onClose).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(2);

    fireEvent.click(screen.getByRole('button', { name: '关闭' }));
    expect(onClose).toHaveBeenCalledTimes(3);
  });

  it('支持 MobilePortalProvider 限位渲染在局部容器中', () => {
    const host = document.createElement('div');
    document.body.appendChild(host);

    render(
      <MobilePortalProvider container={host}>
        <Popup open>
          <div>容器内浮层</div>
        </Popup>
      </MobilePortalProvider>,
    );

    const root = host.querySelector('.leaf-m-popup-root');
    expect(root).not.toBeNull();
    expect(root).toHaveAttribute('data-contained', 'true');
    expect(host.querySelector('.leaf-m-backdrop')).toHaveAttribute('data-contained', 'true');

    host.remove();
  });

  it('显式开启 swipeToClose 时支持底部浮层向下拖拽超过阈值关闭', () => {
    const onClose = vi.fn();
    render(
      <Popup open swipeToClose onClose={onClose}>
        <div>可拖拽浮层</div>
      </Popup>,
    );

    const dialog = screen.getByRole('dialog');
    fireEvent.pointerDown(dialog, { pointerId: 1, clientY: 100, button: 0 });
    fireEvent.pointerMove(dialog, { pointerId: 1, clientY: 220 });
    expect(dialog).toHaveAttribute('data-dragging', 'true');

    fireEvent.pointerUp(dialog, { pointerId: 1, clientY: 220 });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('从 open={false} 转为 open={true} 时首帧同步挂载 enter 态并在两帧后过渡至 open，关闭经由 closing 再卸载', () => {
    vi.useFakeTimers();
    const callbacks: FrameRequestCallback[] = [];
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
      callbacks.push(cb);
      return callbacks.length;
    });
    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});

    const { rerender } = render(
      <Popup open={false}>
        <div>延迟打开内容</div>
      </Popup>,
    );

    expect(screen.queryByRole('dialog')).toBeNull();

    rerender(
      <Popup open>
        <div>延迟打开内容</div>
      </Popup>,
    );

    // 切换为 true 时同步挂载并停留在 enter 态
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('data-state', 'enter');
    expect(document.querySelector('.leaf-m-backdrop')).toHaveAttribute('data-state', 'enter');

    // 第一帧 rAF 后仍等待下一帧，避免浏览器合并跳过初始帧
    act(() => {
      const first = callbacks.shift();
      first?.(16);
    });
    expect(dialog).toHaveAttribute('data-state', 'enter');

    // 第二帧 rAF 后进入 open 态开始入场过渡
    act(() => {
      const second = callbacks.shift();
      second?.(32);
    });
    expect(dialog).toHaveAttribute('data-state', 'open');
    expect(document.querySelector('.leaf-m-backdrop')).toHaveAttribute('data-state', 'open');

    // 关闭时进入 closing 态，等待 320ms 退场结束再卸载 DOM
    rerender(
      <Popup open={false}>
        <div>延迟打开内容</div>
      </Popup>,
    );
    expect(screen.getByRole('dialog')).toHaveAttribute('data-state', 'closing');

    act(() => {
      vi.advanceTimersByTime(320);
    });
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
