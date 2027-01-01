import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { ConfigProvider } from '../config-provider';
import { Input } from './input';

describe('Input', () => {
  it('keeps muted pointer focus borderless through typing and restores keyboard focus on Tab', async () => {
    const user = userEvent.setup();
    const { rerender } = render(<Input variant="muted" aria-label="Name" />);
    const input = screen.getByLabelText('Name');
    const shell = input.parentElement as HTMLElement;
    await user.click(shell);
    await user.keyboard('Leaf');
    expect(input).toHaveValue('Leaf');
    expect(shell).toHaveAttribute('data-pointer-focus');
    await user.tab();
    expect(shell).not.toHaveAttribute('data-pointer-focus');
    await user.tab();
    expect(input).toHaveFocus();
    expect(shell).not.toHaveAttribute('data-pointer-focus');
    await user.click(input);
    expect(shell).toHaveAttribute('data-pointer-focus');
    rerender(<Input variant="outline" aria-label="Name" />);
    expect(shell).not.toHaveAttribute('data-pointer-focus');
    expect(input).toHaveFocus();
    expect(input).toHaveValue('Leaf');
  });

  it('focuses from the shell border and gaps without redirecting child interactions', async () => {
    const mouseDown = vi.fn();
    const { rerender } = render(
      <Input aria-label="Name" type="password" onMouseDown={mouseDown} />,
    );
    const input = screen.getByLabelText('Name');
    const shell = input.parentElement as HTMLElement;
    await userEvent.click(shell);
    expect(input).toHaveFocus();
    expect(mouseDown).not.toHaveBeenCalled();
    input.blur();
    await userEvent.click(screen.getByRole('button'));
    expect(input).not.toHaveFocus();
    expect(input).toHaveAttribute('type', 'text');
    await userEvent.click(input);
    expect(mouseDown).toHaveBeenCalledOnce();

    rerender(<Input aria-label="Name" readOnly />);
    input.blur();
    await userEvent.click(shell);
    expect(input).toHaveFocus();
    input.blur();
    rerender(<Input aria-label="Name" disabled />);
    await userEvent.click(shell);
    expect(input).not.toHaveFocus();
  });
  it.each([true, (value: string) => `${value.length} characters`] as const)(
    'renders the clear button before the count with showCount=%s',
    (showCount) => {
      const { container } = render(
        <Input defaultValue="Leaf" allowClear showCount={showCount} suffix="kg" />,
      );
      const count = container.querySelector('.leaf-input__count');
      const clear = screen.getByRole('button', { name: '清除输入' });
      expect(clear.closest('.leaf-clear')?.nextElementSibling).toBe(count);
      expect(count?.nextElementSibling).toHaveTextContent('kg');
    },
  );
  it('clears through onChange, updates count and restores uncontrolled form defaults', async () => {
    const clear = vi.fn();
    const change = vi.fn();
    render(
      <form aria-label="Input form">
        <Input
          aria-label="Name"
          name="title"
          defaultValue="Leaf"
          allowClear
          showCount
          maxLength={10}
          onClear={clear}
          onChange={change}
        />
      </form>,
    );
    const input = screen.getByRole('textbox');
    expect(screen.getByText('4 / 10')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: '清除输入' }));
    expect(input).toHaveValue('');
    expect(input).toHaveFocus();
    expect(change).toHaveBeenCalledOnce();
    expect(clear).toHaveBeenCalledOnce();
    expect(screen.getByText('0 / 10')).toBeInTheDocument();
    const form = screen.getByRole('form') as HTMLFormElement;
    await act(async () => form.reset());
    expect(input).toHaveValue('Leaf');
    expect(new FormData(form).get('title')).toBe('Leaf');
  });
  it('reveals passwords without changing the value and supports controlled visibility', async () => {
    const visible = vi.fn();
    const { rerender } = render(
      <ConfigProvider locale="en-US">
        <Input
          type="password"
          aria-label="Password"
          defaultValue="secret"
          onVisibleChange={visible}
        />
      </ConfigProvider>,
    );
    const input = screen.getByLabelText('Password');
    expect(input).toHaveAttribute('type', 'password');
    await userEvent.click(screen.getByRole('button', { name: 'Show password' }));
    expect(input).toHaveAttribute('type', 'text');
    expect(input).toHaveValue('secret');
    expect(visible).toHaveBeenLastCalledWith(true);
    rerender(
      <ConfigProvider locale="en-US">
        <Input
          type="password"
          aria-label="Password"
          visible={false}
          onVisibleChange={visible}
          visibilityIcon={() => <span>eye</span>}
        />
      </ConfigProvider>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Show password' }));
    expect(input).toHaveAttribute('type', 'password');
    rerender(<Input type="password" aria-label="Password" visibilityToggle={false} />);
    expect(screen.queryByRole('button')).toBeNull();
  });
  it('supports controlled native input and a forwarded focus ref', async () => {
    const ref = createRef<HTMLInputElement>();
    function Example() {
      const [value, setValue] = useState('');
      return (
        <Input
          ref={ref}
          aria-label="名称"
          name="title"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          prefix={<span>+</span>}
        />
      );
    }
    render(<Example />);
    const input = screen.getByRole('textbox', { name: '名称' });
    await userEvent.type(input, 'Leaf');
    expect(input).toHaveValue('Leaf');
    expect(input).toHaveAttribute('name', 'title');
    expect(ref.current).toBe(input);
    ref.current?.focus();
    expect(input).toHaveFocus();
  });
  it('ignores composition and prevented Enter events', () => {
    const onPressEnter = vi.fn();
    const { rerender } = render(<Input aria-label="搜索" onPressEnter={onPressEnter} />);
    const input = screen.getByRole('textbox');
    fireEvent.keyDown(input, { key: 'Enter', isComposing: true });
    expect(onPressEnter).not.toHaveBeenCalled();
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(onPressEnter).toHaveBeenCalledOnce();
    rerender(
      <Input
        aria-label="搜索"
        onPressEnter={onPressEnter}
        onKeyDown={(event) => event.preventDefault()}
      />,
    );
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(onPressEnter).toHaveBeenCalledOnce();
  });
  it('preserves error descriptions, read-only and disabled behavior', async () => {
    const { rerender } = render(
      <Input
        aria-label="名称"
        status="error"
        aria-describedby="hint"
        defaultValue="Leaf"
        readOnly
      />,
    );
    const input = screen.getByRole('textbox');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAttribute('aria-describedby', 'hint');
    await userEvent.type(input, 'edit');
    expect(input).toHaveValue('Leaf');
    rerender(<Input aria-label="名称" disabled />);
    expect(input).toBeDisabled();
  });

  it('uses floating or zero-width anchored clear buttons based on trailing affixes', () => {
    const { container, rerender } = render(
      <Input aria-label="纯输入" defaultValue="Leaf" allowClear />,
    );
    const plainClear = container.querySelector('.leaf-clear');
    expect(plainClear).not.toBeNull();
    expect(plainClear).not.toHaveClass('leaf-clear--anchored');

    rerender(<Input aria-label="带后缀输入" defaultValue="Leaf" allowClear suffix="kg" />);
    const anchoredClear = container.querySelector('.leaf-clear');
    expect(anchoredClear).toHaveClass('leaf-clear--anchored');
    expect(anchoredClear?.querySelector('.leaf-clear__float')).not.toBeNull();
  });
});
