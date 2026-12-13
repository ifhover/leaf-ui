import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Calendar } from './calendar';
import { CalendarView } from './calendar-view';

describe('Calendar & CalendarView', () => {
  it('支持单选日期点击、月份切换及禁用区间日期限制', () => {
    const onChange = vi.fn();
    render(
      <CalendarView
        defaultValue={new Date(2026, 4, 10)}
        min={new Date(2026, 4, 5)}
        max={new Date(2026, 5, 20)}
        onChange={onChange}
      />,
    );

    expect(screen.getByText('2026 年 5 月')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '上一月' })).toBeDisabled();
    expect(screen.getByRole('button', { name: '2026年5月4日' })).toBeDisabled();

    fireEvent.click(screen.getByRole('button', { name: '2026年5月18日' }));
    expect(onChange).toHaveBeenCalledTimes(1);
    const picked = onChange.mock.calls[0]?.[0] as Date;
    expect(picked.getDate()).toBe(18);

    fireEvent.click(screen.getByRole('button', { name: '下一月' }));
    expect(screen.getByText('2026 年 6 月')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '下一月' })).toBeDisabled();
  });

  it('range 模式下选定起点未选终点时禁用确认按钮，选满起止日期后允许确认提交', () => {
    const onConfirm = vi.fn();
    const onClose = vi.fn();

    render(
      <Calendar
        open
        mode="range"
        title="入住退房日期"
        defaultValue={new Date(2026, 7, 1)}
        min={new Date(2026, 7, 1)}
        max={new Date(2026, 7, 31)}
        onConfirm={onConfirm}
        onClose={onClose}
      />,
    );

    const confirmBtn = screen.getByRole('button', { name: '确定' });
    expect(confirmBtn).toBeDisabled();

    // 选择起点 8 月 10 日
    fireEvent.click(screen.getByRole('button', { name: '2026年8月10日' }));
    expect(screen.getByText('开始')).toBeInTheDocument();
    expect(confirmBtn).toBeDisabled();

    // 选择终点 8 月 15 日
    fireEvent.click(screen.getByRole('button', { name: '2026年8月15日' }));
    expect(screen.getByText('结束')).toBeInTheDocument();
    expect(confirmBtn).not.toBeDisabled();

    fireEvent.click(confirmBtn);
    expect(onConfirm).toHaveBeenCalledTimes(1);
    const range = onConfirm.mock.calls[0]?.[0] as [Date, Date];
    expect(range[0].getDate()).toBe(10);
    expect(range[1].getDate()).toBe(15);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('支持动态 subtitle 摘要与 allowClear 一键清空（如设为长期）', () => {
    const onChange = vi.fn();
    const onClear = vi.fn();
    const onClose = vi.fn();

    render(
      <Calendar
        open
        mode="range"
        title="有效期区间"
        subtitle={(val) =>
          Array.isArray(val) ? `已选 ${val[0].getDate()} 日 - ${val[1].getDate()} 日` : '长期有效'
        }
        defaultValue={[new Date(2026, 7, 5), new Date(2026, 7, 10)]}
        min={new Date(2026, 7, 1)}
        max={new Date(2026, 7, 31)}
        allowClear
        clearText="设为长期"
        onChange={onChange}
        onClear={onClear}
        onClose={onClose}
      />,
    );

    expect(screen.getByText('已选 5 日 - 10 日')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '设为长期' }));
    expect(onChange).toHaveBeenCalledWith(null);
    expect(onClear).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
