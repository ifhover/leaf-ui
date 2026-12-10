import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { FormItemContext } from '../form/form-context';
import { Switch } from './switch';

describe('Switch', () => {
  it('默认渲染为 switch 角色并支持非受控切换与点击回调', () => {
    const onChange = vi.fn();
    render(<Switch defaultChecked={false} onChange={onChange} aria-label="免打扰" />);

    const toggle = screen.getByRole('switch', { name: '免打扰' });
    expect(toggle).toHaveAttribute('aria-checked', 'false');

    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-checked', 'true');
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it('支持异步 Promise 切换时展示加载态并在完成后更新', async () => {
    let resolveFn: (() => void) | undefined;
    const onChange = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          resolveFn = resolve;
        }),
    );

    render(<Switch defaultChecked={false} onChange={onChange} aria-label="自动同步" />);
    const toggle = screen.getByRole('switch', { name: '自动同步' });

    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-busy', 'true');
    expect(toggle).toBeDisabled();
    expect(toggle).toHaveAttribute('aria-checked', 'false');

    await act(async () => {
      resolveFn?.();
    });

    await waitFor(() => {
      expect(toggle).toHaveAttribute('aria-checked', 'true');
      expect(toggle).not.toBeDisabled();
    });
  });

  it('在 FormItemContext 内继承 disabled 与 inputId', () => {
    render(
      <FormItemContext.Provider
        value={{
          inFormItem: true,
          align: 'right',
          error: false,
          disabled: true,
          readOnly: false,
          inputId: 'field-notify',
        }}
      >
        <Switch size="sm" aria-label="通知开关" />
      </FormItemContext.Provider>,
    );

    const toggle = screen.getByRole('switch', { name: '通知开关' });
    expect(toggle.id).toBe('field-notify');
    expect(toggle).toHaveAttribute('data-size', 'sm');
    expect(toggle).toBeDisabled();
  });
});
