import { fireEvent, render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { FormItemContext } from '../form/form-context';
import { TextArea } from './text-area';

describe('TextArea', () => {
  it('默认渲染为无边框 plain 样式并支持非受控输入', () => {
    const onChange = vi.fn();
    render(<TextArea placeholder="请输入个人简介" onChange={onChange} />);

    const textarea = screen.getByPlaceholderText('请输入个人简介') as HTMLTextAreaElement;
    const wrapper = textarea.closest('.leaf-m-text-area');
    expect(wrapper).toHaveClass('leaf-m-text-area--plain');
    expect(wrapper).toHaveAttribute('data-variant', 'plain');

    fireEvent.change(textarea, { target: { value: '喜欢摄影与徒步' } });
    expect(textarea.value).toBe('喜欢摄影与徒步');
    expect(onChange).toHaveBeenCalledWith('喜欢摄影与徒步', expect.any(Object));
  });

  it('支持 variant="filled"、clearable 与 showCount + maxLength', () => {
    const onChange = vi.fn();
    const onClear = vi.fn();
    render(
      <TextArea
        variant="filled"
        defaultValue="备忘内容"
        maxLength={50}
        showCount
        clearable
        onChange={onChange}
        onClear={onClear}
      />,
    );

    const textarea = screen.getByDisplayValue('备忘内容') as HTMLTextAreaElement;
    const wrapper = textarea.closest('.leaf-m-text-area');
    expect(wrapper).toHaveClass('leaf-m-text-area--filled');
    expect(screen.getByText('4/50')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '清空内容' }));
    expect(textarea.value).toBe('');
    expect(onChange).toHaveBeenCalledWith('');
    expect(onClear).toHaveBeenCalledTimes(1);
    expect(screen.getByText('0/50')).toBeInTheDocument();
  });

  it('支持在 FormItemContext 内继承 id 与错误状态，并透传 ref', () => {
    const ref = createRef<HTMLTextAreaElement>();
    render(
      <FormItemContext.Provider
        value={{
          inFormItem: true,
          align: 'left',
          error: true,
          disabled: false,
          readOnly: false,
          inputId: 'field-bio',
        }}
      >
        <TextArea ref={ref} defaultValue="abc" showCount maxLength={20} />
      </FormItemContext.Provider>,
    );

    const textarea = screen.getByDisplayValue('abc');
    const wrapper = textarea.closest('.leaf-m-text-area');
    expect(ref.current).toBe(textarea);
    expect(textarea.id).toBe('field-bio');
    expect(wrapper).toHaveClass('leaf-m-text-area--error');
    expect(textarea).toHaveAttribute('aria-invalid', 'true');
  });
});
