import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Selector } from './selector';
import type { SelectorOption } from './selector-types';

const options: SelectorOption[] = [
  { label: '早上', value: 'morning', description: '08:00-12:00' },
  { label: '下午', value: 'afternoon', description: '12:00-18:00' },
  { label: '夜间', value: 'evening', disabled: true },
];

describe('Selector', () => {
  it('默认单选点击切换，禁用项不触发变更', () => {
    const onChange = vi.fn();
    render(<Selector options={options} defaultValue={['morning']} onChange={onChange} />);

    expect(screen.getByRole('button', { name: /早上/ })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: '夜间' })).toBeDisabled();

    fireEvent.click(screen.getByRole('button', { name: /下午/ }));
    expect(onChange).toHaveBeenCalledWith(['afternoon'], [options[1]]);
    expect(screen.getByRole('button', { name: /下午/ })).toHaveAttribute('aria-pressed', 'true');
  });

  it('支持 multiple 多选、流式 columns={0} 与 shape="pill"', () => {
    const onChange = vi.fn();
    const { container } = render(
      <Selector
        multiple
        columns={0}
        shape="pill"
        options={options}
        defaultValue={['morning']}
        onChange={onChange}
      />,
    );

    const root = container.querySelector('.leaf-m-selector');
    expect(root).toHaveAttribute('data-layout', 'flow');
    expect(root).toHaveAttribute('data-shape', 'pill');

    fireEvent.click(screen.getByRole('button', { name: /下午/ }));
    expect(onChange).toHaveBeenLastCalledWith(['morning', 'afternoon'], [options[0], options[1]]);

    fireEvent.click(screen.getByRole('button', { name: /早上/ }));
    expect(onChange).toHaveBeenLastCalledWith(['afternoon'], [options[1]]);
  });
});
