import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { TabBar } from './tab-bar';
import type { TabBarItem } from './tab-bar-types';

const items: TabBarItem[] = [
  { key: 'home', title: '首页', icon: <span>H</span>, activeIcon: <span>HA</span> },
  { key: 'message', title: '消息', icon: <span>M</span>, badge: 120 },
  { key: 'notice', title: '动态', icon: <span>N</span>, badge: true },
  { key: 'mine', title: '我的', icon: <span>U</span>, disabled: true },
];

describe('TabBar', () => {
  it('正确渲染语义导航、选中图标与 99+ 徽标并响应切换', () => {
    const onChange = vi.fn();
    render(<TabBar items={items} defaultActiveKey="home" onChange={onChange} />);

    expect(screen.getByRole('navigation', { name: '底部导航' })).toBeInTheDocument();
    expect(screen.getByText('HA')).toBeInTheDocument();
    expect(screen.getByText('99+')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '我的' })).toBeDisabled();

    fireEvent.click(screen.getByRole('button', { name: /消息/ }));
    expect(onChange).toHaveBeenCalledWith('message');
    expect(screen.getByRole('button', { name: /消息/ })).toHaveAttribute('aria-current', 'page');
  });
});
