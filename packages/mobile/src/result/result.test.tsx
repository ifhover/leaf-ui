import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Result } from './result';

describe('Result', () => {
  it('默认渲染 empty 状态与缺省文案，并支持自定义 description 与 extra', () => {
    render(
      <Result
        description="当前列表还没有任何记录"
        extra={<button type="button">重新加载</button>}
      />,
    );

    const el = screen.getByText('暂无数据').closest('.leaf-m-result');
    expect(el).toHaveAttribute('data-status', 'empty');
    expect(screen.getByText('当前列表还没有任何记录')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '重新加载' })).toBeInTheDocument();
  });

  it('支持 success / error / warning / info 状态及 compact 紧凑模式', () => {
    const { rerender } = render(
      <Result status="success" title="提交成功" description="预计 2 小时内送达" />,
    );
    expect(screen.getByText('提交成功').closest('.leaf-m-result')).toHaveAttribute(
      'data-status',
      'success',
    );

    rerender(<Result status="error" title="网络异常" compact />);
    const errEl = screen.getByText('网络异常').closest('.leaf-m-result');
    expect(errEl).toHaveAttribute('data-status', 'error');
    expect(errEl).toHaveAttribute('data-compact', 'true');
  });

  it('传 icon={null} 时隐藏状态图标', () => {
    const { container } = render(<Result status="info" title="纯文本状态" icon={null} />);
    expect(container.querySelector('.leaf-m-result__icon')).toBeNull();
  });
});
