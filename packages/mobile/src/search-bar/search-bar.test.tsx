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

  it('支持框内前置选项配置 scopeOptions，点击弹出 Picker 并联动占位提示与提交参数', () => {
    const onScopeChange = vi.fn();
    const onSearch = vi.fn();

    render(
      <SearchBar
        scopeTitle="选择查找方式"
        scopeOptions={[
          { value: 'tradeNo', label: '订单号', placeholder: '请输入订单号' },
          { value: 'productName', label: '商品名称', placeholder: '请输入商品名称' },
          { value: 'buyer', label: '买家', placeholder: '请输入买家联系方式' },
        ]}
        defaultValue="T202612"
        onScopeChange={onScopeChange}
        onSearch={onSearch}
      />,
    );

    const input = screen.getByPlaceholderText('请输入订单号') as HTMLInputElement;
    const scopeBtn = screen.getByRole('button', { name: '订单号' });
    // 前置选项紧跟在框内左侧，位于输入控制之前
    expect(
      Boolean(scopeBtn.compareDocumentPosition(input) & Node.DOCUMENT_POSITION_FOLLOWING),
    ).toBe(true);

    fireEvent.click(scopeBtn);
    expect(screen.getByText('选择查找方式')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('option', { name: '商品名称' }));
    fireEvent.click(screen.getByRole('button', { name: '确定' }));

    expect(onScopeChange).toHaveBeenCalledWith(
      'productName',
      expect.objectContaining({ value: 'productName', label: '商品名称' }),
    );
    expect(screen.getByRole('button', { name: '商品名称' })).toBeInTheDocument();
    expect(screen.getByPlaceholderText('请输入商品名称')).toBeInTheDocument();

    const searchForm = input.closest('form');
    if (searchForm) {
      fireEvent.submit(searchForm);
    }
    expect(onSearch).toHaveBeenCalledWith('T202612', 'productName');
  });

  it('支持自定义 scopeLabel 与 onScopeClick 而不挂载内置 Picker，支持 left / suffix / action 槽位', () => {
    const onScopeClick = vi.fn();

    render(
      <SearchBar
        scopeLabel="北京"
        onScopeClick={onScopeClick}
        left={<button type="button">返回</button>}
        suffix={<button type="button">扫码</button>}
        action={<button type="button">筛选</button>}
        placeholder="搜索地点"
      />,
    );

    expect(screen.getByRole('button', { name: '返回' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '扫码' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '筛选' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '北京' }));
    expect(onScopeClick).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('只读模式搭配 onClick 时可点击触发且不显示清除按钮', () => {
    const onClick = vi.fn();

    render(
      <SearchBar
        readOnly
        showCancel
        defaultValue="热搜关键词"
        placeholder="点击搜索"
        onClick={onClick}
      />,
    );

    expect(screen.queryByRole('button', { name: '清空输入' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: '点击搜索' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
