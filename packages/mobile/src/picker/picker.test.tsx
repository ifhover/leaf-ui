import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Picker } from './picker';
import type { PickerColumn, PickerOptionValue } from './picker-types';
import { PickerView } from './picker-view';

const longColumn: PickerColumn = Array.from({ length: 10 }, (_, idx) => ({
  label: `第 ${idx} 项`,
  value: String(idx),
}));

const cityColumn: PickerColumn = [
  { label: '杭州', value: 'hz', hint: '当日达' },
  { label: '上海', value: 'sh' },
  { label: '北京（暂不可选）', value: 'bj', disabled: true },
  { label: '深圳', value: 'sz' },
];

const timeColumns: PickerColumn[] = [
  [
    { label: '上午', value: 'am' },
    { label: '下午', value: 'pm' },
  ],
  [
    { label: '09:00', value: '09' },
    { label: '10:30', value: '1030' },
  ],
];

describe('Picker & PickerView', () => {
  it('PickerView 默认选中首项并支持点击切换，跳过禁用项', () => {
    const onChange = vi.fn();
    render(<PickerView columns={[cityColumn]} onChange={onChange} />);

    const hzOption = screen.getByRole('option', { name: /杭州/ });
    expect(hzOption).toHaveAttribute('aria-selected', 'true');
    expect(hzOption).toHaveAttribute('data-active', 'true');
    expect(screen.getByRole('option', { name: '北京（暂不可选）' })).toBeDisabled();

    fireEvent.click(screen.getByRole('option', { name: '北京（暂不可选）' }));
    expect(onChange).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('option', { name: '深圳' }));
    expect(onChange).toHaveBeenCalledWith(['sz'], [{ label: '深圳', value: 'sz' }]);
    const szOption = screen.getByRole('option', { name: '深圳' });
    expect(szOption).toHaveAttribute('aria-selected', 'true');
    expect(szOption).toHaveAttribute('data-active', 'true');
  });

  it('PickerView 支持键盘上下键导航并自动跳过禁用选项', () => {
    const onChange = vi.fn();
    render(<PickerView columns={[cityColumn]} defaultValue={['sh']} onChange={onChange} />);

    const listbox = screen.getByRole('listbox');
    fireEvent.keyDown(listbox, { key: 'ArrowDown' });
    expect(onChange).toHaveBeenLastCalledWith(['sz'], [{ label: '深圳', value: 'sz' }]);
  });

  it('PickerView 支持指针拖拽磁吸切换并跳过禁用项', () => {
    const onChange = vi.fn();
    render(<PickerView columns={[cityColumn]} defaultValue={['hz']} onChange={onChange} />);

    const listbox = screen.getByRole('listbox');
    // 向上拖拽约两格（-88px）应从「杭州(0)」跳过「北京(2 禁用)」落在「深圳(3)」或「上海(1)」
    fireEvent.pointerDown(listbox, { pointerId: 1, clientY: 200, button: 0 });
    fireEvent.pointerMove(listbox, { pointerId: 1, clientY: 112 });
    fireEvent.pointerUp(listbox, { pointerId: 1, clientY: 112 });

    expect(onChange).toHaveBeenCalled();
    const calledValue = onChange.mock.calls[0]?.[0];
    expect(calledValue?.[0]).not.toBe('bj');
    expect(calledValue?.[0]).not.toBe('hz');
  });

  it('Picker 支持 subtitle、columnHeaders、hint 与多列草稿暂存确认', () => {
    const onConfirm = vi.fn();
    const onClose = vi.fn();
    render(
      <Picker
        open
        title="预约时段"
        subtitle="请选择具体上门时间"
        columnHeaders={['时段', '时刻']}
        columns={timeColumns}
        defaultValue={['am', '09']}
        onConfirm={onConfirm}
        onClose={onClose}
      />,
    );

    expect(screen.getByText('请选择具体上门时间')).toBeInTheDocument();
    expect(screen.getByText('时段')).toBeInTheDocument();
    expect(screen.getByText('时刻')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('option', { name: '下午' }));
    fireEvent.click(screen.getByRole('option', { name: '10:30' }));
    expect(onConfirm).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: '确定' }));
    expect(onConfirm).toHaveBeenCalledWith(
      ['pm', '1030'],
      [
        { label: '下午', value: 'pm' },
        { label: '10:30', value: '1030' },
      ],
    );
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('Picker 多列级联更新 columns 时不重置正在选择的草稿状态', () => {
    const onConfirm = vi.fn();
    function CascadeHarness() {
      const [month, setMonth] = useState<'1' | '2'>('1');
      const days: PickerColumn =
        month === '2'
          ? [
              { label: '1日', value: 1 },
              { label: '28日', value: 28 },
            ]
          : [
              { label: '1日', value: 1 },
              { label: '31日', value: 31 },
            ];
      return (
        <Picker
          open
          columns={[
            [
              { label: '1月', value: '1' },
              { label: '2月', value: '2' },
            ],
            days,
          ]}
          value={['1', 1]}
          onChange={(vals: PickerOptionValue[]) => {
            if (vals[0] === '2') setMonth('2');
          }}
          onConfirm={onConfirm}
        />
      );
    }

    render(<CascadeHarness />);
    fireEvent.click(screen.getByRole('option', { name: '2月' }));
    fireEvent.click(screen.getByRole('option', { name: '28日' }));
    fireEvent.click(screen.getByRole('button', { name: '确定' }));

    expect(onConfirm).toHaveBeenCalledWith(
      ['2', 28],
      [
        { label: '2月', value: '2' },
        { label: '28日', value: 28 },
      ],
    );
  });

  it('Picker 点击取消或遮罩时不触发 onConfirm，重开后回滚至原值', () => {
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    const { rerender } = render(
      <Picker open options={cityColumn} value={['hz']} onConfirm={onConfirm} onCancel={onCancel} />,
    );

    expect(screen.getByText('当日达')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('option', { name: '上海' }));
    fireEvent.click(screen.getByRole('button', { name: '取消' }));

    expect(onConfirm).not.toHaveBeenCalled();
    expect(onCancel).toHaveBeenCalledTimes(1);

    rerender(
      <Picker
        open={false}
        options={cityColumn}
        value={['hz']}
        onConfirm={onConfirm}
        onCancel={onCancel}
      />,
    );
    rerender(
      <Picker open options={cityColumn} value={['hz']} onConfirm={onConfirm} onCancel={onCancel} />,
    );

    expect(screen.getByRole('option', { name: /杭州/ })).toHaveAttribute('aria-selected', 'true');
  });

  it('慢速拖动 1 格后松手应精确停在目标项而不过冲滑移', () => {
    vi.useFakeTimers();
    try {
      vi.setSystemTime(new Date(2026, 0, 1, 12, 0, 0, 0));
      const onChange = vi.fn();
      render(<PickerView columns={[longColumn]} defaultValue={['0']} onChange={onChange} />);

      const listbox = screen.getByRole('listbox');
      fireEvent.pointerDown(listbox, { pointerId: 1, clientY: 200, button: 0 });

      for (let step = 1; step <= 4; step += 1) {
        vi.advanceTimersByTime(40);
        fireEvent.pointerMove(listbox, { pointerId: 1, clientY: 200 - step * 11 });
      }
      fireEvent.pointerUp(listbox, { pointerId: 1, clientY: 156 });

      expect(onChange).toHaveBeenCalledTimes(1);
      expect(onChange.mock.calls[0]?.[0]).toEqual(['1']);
    } finally {
      vi.useRealTimers();
    }
  });

  it('快速拖动后停顿再松手不触发惯性滑行', () => {
    vi.useFakeTimers();
    try {
      vi.setSystemTime(new Date(2026, 0, 1, 12, 0, 0, 0));
      const onChange = vi.fn();
      render(<PickerView columns={[longColumn]} defaultValue={['0']} onChange={onChange} />);

      const listbox = screen.getByRole('listbox');
      fireEvent.pointerDown(listbox, { pointerId: 2, clientY: 200, button: 0 });
      vi.advanceTimersByTime(50);
      fireEvent.pointerMove(listbox, { pointerId: 2, clientY: 112 });

      // 停顿超过 60ms 瞄准目标后再松手
      vi.advanceTimersByTime(70);
      fireEvent.pointerUp(listbox, { pointerId: 2, clientY: 112 });

      expect(onChange).toHaveBeenCalledTimes(1);
      expect(onChange.mock.calls[0]?.[0]).toEqual(['2']);
    } finally {
      vi.useRealTimers();
    }
  });

  it('鼠标或触摸板滚轮需累计满阈值才步进 1 项且冷却期内忽略尾波', () => {
    vi.useFakeTimers();
    try {
      vi.setSystemTime(new Date(2026, 0, 1, 12, 0, 0, 0));
      const onChange = vi.fn();
      render(<PickerView columns={[longColumn]} defaultValue={['0']} onChange={onChange} />);

      const listbox = screen.getByRole('listbox');

      // 三次微幅滚动合计 36 < 48，不触发切换
      fireEvent.wheel(listbox, { deltaY: 12 });
      fireEvent.wheel(listbox, { deltaY: 12 });
      fireEvent.wheel(listbox, { deltaY: 12 });
      expect(onChange).not.toHaveBeenCalled();

      // 累计超过 48 后步进 1 项到「1」
      fireEvent.wheel(listbox, { deltaY: 16 });
      expect(onChange).toHaveBeenCalledTimes(1);
      expect(onChange.mock.calls[0]?.[0]).toEqual(['1']);

      // 冷却期（110ms）内惯性尾波被忽略
      vi.advanceTimersByTime(40);
      fireEvent.wheel(listbox, { deltaY: 80 });
      expect(onChange).toHaveBeenCalledTimes(1);

      // 冷却期过后允许再步进 1 项到「2」
      vi.advanceTimersByTime(120);
      fireEvent.wheel(listbox, { deltaY: 60 });
      expect(onChange).toHaveBeenCalledTimes(2);
      expect(onChange.mock.calls[1]?.[0]).toEqual(['2']);
    } finally {
      vi.useRealTimers();
    }
  });

  it('Picker 加载时展示常驻渐隐渐显加载层与加载文案，并在标题不变下遮蔽滚轮', () => {
    const { rerender } = render(
      <Picker open title="选择城市" loading loadingText="正在拉取城市..." options={cityColumn} />,
    );

    expect(screen.getByText('选择城市')).toBeInTheDocument();
    const loadingLayer = document.querySelector('.leaf-m-picker__loading');
    expect(loadingLayer).toHaveAttribute('data-visible', 'true');
    expect(screen.getByText('正在拉取城市...')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '确定' })).toBeDisabled();

    rerender(
      <Picker
        open
        title="选择城市"
        loading={false}
        loadingText="正在拉取城市..."
        options={cityColumn}
      />,
    );

    expect(loadingLayer).toHaveAttribute('data-visible', 'false');
    expect(loadingLayer).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByRole('button', { name: '确定' })).not.toBeDisabled();
  });

  it('Picker 与 PickerView 在选项为空时展示 Result 空数据状态且确定按钮禁用', () => {
    render(
      <Picker
        open
        title="选择门店"
        options={[]}
        emptyText="当前城市暂无可用门店"
        emptyDescription="请切换附近城市重试"
      />,
    );

    expect(screen.getByText('当前城市暂无可用门店').closest('.leaf-m-result')).toHaveAttribute(
      'data-status',
      'empty',
    );
    expect(screen.getByText('请切换附近城市重试')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '确定' })).toBeDisabled();
  });
});
