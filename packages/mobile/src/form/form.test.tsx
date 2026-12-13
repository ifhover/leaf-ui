import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Input } from '../input';
import { Form } from './form';
import { FormGroup } from './form-group';
import { FormItem } from './form-item';

describe('Form & FormGroup & FormItem', () => {
  it('默认渲染为 inset white 圆角卡片、右对齐输入且标签宽度自适应，并支持显式覆盖', () => {
    const { container, rerender } = render(
      <Form>
        <FormGroup title="基本信息" footer="请填写真实资料">
          <FormItem label="允许进度回访" required>
            <Input placeholder="请输入姓名" />
          </FormItem>
          <FormItem label="备注" placeholder="选填" />
        </FormGroup>
      </Form>,
    );

    const group = container.querySelector('.leaf-m-form-group');
    expect(group).toHaveAttribute('data-surface', 'white');
    expect(group).toHaveAttribute('data-inset', 'true');
    expect(screen.getByText('基本信息')).toBeInTheDocument();
    expect(screen.getByText('请填写真实资料')).toBeInTheDocument();

    // 默认 labelWidth='auto' 时不设置固定 width，防止长标签单字折行
    expect(screen.getByText('*')).toBeInTheDocument();
    const autoLabel = screen.getByText('允许进度回访').closest('label');
    expect(autoLabel?.style.width).toBe('');

    // FormItem 内的 Input 默认 plain 无边框且继承默认 right 对齐
    const input = screen.getByPlaceholderText('请输入姓名');
    const inputRoot = input.closest('.leaf-m-input');
    expect(inputRoot).toHaveClass('leaf-m-input--plain');
    expect(inputRoot).toHaveAttribute('data-align', 'right');

    // 空子元素展示 placeholder
    expect(screen.getByText('选填')).toHaveClass('leaf-m-form-item__placeholder');

    rerender(
      <Form align="left" labelWidth={96}>
        <FormGroup>
          <FormItem label="姓名">
            <Input placeholder="请输入姓名" />
          </FormItem>
        </FormGroup>
      </Form>,
    );
    expect(screen.getByText('姓名').closest('label')).toHaveStyle({ width: '96px' });
    expect(screen.getByPlaceholderText('请输入姓名').closest('.leaf-m-input')).toHaveAttribute(
      'data-align',
      'left',
    );
  });

  it('支持 surface="muted"、inset={false} 与垂直布局（默认自动左对齐）', () => {
    const { container } = render(
      <Form surface="muted" inset={false} layout="vertical">
        <FormGroup>
          <FormItem label="联系邮箱" help="用于接收账单通知">
            <Input placeholder="name@example.com" />
          </FormItem>
        </FormGroup>
      </Form>,
    );

    const group = container.querySelector('.leaf-m-form-group');
    expect(group).toHaveAttribute('data-surface', 'muted');
    expect(group).toHaveAttribute('data-inset', 'false');

    const item = container.querySelector('.leaf-m-form-item');
    expect(item).toHaveAttribute('data-layout', 'vertical');
    expect(item).toHaveAttribute('data-align', 'left');
    expect(
      screen.getByPlaceholderText('name@example.com').closest('.leaf-m-input'),
    ).toHaveAttribute('data-align', 'left');
    expect(screen.getByText('用于接收账单通知')).toBeInTheDocument();
  });

  it('支持 FormItem center 水平垂直居中对齐配置', () => {
    const { container } = render(
      <Form align="right">
        <FormGroup>
          <FormItem label="头像" center>
            <span>avatar</span>
          </FormItem>
        </FormGroup>
      </Form>,
    );

    const item = container.querySelector('.leaf-m-form-item');
    expect(item).toHaveAttribute('data-layout', 'horizontal');
    expect(item).toHaveAttribute('data-center', 'true');
  });

  it('支持可点击选择行（button 语义 + 右侧箭头）、错误状态以及表单提交', () => {
    const onRowClick = vi.fn();
    const onSubmit = vi.fn((event: React.FormEvent<HTMLFormElement>) => event.preventDefault());

    render(
      <Form onSubmit={onSubmit} footer={<button type="submit">保存</button>}>
        <FormGroup>
          <FormItem label="所在城市" placeholder="请选择" onClick={onRowClick} />
          <FormItem label="手机号" error="手机号格式有误">
            <Input defaultValue="123" />
          </FormItem>
        </FormGroup>
      </Form>,
    );

    const clickableRow = screen.getByRole('button', { name: /所在城市/ });
    expect(clickableRow).toHaveClass('leaf-m-form-item--clickable');
    expect(clickableRow.querySelector('.leaf-m-form-item__arrow')).not.toBeNull();

    fireEvent.click(clickableRow);
    expect(onRowClick).toHaveBeenCalledTimes(1);

    expect(screen.getByRole('alert')).toHaveTextContent('手机号格式有误');
    expect(screen.getByDisplayValue('123').closest('.leaf-m-input')).toHaveClass(
      'leaf-m-input--error',
    );

    fireEvent.click(screen.getByRole('button', { name: '保存' }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('支持 Form 与 FormGroup 粒度的 bordered 描边模式覆盖', () => {
    const { container } = render(
      <Form bordered>
        <FormGroup title="继承描边">
          <FormItem label="状态">正常</FormItem>
        </FormGroup>
        <FormGroup title="取消描边" bordered={false}>
          <FormItem label="备注">无</FormItem>
        </FormGroup>
      </Form>,
    );

    const groups = container.querySelectorAll('.leaf-m-form-group');
    expect(groups[0]).toHaveAttribute('data-bordered', 'true');
    expect(groups[1]).not.toHaveAttribute('data-bordered');
  });
});
