import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { DatePicker } from './date-picker';
import { DatePickerView } from './date-picker-view';

describe('DatePicker & DatePickerView', () => {
  it('默认 precision="day" 渲染年月日三列与列标题，并响应点击选择', () => {
    const onChange = vi.fn();
    render(
      <DatePickerView
        defaultValue={new Date(2026, 4, 10)}
        min={new Date(2025, 0, 1)}
        max={new Date(2028, 11, 31)}
        onChange={onChange}
      />,
    );

    expect(screen.getByText('年')).toBeInTheDocument();
    expect(screen.getByText('月')).toBeInTheDocument();
    expect(screen.getByText('日')).toBeInTheDocument();
    expect(screen.getAllByRole('listbox')).toHaveLength(3);

    fireEvent.click(screen.getByRole('option', { name: '15' }));
    expect(onChange).toHaveBeenCalledTimes(1);
    const selectedDate = onChange.mock.calls[0]?.[0] as Date;
    expect(selectedDate.getFullYear()).toBe(2026);
    expect(selectedDate.getMonth()).toBe(4);
    expect(selectedDate.getDate()).toBe(15);
  });

  it('切换年份或月份时自动钳制月末天数（2028-02-29 -> 2027-02-28）', () => {
    const onChange = vi.fn();
    render(
      <DatePickerView
        defaultValue={new Date(2028, 1, 29)}
        min={new Date(2026, 0, 1)}
        max={new Date(2029, 11, 31)}
        onChange={onChange}
      />,
    );

    expect(screen.getByRole('option', { name: '29' })).toHaveAttribute('aria-selected', 'true');

    fireEvent.click(screen.getByRole('option', { name: '2027' }));
    const nextDate = onChange.mock.calls[0]?.[0] as Date;
    expect(nextDate.getFullYear()).toBe(2027);
    expect(nextDate.getMonth()).toBe(1);
    expect(nextDate.getDate()).toBe(28);
    expect(screen.queryByRole('option', { name: '29' })).toBeNull();
  });

  it('严格遵循 min/max 边界并对 minuteStep 步长对齐', () => {
    const onChange = vi.fn();
    render(
      <DatePickerView
        precision="minute"
        minuteStep={15}
        defaultValue={new Date(2026, 6, 15, 10, 15)}
        min={new Date(2026, 6, 15, 9, 30)}
        max={new Date(2026, 6, 15, 11, 15)}
        onChange={onChange}
      />,
    );

    const listboxes = screen.getAllByRole('listbox');
    expect(listboxes).toHaveLength(5);

    // 10 点时可选分钟为 00 / 15 / 30 / 45
    const minuteListbox = listboxes[4];
    expect(minuteListbox).toBeDefined();
    expect(screen.getByRole('option', { name: '45' })).toBeInTheDocument();

    // 切换到 11 点后，最大分钟受 max(11:15) 限制，不再出现 45
    fireEvent.click(screen.getByRole('option', { name: '11' }));
    const clamped = onChange.mock.calls[0]?.[0] as Date;
    expect(clamped.getHours()).toBe(11);
    expect(clamped.getMinutes()).toBe(15);
    expect(screen.queryByRole('option', { name: '45' })).toBeNull();
  });

  it('支持 precision="month" 且 columnHeaders={false} 时附加单位后缀', () => {
    render(
      <DatePickerView
        precision="month"
        columnHeaders={false}
        defaultValue={new Date(2026, 8, 1)}
        min={new Date(2026, 0, 1)}
        max={new Date(2026, 11, 31)}
      />,
    );

    expect(screen.queryByText('年')).toBeNull();
    expect(screen.getAllByRole('listbox')).toHaveLength(2);
    expect(screen.getByRole('option', { name: '2026年' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: '09月' })).toBeInTheDocument();
  });

  it('DatePicker 弹窗支持草稿取消回滚与点击确认提交', () => {
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    const onClose = vi.fn();

    render(
      <DatePicker
        open
        title="选择日期"
        defaultValue={new Date(2026, 5, 10)}
        min={new Date(2025, 0, 1)}
        max={new Date(2027, 11, 31)}
        onConfirm={onConfirm}
        onCancel={onCancel}
        onClose={onClose}
      />,
    );

    fireEvent.click(screen.getByRole('option', { name: '20' }));
    fireEvent.click(screen.getByRole('button', { name: '取消' }));
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onConfirm).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('option', { name: '22' }));
    fireEvent.click(screen.getByRole('button', { name: '确定' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    const confirmed = onConfirm.mock.calls[0]?.[0] as Date;
    expect(confirmed.getDate()).toBe(22);
  });

  it('支持 precision="time" 仅展示时分两列且保留原年月日与时刻边界', () => {
    const onChange = vi.fn();
    render(
      <DatePickerView
        precision="time"
        minuteStep={15}
        defaultValue={new Date(2026, 11, 9, 8, 10)}
        min={new Date(2026, 0, 1, 8, 30)}
        max={new Date(2026, 0, 1, 21, 30)}
        onChange={onChange}
      />,
    );

    expect(screen.getByText('时')).toBeInTheDocument();
    expect(screen.getByText('分')).toBeInTheDocument();
    expect(screen.getAllByRole('listbox')).toHaveLength(2);
    // 08:10 在 08:30 下界处自动对齐为 08:30
    expect(screen.getByRole('option', { name: '08' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('option', { name: '30' })).toHaveAttribute('aria-selected', 'true');

    fireEvent.click(screen.getByRole('option', { name: '21' }));
    const next = onChange.mock.calls[0]?.[0] as Date;
    expect(next.getFullYear()).toBe(2026);
    expect(next.getMonth()).toBe(11);
    expect(next.getDate()).toBe(9);
    expect(next.getHours()).toBe(21);
    expect(next.getMinutes()).toBe(30);
  });

  it('支持 precision="time-second" 展示时分秒三列并选中秒数', () => {
    const onChange = vi.fn();
    render(
      <DatePickerView
        precision="time-second"
        defaultValue={new Date(2026, 11, 9, 14, 25, 10)}
        onChange={onChange}
      />,
    );

    expect(screen.getByText('时')).toBeInTheDocument();
    expect(screen.getByText('分')).toBeInTheDocument();
    expect(screen.getByText('秒')).toBeInTheDocument();
    const listboxes = screen.getAllByRole('listbox');
    expect(listboxes).toHaveLength(3);

    const secondListbox = listboxes[2];
    expect(secondListbox).toBeDefined();
    if (secondListbox) {
      fireEvent.click(within(secondListbox).getByRole('option', { name: '42' }));
    }
    const next = onChange.mock.calls[0]?.[0] as Date;
    expect(next.getHours()).toBe(14);
    expect(next.getMinutes()).toBe(25);
    expect(next.getSeconds()).toBe(42);
  });
});
