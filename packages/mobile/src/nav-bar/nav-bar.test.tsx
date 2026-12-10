import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { NavBar } from './nav-bar';

describe('NavBar', () => {
  it('渲染居中标题、右侧操作与默认返回按钮，默认无底部分割线并触发 onBack', () => {
    const onBack = vi.fn();
    const { container } = render(
      <NavBar title="账户设置" onBack={onBack} right={<button type="button">保存</button>} />,
    );

    expect(container.querySelector('header')).not.toHaveAttribute('data-bordered');
    expect(screen.getByText('账户设置')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '保存' })).toBeInTheDocument();

    const backBtn = screen.getByRole('button', { name: '返回' });
    fireEvent.click(backBtn);
    expect(onBack).toHaveBeenCalledTimes(1);
  });

  it('支持不传 title 时左区延展展示头像与用户名称邮箱组合', () => {
    const { container } = render(
      <NavBar
        onBack={() => {}}
        left={
          <div>
            <span>林清禾</span>
            <span>linqinghe@leaf-ui.dev</span>
          </div>
        }
        right={<button type="button">设置</button>}
      />,
    );

    const leftEl = container.querySelector('.leaf-m-nav-bar__left');
    expect(leftEl).toHaveAttribute('data-stretch', 'true');
    expect(screen.getByText('林清禾')).toBeInTheDocument();
    expect(screen.getByText('linqinghe@leaf-ui.dev')).toBeInTheDocument();
  });

  it('支持 fixed 占位高度渲染与显式开启底部分割线', () => {
    const { container } = render(<NavBar title="详情" fixed placeholder height={52} bordered />);

    expect(container.querySelector('.leaf-m-nav-bar__placeholder')).toHaveStyle({
      height: '52px',
    });
    const header = container.querySelector('header');
    expect(header).toHaveAttribute('data-fixed', 'true');
    expect(header).toHaveAttribute('data-bordered', 'true');
  });

  it('支持 transparent 透明背景模式并在关闭后切回默认表面背景', () => {
    const { container, rerender } = render(<NavBar transparent onBack={() => {}} />);
    const header = container.querySelector('header');
    expect(header).toHaveClass('leaf-m-nav-bar--transparent');
    expect(header).toHaveAttribute('data-transparent', 'true');

    rerender(<NavBar transparent={false} title="个人主页" onBack={() => {}} />);
    expect(header).not.toHaveClass('leaf-m-nav-bar--transparent');
    expect(header).not.toHaveAttribute('data-transparent');
  });

  it('支持通过 backgroundOpacity 与 titleOpacity 实现随滚动位置的连续透明度联动', () => {
    const { container, rerender } = render(
      <NavBar title="林清禾" backgroundOpacity={0.3} titleOpacity={0} onBack={() => {}} />,
    );
    const header = container.querySelector('header');
    const titleEl = container.querySelector('.leaf-m-nav-bar__title');

    expect(header).toHaveAttribute('data-scroll-linked', 'true');
    expect(header).toHaveAttribute('data-transparent', 'true');
    expect(header).toHaveStyle({
      '--leaf-m-nav-bar-bg-opacity': '0.3',
      '--leaf-m-nav-bar-title-opacity': '0',
    });
    expect(titleEl).toHaveAttribute('aria-hidden', 'true');

    rerender(
      <NavBar title="林清禾" backgroundOpacity={0.8} titleOpacity={0.6} onBack={() => {}} />,
    );
    expect(header).not.toHaveAttribute('data-transparent');
    expect(header).toHaveStyle({
      '--leaf-m-nav-bar-bg-opacity': '0.8',
      '--leaf-m-nav-bar-title-opacity': '0.6',
    });
    expect(titleEl).not.toHaveAttribute('aria-hidden');

    rerender(
      <NavBar title="林清禾" backgroundOpacity={1.4} titleOpacity={-0.2} onBack={() => {}} />,
    );
    expect(header).toHaveStyle({
      '--leaf-m-nav-bar-bg-opacity': '1',
      '--leaf-m-nav-bar-title-opacity': '0',
    });
  });
});
