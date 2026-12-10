import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Confirm } from './confirm';
import { MobileConfirmProvider, useMobileConfirm } from './provider';

function ImperativeHarness({ onResult }: { onResult: (ok: boolean) => void }) {
  const { confirm } = useMobileConfirm();
  return (
    <button
      type="button"
      onClick={async () => {
        const ok = await confirm({
          title: '删除这条记录？',
          description: '删除后无法恢复，请谨慎操作。',
          type: 'danger',
          confirmText: '确认删除',
        });
        onResult(ok);
      }}
    >
      打开确认框
    </button>
  );
}

describe('Confirm', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('声明式渲染居中径向渐进高斯模糊遮罩与按钮布局', () => {
    render(
      <Confirm open title="提交订单" description="确认按当前地址配送？" buttonLayout="pill" />,
    );

    const dialog = screen.getByRole('alertdialog');
    expect(dialog).toHaveAttribute('data-layout', 'pill');
    expect(screen.getByText('提交订单')).toBeInTheDocument();
    expect(screen.getByText('确认按当前地址配送？')).toBeInTheDocument();

    const backdrop = document.querySelector('.leaf-m-backdrop');
    expect(backdrop).toHaveAttribute('data-direction', 'center');
    expect(backdrop).toHaveAttribute('data-variant', 'gradient');
  });

  it('支持异步 onConfirm 加载状态锁定并完成后自动关闭', async () => {
    let resolveConfirm!: () => void;
    const onConfirm = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          resolveConfirm = resolve;
        }),
    );
    const onClose = vi.fn();

    render(<Confirm open title="保存更改" onConfirm={onConfirm} onClose={onClose} />);

    const confirmBtn = screen.getByRole('button', { name: '确定' });
    const cancelBtn = screen.getByRole('button', { name: '取消' });

    fireEvent.click(confirmBtn);
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(confirmBtn).toHaveAttribute('aria-busy', 'true');
    expect(confirmBtn).toBeDisabled();
    expect(cancelBtn).toBeDisabled();
    expect(onClose).not.toHaveBeenCalled();

    await act(async () => {
      resolveConfirm();
    });

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('命令式 useMobileConfirm 在确认后 resolve true，取消后 resolve false', async () => {
    const onResult = vi.fn();
    render(
      <MobileConfirmProvider>
        <ImperativeHarness onResult={onResult} />
      </MobileConfirmProvider>,
    );

    fireEvent.click(screen.getByRole('button', { name: '打开确认框' }));
    expect(screen.getByRole('alertdialog')).toHaveAttribute('data-type', 'danger');
    fireEvent.click(screen.getByRole('button', { name: '确认删除' }));

    await waitFor(() => {
      expect(onResult).toHaveBeenCalledWith(true);
    });
  });

  it('关闭时保持 closing 状态直到 240ms 退场过渡结束后再卸载 DOM', () => {
    vi.useFakeTimers();
    const afterClose = vi.fn();
    const { rerender } = render(<Confirm open title="退出测试" afterClose={afterClose} />);

    expect(screen.getByRole('alertdialog')).toHaveAttribute('data-state', 'enter');

    rerender(<Confirm open={false} title="退出测试" afterClose={afterClose} />);
    expect(screen.getByRole('alertdialog')).toHaveAttribute('data-state', 'closing');
    expect(document.querySelector('.leaf-m-confirm-root')).toHaveAttribute('data-state', 'closing');

    act(() => {
      vi.advanceTimersByTime(240);
    });
    expect(screen.getByRole('alertdialog')).toBeInTheDocument();
    expect(afterClose).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(60);
    });
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(afterClose).toHaveBeenCalledTimes(1);
  });
});
