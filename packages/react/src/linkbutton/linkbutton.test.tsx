import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ArrowUpRight, ExternalLink } from 'lucide-react';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { ConfigProvider } from '../config-provider/config-provider';
import { LinkButton } from './linkbutton';

describe('LinkButton', () => {
  it('renders an anchor when href is passed and a native button when omitted', async () => {
    const onAnchorClick = vi.fn((event) => event.preventDefault());
    const onButtonClick = vi.fn();

    render(
      <>
        <LinkButton href="/settings" onClick={onAnchorClick}>
          查看设置
        </LinkButton>
        <LinkButton onClick={onButtonClick}>重置筛选</LinkButton>
      </>,
    );

    const anchor = screen.getByRole('link', { name: '查看设置' });
    const button = screen.getByRole('button', { name: '重置筛选' });
    expect(anchor).toHaveAttribute('href', '/settings');
    expect(anchor).toHaveClass(
      'leaf-link-button',
      'leaf-link-button--primary',
      'leaf-link-button--md',
      'leaf-link-button--underline-hover',
    );
    expect(button).toHaveAttribute('type', 'button');
    expect(button).toHaveClass('leaf-link-button--primary', 'leaf-link-button--md');

    await userEvent.click(anchor);
    await userEvent.click(button);
    expect(onAnchorClick).toHaveBeenCalledOnce();
    expect(onButtonClick).toHaveBeenCalledOnce();
  });

  it('supports variant, size, underline modes, icon and external target defaults', () => {
    const { rerender } = render(
      <LinkButton
        href="https://example.com"
        variant="secondary"
        size="sm"
        underline="always"
        external
        icon={<ExternalLink data-testid="link-icon" aria-hidden="true" />}
      >
        外部文档
      </LinkButton>,
    );

    const anchor = screen.getByRole('link', { name: '外部文档' });
    expect(anchor).toHaveClass(
      'leaf-link-button--secondary',
      'leaf-link-button--sm',
      'leaf-link-button--underline-always',
    );
    expect(anchor).toHaveAttribute('target', '_blank');
    expect(anchor).toHaveAttribute('rel', 'noopener noreferrer');
    expect(screen.getByTestId('link-icon')).toBeInTheDocument();

    rerender(
      <LinkButton href="https://example.com" size="xs" underline={false} target="_self" rel="next">
        当前页打开
      </LinkButton>,
    );
    expect(anchor).toHaveClass('leaf-link-button--xs', 'leaf-link-button--underline-none');
    expect(anchor).toHaveAttribute('target', '_self');
    expect(anchor).toHaveAttribute('rel', 'next');
  });

  it('blocks clicks and removes navigation while disabled or loading on anchors and buttons', async () => {
    const onAnchorClick = vi.fn();
    const onButtonClick = vi.fn();
    const { rerender } = render(
      <>
        <LinkButton href="/danger" disabled onClick={onAnchorClick}>
          禁用链接
        </LinkButton>
        <LinkButton disabled onClick={onButtonClick}>
          禁用按钮
        </LinkButton>
      </>,
    );

    const disabledAnchor = screen.getByText('禁用链接');
    const disabledButton = screen.getByRole('button', { name: '禁用按钮' });
    expect(disabledAnchor.tagName).toBe('A');
    expect(disabledAnchor).not.toHaveAttribute('href');
    expect(disabledAnchor).toHaveAttribute('aria-disabled', 'true');
    expect(disabledAnchor).toHaveAttribute('tabindex', '-1');
    expect(disabledButton).toBeDisabled();

    await userEvent.click(disabledAnchor);
    await userEvent.click(disabledButton);
    expect(onAnchorClick).not.toHaveBeenCalled();
    expect(onButtonClick).not.toHaveBeenCalled();

    rerender(
      <>
        <LinkButton
          href="/sync"
          loading
          icon={<ArrowUpRight data-testid="anchor-icon" aria-hidden="true" />}
          onClick={onAnchorClick}
        >
          同步跳转
        </LinkButton>
        <LinkButton
          loading
          icon={<ArrowUpRight data-testid="btn-icon" aria-hidden="true" />}
          onClick={onButtonClick}
        >
          加载中
        </LinkButton>
      </>,
    );

    const loadingAnchor = screen.getByText('同步跳转');
    const loadingButton = screen.getByRole('button', { name: '加载中' });
    expect(loadingAnchor).not.toHaveAttribute('href');
    expect(loadingAnchor).toHaveAttribute('aria-disabled', 'true');
    expect(loadingAnchor).toHaveAttribute('aria-busy', 'true');
    expect(loadingAnchor).toHaveAttribute('data-loading', '');
    expect(loadingAnchor.querySelector('.leaf-link-button__spinner')).not.toBeNull();
    expect(screen.queryByTestId('anchor-icon')).toBeNull();

    expect(loadingButton).toBeDisabled();
    expect(loadingButton).toHaveAttribute('aria-busy', 'true');
    expect(loadingButton.querySelector('.leaf-link-button__spinner')).not.toBeNull();
    expect(screen.queryByTestId('btn-icon')).toBeNull();

    await userEvent.click(loadingAnchor);
    await userEvent.click(loadingButton);
    expect(onAnchorClick).not.toHaveBeenCalled();
    expect(onButtonClick).not.toHaveBeenCalled();
  });

  it('forwards refs and inherits ConfigProvider LinkButton defaults', () => {
    const anchorRef = createRef<HTMLAnchorElement>();
    const buttonRef = createRef<HTMLButtonElement>();

    render(
      <ConfigProvider components={{ LinkButton: { variant: 'secondary', underline: 'always' } }}>
        <LinkButton ref={anchorRef} href="/help">
          帮助中心
        </LinkButton>
        <LinkButton ref={buttonRef} type="submit" underline={false}>
          提交操作
        </LinkButton>
      </ConfigProvider>,
    );

    expect(anchorRef.current).toBe(screen.getByRole('link', { name: '帮助中心' }));
    expect(anchorRef.current).toHaveClass(
      'leaf-link-button--secondary',
      'leaf-link-button--underline-always',
    );
    expect(buttonRef.current).toBe(screen.getByRole('button', { name: '提交操作' }));
    expect(buttonRef.current).toHaveAttribute('type', 'submit');
    expect(buttonRef.current).toHaveClass(
      'leaf-link-button--secondary',
      'leaf-link-button--underline-none',
    );
  });
});
