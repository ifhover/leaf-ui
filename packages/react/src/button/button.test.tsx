import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ArrowRight, Plus, Trash2 } from 'lucide-react';
import { type CSSProperties, createRef, Fragment } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { ConfigProvider } from '../config-provider';
import { Popconfirm } from '../popconfirm/popconfirm';
import { Button } from './button';

describe('Button', () => {
  it('uses the outlined appearance by default', () => {
    render(<Button>默认按钮</Button>);
    expect(screen.getByRole('button', { name: '默认按钮' })).toHaveClass('leaf-button--outline');
  });

  it('supports icon button sizes and preserves an icon-only button name during loading', () => {
    const { rerender } = render(
      <Button size="icon" aria-label="添加项目">
        <Plus />
      </Button>,
    );
    const button = screen.getByRole('button', { name: '添加项目' });
    expect(button).toHaveClass('leaf-button--icon');
    expect(button.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    rerender(<Button size="xs">精简操作</Button>);
    expect(button).toHaveClass('leaf-button--xs');
    rerender(
      <Button size="icon-xs" aria-label="极简图标">
        <Plus />
      </Button>,
    );
    expect(button).toHaveClass('leaf-button--icon-xs');
    rerender(
      <Button size="icon-sm" aria-label="添加项目" loading>
        <Plus />
      </Button>,
    );
    expect(button).toHaveClass('leaf-button--icon-sm');
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');
    expect(button.querySelector('.leaf-button__spinner')).not.toBeNull();
    expect(button).toHaveAccessibleName('添加项目');
  });
  it('renders danger as a standalone variant and falls back from deprecated danger prop', async () => {
    const onClick = vi.fn();
    const { rerender } = render(
      <Button variant="danger" onClick={onClick}>
        <Trash2 />
        删除项目
      </Button>,
    );
    const button = screen.getByRole('button', { name: '删除项目' });
    expect(button).toHaveClass('leaf-button--danger');
    expect(button).not.toHaveClass('leaf-button--outline');
    expect(button).not.toHaveAttribute('danger');
    await userEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();
    for (const variant of ['solid', 'outline', 'ghost'] as const) {
      rerender(
        <Button danger variant={variant}>
          删除项目
        </Button>,
      );
      expect(button).toHaveClass('leaf-button--danger');
      expect(button).not.toHaveClass(`leaf-button--${variant}`);
      expect(button).not.toHaveAttribute('danger');
    }
  });
  it('passes native props and click events to the button', async () => {
    const onClick = vi.fn();
    render(
      <Button name="action" value="save" onClick={onClick}>
        保存
      </Button>,
    );
    const button = screen.getByRole('button', { name: '保存' });
    expect(button).toHaveAttribute('name', 'action');
    expect(button).toHaveAttribute('value', 'save');
    await userEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('supports ghost variant actions and blocks loading interactions', async () => {
    const onClick = vi.fn();
    const { rerender } = render(
      <Button variant="ghost" onClick={onClick}>
        详情
      </Button>,
    );
    const button = screen.getByRole('button', { name: '详情' });
    expect(button).toHaveClass('leaf-button--ghost');
    expect(button.querySelector('.leaf-button__wave')).toBeNull();
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    expect(onClick).toHaveBeenCalledOnce();
    rerender(
      <Button variant="ghost" loading onClick={onClick}>
        详情
      </Button>,
    );
    expect(button).toBeDisabled();
    expect(button).toHaveAccessibleName('详情');
    await userEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('does not accidentally submit a form by default', async () => {
    const onSubmit = vi.fn((event) => event.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <Button>保存</Button>
      </form>,
    );
    await userEvent.click(screen.getByRole('button', { name: '保存' }));
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('supports an explicit submit button', async () => {
    const onSubmit = vi.fn((event) => event.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <Button type="submit">提交</Button>
      </form>,
    );
    await userEvent.click(screen.getByRole('button', { name: '提交' }));
    expect(onSubmit).toHaveBeenCalledOnce();
  });

  it('preserves preventDefault and the native click target during native activation', async () => {
    const onSubmit = vi.fn((event) => event.preventDefault());
    const onClick = vi.fn((event) => event.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <Button type="submit" onClick={onClick}>
          保存
        </Button>
      </form>,
    );
    const button = screen.getByRole('button', { name: '保存' });
    await userEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();
    expect(onClick.mock.calls[0]?.[0].target).toBe(button);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it.each(['solid', 'outline', 'ghost', 'danger'] as const)(
    'keeps %s actions free of decorative wave nodes during repeated activation',
    async (variant) => {
      const onClick = vi.fn();
      const { rerender } = render(
        <Button variant={variant} onClick={onClick}>
          继续
        </Button>,
      );
      const button = screen.getByRole('button', { name: '继续' });
      await userEvent.click(button);
      await userEvent.click(button);
      expect(onClick).toHaveBeenCalledTimes(2);
      expect(button.querySelector('.leaf-button__wave')).toBeNull();
      rerender(
        <Button variant={variant} loading onClick={onClick}>
          继续
        </Button>,
      );
      expect(button).toBeDisabled();
      await userEvent.click(button);
      expect(onClick).toHaveBeenCalledTimes(2);
      expect(button.querySelector('.leaf-button__wave')).toBeNull();
    },
  );

  it('prevents mouse and keyboard actions while disabled', async () => {
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        不可操作
      </Button>,
    );
    const button = screen.getByRole('button', { name: '不可操作' });
    await userEvent.click(button);
    await userEvent.tab();
    expect(button).not.toHaveFocus();
    expect(onClick).not.toHaveBeenCalled();
  });

  it('blocks repeated interactions while loading and preserves the accessible name', async () => {
    const onClick = vi.fn();
    const { rerender } = render(
      <Button loading onClick={onClick}>
        保存更改
      </Button>,
    );
    const button = screen.getByRole('button', { name: '保存更改' });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');
    await userEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
    rerender(<Button onClick={onClick}>保存更改</Button>);
    expect(button).toBeEnabled();
    await userEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('forwards refs for focus management and preserves custom attributes', () => {
    const ref = createRef<HTMLButtonElement>();
    render(
      <Button ref={ref} className="custom-button" aria-label="添加项目" size="icon">
        <span>+</span>
      </Button>,
    );
    const button = screen.getByRole('button', { name: '添加项目' });
    expect(ref.current).toBe(button);
    expect(button).toHaveClass('leaf-button', 'custom-button');
    ref.current?.focus();
    expect(button).toHaveFocus();
  });

  it('supports keyboard activation', async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>继续</Button>);
    await userEvent.tab();
    expect(screen.getByRole('button', { name: '继续' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('preserves a consumer-provided aria-busy value when not loading', () => {
    render(<Button aria-busy="true">后台处理中</Button>);
    expect(screen.getByRole('button')).toHaveAttribute('aria-busy', 'true');
  });

  it('tracks text boundaries around icons and marks loading spinners at inline-start', () => {
    const { rerender } = render(
      <Button>
        <Fragment key="lead">
          {' '}
          <Plus />
        </Fragment>
        新建项目
      </Button>,
    );
    const button = screen.getByRole('button', { name: '新建项目' });
    expect(button).not.toHaveAttribute('data-leading-text');
    expect(button).toHaveAttribute('data-trailing-text', '');

    rerender(
      <Button>
        继续下一步
        <ArrowRight />
      </Button>,
    );
    expect(button).toHaveAttribute('data-leading-text', '');
    expect(button).not.toHaveAttribute('data-trailing-text');

    rerender(
      <Button>
        {0}
        <ArrowRight />
      </Button>,
    );
    expect(button).toHaveAttribute('data-leading-text', '');
    expect(button).not.toHaveAttribute('data-trailing-text');

    rerender(
      <Button>
        <Plus />
        新建并继续
        <ArrowRight />
      </Button>,
    );
    expect(button).not.toHaveAttribute('data-leading-text');
    expect(button).not.toHaveAttribute('data-trailing-text');

    rerender(
      <Button>
        点击
        <ArrowRight />
        继续
      </Button>,
    );
    expect(button).toHaveAttribute('data-leading-text', '');
    expect(button).toHaveAttribute('data-trailing-text', '');

    rerender(<Button>保存</Button>);
    expect(button).not.toHaveAttribute('data-leading-text');
    expect(button).not.toHaveAttribute('data-trailing-text');

    rerender(<Button loading>保存更改</Button>);
    expect(button).toHaveAttribute('data-loading-mode', 'overlay');
    expect(
      button.querySelector('.leaf-button__spinner-overlay > .leaf-button__spinner'),
    ).not.toBeNull();
    expect(button.querySelector('.leaf-button__spinner')).not.toHaveAttribute('data-icon');
    expect(button).not.toHaveAttribute('data-leading-text');
    expect(button).not.toHaveAttribute('data-trailing-text');

    rerender(
      <Button loading loadingMode="inline">
        保存更改
      </Button>,
    );
    expect(button).toHaveAttribute('data-loading-mode', 'inline');
    expect(button.querySelector('.leaf-button__spinner')).toHaveAttribute(
      'data-icon',
      'inline-start',
    );
    expect(button.querySelector('.leaf-button__spinner-overlay')).toBeNull();
  });

  it('keeps content slot and accessible name in default overlay loading mode without width animation', () => {
    const animate = vi.fn(
      () => ({ playState: 'running', cancel: vi.fn() }) as unknown as Animation,
    );
    const originalAnimate = HTMLElement.prototype.animate;
    HTMLElement.prototype.animate = animate;
    const widthSpy = vi
      .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
      .mockReturnValue(new DOMRect(0, 0, 84, 36));
    try {
      const { rerender } = render(<Button>保存更改</Button>);
      const button = screen.getByRole('button', { name: '保存更改' });
      expect(button.querySelector('.leaf-button__content')).toHaveTextContent('保存更改');

      rerender(<Button loading>保存更改</Button>);
      expect(screen.getByRole('button', { name: '保存更改' })).toBe(button);
      expect(button.querySelector('.leaf-button__content')).toHaveTextContent('保存更改');
      expect(button).toHaveAttribute('data-loading-mode', 'overlay');
      expect(animate).not.toHaveBeenCalled();
    } finally {
      widthSpy.mockRestore();
      HTMLElement.prototype.animate = originalAnimate;
    }
  });

  it('transitions width smoothly on inline loading changes and skips animation when motion is disabled', () => {
    let isLoading = false;
    const cancel = vi.fn();
    const animate = vi.fn(() => ({ playState: 'finished', cancel }) as unknown as Animation);
    const originalAnimate = HTMLElement.prototype.animate;
    HTMLElement.prototype.animate = animate;
    const widthSpy = vi
      .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
      .mockImplementation(() => new DOMRect(0, 0, isLoading ? 106 : 84, 36));
    try {
      const { rerender } = render(<Button loadingMode="inline">保存更改</Button>);
      isLoading = true;
      rerender(
        <Button loading loadingMode="inline">
          保存更改
        </Button>,
      );
      expect(animate).toHaveBeenCalledTimes(1);
      expect(animate).toHaveBeenLastCalledWith(
        [
          { width: '84px', overflow: 'clip' },
          { width: '106px', overflow: 'clip' },
        ],
        expect.objectContaining({ duration: expect.any(Number) }),
      );

      isLoading = false;
      rerender(<Button loadingMode="inline">保存更改</Button>);
      expect(animate).toHaveBeenCalledTimes(2);
      expect(animate).toHaveBeenLastCalledWith(
        [
          { width: '106px', overflow: 'clip' },
          { width: '84px', overflow: 'clip' },
        ],
        expect.objectContaining({ duration: expect.any(Number) }),
      );

      animate.mockClear();
      isLoading = false;
      rerender(
        <ConfigProvider theme={{ motion: false }}>
          <Button loadingMode="inline">保存更改</Button>
        </ConfigProvider>,
      );
      isLoading = true;
      rerender(
        <ConfigProvider theme={{ motion: false }}>
          <Button loading loadingMode="inline">
            保存更改
          </Button>
        </ConfigProvider>,
      );
      expect(animate).not.toHaveBeenCalled();
    } finally {
      widthSpy.mockRestore();
      HTMLElement.prototype.animate = originalAnimate;
    }
  });

  it('keeps icon-only buttons in overlay loading mode even when inline is requested', () => {
    render(
      <Button size="icon" aria-label="刷新" loading loadingMode="inline">
        <Plus />
      </Button>,
    );
    const button = screen.getByRole('button', { name: '刷新' });
    expect(button).toHaveAttribute('data-loading-mode', 'overlay');
    expect(
      button.querySelector('.leaf-button__spinner-overlay > .leaf-button__spinner'),
    ).not.toBeNull();
  });

  it('does not leak danger button state variables onto Popconfirm floating panels', () => {
    render(
      <Popconfirm title="移除此项目？" defaultOpen>
        <Button
          variant="danger"
          style={
            {
              '--leaf-color-primary': '#1677ff',
              '--leaf-button-hover-background': 'rgb(255, 120, 117)',
              '--leaf-button-active-background': 'rgb(217, 54, 62)',
            } as CSSProperties
          }
        >
          移除项目
        </Button>
      </Popconfirm>,
    );

    const floating = screen.getByRole('dialog').closest('.leaf-floating') as HTMLElement | null;
    expect(floating).not.toBeNull();
    expect(floating?.style.getPropertyValue('--leaf-color-primary')).toBe('#1677ff');
    expect(floating?.style.getPropertyValue('--leaf-button-hover-background')).toBe('');
    expect(floating?.style.getPropertyValue('--leaf-button-active-background')).toBe('');
    expect(screen.getByRole('button', { name: '取消' })).toHaveClass('leaf-button--outline');
  });
});
