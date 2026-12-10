import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ActionBar } from './action-bar';

describe('ActionBar', () => {
  it('默认等分布局、关闭顶部分割线并开启底部安全区', () => {
    const { container } = render(
      <ActionBar>
        <button type="button">重置</button>
        <button type="button">确定</button>
      </ActionBar>,
    );

    const bar = container.querySelector('.leaf-m-action-bar');
    const actions = container.querySelector('.leaf-m-action-bar__actions');
    expect(bar).toHaveAttribute('data-safe-area', 'true');
    expect(bar).not.toHaveAttribute('data-bordered');
    expect(actions).toHaveAttribute('data-layout', 'equal');
    expect(screen.getByRole('button', { name: '重置' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '确定' })).toBeInTheDocument();
  });

  it('支持左侧 extra 摘要搭配右侧操作区，以及 weighted/bordered/fixed 占位渲染', () => {
    const { container, rerender } = render(
      <ActionBar extra={<span>¥1,760</span>} bordered>
        <button type="button">提交预约</button>
      </ActionBar>,
    );

    expect(screen.getByText('¥1,760')).toBeInTheDocument();
    expect(container.querySelector('.leaf-m-action-bar')).toHaveAttribute('data-bordered', 'true');
    expect(container.querySelector('.leaf-m-action-bar__actions')).toHaveAttribute(
      'data-layout',
      'auto',
    );

    rerender(
      <ActionBar layout="weighted" fixed placeholder safeArea={false}>
        <button type="button">重置</button>
        <button type="button">查看 8 件作品</button>
      </ActionBar>,
    );

    expect(container.querySelector('.leaf-m-action-bar__placeholder')).toBeInTheDocument();
    const bar = container.querySelector('.leaf-m-action-bar');
    expect(bar).toHaveAttribute('data-fixed', 'true');
    expect(bar).not.toHaveAttribute('data-safe-area');
    expect(container.querySelector('.leaf-m-action-bar__actions')).toHaveAttribute(
      'data-layout',
      'weighted',
    );
  });
});
