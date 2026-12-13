import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Segmented } from './segmented';

const OPTIONS = [
  { label: '促销活动', value: 'promo' },
  { label: '优惠码', value: 'coupon' },
  { label: '满减券', value: 'discount', disabled: true },
];

describe('Segmented', () => {
  it('默认选中首项并支持非受控切换与禁用选项拦截', () => {
    const onChange = vi.fn();
    render(<Segmented options={OPTIONS} aria-label="营销工具切换" onChange={onChange} />);

    const promo = screen.getByRole('radio', { name: '促销活动' });
    const coupon = screen.getByRole('radio', { name: '优惠码' });
    const discount = screen.getByRole('radio', { name: '满减券' });

    expect(promo).toHaveAttribute('aria-checked', 'true');
    expect(discount).toBeDisabled();

    fireEvent.click(discount);
    expect(onChange).not.toHaveBeenCalled();

    fireEvent.click(coupon);
    expect(coupon).toHaveAttribute('aria-checked', 'true');
    expect(onChange).toHaveBeenCalledWith('coupon');
  });

  it('支持受控模式、size="sm"、block 与键盘方向键切换', () => {
    const onChange = vi.fn();
    const { container, rerender } = render(
      <Segmented options={OPTIONS} value="promo" size="sm" block onChange={onChange} />,
    );

    const group = container.querySelector('.leaf-m-segmented');
    expect(group).toHaveClass('leaf-m-segmented--sm', 'leaf-m-segmented--block');

    fireEvent.keyDown(screen.getByRole('radiogroup'), { key: 'ArrowRight' });
    expect(onChange).toHaveBeenCalledWith('coupon');

    rerender(<Segmented options={OPTIONS} value="coupon" size="sm" block onChange={onChange} />);
    expect(screen.getByRole('radio', { name: '优惠码' })).toHaveAttribute('aria-checked', 'true');
  });
});
