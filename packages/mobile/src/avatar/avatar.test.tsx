import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Avatar } from './avatar';

describe('Avatar', () => {
  it('正常渲染图片并在加载失败时自动回退至自定义 fallback 或首字母', () => {
    const onError = vi.fn();
    render(
      <Avatar src="https://example.com/bad.png" alt="Leaf Shop" fallback="LS" onError={onError} />,
    );

    const img = screen.getByRole('img', { name: 'Leaf Shop' });
    fireEvent.error(img);

    expect(onError).toHaveBeenCalledTimes(1);
    expect(screen.getByText('LS')).toBeInTheDocument();
  });

  it('无 src 时渲染默认图标或 children，并支持尺寸与形状切换', () => {
    const { container, rerender } = render(<Avatar size="lg" shape="square" />);
    const root = container.querySelector('.leaf-m-avatar');
    expect(root).toHaveClass('leaf-m-avatar--lg', 'leaf-m-avatar--square');
    expect(root?.querySelector('svg')).not.toBeNull();

    rerender(<Avatar size={46}>商</Avatar>);
    const custom = container.querySelector('.leaf-m-avatar') as HTMLElement;
    expect(custom.style.width).toBe('46px');
    expect(custom.style.height).toBe('46px');
    expect(screen.getByText('商')).toBeInTheDocument();
  });
});
