import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { TabPanel, Tabs } from './tabs';

describe('Tabs & TabPanel', () => {
  it('支持通过 TabPanel 子元素声明标签并切换内容，禁用项不可点击', () => {
    const onChange = vi.fn();
    render(
      <Tabs defaultActiveKey="all" onChange={onChange}>
        <TabPanel itemKey="all" title="全部">
          <div>全部订单列表</div>
        </TabPanel>
        <TabPanel itemKey="pending" title="待付款" badge={3}>
          <div>待付款订单</div>
        </TabPanel>
        <TabPanel itemKey="closed" title="已关闭" disabled>
          <div>已关闭</div>
        </TabPanel>
      </Tabs>,
    );

    expect(screen.getByRole('tab', { name: '全部' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText('全部订单列表')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();

    const closedTab = screen.getByRole('tab', { name: '已关闭' });
    expect(closedTab).toBeDisabled();
    fireEvent.click(closedTab);
    expect(onChange).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('tab', { name: /待付款/ }));
    expect(onChange).toHaveBeenCalledWith('pending');
    expect(screen.getByText('待付款订单')).toBeInTheDocument();
    expect(screen.queryByText('全部订单列表')).toBeNull();
  });

  it('支持 items 属性配置以及键盘 ArrowRight 导航，默认无底部分割线并支持显式开启 bordered', () => {
    const onChange = vi.fn();
    const { container, rerender } = render(
      <Tabs
        defaultActiveKey="one"
        onChange={onChange}
        items={[
          { key: 'one', title: '推荐', children: <span>推荐内容</span> },
          { key: 'two', title: '最新', children: <span>最新内容</span> },
        ]}
      />,
    );

    const tablist = screen.getByRole('tablist');
    expect(tablist).not.toHaveAttribute('data-bordered');
    fireEvent.keyDown(tablist, { key: 'ArrowRight' });
    expect(onChange).toHaveBeenCalledWith('two');
    expect(screen.getByText('最新内容')).toBeInTheDocument();

    rerender(
      <Tabs
        bordered
        defaultActiveKey="one"
        items={[
          { key: 'one', title: '推荐', children: <span>推荐内容</span> },
          { key: 'two', title: '最新', children: <span>最新内容</span> },
        ]}
      />,
    );
    expect(container.querySelector('.leaf-m-tabs__header')).toHaveAttribute(
      'data-bordered',
      'true',
    );
  });
});
