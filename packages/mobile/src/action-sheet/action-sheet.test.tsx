import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ActionSheet } from './action-sheet';
import type { ActionSheetAction } from './action-sheet-types';

const baseActions: ActionSheetAction[] = [
  { key: 'camera', label: '拍照' },
  { key: 'album', label: '从相册选择', description: '支持一次选取多张照片' },
  { key: 'archive', label: '移至归档', disabled: true },
  { key: 'delete', label: '删除', danger: true },
];

describe('ActionSheet', () => {
  it('展示标题、选项副文案、危险色与禁用项，并在点击后关闭', () => {
    const onSelect = vi.fn();
    const onClose = vi.fn();

    render(
      <ActionSheet
        open
        title="更多操作"
        description="选择针对该文件的处理方式"
        actions={baseActions}
        onSelect={onSelect}
        onClose={onClose}
      />,
    );

    expect(screen.getByText('更多操作')).toBeInTheDocument();
    expect(screen.getByText('选择针对该文件的处理方式')).toBeInTheDocument();
    expect(screen.getByText('支持一次选取多张照片')).toBeInTheDocument();

    const disabledBtn = screen.getByRole('button', { name: '移至归档' });
    expect(disabledBtn).toBeDisabled();
    fireEvent.click(disabledBtn);
    expect(onSelect).not.toHaveBeenCalled();

    const dangerBtn = screen.getByRole('button', { name: '删除' });
    expect(dangerBtn).toHaveAttribute('data-danger', 'true');

    fireEvent.click(screen.getByRole('button', { name: '拍照' }));
    expect(onSelect).toHaveBeenCalledWith(baseActions[0], 0);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('支持 cancelText={false} 隐藏底部取消栏', () => {
    render(<ActionSheet open actions={baseActions} cancelText={false} />);

    expect(screen.queryByRole('button', { name: '取消' })).toBeNull();
  });

  it('支持异步 onSelect 在加载完成后再自动关闭并锁定并发点击', async () => {
    let resolvePending: (() => void) | undefined;
    const onSelect = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          resolvePending = resolve;
        }),
    );
    const onClose = vi.fn();

    render(<ActionSheet open actions={baseActions} onSelect={onSelect} onClose={onClose} />);

    const target = screen.getByRole('button', { name: '拍照' });
    fireEvent.click(target);

    expect(target).toHaveAttribute('aria-busy', 'true');
    expect(target).toHaveAttribute('data-loading', 'true');
    expect(screen.getByRole('button', { name: '删除' })).toBeDisabled();
    expect(onClose).not.toHaveBeenCalled();

    await act(async () => {
      resolvePending?.();
    });

    await waitFor(() => {
      expect(onClose).toHaveBeenCalledTimes(1);
    });
  });
});
