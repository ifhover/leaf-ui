import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { MobilePortalProvider } from '../shared/portal';
import { Popup } from './popup';

describe('Popup', () => {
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
});
