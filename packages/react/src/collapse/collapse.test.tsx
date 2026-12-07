import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Bell, Shield } from 'lucide-react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Button, Collapse, Input } from '../index';

const items = [
  { key: 'first', label: 'First', children: <Input aria-label="Draft" /> },
  { key: 'disabled', label: 'Disabled', disabled: true, children: 'Hidden' },
  { key: 'last', label: 'Last', children: 'Last content' },
];
describe('Collapse', () => {
  it('keeps a visited draft, switches accordion panels and skips disabled headers', async () => {
    render(<Collapse items={items} defaultActiveKey="first" accordion />);
    await userEvent.type(screen.getByRole('textbox', { name: 'Draft' }), 'Keep me');
    await userEvent.click(screen.getByRole('button', { name: 'Last' }));
    expect(screen.getByRole('button', { name: 'First' })).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByRole('region', { name: 'Last' })).toBeInTheDocument();
    await userEvent.keyboard('{Home}{ArrowDown}');
    expect(screen.getByRole('button', { name: 'Last' })).toHaveFocus();
    await userEvent.click(screen.getByRole('button', { name: 'First' }));
    expect(screen.getByRole('textbox', { name: 'Draft' })).toHaveValue('Keep me');
  });
  it('supports controlled state and destroys closed content when requested', async () => {
    function Example() {
      const [keys, setKeys] = useState<string[]>([]);
      return <Collapse items={items} activeKey={keys} onChange={setKeys} destroyInactive />;
    }
    render(<Example />);
    await userEvent.click(screen.getByRole('button', { name: 'First' }));
    expect(screen.getByRole('textbox')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'First' }));
    expect(screen.queryByRole('textbox', { hidden: true })).toBeNull();
  });

  it('supports default vs separated variants, adaptive bordered defaults, and explicit bordered overrides', () => {
    const { rerender } = render(<Collapse items={items} aria-label="默认折叠" />);
    const root = screen.getByRole('region', { name: '默认折叠' });
    expect(root).toHaveClass(
      'leaf-collapse',
      'leaf-collapse--default',
      'leaf-collapse--indicator-chevron',
    );
    expect(root).not.toHaveClass('leaf-collapse--bordered');

    rerender(<Collapse items={items} bordered aria-label="默认折叠" />);
    expect(root).toHaveClass('leaf-collapse--default', 'leaf-collapse--bordered');

    rerender(<Collapse items={items} variant="separated" aria-label="默认折叠" />);
    expect(root).toHaveClass('leaf-collapse--separated', 'leaf-collapse--bordered');

    rerender(<Collapse items={items} variant="separated" bordered={false} aria-label="默认折叠" />);
    expect(root).toHaveClass('leaf-collapse--separated');
    expect(root).not.toHaveClass('leaf-collapse--bordered');
  });

  it('renders item icon, description, plus indicator and keeps extra actions independent when disabled', async () => {
    const onExtraClick = vi.fn();
    render(
      <Collapse
        variant="separated"
        indicator="plus"
        aria-label="设置分组"
        items={[
          {
            key: 'notifications',
            icon: <Bell data-testid="notify-icon" />,
            label: '通知偏好',
            description: '配置邮件与桌面推送提醒方式',
            children: '通知设置内容',
            extra: (
              <Button size="xs" onClick={onExtraClick}>
                重置
              </Button>
            ),
          },
          {
            key: 'security',
            icon: <Shield data-testid="security-icon" />,
            label: '安全策略',
            description: '已由团队管理员锁定',
            disabled: true,
            children: '安全详情',
            extra: (
              <Button size="xs" onClick={onExtraClick}>
                申请解锁
              </Button>
            ),
          },
        ]}
      />,
    );

    const root = screen.getByRole('region', { name: '设置分组' });
    expect(root).toHaveClass('leaf-collapse--indicator-plus');
    expect(screen.getByTestId('notify-icon').closest('.leaf-collapse__icon')).toHaveAttribute(
      'aria-hidden',
      'true',
    );
    expect(screen.getByText('配置邮件与桌面推送提醒方式')).toHaveClass(
      'leaf-collapse__description',
    );

    const resetButton = screen.getByRole('button', { name: '重置' });
    await userEvent.click(resetButton);
    expect(onExtraClick).toHaveBeenCalledTimes(1);
    const notifyTrigger = root.querySelector<HTMLButtonElement>('.leaf-collapse__trigger');
    expect(notifyTrigger).toHaveAttribute('aria-expanded', 'false');

    const unlockButton = screen.getByRole('button', { name: '申请解锁' });
    expect(unlockButton).toBeEnabled();
    await userEvent.click(unlockButton);
    expect(onExtraClick).toHaveBeenCalledTimes(2);
  });
});
