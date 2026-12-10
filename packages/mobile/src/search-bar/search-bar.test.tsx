import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { SearchBar } from './search-bar';

describe('SearchBar', () => {
  it('默认不显示外部取消按钮与内部清除按钮，聚焦无结构变动，支持回车提交检索', () => {
    const onSearch = vi.fn();

    render(<SearchBar placeholder="搜索商品" onSearch={onSearch} />);

    const input = screen.getByPlaceholderText('搜索商品') as HTMLInputElement;
    fireEvent.focus(input);
    expect(screen.queryByRole('button', { name: '取消' })).toBeNull();
    expect(screen.queryByRole('button', { name: '清空输入' })).toBeNull();

    fireEvent.change(input, { target: { value: '耳机' } });
    expect(screen.queryByRole('button', { name: '清空输入' })).toBeNull();

    const searchForm = input.closest('form');
    expect(searchForm).not.toBeNull();
    if (searchForm) {
      fireEvent.submit(searchForm);
    }
    expect(onSearch).toHaveBeenCalledWith('耳机');
  });

  it('开启 showCancel 时仅在输入框有文字时于内部右侧展示清除图标，点击后清空并触发回调', () => {
    const onClear = vi.fn();
    const onCancel = vi.fn();
    const onChange = vi.fn();

    render(
      <SearchBar
        showCancel
        placeholder="输入关键字"
        onChange={onChange}
        onClear={onClear}
        onCancel={onCancel}
      />,
    );

    const input = screen.getByPlaceholderText('输入关键字') as HTMLInputElement;
    // 无文字时不显示清除图标
    fireEvent.focus(input);
    expect(screen.queryByRole('button', { name: '清空输入' })).toBeNull();
    expect(screen.queryByRole('button', { name: '取消' })).toBeNull();

    // 输入文字后在框内右侧展示清除图标
    fireEvent.change(input, { target: { value: '山谷' } });
    const clearBtn = screen.getByRole('button', { name: '清空输入' });
    expect(clearBtn).toBeInTheDocument();

    fireEvent.click(clearBtn);
    expect(input.value).toBe('');
    expect(onChange).toHaveBeenLastCalledWith('');
    expect(onClear).toHaveBeenCalledTimes(1);
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('button', { name: '清空输入' })).toBeNull();
  });

  it('支持通过 clearable={false} 显式关闭内部清除图标', () => {
    render(<SearchBar showCancel clearable={false} defaultValue="固定值" />);
    expect(screen.queryByRole('button', { name: '清空输入' })).toBeNull();
  });
});
