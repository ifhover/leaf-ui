import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AlignCenter, AlignLeft, AlignRight, Bold, ChevronDown, Italic } from 'lucide-react';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Button } from '../button/button';
import { ConfigProvider } from '../config-provider/config-provider';
import { Dropdown } from '../dropdown/dropdown';
import { ButtonGroup, ButtonGroupItem } from './buttongroup';

describe('ButtonGroup', () => {
  it('renders an attached group container with items and supports per-item selected state', () => {
    render(
      <ButtonGroup aria-label="对齐方式">
        <ButtonGroupItem selected>左对齐</ButtonGroupItem>
        <ButtonGroupItem>居中</ButtonGroupItem>
        <ButtonGroupItem selected={false}>右对齐</ButtonGroupItem>
      </ButtonGroup>,
    );

    const group = screen.getByRole('group', { name: '对齐方式' });
    const left = screen.getByRole('button', { name: '左对齐' });
    const center = screen.getByRole('button', { name: '居中' });
    const right = screen.getByRole('button', { name: '右对齐' });

    expect(group).toHaveClass(
      'leaf-button-group',
      'leaf-button-group--md',
      'leaf-button-group--attached',
    );
    expect(left).toHaveClass('leaf-button-group__item', 'leaf-button-group__item--selected');
    expect(left).toHaveAttribute('aria-pressed', 'true');
    expect(left).toHaveAttribute('data-selected', '');
    expect(center).not.toHaveAttribute('aria-pressed');
    expect(center).not.toHaveAttribute('data-selected');
    expect(right).toHaveAttribute('aria-pressed', 'false');
    expect(right).not.toHaveAttribute('data-selected');
  });

  it('supports uncontrolled and controlled single selection via value/defaultValue/onValueChange', async () => {
    const onValueChange = vi.fn();
    const { rerender } = render(
      <ButtonGroup defaultValue="week" onValueChange={onValueChange} aria-label="视图切换">
        <ButtonGroupItem value="day">日</ButtonGroupItem>
        <ButtonGroupItem value="week">周</ButtonGroupItem>
        <ButtonGroupItem value="month">月</ButtonGroupItem>
      </ButtonGroup>,
    );

    const day = screen.getByRole('button', { name: '日' });
    const week = screen.getByRole('button', { name: '周' });
    const month = screen.getByRole('button', { name: '月' });

    expect(week).toHaveAttribute('aria-pressed', 'true');
    expect(day).toHaveAttribute('aria-pressed', 'false');

    await userEvent.click(week);
    expect(onValueChange).not.toHaveBeenCalled();

    await userEvent.click(month);
    expect(onValueChange).toHaveBeenCalledWith('month');
    expect(month).toHaveAttribute('aria-pressed', 'true');
    expect(week).toHaveAttribute('aria-pressed', 'false');

    rerender(
      <ButtonGroup value="day" onValueChange={onValueChange} aria-label="视图切换">
        <ButtonGroupItem value="day">日</ButtonGroupItem>
        <ButtonGroupItem value="week">周</ButtonGroupItem>
        <ButtonGroupItem value="month">月</ButtonGroupItem>
      </ButtonGroup>,
    );

    expect(day).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(week);
    expect(onValueChange).toHaveBeenLastCalledWith('week');
    expect(day).toHaveAttribute('aria-pressed', 'true');
  });

  it('supports multiple selection mode across ButtonGroupItem controls', async () => {
    const onValueChange = vi.fn();
    render(
      <ButtonGroup
        multiple
        size="sm"
        defaultValue={['bold']}
        onValueChange={onValueChange}
        aria-label="文本样式"
      >
        <ButtonGroupItem value="bold" size="icon" aria-label="加粗">
          <Bold />
        </ButtonGroupItem>
        <ButtonGroupItem value="italic" size="icon" aria-label="斜体">
          <Italic />
        </ButtonGroupItem>
      </ButtonGroup>,
    );

    const bold = screen.getByRole('button', { name: '加粗' });
    const italic = screen.getByRole('button', { name: '斜体' });
    expect(bold).toHaveClass('leaf-button-group__item--icon-sm');
    expect(bold).toHaveAttribute('aria-pressed', 'true');
    expect(italic).toHaveAttribute('aria-pressed', 'false');

    await userEvent.click(italic);
    expect(onValueChange).toHaveBeenLastCalledWith(['bold', 'italic']);
    expect(italic).toHaveAttribute('aria-pressed', 'true');

    await userEvent.click(bold);
    expect(onValueChange).toHaveBeenLastCalledWith(['italic']);
    expect(bold).toHaveAttribute('aria-pressed', 'false');
  });

  it('propagates size, variant, disabled and adapts icon triggers across Button and Dropdown', async () => {
    const primaryClick = vi.fn();
    const copyClick = vi.fn();
    const submit = vi.fn((event) => event.preventDefault());

    const { rerender } = render(
      <form onSubmit={submit}>
        <ButtonGroup size="sm" variant="solid" aria-label="保存操作组">
          <Button type="submit" onClick={primaryClick}>
            保存
          </Button>
          <Dropdown items={[{ key: 'copy', label: '保存副本', onClick: copyClick }]}>
            <Button size="icon" aria-label="更多保存方式">
              <ChevronDown />
            </Button>
          </Dropdown>
        </ButtonGroup>
      </form>,
    );

    const main = screen.getByRole('button', { name: '保存' });
    const more = screen.getByRole('button', { name: '更多保存方式' });
    const group = main.closest('[role="group"]');
    expect(group).toHaveClass(
      'leaf-button-group',
      'leaf-button-group--sm',
      'leaf-button-group--attached',
      'leaf-button-group--filled',
    );
    expect(main).toHaveClass('leaf-button--sm', 'leaf-button--solid');
    expect(more).toHaveClass('leaf-button--icon-sm', 'leaf-button--solid');
    expect(more).toHaveAttribute('type', 'button');

    await userEvent.click(more);
    const menu = screen.getByRole('menu');
    expect(menu.closest('.leaf-dropdown')).toHaveClass('leaf-dropdown--sm');
    await userEvent.click(screen.getByRole('menuitem', { name: '保存副本' }));
    expect(copyClick).toHaveBeenCalledOnce();
    expect(primaryClick).not.toHaveBeenCalled();
    expect(submit).not.toHaveBeenCalled();

    await userEvent.click(main);
    expect(primaryClick).toHaveBeenCalledOnce();
    expect(submit).toHaveBeenCalledOnce();

    rerender(
      <form onSubmit={submit}>
        <ButtonGroup size="xs" variant="danger" attached={false} disabled aria-label="保存操作组">
          <Button disabled={false} variant="outline">
            保存
          </Button>
          <Dropdown items={[{ key: 'copy', label: '保存副本', onClick: copyClick }]}>
            <Button size="icon" aria-label="更多保存方式">
              <ChevronDown />
            </Button>
          </Dropdown>
        </ButtonGroup>
      </form>,
    );

    expect(group).toHaveClass('leaf-button-group', 'leaf-button-group--xs');
    expect(group).not.toHaveClass('leaf-button-group--attached');
    expect(main).toHaveClass('leaf-button--xs', 'leaf-button--outline');
    expect(more).toHaveClass('leaf-button--icon-xs', 'leaf-button--danger');
    expect(main).toBeDisabled();
    expect(more).toBeDisabled();

    more.focus();
    await userEvent.keyboard('{ArrowDown}');
    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('respects ConfigProvider Button size without explicit group size and forwards group/item defaults & refs', async () => {
    const groupRef = createRef<HTMLDivElement>();
    const itemRef = createRef<HTMLButtonElement>();
    const onItemClick = vi.fn();

    render(
      <ConfigProvider
        components={{
          Button: { size: 'sm' },
          ButtonGroupItem: { size: 'icon' },
        }}
      >
        <ButtonGroup ref={groupRef} aria-label="混合组">
          <Button>保存</Button>
          <Button size="icon" aria-label="更多">
            <ChevronDown />
          </Button>
        </ButtonGroup>
        <ButtonGroup size="xs" disabled aria-label="禁用分组">
          <ButtonGroupItem ref={itemRef} loading onClick={onItemClick} aria-label="左对齐">
            <AlignLeft />
          </ButtonGroupItem>
          <ButtonGroupItem aria-label="居中">
            <AlignCenter />
          </ButtonGroupItem>
          <ButtonGroupItem aria-label="右对齐">
            <AlignRight />
          </ButtonGroupItem>
        </ButtonGroup>
      </ConfigProvider>,
    );

    expect(groupRef.current).toBe(screen.getByRole('group', { name: '混合组' }));
    expect(screen.getByRole('button', { name: '保存' })).toHaveClass('leaf-button--sm');
    expect(screen.getByRole('button', { name: '更多' })).toHaveClass('leaf-button--icon-sm');

    expect(itemRef.current).toBe(screen.getByRole('button', { name: '左对齐' }));
    expect(itemRef.current).toHaveClass('leaf-button-group__item--icon-xs');
    expect(itemRef.current).toBeDisabled();
    expect(itemRef.current).toHaveAttribute('aria-busy', 'true');
    expect(itemRef.current?.querySelector('.leaf-button-group__spinner')).not.toBeNull();

    await userEvent.click(itemRef.current as HTMLButtonElement);
    expect(onItemClick).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: '居中' })).toBeDisabled();
  });
});
