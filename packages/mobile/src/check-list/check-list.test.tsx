import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { CheckList, CheckListItem } from './check-list';

describe('CheckList & CheckListItem', () => {
  it('默认单选模式点击切换，禁用项不触发变更', () => {
    const onChange = vi.fn();
    render(
      <CheckList defaultValue={['wechat']} onChange={onChange}>
        <CheckListItem value="wechat" title="微信支付" description="推荐快捷支付" />
        <CheckListItem value="alipay" title="支付宝" />
        <CheckListItem value="bank" title="银行卡" disabled />
      </CheckList>,
    );

    expect(screen.getByRole('button', { name: /微信支付/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByRole('button', { name: '银行卡' })).toBeDisabled();

    fireEvent.click(screen.getByRole('button', { name: '支付宝' }));
    expect(onChange).toHaveBeenCalledWith(['alipay']);
    expect(screen.getByRole('button', { name: '支付宝' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: /微信支付/ })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  });

  it('multiple 多选模式支持多次勾选与取消选中', () => {
    const onChange = vi.fn();
    render(
      <CheckList multiple defaultValue={['a']} surface="muted" inset={false} onChange={onChange}>
        <CheckListItem value="a">选项 A</CheckListItem>
        <CheckListItem value="b">选项 B</CheckListItem>
      </CheckList>,
    );

    fireEvent.click(screen.getByRole('button', { name: '选项 B' }));
    expect(onChange).toHaveBeenLastCalledWith(['a', 'b']);

    fireEvent.click(screen.getByRole('button', { name: '选项 A' }));
    expect(onChange).toHaveBeenLastCalledWith(['b']);
  });
});
