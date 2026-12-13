import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { NoticeBar } from './notice-bar';

describe('NoticeBar', () => {
  it('支持五种 tone 语义色、title/extra 插槽与可关闭能力', () => {
    const onClose = vi.fn();
    render(
      <NoticeBar
        tone="warning"
        title="实名认证待完成"
        extra={<button type="button">去认证</button>}
        closable
        onClose={onClose}
      >
        完成商户实名后即可开启自动结算
      </NoticeBar>,
    );

    const bar = screen.getByRole('alert');
    expect(bar).toHaveClass('leaf-m-notice-bar--warning', 'leaf-m-notice-bar--wrap');
    expect(screen.getByText('实名认证待完成')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '去认证' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '关闭提示' }));
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('支持 expandable 多行展开切换并允许隐藏图标', () => {
    const { container } = render(
      <NoticeBar tone="info" icon={null} expandable>
        这是一段较长的风控说明内容，点击右侧箭头可以展开查看完整详情。
      </NoticeBar>,
    );

    expect(container.querySelector('.leaf-m-notice-bar__icon')).toBeNull();
    const toggle = screen.getByRole('button', { name: '展开提示' });
    fireEvent.click(toggle);
    expect(screen.getByRole('status')).toHaveAttribute('data-expanded', 'true');
    expect(screen.getByRole('button', { name: '收起提示' })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
  });
});
