import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Form, FormGroup, FormItem } from '../form';
import { ImageUploader } from './image-uploader';
import type { ImageUploaderRef, ImageUploadItem } from './image-uploader-types';

function makeFile(name: string): File {
  return new File(['mock-bytes'], name, { type: 'image/png' });
}

describe('ImageUploader', () => {
  it('支持一次选取多张图片并在达到 maxCount 时隐藏添加按钮', async () => {
    const onChange = vi.fn();
    const { container } = render(<ImageUploader maxCount={2} onChange={onChange} />);

    const fileInputs = container.querySelectorAll('input[type="file"]');
    const addInput = fileInputs[0] as HTMLInputElement;
    expect(addInput.multiple).toBe(true);

    await act(async () => {
      fireEvent.change(addInput, {
        target: { files: [makeFile('one.png'), makeFile('two.png'), makeFile('three.png')] },
      });
    });

    expect(onChange).toHaveBeenCalledTimes(1);
    const items = onChange.mock.calls[0]?.[0] as ImageUploadItem[];
    expect(items).toHaveLength(2);
    expect(items[0]?.name).toBe('one.png');
    expect(items[1]?.name).toBe('two.png');
    expect(screen.queryByRole('button', { name: '添加图片' })).toBeNull();
  });

  it('点击已上传图片弹出 ActionSheet，支持更换图片与删除图片', async () => {
    const initial: ImageUploadItem[] = [
      { key: 'a', url: 'data:image/svg+xml,<svg/>', name: 'first.png' },
      { key: 'b', url: 'data:image/svg+xml,<svg/>', name: 'second.png' },
    ];
    const onChange = vi.fn();
    const { container } = render(
      <ImageUploader defaultValue={initial} actionSheetTitle="调整照片" onChange={onChange} />,
    );

    // 点击第 1 张图片弹出 ActionSheet
    fireEvent.click(screen.getByRole('button', { name: '操作图片 first.png' }));
    expect(screen.getByText('调整照片')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '更换图片' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '删除图片' })).toBeInTheDocument();

    // 点击「更换图片」并模拟选中新文件原地替换
    const fileInputs = container.querySelectorAll('input[type="file"]');
    const replaceInput = fileInputs[1] as HTMLInputElement;
    const clickSpy = vi.spyOn(replaceInput, 'click').mockImplementation(() => {});

    fireEvent.click(screen.getByRole('button', { name: '更换图片' }));
    expect(clickSpy).toHaveBeenCalledTimes(1);

    await act(async () => {
      fireEvent.change(replaceInput, {
        target: { files: [makeFile('replaced.png')] },
      });
    });

    const afterReplace = onChange.mock.calls[0]?.[0] as ImageUploadItem[];
    expect(afterReplace).toHaveLength(2);
    expect(afterReplace[0]?.name).toBe('replaced.png');
    expect(afterReplace[1]?.name).toBe('second.png');

    // 再点击第 2 张图片执行删除
    fireEvent.click(screen.getByRole('button', { name: '操作图片 second.png' }));
    fireEvent.click(screen.getByRole('button', { name: '删除图片' }));

    const afterDelete = onChange.mock.calls[1]?.[0] as ImageUploadItem[];
    expect(afterDelete).toHaveLength(1);
    expect(afterDelete[0]?.name).toBe('replaced.png');
  });

  it('支持异步 upload 展示 uploading 状态并处理失败与成功流转', async () => {
    let resolveFirst: ((val: { url: string }) => void) | undefined;
    let rejectSecond: ((err: Error) => void) | undefined;

    const upload = vi
      .fn()
      .mockImplementationOnce(
        () =>
          new Promise<{ url: string }>((resolve) => {
            resolveFirst = resolve;
          }),
      )
      .mockImplementationOnce(
        () =>
          new Promise<{ url: string }>((_, reject) => {
            rejectSecond = reject;
          }),
      );

    const { container } = render(<ImageUploader upload={upload} />);
    const addInput = container.querySelectorAll('input[type="file"]')[0] as HTMLInputElement;

    act(() => {
      fireEvent.change(addInput, {
        target: { files: [makeFile('ok.png'), makeFile('bad.png')] },
      });
    });

    await waitFor(() => {
      expect(screen.getAllByText('上传中')).toHaveLength(2);
    });

    await act(async () => {
      resolveFirst?.({ url: 'https://cdn.example.com/ok.png' });
      rejectSecond?.(new Error('network error'));
    });

    await waitFor(() => {
      expect(screen.queryByText('上传中')).toBeNull();
      expect(screen.getByText('上传失败')).toBeInTheDocument();
      const firstThumb = screen.getByAltText('ok.png') as HTMLImageElement;
      expect(firstThumb.src).toBe('https://cdn.example.com/ok.png');
    });
  });

  it('支持单图紧凑尺寸 itemSize 与圆形 shape="circle" 形态', () => {
    const { container } = render(
      <ImageUploader
        maxCount={1}
        itemSize={52}
        shape="circle"
        defaultValue={[{ key: 'av', url: 'data:image/svg+xml,<svg/>', name: 'avatar.png' }]}
      />,
    );

    const root = container.querySelector('.leaf-m-image-uploader');
    const grid = container.querySelector('.leaf-m-image-uploader__grid') as HTMLElement;
    expect(root).toHaveAttribute('data-single', 'true');
    expect(root).toHaveAttribute('data-fixed-size', 'true');
    expect(root).toHaveAttribute('data-shape', 'circle');
    expect(grid.style.getPropertyValue('--leaf-m-uploader-size')).toBe('52px');
  });

  it('置入可点击 FormItem 后支持整行触发、无嵌套 button 且不冒泡重弹菜单', async () => {
    const ref = createRef<ImageUploaderRef>();
    const onRowClick = vi.fn(() => {
      ref.current?.trigger();
    });

    const { container } = render(
      <Form align="right">
        <FormGroup>
          <FormItem label="头像" center onClick={onRowClick}>
            <ImageUploader
              ref={ref}
              maxCount={1}
              itemSize={48}
              shape="circle"
              actionSheetTitle="头像操作"
              defaultValue={[{ key: 'av', url: 'data:image/svg+xml,<svg/>', name: 'avatar.png' }]}
            />
          </FormItem>
        </FormGroup>
      </Form>,
    );

    const rowButton = screen.getByRole('button', { name: /头像/ });
    // 不应存在嵌套 button（内部 tile 自动渲染为 span）
    expect(rowButton.querySelectorAll('button')).toHaveLength(0);

    // 点击整行左侧「头像」文字应打开 ActionSheet
    fireEvent.click(screen.getByText('头像'));
    expect(onRowClick).toHaveBeenCalledTimes(1);
    expect(screen.getByText('头像操作')).toBeInTheDocument();

    // 点击 ActionSheet 中的「取消」，Portal 事件不应冒泡再次触发 FormItem onClick
    fireEvent.click(screen.getByRole('button', { name: '取消' }));
    expect(onRowClick).toHaveBeenCalledTimes(1);

    // 重新打开后点击「删除图片」，再点击整行应直接拉起文件选择框
    fireEvent.click(screen.getByText('头像'));
    expect(onRowClick).toHaveBeenCalledTimes(2);

    const addInput = container.querySelectorAll('input[type="file"]')[0] as HTMLInputElement;
    const addClickSpy = vi.spyOn(addInput, 'click').mockImplementation(() => {});

    fireEvent.click(screen.getByRole('button', { name: '删除图片' }));
    expect(onRowClick).toHaveBeenCalledTimes(2);
    expect(screen.queryByAltText('avatar.png')).toBeNull();

    fireEvent.click(screen.getByText('头像'));
    expect(onRowClick).toHaveBeenCalledTimes(3);
    expect(addClickSpy).toHaveBeenCalledTimes(1);
  });

  it('支持传入 radius 自定义圆角大小并覆盖 shape 默认值', () => {
    const { container } = render(
      <ImageUploader
        maxCount={1}
        itemSize={48}
        shape="circle"
        radius={6}
        defaultValue={[{ key: 'r', url: 'data:image/svg+xml,<svg/>' }]}
      />,
    );

    const grid = container.querySelector('.leaf-m-image-uploader__grid') as HTMLElement;
    expect(grid.style.getPropertyValue('--leaf-m-uploader-radius')).toBe('6px');
  });

  it('支持 accept/maxSize/maxCount 拒绝回调、beforeUpload 异常捕获、AbortSignal 取消与 hint 展示', async () => {
    const onReject = vi.fn();
    const onUploadError = vi.fn();
    const capturedSignals: AbortSignal[] = [];

    const bigFile = new File([new Uint8Array(2048)], 'big.png', { type: 'image/png' });
    const badTypeFile = new File(['hello'], 'doc.pdf', { type: 'application/pdf' });
    const hookThrowFile = new File(['x'], 'throw.png', { type: 'image/png' });
    const ok1 = new File(['x'], 'ok1.png', { type: 'image/png' });
    const ok2 = new File(['x'], 'ok2.png', { type: 'image/png' });

    const upload = vi.fn((_file: File, options: { signal: AbortSignal }) => {
      capturedSignals.push(options.signal);
      return new Promise<{ url: string }>(() => {
        // 保持 pending 用于测试卸载中止信号
      });
    });

    const { container, unmount } = render(
      <ImageUploader
        maxCount={1}
        maxSize={1024}
        accept="image/*"
        hint="支持 PNG/JPG，单张不超过 1KB"
        beforeUpload={(file) => {
          if (file.name === 'throw.png') {
            throw new Error('压缩失败');
          }
          return true;
        }}
        upload={upload}
        onReject={onReject}
        onUploadError={onUploadError}
      />,
    );

    expect(screen.getByText('支持 PNG/JPG，单张不超过 1KB')).toBeInTheDocument();

    const addInput = container.querySelectorAll('input[type="file"]')[0] as HTMLInputElement;
    await act(async () => {
      fireEvent.change(addInput, {
        target: { files: [badTypeFile, bigFile, hookThrowFile, ok1, ok2] },
      });
    });

    expect(onReject).toHaveBeenCalledWith([badTypeFile], 'type');
    expect(onReject).toHaveBeenCalledWith([bigFile], 'size');
    expect(onReject).toHaveBeenCalledWith([hookThrowFile], 'beforeUpload');
    expect(onReject).toHaveBeenCalledWith([ok2], 'count');
    expect(onUploadError).toHaveBeenCalledTimes(1);
    expect(upload).toHaveBeenCalledTimes(1);
    expect(capturedSignals[0]?.aborted).toBe(false);

    unmount();
    expect(capturedSignals[0]?.aborted).toBe(true);
  });
});
