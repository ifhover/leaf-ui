import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SpinLoading } from './spin-loading';

describe('SpinLoading', () => {
  it('默认渲染可访问 status 节点并支持自定义尺寸、颜色、label 与 vertical', () => {
    const { container, rerender } = render(<SpinLoading />);

    const status = screen.getByRole('status', { name: '加载中' });
    expect(status).toHaveClass('leaf-m-spin-loading--md');
    expect(container.querySelector('.leaf-m-spin-loading__icon')).toHaveAttribute('width', '22');

    rerender(<SpinLoading size={28} color="#ff5500" label="数据校验中" vertical />);
    const updated = screen.getByRole('status');
    expect(updated).toHaveClass('leaf-m-spin-loading--vertical');
    expect(updated.style.color).toBe('rgb(255, 85, 0)');
    expect(screen.getByText('数据校验中')).toBeInTheDocument();
    expect(container.querySelector('.leaf-m-spin-loading__icon')).toHaveAttribute('width', '28');
  });
});
