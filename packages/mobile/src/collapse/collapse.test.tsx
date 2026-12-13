import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Collapse, CollapsePanel } from './collapse';

describe('Collapse & CollapsePanel', () => {
  it('支持 items 声明、默认展开、点击切换与禁用项拦截', () => {
    const onChange = vi.fn();
    render(
      <Collapse
        defaultActiveKey={['1']}
        onChange={onChange}
        items={[
          { key: '1', title: '风险说明', children: '当前账号部分提现受限。' },
          { key: '2', title: '购买须知', children: '虚拟卡密一经发出不支持无理由退换。' },
          { key: '3', title: '暂未开放', disabled: true, children: '不可点击内容' },
        ]}
      />,
    );

    const firstBtn = screen.getByRole('button', { name: '风险说明' });
    const secondBtn = screen.getByRole('button', { name: '购买须知' });
    const thirdBtn = screen.getByRole('button', { name: '暂未开放' });

    expect(firstBtn).toHaveAttribute('aria-expanded', 'true');
    expect(secondBtn).toHaveAttribute('aria-expanded', 'false');
    expect(thirdBtn).toBeDisabled();

    fireEvent.click(secondBtn);
    expect(secondBtn).toHaveAttribute('aria-expanded', 'true');
    expect(firstBtn).toHaveAttribute('aria-expanded', 'true');
    expect(onChange).toHaveBeenCalledWith(['1', '2']);

    fireEvent.click(thirdBtn);
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('支持 accordion 手风琴互斥模式与 CollapsePanel 子组件声明', () => {
    const { container } = render(
      <Collapse accordion defaultActiveKey="a" bordered surface="muted" inset={false}>
        <CollapsePanel itemKey="a" title="面板 A" extra="详情">
          内容 A
        </CollapsePanel>
        <CollapsePanel itemKey="b" title="面板 B">
          内容 B
        </CollapsePanel>
      </Collapse>,
    );

    const root = container.querySelector('.leaf-m-collapse');
    expect(root).toHaveAttribute('data-bordered', 'true');
    expect(root).toHaveAttribute('data-surface', 'muted');
    expect(root).toHaveAttribute('data-inset', 'false');

    const btnA = screen.getByRole('button', { name: /面板 A/ });
    const btnB = screen.getByRole('button', { name: '面板 B' });
    expect(btnA).toHaveAttribute('aria-expanded', 'true');

    fireEvent.click(btnB);
    expect(btnA).toHaveAttribute('aria-expanded', 'false');
    expect(btnB).toHaveAttribute('aria-expanded', 'true');

    fireEvent.click(btnB);
    expect(btnB).toHaveAttribute('aria-expanded', 'false');
  });
});
