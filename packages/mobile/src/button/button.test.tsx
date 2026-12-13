import { fireEvent, render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Button } from './button';

describe('Button', () => {
  it('默认渲染为主色 md 胶囊按钮并支持 ref 透传与点击回调', () => {
    const ref = createRef<HTMLButtonElement>();
    const onClick = vi.fn();

    render(
      <Button ref={ref} onClick={onClick}>
        保存修改
      </Button>,
    );

    const btn = screen.getByRole('button', { name: '保存修改' });
    expect(ref.current).toBe(btn);
    expect(btn).toHaveAttribute('type', 'button');
    expect(btn).toHaveAttribute('data-variant', 'primary');
    expect(btn).toHaveAttribute('data-size', 'md');
    expect(btn).toHaveClass('leaf-m-button--primary', 'leaf-m-button--md');

    fireEvent.click(btn);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('支持 variant、size 与 block 布局属性', () => {
    render(
      <Button variant="danger" size="lg" block>
        删除账号
      </Button>,
    );

    const btn = screen.getByRole('button', { name: '删除账号' });
    expect(btn).toHaveClass('leaf-m-button--danger', 'leaf-m-button--lg', 'leaf-m-button--block');
  });

  it('切换 loading 状态时展示渐隐渐显双层结构并自动禁用防连点', () => {
    const onClick = vi.fn();
    const { rerender } = render(
      <Button loading={false} loadingText="提交中..." onClick={onClick}>
        提交
      </Button>,
    );

    const btn = screen.getByRole('button', { name: '提交' });
    const layersBefore = btn.querySelectorAll('.leaf-m-button__layer');
    expect(layersBefore).toHaveLength(2);
    expect(layersBefore[0]).toHaveAttribute('data-active', 'true');
    expect(layersBefore[1]).toHaveAttribute('data-active', 'false');

    rerender(
      <Button loading loadingText="提交中..." onClick={onClick}>
        提交
      </Button>,
    );

    const busyBtn = screen.getByRole('button', { name: '提交中...' });
    const layersAfter = busyBtn.querySelectorAll('.leaf-m-button__layer');
    expect(layersAfter[0]).toHaveAttribute('data-active', 'false');
    expect(layersAfter[1]).toHaveAttribute('data-active', 'true');
    expect(busyBtn).toBeDisabled();
    expect(busyBtn).toHaveAttribute('aria-busy', 'true');
    fireEvent.click(busyBtn);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('支持 trailingIcon 后置图标且加载态随常态层一并隐藏', () => {
    const { rerender } = render(
      <Button
        icon={<span data-testid="lead-icon">L</span>}
        trailingIcon={<span data-testid="tail-icon">R</span>}
      >
        去处理
      </Button>,
    );

    const btn = screen.getByRole('button', { name: /去处理/ });
    const content = btn.querySelector('.leaf-m-button__content');
    expect(content).not.toBeNull();
    expect(screen.getByTestId('tail-icon').closest('.leaf-m-button__layer')).toHaveAttribute(
      'data-active',
      'true',
    );

    rerender(
      <Button
        loading
        loadingText="处理中"
        icon={<span data-testid="lead-icon">L</span>}
        trailingIcon={<span data-testid="tail-icon">R</span>}
      >
        去处理
      </Button>,
    );
    expect(screen.getByTestId('tail-icon').closest('.leaf-m-button__layer')).toHaveAttribute(
      'data-active',
      'false',
    );
  });
});
