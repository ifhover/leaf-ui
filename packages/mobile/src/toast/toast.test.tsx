import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Toast } from './toast';
import { MobileToastProvider, useMobileToast } from './toast-provider';

function ToastHarness() {
  const toast = useMobileToast();
  return (
    <div>
      <button type="button" onClick={() => toast.show('提示内容')}>
        普通提示
      </button>
      <button type="button" onClick={() => toast.success({ content: '保存成功', duration: 1500 })}>
        成功提示
      </button>
      <button
        type="button"
        onClick={() => {
          toast.loading('正在提交...');
        }}
      >
        加载提示
      </button>
      <button type="button" onClick={() => toast.clear()}>
        手动清除
      </button>
    </div>
  );
}

describe('Toast & MobileToastProvider', () => {
  it('声明式渲染文字、位置与 forbidClick 属性', () => {
    render(<Toast open content="操作成功" icon="success" position="bottom" forbidClick />);

    const status = screen.getByRole('status');
    expect(status).toHaveAttribute('data-position', 'bottom');
    expect(status).toHaveAttribute('data-forbid-click', 'true');
    expect(screen.getByText('操作成功')).toBeInTheDocument();
  });

  it('命令式 show/success 自动定时消失，loading 默认不自动关闭且可由 clear 关闭', () => {
    vi.useFakeTimers();
    try {
      render(
        <MobileToastProvider>
          <ToastHarness />
        </MobileToastProvider>,
      );

      fireEvent.click(screen.getByRole('button', { name: '成功提示' }));
      expect(screen.getByText('保存成功')).toBeInTheDocument();

      act(() => {
        vi.advanceTimersByTime(1500);
      });
      act(() => {
        vi.advanceTimersByTime(250);
      });
      expect(screen.queryByText('保存成功')).toBeNull();

      // loading 默认 duration=0 不自动关闭，由 clear 手动关闭
      fireEvent.click(screen.getByRole('button', { name: '加载提示' }));
      expect(screen.getByText('正在提交...')).toBeInTheDocument();

      act(() => {
        vi.advanceTimersByTime(5000);
      });
      expect(screen.getByText('正在提交...')).toBeInTheDocument();

      fireEvent.click(screen.getByRole('button', { name: '手动清除' }));
      act(() => {
        vi.advanceTimersByTime(300);
      });
      expect(screen.queryByText('正在提交...')).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });
});
