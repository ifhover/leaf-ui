import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Select, type SelectOption, type SelectOptionGroup } from './select';

const options = [
  { label: '设计', value: 'design' },
  { label: '归档', value: 'archived', disabled: true },
  { label: '产品', value: 'product' },
];
describe('Select custom popup', () => {
  it('refreshes selected records and keeps remote labels and callback order when options change', async () => {
    const change = vi.fn();
    const selected = ['product', 'design'];
    const { rerender } = render(
      <Select options={options} multiple value={selected} onChange={change} />,
    );
    const refreshed = { value: 'product', label: '新产品' };
    const added = { value: 'new', label: '新团队' };
    rerender(<Select options={[refreshed, added]} multiple value={selected} onChange={change} />);
    expect(screen.getByRole('button', { name: '移除 新产品' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '移除 设计' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('combobox'));
    await userEvent.click(screen.getByRole('option', { name: '新团队' }));
    expect(change).toHaveBeenLastCalledWith(
      ['product', 'design', 'new'],
      [refreshed, options[0], added],
    );
  });
  it('reuses search results while moving the highlight and refreshes them for new options', () => {
    const filter = vi.fn((query: string, option: SelectOption) =>
      String(option.label).includes(query),
    );
    const { rerender } = render(<Select options={options} showSearch filterOption={filter} />);
    fireEvent.click(screen.getByRole('combobox'));
    fireEvent.change(screen.getByRole('combobox'), { target: { value: '产品' } });
    const option = screen.getByRole('option', { name: '产品' });
    filter.mockClear();
    fireEvent.mouseEnter(option);
    expect(option).toHaveAttribute('data-highlighted', 'true');
    expect(filter).not.toHaveBeenCalled();
    rerender(
      <Select
        options={[{ value: 'updated', label: '产品二组' }]}
        showSearch
        filterOption={filter}
      />,
    );
    expect(screen.getByRole('option', { name: '产品二组' })).toBeInTheDocument();
    expect(filter).toHaveBeenCalled();
  });
  it('clears without reporting an option whose value is the empty string', () => {
    const change = vi.fn();
    render(
      <Select
        options={[{ value: '', label: 'Empty' }, ...options]}
        defaultValue="design"
        allowClear
        onChange={change}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: '清除选择' }));
    expect(change).toHaveBeenLastCalledWith('', undefined);
  });
  it('caps selections while allowing removal and collapses extra tags', async () => {
    const change = vi.fn();
    const { container } = render(
      <Select
        options={options}
        multiple
        defaultValue={['design', 'product']}
        maxCount={2}
        maxTagCount={1}
        onChange={change}
      />,
    );
    expect(
      container.querySelectorAll('.leaf-select__content > .leaf-select__tag:not([hidden])'),
    ).toHaveLength(2);
    expect(screen.getByText('+1')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('combobox'));
    await userEvent.click(screen.getByRole('option', { name: '设计' }));
    expect(change).toHaveBeenLastCalledWith(['product'], [options[2]]);
    expect(screen.getByRole('option', { name: '设计' })).not.toBeDisabled();
  });
  it('disables new selections at the cap and skips them during keyboard navigation', async () => {
    render(<Select options={options} multiple maxCount={1} defaultValue={['design']} />);
    await userEvent.click(screen.getByRole('combobox'));
    expect(screen.getByRole('option', { name: '产品' })).toBeDisabled();
    await userEvent.keyboard('{End}{Enter}');
    expect(screen.getByRole('option', { name: '产品' })).not.toBeDisabled();
    expect(screen.getByRole('option', { name: '设计' })).toHaveAttribute('aria-selected', 'false');
  });
  it('opens once from container padding, retains focus and keeps clear actions from reopening', async () => {
    const onOpenChange = vi.fn();
    const click = vi.fn();
    const { container } = render(
      <Select
        options={options}
        defaultValue="design"
        allowClear
        onOpenChange={onOpenChange}
        onClick={click}
      />,
    );
    const root = container.querySelector('.leaf-select') as HTMLElement;
    await userEvent.click(root);
    expect(screen.getByRole('combobox')).toHaveFocus();
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    expect(onOpenChange.mock.calls).toEqual([[true]]);
    expect(click).toHaveBeenCalledOnce();
    await userEvent.click(screen.getByRole('button', { name: '清除选择' }));
    expect(screen.queryByRole('listbox')).toBeNull();
    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
    expect(screen.getByRole('combobox')).toHaveValue('');
  });
  it('shows loading and custom empty content, and renders option details without changing their value', async () => {
    const { rerender } = render(<Select options={[]} loading />);
    await userEvent.click(screen.getByRole('combobox'));
    expect(screen.getByRole('listbox')).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByText('处理中')).toBeInTheDocument();
    expect(screen.getByText('处理中').parentElement?.querySelector('svg')).toHaveAttribute(
      'aria-hidden',
      'true',
    );
    rerender(<Select options={[]} notFoundContent="没有团队" />);
    expect(screen.getByText('没有团队')).toBeInTheDocument();
    expect(screen.getByText('没有团队').parentElement?.querySelector('svg')).not.toHaveClass(
      'leaf-floating__loading-icon',
    );
    rerender(
      <Select options={options} optionRender={(option) => <span>{option.label}团队</span>} />,
    );
    await userEvent.click(screen.getByRole('option', { name: '产品团队' }));
    expect(screen.getByRole('combobox')).toHaveValue('产品');
  });
  it('filters only existing options and restores selection after a discarded query', async () => {
    const change = vi.fn();
    render(<Select options={options} showSearch defaultValue="design" onChange={change} />);
    const input = screen.getByRole('combobox');
    await userEvent.click(input);
    await userEvent.type(input, '产品');
    expect(screen.getAllByRole('option')).toHaveLength(1);
    await userEvent.keyboard('{Enter}');
    expect(change).toHaveBeenCalledWith('product', options[2]);
    await userEvent.click(input);
    await userEvent.type(input, 'unlisted');
    expect(screen.queryByRole('option')).toBeNull();
    await userEvent.keyboard('{Enter}{Escape}');
    expect(change).toHaveBeenCalledOnce();
    expect(input).toHaveValue('产品');
  });
  it('keeps the selected label in the same input on reopen and replaces it on search', async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();
    const change = vi.fn();
    render(
      <Select
        options={options}
        showSearch
        defaultValue="design"
        onSearch={onSearch}
        onChange={change}
      />,
    );
    const input = screen.getByRole('combobox') as HTMLInputElement;
    await user.click(input);
    expect(input).toHaveValue('设计');
    expect(screen.getAllByRole('option')).toHaveLength(3);
    expect(onSearch).not.toHaveBeenCalled();
    await user.keyboard('产品');
    expect(input).toHaveValue('产品');
    expect(screen.getAllByRole('option')).toHaveLength(1);
    await user.keyboard('{Enter}');
    expect(input).toHaveValue('产品');
    expect(change).toHaveBeenLastCalledWith('product', options[2]);
    // A new search may start directly from the focused, closed control.
    await user.keyboard('设计');
    expect(input).toHaveValue('设计');
    expect(screen.getAllByRole('option')).toHaveLength(1);
    await user.keyboard('{Escape}');
    expect(screen.getByRole('combobox')).toBe(input);
    expect(input).toHaveValue('产品');
  });
  it('keeps an explicitly cleared search empty until dismissal without changing the selection', async () => {
    const user = userEvent.setup();
    render(
      <form aria-label="Search form">
        <Select options={options} showSearch name="team" defaultValue="design" />
      </form>,
    );
    const input = screen.getByRole('combobox');
    await user.click(input);
    await user.keyboard('{Backspace}');
    expect(input).toHaveValue('');
    expect(screen.getAllByRole('option')).toHaveLength(3);
    expect(new FormData(screen.getByRole('form') as HTMLFormElement).get('team')).toBe('design');
    await user.keyboard('{Escape}');
    expect(input).toHaveValue('设计');
  });
  it('starts a fresh search on paste and preserves composition and consumer event handlers', async () => {
    const user = userEvent.setup();
    const onPaste = vi.fn();
    const onCompositionStart = vi.fn();
    const change = vi.fn();
    render(
      <Select
        options={options}
        showSearch
        defaultValue="design"
        onPaste={onPaste}
        onCompositionStart={onCompositionStart}
        onChange={change}
      />,
    );
    const input = screen.getByRole('combobox');
    await user.click(input);
    await user.paste('产品');
    expect(input).toHaveValue('产品');
    expect(onPaste).toHaveBeenCalledOnce();
    await user.keyboard('{Escape}');
    fireEvent.compositionStart(input);
    expect(onCompositionStart).toHaveBeenCalledOnce();
    fireEvent.change(input, { target: { value: '产品' } });
    fireEvent.keyDown(input, { key: 'Enter', isComposing: true });
    expect(change).not.toHaveBeenCalled();
    fireEvent.compositionEnd(input);
    await user.keyboard('{Enter}');
    expect(change).toHaveBeenLastCalledWith('product', options[2]);
  });
  it('submits repeated values for multiple selection, removes tags and resets defaults', async () => {
    render(
      <form aria-label="Teams">
        <Select
          options={options}
          multiple
          showSearch
          name="teams"
          required
          defaultValue={['design']}
          allowClear
        />
        <button type="reset">Reset</button>
      </form>,
    );
    const form = screen.getByRole('form') as HTMLFormElement;
    const input = screen.getByRole('combobox');
    await userEvent.click(input);
    await userEvent.click(screen.getByRole('option', { name: '产品' }));
    expect(input).toHaveAttribute('aria-expanded', 'true');
    expect(new FormData(form).getAll('teams')).toEqual(['design', 'product']);
    await userEvent.keyboard('{Backspace}');
    expect(new FormData(form).getAll('teams')).toEqual(['design']);
    await userEvent.click(screen.getByRole('button', { name: '移除 设计' }));
    expect(form.checkValidity()).toBe(false);
    expect(new FormData(form).getAll('teams')).toEqual([]);
    await userEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(new FormData(form).getAll('teams')).toEqual(['design']);
    expect(form.checkValidity()).toBe(true);
  });
  it('mounts a portaled listbox, selects an option and returns focus to its ref', async () => {
    const ref = createRef<HTMLInputElement>();
    const onChange = vi.fn();
    const { container } = render(
      <Select ref={ref} aria-label="团队" options={options} onChange={onChange} />,
    );
    const trigger = screen.getByRole('combobox');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(container.querySelector('select')).toBeNull();
    await userEvent.click(trigger);
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    expect(container.contains(screen.getByRole('listbox'))).toBe(false);
    await userEvent.click(screen.getByRole('option', { name: '产品' }));
    expect(onChange).toHaveBeenCalledWith('product', options[2]);
    expect(trigger).toHaveValue('产品');
    expect(trigger).toHaveFocus();
    expect(ref.current).toBe(trigger);
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });
  it('skips disabled options with arrows, supports Home/End and dismisses without committing', async () => {
    render(<Select aria-label="团队" options={options} />);
    const trigger = screen.getByRole('combobox');
    await userEvent.tab();
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{Enter}');
    expect(trigger).toHaveValue('产品');
    await userEvent.keyboard('{ArrowDown}{Home}{Enter}');
    expect(trigger).toHaveValue('设计');
    await userEvent.keyboard('{ArrowDown}{End}{Escape}');
    expect(trigger).toHaveValue('设计');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });
  it('supports controlled values, clear actions, outside click and disabled state', async () => {
    function Example() {
      const [value, setValue] = useState('design');
      return (
        <>
          <Select
            value={value}
            onChange={setValue}
            options={options}
            aria-label="团队"
            allowClear
          />
          <button type="button">外部操作</button>
        </>
      );
    }
    const { rerender } = render(<Example />);
    const trigger = screen.getByRole('combobox');
    await userEvent.click(screen.getByRole('button', { name: '清除选择' }));
    expect(trigger).toHaveValue('');
    await userEvent.click(trigger);
    await userEvent.click(screen.getByRole('button', { name: '外部操作' }));
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    rerender(<Select options={options} aria-label="团队" disabled status="error" />);
    expect(screen.getByRole('combobox')).toBeDisabled();
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-invalid', 'true');
  });
  it('keeps form required validation and submission values without native picker UI', async () => {
    render(
      <form aria-label="表单">
        <Select name="team" required options={options} aria-label="团队" />
      </form>,
    );
    const form = screen.getByRole('form') as HTMLFormElement;
    expect(form.checkValidity()).toBe(false);
    expect(screen.getByRole('combobox')).toHaveFocus();
    await userEvent.click(screen.getByRole('combobox'));
    await userEvent.click(screen.getByRole('option', { name: '设计' }));
    expect(form.checkValidity()).toBe(true);
    expect(new FormData(form).get('team')).toBe('design');
  });
  it('suppresses searchable attributes and toggles data-open across readonly and searchable selects', async () => {
    const { container, rerender } = render(
      <Select aria-label="只读搜索" options={options} showSearch inputReadOnly />,
    );
    const root = container.querySelector('.leaf-select') as HTMLElement;
    const input = screen.getByRole('combobox');
    expect(root).not.toHaveAttribute('data-searchable');
    expect(root).not.toHaveAttribute('data-open');
    expect(input).toHaveAttribute('readonly');
    expect(input).not.toHaveAttribute('aria-autocomplete');
    await userEvent.click(input);
    expect(root).toHaveAttribute('data-open', '');
    await userEvent.click(input);
    expect(root).not.toHaveAttribute('data-open');

    rerender(<Select aria-label="可搜索" options={options} showSearch />);
    expect(root).toHaveAttribute('data-searchable', '');
    expect(input).not.toHaveAttribute('readonly');
    expect(input).toHaveAttribute('aria-autocomplete', 'list');
    await userEvent.click(input);
    expect(root).toHaveAttribute('data-open', '');
    await userEvent.click(screen.getByRole('option', { name: '设计' }));
    expect(root).not.toHaveAttribute('data-open');
    expect(input).toHaveFocus();
  });
  it('applies an internal minimum popup width for trigger and auto modes while honoring fixed widths and popupStyle', async () => {
    const { rerender } = render(<Select aria-label="默认宽度" options={options} open />);
    const panel = () => document.querySelector('.leaf-select__panel') as HTMLElement;
    const minWidthPattern = /^min\(120px,\s*(?:calc\(100vw - 24px\)|-24px \+ 100vw)\)$/u;
    await waitFor(() => {
      expect(panel().style.minWidth).toMatch(minWidthPattern);
    });

    rerender(<Select aria-label="自适应宽度" options={options} popupWidth="auto" open />);
    await waitFor(() => {
      expect(panel().style.width).toBe('max-content');
      expect(panel().style.minWidth).toMatch(minWidthPattern);
    });

    rerender(<Select aria-label="固定宽度" options={options} popupWidth={80} open />);
    await waitFor(() => {
      expect(panel().style.width).toBe('80px');
      expect(panel().style.minWidth).toBe('');
    });

    rerender(
      <Select aria-label="自定义最小宽度" options={options} popupStyle={{ minWidth: 96 }} open />,
    );
    await waitFor(() => {
      expect(panel().style.minWidth).toBe('96px');
    });
  });

  it('prioritizes prefix matches, keeps groups intact, and highlights matched text cleanly', async () => {
    const grouped: (SelectOption | SelectOptionGroup)[] = [
      {
        label: 'Fruits',
        options: [
          { value: 'pineapple', label: 'Pineapple' },
          { value: 'apricot', label: 'Apricot' },
          { value: 'apple', label: 'Apple' },
        ],
      },
      {
        label: 'Vegetables',
        options: [
          { value: 'caper', label: 'Caper' },
          { value: 'asparagus', label: 'Asparagus' },
          { value: 'ap-greens', label: 'AP Greens' },
        ],
      },
    ];
    render(<Select aria-label="水果检索" options={grouped} showSearch allowCreate />);
    const input = screen.getByRole('combobox');
    await userEvent.click(input);
    await userEvent.type(input, 'ap');

    const renderedOptions = screen.getAllByRole('option');
    expect(renderedOptions.map((item) => item.textContent?.trim())).toEqual([
      'Apricot',
      'Apple',
      'Pineapple',
      'AP Greens',
      'Caper',
      '创建 “ap”',
    ]);
    // Accessible name stays contiguous through <mark> tags, and createOption has no highlight mark.
    expect(screen.getByRole('option', { name: 'Apple' })).toBeInTheDocument();
    expect(renderedOptions[1]?.querySelector('mark.leaf-select__match')?.textContent).toBe('Ap');
    expect(renderedOptions[2]?.querySelector('mark.leaf-select__match')?.textContent).toBe('ap');
    expect(renderedOptions[5]?.querySelector('mark.leaf-select__match')).toBeNull();

    const groups = [...document.querySelectorAll('.leaf-select__group')].map(
      (el) => el.textContent,
    );
    expect(groups).toEqual(['Fruits', 'Vegetables']);
  });

  it('preserves caller order for filterOption=false and custom filters, and supports JSX labels + optionRender context', async () => {
    const CustomTag = ({ text }: { text: string }) => <em data-testid="custom">{text}</em>;
    const { rerender } = render(
      <Select
        aria-label="自定义渲染"
        showSearch
        filterOption={false}
        options={[
          { value: 'grape', label: 'Grape' },
          { value: 'apple', label: 'Apple' },
          {
            value: 'pie',
            label: (
              <span>
                Sweet <strong>Apple</strong> Pie
              </span>
            ),
          },
          { value: 'badge', label: <CustomTag text="Apple" />, searchLabel: 'Apple' },
        ]}
      />,
    );
    const input = screen.getByRole('combobox');
    await userEvent.click(input);
    await userEvent.type(input, 'ap');

    const items = screen.getAllByRole('option');
    // filterOption={false} preserves backend/caller order instead of resorting.
    expect(items.map((el) => el.textContent)).toEqual([
      'Grape',
      'Apple',
      'Sweet Apple Pie',
      'Apple',
    ]);
    // Intrinsic JSX children get highlighted, while CustomTag stays untouched.
    expect(items[2]?.querySelector('strong mark.leaf-select__match')?.textContent).toBe('Ap');
    expect(items[3]?.querySelector('mark.leaf-select__match')).toBeNull();

    rerender(
      <Select
        aria-label="自定义渲染"
        showSearch
        options={[
          { value: 'grape', label: 'Grape' },
          { value: 'apple', label: 'Apple' },
        ]}
        optionRender={(opt, ctx) => (
          <span data-query={ctx.query}>
            {ctx.highlight(opt.label)} ({opt.value})
          </span>
        )}
      />,
    );
    const customItems = screen.getAllByRole('option');
    expect(customItems[0]?.querySelector('[data-query="ap"]')).not.toBeNull();
    expect(customItems[0]?.querySelector('mark.leaf-select__match')?.textContent).toBe('Ap');
  });

  it('inherits density option height by default and honors explicit optionHeight', async () => {
    const { rerender } = render(<Select aria-label="默认选项行高" options={options} />);
    await userEvent.click(screen.getByRole('combobox'));
    const defaultPanel = screen.getByRole('listbox').closest('.leaf-floating') as HTMLElement;
    expect(defaultPanel.style.getPropertyValue('--leaf-select-option-height')).toBe('');

    rerender(<Select aria-label="自定义选项行高" options={options} optionHeight={40} />);
    const customPanel = screen.getByRole('listbox').closest('.leaf-floating') as HTMLElement;
    expect(customPanel.style.getPropertyValue('--leaf-select-option-height')).toBe('40px');
  });

  it('defaults multiple selection to single-line wrapping off and honors tagWrap', () => {
    const { container, rerender } = render(
      <Select
        aria-label="默认单行多选"
        multiple
        options={options}
        defaultValue={['design', 'product']}
      />,
    );
    expect(container.querySelector('.leaf-select__content')).toHaveAttribute('data-single-line');

    rerender(
      <Select
        aria-label="允许换行多选"
        multiple
        tagWrap
        options={options}
        defaultValue={['design', 'product']}
      />,
    );
    expect(container.querySelector('.leaf-select__content')).not.toHaveAttribute(
      'data-single-line',
    );
  });
});
