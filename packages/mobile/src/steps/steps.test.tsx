import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Steps } from './steps';

describe('Steps', () => {
  it('默认横向渲染并支持六种状态与点击切换回调', () => {
    const onChange = vi.fn();
    const { container } = render(
      <Steps
        current={1}
        onChange={onChange}
        items={[
          { key: 'pay', title: '提交订单' },
          { key: 'ship', title: '商家发货', description: '处理中' },
          { key: 'refund', title: '无需退款', status: 'skipped' },
          { key: 'warn', title: '风控核验', status: 'warning' },
          { key: 'fail', title: '异常拦截', status: 'error', disabled: true },
        ]}
      />,
    );

    const list = container.querySelector('.leaf-m-steps');
    expect(list).toHaveClass('leaf-m-steps--horizontal');

    const items = container.querySelectorAll('.leaf-m-steps__item');
    expect(items[0]).toHaveAttribute('data-status', 'finish');
    expect(items[1]).toHaveAttribute('data-status', 'process');
    expect(items[1]).toHaveAttribute('aria-current', 'step');
    expect(items[2]).toHaveAttribute('data-status', 'skipped');
    expect(items[3]).toHaveAttribute('data-status', 'warning');
    expect(items[4]).toHaveAttribute('data-status', 'error');

    fireEvent.click(screen.getByRole('button', { name: /提交订单/ }));
    expect(onChange).toHaveBeenCalledWith(0);

    const disabledBtn = screen.getByRole('button', { name: /异常拦截/ });
    expect(disabledBtn).toBeDisabled();
  });

  it('支持 vertical 纵向时间轴布局', () => {
    const { container } = render(
      <Steps
        direction="vertical"
        current={1}
        items={[{ title: '创建工单' }, { title: '客服介入', description: '预计 10 分钟内回复' }]}
      />,
    );

    expect(container.querySelector('.leaf-m-steps')).toHaveClass('leaf-m-steps--vertical');
    expect(screen.getByText('预计 10 分钟内回复')).toBeInTheDocument();
  });
});
