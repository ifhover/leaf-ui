import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Skeleton, SkeletonParagraph } from './skeleton';

describe('Skeleton & SkeletonParagraph', () => {
  it('默认展示占位骨架并在 loading={false} 时切换为真实内容', () => {
    const { container, rerender } = render(
      <Skeleton avatar rows={3}>
        <div>真实列表内容</div>
      </Skeleton>,
    );

    expect(screen.getByRole('status', { name: '内容加载中' })).toHaveAttribute('aria-busy', 'true');
    expect(container.querySelector('.leaf-m-skeleton__avatar')).not.toBeNull();
    expect(container.querySelector('.leaf-m-skeleton__title')).not.toBeNull();
    expect(container.querySelectorAll('.leaf-m-skeleton__line')).toHaveLength(3);
    expect(screen.queryByText('真实列表内容')).toBeNull();

    rerender(
      <Skeleton loading={false}>
        <div>真实列表内容</div>
      </Skeleton>,
    );
    expect(screen.getByText('真实列表内容')).toBeInTheDocument();
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('SkeletonParagraph 支持指定行数与行高', () => {
    const { container } = render(<SkeletonParagraph rows={4} lineHeight={12} animated={false} />);
    const lines = container.querySelectorAll('.leaf-m-skeleton__line');
    expect(lines).toHaveLength(4);
    expect(lines[3]).toHaveAttribute('data-last', 'true');
    expect((lines[0] as HTMLElement).style.height).toBe('12px');
  });
});
