import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Tag } from './tag';

describe('Tag', () => {
  it('默认渲染中性柔和标签并正确标注尺寸与外观属性', () => {
    const { container } = render(
      <Tag tone="primary" variant="outline" shape="pill" size="sm">
        现货直发
      </Tag>,
    );
    const el = container.querySelector('.leaf-m-tag');
    expect(el).toBeInTheDocument();
    expect(el).toHaveTextContent('现货直发');
    expect(el).toHaveAttribute('data-tone', 'primary');
    expect(el).toHaveAttribute('data-variant', 'outline');
    expect(el).toHaveAttribute('data-shape', 'pill');
    expect(el).toHaveAttribute('data-size', 'sm');
  });

  it('无 closable 时支持整枚点击，有 closable 时关闭按钮与主体点击互不嵌套且互不误触', () => {
    const onTagClick = vi.fn();
    const { rerender } = render(<Tag onClick={onTagClick}>油画版画</Tag>);
    fireEvent.click(screen.getByRole('button', { name: '油画版画' }));
    expect(onTagClick).toHaveBeenCalledTimes(1);

    const onBodyClick = vi.fn();
    const onClose = vi.fn();
    rerender(
      <Tag closable closeAriaLabel="移除条件" onClick={onBodyClick} onClose={onClose}>
        ¥500 - 1,200
      </Tag>,
    );

    const closeBtn = screen.getByRole('button', { name: '移除条件' });
    fireEvent.click(closeBtn);
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onBodyClick).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: '¥500 - 1,200' }));
    expect(onBodyClick).toHaveBeenCalledTimes(1);
  });
});
