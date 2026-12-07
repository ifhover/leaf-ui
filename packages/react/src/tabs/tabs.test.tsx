import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Tabs } from './tabs';

const items = [
  { key: 'one', label: 'First', children: <input aria-label="Draft" /> },
  { key: 'disabled', label: 'Disabled', disabled: true, children: 'Disabled content' },
  { key: 'two', label: 'Second', children: 'Second content' },
];
describe('Tabs', () => {
  it('supports the segmented appearance while preserving tab semantics', () => {
    render(
      <Tabs
        type="segmented"
        block
        aria-label="Content ranking"
        items={[
          { key: 'popular', label: 'Popular' },
          { key: 'latest', label: 'Latest' },
        ]}
      />,
    );
    const root = screen.getByRole('tablist').closest('.leaf-tabs');
    expect(root).toHaveClass('leaf-tabs--segmented', 'leaf-tabs--block');
    expect(screen.getByRole('tab', { name: 'Popular' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.queryByRole('tabpanel')).toBeNull();
  });
  it('switches header-only views without empty panels or dangling ARIA references', async () => {
    const change = vi.fn();
    const views = [
      { key: 'week', label: 'Week' },
      { key: 'disabled', label: 'Disabled', disabled: true },
      { key: 'month', label: 'Month' },
    ];
    const { container, rerender } = render(
      <Tabs type="card" block items={views} onChange={change} />,
    );
    const week = screen.getByRole('tab', { name: 'Week' });
    expect(week).not.toHaveAttribute('aria-controls');
    expect(container.querySelector('.leaf-tabs__panels')).toBeNull();
    week.focus();
    await userEvent.keyboard('{ArrowRight}');
    const month = screen.getByRole('tab', { name: 'Month' });
    expect(month).toHaveFocus();
    expect(month).toHaveAttribute('aria-selected', 'true');
    expect(change).toHaveBeenLastCalledWith('month');
    rerender(<Tabs type="card" items={views.map((item) => ({ ...item, children: item.label }))} />);
    const panel = screen.getByRole('tabpanel');
    expect(panel).toHaveAccessibleName('Month');
    expect(month).toHaveAttribute('aria-controls', panel.id);
  });
  it('removes the whole surface after the last close and restores it when items are added', async () => {
    const onAdd = vi.fn();
    function Example() {
      const initial = items
        .filter((item) => !item.disabled)
        .map((item) => ({ ...item, closable: true }));
      const [list, setList] = useState(initial);
      return (
        <>
          <div data-testid="tabs-host">
            <Tabs
              items={list}
              type="card"
              onAdd={onAdd}
              extra={<span>Extra actions</span>}
              onClose={(key) => setList((current) => current.filter((item) => item.key !== key))}
            />
          </div>
          <button type="button" onClick={() => setList(initial)}>
            Restore tabs
          </button>
        </>
      );
    }
    render(<Example />);
    await userEvent.click(screen.getByRole('button', { name: '关闭标签页 First' }));
    await userEvent.click(screen.getByRole('button', { name: '关闭标签页 Second' }));
    expect(screen.getByTestId('tabs-host')).toBeEmptyDOMElement();
    expect(screen.queryByRole('tablist')).toBeNull();
    expect(screen.queryByText('Extra actions')).toBeNull();
    expect(onAdd).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Restore tabs' }));
    expect(screen.getAllByRole('tab')).toHaveLength(2);
    await userEvent.click(screen.getByRole('tab', { name: 'First' }));
    expect(screen.getByRole('tab', { name: 'First' })).toHaveAttribute('aria-selected', 'true');
    await userEvent.click(screen.getByRole('tab', { name: 'Second' }));
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Second content');
  });

  it('closes an active tab and moves selection and focus to a surviving tab', async () => {
    function Example() {
      const [list, setList] = useState(items.map((item) => ({ ...item, closable: true })));
      return (
        <Tabs
          items={list}
          onClose={(key) => setList((list) => list.filter((item) => item.key !== key))}
        />
      );
    }
    render(<Example />);
    await userEvent.click(screen.getByRole('button', { name: '关闭标签页 First' }));
    expect(screen.queryByRole('tab', { name: 'First' })).toBeNull();
    expect(screen.getByRole('tab', { name: 'Second' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tab', { name: 'Second' })).toHaveFocus();
  });
  it('skips disabled tabs, activates using arrow keys and preserves visited panel state', async () => {
    render(<Tabs items={items} aria-label="Project" />);
    const first = screen.getByRole('tab', { name: 'First' });
    expect(screen.getByRole('tabpanel')).toHaveAccessibleName('First');
    await userEvent.type(screen.getByRole('textbox'), 'draft');
    first.focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Second' })).toHaveFocus();
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Second content');
    await userEvent.keyboard('{Home}');
    expect(screen.getByRole('textbox')).toHaveValue('draft');
  });
  it('supports manual activation, controlled keys and destroying inactive panels', async () => {
    const change = vi.fn();
    const { rerender } = render(
      <Tabs items={items} activationMode="manual" activeKey="one" onChange={change} />,
    );
    await userEvent.click(screen.getByRole('tab', { name: 'First' }));
    await userEvent.keyboard('{End}');
    expect(screen.getByRole('tab', { name: 'First' })).toHaveAttribute('aria-selected', 'true');
    await userEvent.keyboard('{Enter}');
    expect(change).toHaveBeenCalledWith('two');
    rerender(<Tabs items={items} activeKey="two" destroyInactive />);
    expect(within(screen.getByRole('tabpanel')).getByText('Second content')).toBeInTheDocument();
    expect(screen.queryByRole('textbox', { hidden: true })).toBeNull();
  });

  it('applies appearance modifier classes for line, card and segmented tabs', () => {
    const { rerender } = render(
      <Tabs
        type="segmented"
        aria-label="Map scope"
        items={[
          { key: 'global', label: 'Global' },
          { key: 'province', label: 'Province' },
        ]}
      />,
    );
    const root = screen.getByRole('tablist').closest('.leaf-tabs');
    expect(root).toHaveClass('leaf-tabs--segmented');
    rerender(
      <Tabs
        type="card"
        aria-label="Map scope"
        items={[
          { key: 'global', label: 'Global' },
          { key: 'province', label: 'Province' },
        ]}
      />,
    );
    expect(root).toHaveClass('leaf-tabs--card');
  });

  it('supports divided=false and prefix slot inside header without breaking tablist navigation', () => {
    render(
      <Tabs
        type="line"
        divided={false}
        prefix={<span data-testid="tabs-prefix">Section</span>}
        aria-label="Views"
        items={[
          { key: 'a', label: 'A' },
          { key: 'b', label: 'B' },
        ]}
      />,
    );
    const root = screen.getByRole('tablist').closest('.leaf-tabs');
    expect(root).toHaveClass('leaf-tabs--undivided');
    const header = root?.querySelector('.leaf-tabs__header');
    const prefix = header?.querySelector('.leaf-tabs__prefix');
    const viewport = header?.querySelector('.leaf-tabs__viewport');
    expect(prefix).toHaveTextContent('Section');
    expect(header?.firstElementChild).toBe(prefix);
    expect(prefix?.nextElementSibling).toBe(viewport);
  });

  it('renders trailing count badges including zero while omitting nullish and false counts', async () => {
    const itemsWithCount = [
      { key: 'all', label: '全部', count: 12 },
      { key: 'unread', label: '未读', count: 0 },
      { key: 'archived', label: '归档', count: null },
      { key: 'muted', label: '免打扰', count: false as unknown as number },
      { key: 'custom', label: '告警', count: '99+' },
    ];
    const { rerender } = render(<Tabs type="line" aria-label="计数标签" items={itemsWithCount} />);

    const allTab = screen.getByRole('tab', { name: /全部/ });
    const unreadTab = screen.getByRole('tab', { name: /未读/ });
    const archivedTab = screen.getByRole('tab', { name: '归档' });
    const mutedTab = screen.getByRole('tab', { name: '免打扰' });
    const customTab = screen.getByRole('tab', { name: /告警/ });

    expect(allTab.querySelector('.leaf-tabs__count')).toHaveTextContent('12');
    expect(unreadTab.querySelector('.leaf-tabs__count')).toHaveTextContent('0');
    expect(archivedTab.querySelector('.leaf-tabs__count')).toBeNull();
    expect(mutedTab.querySelector('.leaf-tabs__count')).toBeNull();
    expect(customTab.querySelector('.leaf-tabs__count')).toHaveTextContent('99+');

    await userEvent.click(unreadTab);
    expect(unreadTab).toHaveAttribute('aria-selected', 'true');
    expect(unreadTab.querySelector('.leaf-tabs__count')).toHaveTextContent('0');

    rerender(<Tabs type="card" aria-label="计数标签" items={itemsWithCount} />);
    expect(
      screen.getByRole('tab', { name: /全部/ }).querySelector('.leaf-tabs__count'),
    ).toHaveTextContent('12');

    rerender(<Tabs type="segmented" aria-label="计数标签" items={itemsWithCount} />);
    expect(
      screen.getByRole('tab', { name: /告警/ }).querySelector('.leaf-tabs__count'),
    ).toHaveTextContent('99+');
  });
});
