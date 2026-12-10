import { fireEvent, render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { FormItemContext } from '../form/form-context';
import { Input } from './input';

describe('Input', () => {
  it('默认渲染为无边框 plain 样式并支持非受控输入', () => {
    const onChange = vi.fn();
    render(<Input placeholder="请输入昵称" onChange={onChange} />);

    const input = screen.getByPlaceholderText('请输入昵称') as HTMLInputElement;
    const wrapper = input.closest('.leaf-m-input');
    expect(wrapper).toHaveClass('leaf-m-input--plain');
    expect(wrapper).toHaveAttribute('data-variant', 'plain');

    fireEvent.change(input, { target: { value: '小叶子' } });
    expect(input.value).toBe('小叶子');
    expect(onChange).toHaveBeenCalledWith('小叶子', expect.any(Object));
  });

  it('支持 variant="filled" 浅灰填充形态', () => {
    render(<Input variant="filled" placeholder="搜索内容" />);

    const wrapper = screen.getByPlaceholderText('搜索内容').closest('.leaf-m-input');
    expect(wrapper).toHaveClass('leaf-m-input--filled');
    expect(wrapper).toHaveAttribute('data-variant', 'filled');
  });

  it('支持 clearable 清空按钮与回调', () => {
    const onChange = vi.fn();
    const onClear = vi.fn();
    render(<Input defaultValue="13800138000" clearable onChange={onChange} onClear={onClear} />);

    const input = screen.getByDisplayValue('13800138000') as HTMLInputElement;
    const clearButton = screen.getByRole('button', { name: '清空输入' });

    fireEvent.click(clearButton);
    expect(input.value).toBe('');
    expect(onChange).toHaveBeenCalledWith('');
    expect(onClear).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('button', { name: '清空输入' })).toBeNull();
  });

  it('支持 showPasswordToggle 切换密码明密文显示', () => {
    render(<Input type="password" defaultValue="secret" showPasswordToggle />);

    const input = screen.getByDisplayValue('secret') as HTMLInputElement;
    expect(input.type).toBe('password');

    const toggleButton = screen.getByRole('button', { name: '显示密码' });
    fireEvent.click(toggleButton);
    expect(input.type).toBe('text');
    expect(screen.getByRole('button', { name: '隐藏密码' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('支持 prefix、suffix、showCount 与 status="error"', () => {
    render(
      <Input
        defaultValue="abc"
        maxLength={10}
        showCount
        status="error"
        prefix={<span>+86</span>}
        suffix={<span>手机</span>}
      />,
    );

    const wrapper = screen.getByDisplayValue('abc').closest('.leaf-m-input');
    expect(wrapper).toHaveClass('leaf-m-input--error');
    expect(screen.getByText('+86')).toBeInTheDocument();
    expect(screen.getByText('手机')).toBeInTheDocument();
    expect(screen.getByText('3/10')).toBeInTheDocument();
  });

  it('在 FormItemContext 内继承对齐、错误状态与 inputId，同时支持 ref 透传', () => {
    const ref = createRef<HTMLInputElement>();
    render(
      <FormItemContext.Provider
        value={{
          inFormItem: true,
          align: 'right',
          error: true,
          disabled: false,
          readOnly: false,
          inputId: 'field-username',
        }}
      >
        <Input ref={ref} placeholder="请输入用户名" />
      </FormItemContext.Provider>,
    );

    const input = screen.getByPlaceholderText('请输入用户名');
    const wrapper = input.closest('.leaf-m-input');
    expect(ref.current).toBe(input);
    expect(input.id).toBe('field-username');
    expect(wrapper).toHaveClass('leaf-m-input--plain');
    expect(wrapper).toHaveClass('leaf-m-input--error');
    expect(wrapper).toHaveAttribute('data-align', 'right');
  });
});
