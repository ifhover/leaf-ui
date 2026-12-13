import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Checkbox, CheckboxGroup } from './checkbox';

describe('Checkbox & CheckboxGroup', () => {
  it('支持受控/非受控勾选与 indeterminate 半选态同步', () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <Checkbox indeterminate onChange={onChange}>
        全选卡密
      </Checkbox>,
    );

    const input = screen.getByRole('checkbox', { name: '全选卡密' }) as HTMLInputElement;
    expect(input.indeterminate).toBe(true);
    expect(input.checked).toBe(false);

    fireEvent.click(input);
    expect(onChange).toHaveBeenCalledWith(true);

    rerender(
      <Checkbox checked indeterminate={false} shape="rounded" size="sm" onChange={onChange}>
        全选卡密
      </Checkbox>,
    );
    expect(input.indeterminate).toBe(false);
    expect(input.checked).toBe(true);
    expect(input.closest('.leaf-m-checkbox')).toHaveClass(
      'leaf-m-checkbox--rounded',
      'leaf-m-checkbox--sm',
    );
  });

  it('CheckboxGroup 支持 options 列表与多选值变更回调', () => {
    const onChange = vi.fn();
    render(
      <CheckboxGroup
        direction="horizontal"
        defaultValue={['upper']}
        onChange={onChange}
        options={[
          { label: '大写字母', value: 'upper' },
          { label: '数字', value: 'digit' },
          { label: '特殊符号', value: 'symbol', disabled: true },
        ]}
      />,
    );

    expect(screen.getByRole('checkbox', { name: '大写字母' })).toBeChecked();
    expect(screen.getByRole('checkbox', { name: '特殊符号' })).toBeDisabled();

    fireEvent.click(screen.getByRole('checkbox', { name: '数字' }));
    expect(onChange).toHaveBeenCalledWith(['upper', 'digit']);

    fireEvent.click(screen.getByRole('checkbox', { name: '大写字母' }));
    expect(onChange).toHaveBeenCalledWith(['digit']);
  });
});
