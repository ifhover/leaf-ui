import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { FilterBar, FilterBarTags } from './filter-bar';

describe('FilterBar & FilterBarTags', () => {
  it('渲染等分筛选按钮、激活态、展开态与计数角标，并禁用不可点击项', () => {
    const onSortClick = vi.fn();
    const onFilterClick = vi.fn();
    const onDisabledClick = vi.fn();

    render(
      <FilterBar
        items={[
          { key: 'sort', label: '价格从低到高', active: true, open: true, onClick: onSortClick },
          { key: 'disabled', label: '不可用', disabled: true, onClick: onDisabledClick },
          { key: 'drawer', label: '筛选', active: true, badge: 3, onClick: onFilterClick },
        ]}
      />,
    );

    const sortBtn = screen.getByRole('button', { name: '价格从低到高' });
    expect(sortBtn).toHaveAttribute('data-active', 'true');
    expect(sortBtn).toHaveAttribute('data-open', 'true');
    expect(sortBtn).toHaveAttribute('aria-expanded', 'true');
    fireEvent.click(sortBtn);
    expect(onSortClick).toHaveBeenCalledTimes(1);

    const disabledBtn = screen.getByRole('button', { name: '不可用' });
    expect(disabledBtn).toBeDisabled();
    fireEvent.click(disabledBtn);
    expect(onDisabledClick).not.toHaveBeenCalled();

    const drawerBtn = screen.getByRole('button', { name: '筛选(3)' });
    fireEvent.click(drawerBtn);
    expect(onFilterClick).toHaveBeenCalledTimes(1);
  });

  it('已选条件标签支持点击移除并固定展示右侧清空按钮', () => {
    const onRemoveTag = vi.fn();
    const onRemoveCustom = vi.fn();
    const onClear = vi.fn();

    const { container } = render(
      <FilterBarTags
        tags={[
          { key: 'price', label: '¥500 - 1,200' },
          { key: 'stock', label: '仅看现货', onRemove: onRemoveCustom },
        ]}
        onRemove={onRemoveTag}
        onClear={onClear}
      />,
    );

    expect(
      container.querySelector('[data-testid="leaf-m-filter-bar-tags-track"]'),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '移除条件：¥500 - 1,200' }));
    expect(onRemoveTag).toHaveBeenCalledWith('price');

    fireEvent.click(screen.getByRole('button', { name: '仅看现货' }));
    expect(onRemoveCustom).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: '清空' }));
    expect(onClear).toHaveBeenCalledTimes(1);
  });
});
