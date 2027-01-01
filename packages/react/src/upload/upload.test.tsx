import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StrictMode, useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  AvatarUpload,
  ConfigProvider,
  FileList,
  Upload,
  type UploadFile,
  type UploadRequest,
  type UploadResult,
} from '../index';
import { acceptsFile, uploadRequest } from './request';

const createUrl = vi.fn(() => 'blob:preview');
const revokeUrl = vi.fn();
beforeEach(() => {
  vi.stubGlobal(
    'URL',
    Object.assign(URL, { createObjectURL: createUrl, revokeObjectURL: revokeUrl }),
  );
});
afterEach(() => {
  vi.clearAllMocks();
  vi.unstubAllGlobals();
});
const textFile = (name = 'notes.txt') => new File(['hello'], name, { type: 'text/plain' });
describe('Upload and FileList', () => {
  it('supports muted upload buttons, dropzones and avatar controls with local overrides', () => {
    const { container } = render(
      <ConfigProvider components={{ Upload: { variant: 'muted' } }}>
        <Upload />
        <Upload drag />
        <Upload variant="outline" />
        <AvatarUpload variant="muted" />
        <AvatarUpload />
      </ConfigProvider>,
    );
    const muted = '.leaf-upload[data-variant="muted"]';
    expect(container.querySelectorAll(`${muted} .leaf-upload__trigger`)).toHaveLength(1);
    expect(container.querySelector(`${muted} .leaf-upload__dropzone`)).toBeInTheDocument();
    expect(container.querySelectorAll(`${muted} .leaf-upload__avatar`)).toHaveLength(1);
    expect(container.querySelector('.leaf-upload[data-variant="outline"]')).toBeInTheDocument();
    expect(container.querySelector('[variant]')).toBeNull();
  });

  it('retries a failed controlled avatar after changing the source and switching back', () => {
    const view = (url: string) => <AvatarUpload fileList={[{ uid: 'photo', url }]} />;
    const { container, rerender } = render(view('/first.png'));
    fireEvent.error(container.querySelector('img') as HTMLImageElement);
    expect(container.querySelector('img')).toBeNull();
    rerender(view('/second.png'));
    expect(container.querySelector('img')).toHaveAttribute('src', '/second.png');
    rerender(view('/first.png'));
    expect(container.querySelector('img')).toHaveAttribute('src', '/first.png');
  });

  it('shows loading during asynchronous avatar validation and applies avatar defaults independently', async () => {
    let finishValidation: (accepted: boolean) => void = () => {};
    const beforeUpload = () =>
      new Promise<boolean>((resolve) => {
        finishValidation = resolve;
      });
    const { container } = render(
      <ConfigProvider
        locale="en-US"
        components={{ AvatarUpload: { reuploadText: 'Replace photo' }, Upload: { disabled: true } }}
      >
        <AvatarUpload
          defaultFileList={[{ uid: 'saved', url: '/saved.png', status: 'done' }]}
          beforeUpload={beforeUpload}
        />
      </ConfigProvider>,
    );
    expect(screen.getByRole('button', { name: 'Replace photo' })).toBeEnabled();
    await userEvent.upload(
      container.querySelector('input[type=file]') as HTMLInputElement,
      new File(['a'], 'new.png', { type: 'image/png' }),
    );
    expect(screen.getByRole('button', { name: 'Loading' })).toHaveAttribute('aria-busy', 'true');
    expect(container.querySelector('img')).toBeNull();
    await act(async () => finishValidation(false));
    expect(container.querySelector('img')).toHaveAttribute('src', '/saved.png');
    expect(screen.getByRole('button', { name: 'Replace photo' })).toBeEnabled();
  });
  it('reveals the local avatar with progress and replaces it with the completed upload', async () => {
    const requests: {
      request: UploadRequest;
      resolve: (result: UploadResult) => void;
      reject: (error: Error) => void;
    }[] = [];
    const custom = vi.fn(
      (request: UploadRequest) =>
        new Promise<UploadResult>((resolve, reject) => requests.push({ request, resolve, reject })),
    );
    const changes = vi.fn();
    const { container, unmount } = render(
      <ConfigProvider locale="en-US">
        <AvatarUpload customRequest={custom} onChange={changes} />
      </ConfigProvider>,
    );
    expect(screen.getByRole('button', { name: 'Upload' })).toBeEnabled();
    const input = container.querySelector('input[type=file]') as HTMLInputElement;
    const photo = new File(['photo'], 'avatar.png', { type: 'image/png' });
    await userEvent.upload(input, photo);
    await waitFor(() => expect(custom).toHaveBeenCalledOnce());
    expect(screen.getByRole('button', { name: 'Loading' })).toBeDisabled();
    expect(container.querySelector('img')).toHaveAttribute('src', 'blob:preview');
    const meter = screen.getByRole('progressbar', { name: 'Upload progress avatar.png' });
    expect(meter).toHaveTextContent('0%');
    expect(meter).toHaveTextContent('Uploading');
    act(() => requests[0]?.request.onProgress(46));
    expect(meter).toHaveAttribute('aria-valuenow', '46');
    await act(async () => requests[0]?.resolve({ url: '/avatar.png' }));
    expect(screen.queryByRole('progressbar')).toBeNull();
    expect(container.querySelector('img')).toHaveAttribute('src', '/avatar.png');
    expect(screen.getByRole('button', { name: 'Upload again' })).toBeEnabled();
    await userEvent.upload(input, photo);
    await waitFor(() => expect(custom).toHaveBeenCalledTimes(2));
    expect(changes.mock.lastCall?.[0]).toHaveLength(1);
    await act(async () => requests[1]?.reject(new Error('Server unavailable')));
    expect(screen.getByRole('alert')).toHaveTextContent('Server unavailable');
    expect(screen.queryByRole('progressbar')).toBeNull();
    expect(container.querySelector('img')).toBeNull();
    expect(screen.getByRole('button', { name: 'Upload' })).toBeEnabled();
    await userEvent.upload(input, photo);
    await waitFor(() => expect(custom).toHaveBeenCalledTimes(3));
    unmount();
    expect(requests[2]?.request.signal.aborted).toBe(true);
    expect(revokeUrl).toHaveBeenCalledWith('blob:preview');
  });
  it('tracks controlled avatar progress with a static reveal when motion is disabled', () => {
    const view = (percent: number) => (
      <ConfigProvider locale="en-US" theme={{ motion: false }}>
        <AvatarUpload
          fileList={[{ uid: 'photo', status: 'uploading', url: '/local.jpg', percent }]}
        />
      </ConfigProvider>
    );
    const { rerender } = render(view(35));
    const meter = screen.getByRole('progressbar');
    expect(meter).toHaveTextContent('35%');
    expect(meter.querySelector('.leaf-upload__avatar-cover')).toHaveStyle({ height: '65%' });
    rerender(view(70));
    expect(meter).toHaveTextContent('70%');
    expect(meter.querySelector('.leaf-upload__avatar-cover')).toHaveStyle({ height: '30%' });
  });
  it('keeps the avatar on validation rejection, ignores disabled drops and restores form defaults', async () => {
    const original = { uid: 'saved', url: '/saved.png', status: 'done' as const };
    const reject = vi.fn();
    const custom = vi.fn(async () => ({ url: '/new.png' }));
    const { container, rerender } = render(
      <ConfigProvider locale="en-US">
        <form>
          <AvatarUpload
            defaultFileList={[original]}
            maxSize={2}
            onReject={reject}
            customRequest={custom}
          />
          <button type="reset">Reset</button>
        </form>
      </ConfigProvider>,
    );
    const root = container.querySelector('.leaf-upload') as Element;
    fireEvent.drop(root, {
      dataTransfer: { files: [new File(['long'], 'large.png', { type: 'image/png' })] },
    });
    await waitFor(() => expect(reject).toHaveBeenCalledOnce());
    expect(container.querySelector('img')).toHaveAttribute('src', '/saved.png');
    fireEvent.drop(root, {
      dataTransfer: { files: [new File(['a'], 'small.png', { type: 'image/png' })] },
    });
    await waitFor(() => expect(container.querySelector('img')).toHaveAttribute('src', '/new.png'));
    await userEvent.click(screen.getByRole('button', { name: 'Reset' }));
    await waitFor(() =>
      expect(container.querySelector('img')).toHaveAttribute('src', '/saved.png'),
    );
    rerender(<AvatarUpload disabled customRequest={custom} />);
    fireEvent.drop(container.querySelector('.leaf-upload') as Element, {
      dataTransfer: { files: [new File(['a'], 'small.png', { type: 'image/png' })] },
    });
    expect(custom).toHaveBeenCalledOnce();
  });
  it('does not add clipboard files to Upload', () => {
    const changes = vi.fn();
    const { container } = render(<Upload onChange={changes} />);
    fireEvent.paste(container.querySelector('.leaf-upload') as Element, {
      clipboardData: { files: [textFile()] },
    });
    expect(changes).not.toHaveBeenCalled();
  });
  it('handles URL-only files, zero bytes and media-only preview actions', () => {
    render(
      <ConfigProvider locale="en-US">
        <FileList
          items={[
            { url: '/files/project%20notes.pdf?download=1' },
            { url: '/empty.txt', size: 0 },
            { url: '/picture.jpg' },
            { url: 'javascript:alert(1)', name: 'unsafe.png' },
          ]}
        />
      </ConfigProvider>,
    );
    expect(screen.getByText('project notes.pdf')).toBeInTheDocument();
    expect(screen.getByText('0 B')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /Preview/ })).toHaveLength(1);
    expect(screen.getByRole('button', { name: 'Preview picture.jpg' })).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /Download/ })).toHaveLength(3);
  });
  it('uses the same count, size and type validation for selected and dropped files', async () => {
    const reject = vi.fn();
    const { container } = render(
      <ConfigProvider locale="en-US">
        <Upload accept=".txt" multiple maxSize={6} maxCount={2} onReject={reject} />
      </ConfigProvider>,
    );
    const choose = container.querySelector('input[type=file]') as HTMLInputElement;
    await userEvent.upload(choose, [
      textFile('one.txt'),
      new File(['12345678'], 'large.txt', { type: 'text/plain' }),
    ]);
    await screen.findByText('one.txt');
    expect(reject.mock.lastCall?.[0][0].reason).toBe('size');
    fireEvent.drop(container.querySelector('.leaf-upload') as Element, {
      dataTransfer: {
        files: [
          textFile('two.txt'),
          textFile('third.txt'),
          new File(['a'], 'image.png', { type: 'image/png' }),
        ],
      },
    });
    await screen.findByText('two.txt');
    expect(container.querySelectorAll('.leaf-file-list__item')).toHaveLength(2);
    expect(reject.mock.lastCall?.[0].map((entry: { reason: string }) => entry.reason)).toEqual([
      'count',
      'type',
    ]);
  });
  it('follows media URL changes by uid and closes preview when its file is removed', async () => {
    const view = (url?: string) => (
      <ConfigProvider locale="en-US">
        <FileList items={url ? [{ uid: 'video', name: 'demo.mp4', url }] : []} />
      </ConfigProvider>
    );
    const { rerender } = render(view('/first.mp4'));
    await userEvent.click(screen.getByRole('button', { name: 'Preview demo.mp4' }));
    const dialog = await screen.findByRole('dialog');
    expect(dialog.querySelector('video')).toHaveAttribute('src', '/first.mp4');
    rerender(view('/updated.mp4'));
    expect(dialog.querySelector('video')).toHaveAttribute('src', '/updated.mp4');
    rerender(view());
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });
  it('awaits validation, cancels an active upload, retries, and ignores a late cancelled result', async () => {
    const requests: { request: UploadRequest; resolve: (result: UploadResult) => void }[] = [];
    const custom = vi.fn(
      (request: UploadRequest) =>
        new Promise<UploadResult>((resolve) => requests.push({ request, resolve })),
    );
    const changes = vi.fn();
    const { container } = render(
      <ConfigProvider locale="en-US">
        <Upload customRequest={custom} beforeUpload={async () => true} onChange={changes} />
      </ConfigProvider>,
    );
    await userEvent.upload(
      container.querySelector('input[type=file]') as HTMLInputElement,
      textFile(),
    );
    await waitFor(() => expect(custom).toHaveBeenCalledOnce());
    act(() => requests[0]?.request.onProgress(42));
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '42');
    await userEvent.click(screen.getByRole('button', { name: 'Cancel upload notes.txt' }));
    expect(requests[0]?.request.signal.aborted).toBe(true);
    expect(screen.getByText('Cancelled')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Retry upload notes.txt' }));
    await waitFor(() => expect(custom).toHaveBeenCalledTimes(2));
    await act(async () => requests[0]?.resolve({ url: '/stale.txt' }));
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
    await act(async () => requests[1]?.resolve({ url: '/uploaded.txt' }));
    expect(screen.getByRole('link', { name: 'Download notes.txt' })).toHaveAttribute(
      'href',
      '/uploaded.txt',
    );
    expect(screen.queryByRole('progressbar')).toBeNull();
    expect(changes.mock.lastCall?.[1].reason).toBe('success');
  });
  it('reports cancellation for an externally managed upload', async () => {
    const onChange = vi.fn();
    const file = { uid: 'external', name: 'external.txt', status: 'uploading' } as const;
    render(
      <ConfigProvider locale="en-US">
        <Upload fileList={[file]} onChange={onChange} />
      </ConfigProvider>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Cancel upload external.txt' }));
    const cancelled = { ...file, status: 'cancelled' };
    expect(onChange).toHaveBeenCalledWith([cancelled], { file: cancelled, reason: 'cancel' });
  });

  it('accepts a new batch after reset while the old validation is still pending', async () => {
    let finish = () => {};
    const beforeUpload = vi.fn((file: File) =>
      file.name === 'pending.txt'
        ? new Promise<boolean>((resolve) => {
            finish = () => resolve(true);
          })
        : true,
    );
    const onChange = vi.fn();
    const { container } = render(
      <form>
        <Upload multiple beforeUpload={beforeUpload} onChange={onChange} />
        <button type="reset">Reset</button>
      </form>,
    );
    const input = container.querySelector('input[type=file]') as HTMLInputElement;
    await userEvent.upload(input, [
      new File(['photo'], 'old.png', { type: 'image/png' }),
      textFile('pending.txt'),
    ]);
    expect(beforeUpload).toHaveBeenCalledTimes(2);
    await userEvent.click(screen.getByText('Reset'));
    await userEvent.upload(input, textFile('new.txt'));
    expect(screen.getByText('new.txt')).toBeInTheDocument();
    await act(async () => finish());
    expect(onChange).toHaveBeenCalledOnce();
    expect(createUrl).not.toHaveBeenCalled();
  });

  it('skips files removed from a controlled queue and frees cancelled slots immediately', async () => {
    const requests: { request: UploadRequest; finish: () => void }[] = [];
    const customRequest = (request: UploadRequest) =>
      new Promise<void>((finish) => requests.push({ request, finish }));
    function Example() {
      const [files, setFiles] = useState<UploadFile[]>([]);
      return (
        <>
          <button type="button" onClick={() => setFiles(files.filter((f) => f.name !== 'b.txt'))}>
            Remove waiting file
          </button>
          <Upload
            multiple
            concurrency={1}
            fileList={files}
            onChange={setFiles}
            customRequest={customRequest}
          />
        </>
      );
    }
    const { container } = render(
      <ConfigProvider locale="en-US">
        <Example />
      </ConfigProvider>,
    );
    await userEvent.upload(
      container.querySelector('input[type=file]') as HTMLInputElement,
      ['a.txt', 'b.txt', 'c.txt', 'd.txt'].map(textFile),
    );
    const started = () => requests.map(({ request }) => request.file.name);
    expect(started()).toEqual(['a.txt']);
    await userEvent.click(screen.getByText('Remove waiting file'));
    await act(async () => requests[0]?.finish());
    expect(started()).toEqual(['a.txt', 'c.txt']);
    await userEvent.click(screen.getByRole('button', { name: 'Cancel upload c.txt' }));
    expect(requests[1]?.request.signal.aborted).toBe(true);
    expect(started()).toEqual(['a.txt', 'c.txt', 'd.txt']);
    await act(async () => requests[1]?.finish());
    expect(screen.getByText('Cancelled')).toBeInTheDocument();
    await act(async () => requests[2]?.finish());
    expect(screen.queryByRole('progressbar')).toBeNull();
  });

  it('supports controlled lists, denied removal, and clears resources on unmount in StrictMode', async () => {
    let signal: AbortSignal | undefined;
    const custom = vi.fn((request: UploadRequest) => {
      signal = request.signal;
      return new Promise<void>(() => {});
    });
    function Example() {
      const [files, setFiles] = useState<UploadFile[]>([]);
      return (
        <Upload
          multiple
          fileList={files}
          onChange={setFiles}
          customRequest={custom}
          onRemove={() => false}
        />
      );
    }
    const { container, unmount } = render(
      <StrictMode>
        <ConfigProvider locale="en-US">
          <Example />
        </ConfigProvider>
      </StrictMode>,
    );
    await userEvent.upload(
      container.querySelector('input[type=file]') as HTMLInputElement,
      new File(['photo'], 'photo.png', { type: 'image/png' }),
    );
    await waitFor(() => expect(custom).toHaveBeenCalledOnce());
    await userEvent.click(screen.getByRole('button', { name: 'Remove photo.png' }));
    expect(screen.getByText('photo.png')).toBeInTheDocument();
    expect(signal?.aborted).toBe(false);
    unmount();
    expect(signal?.aborted).toBe(true);
    expect(revokeUrl).toHaveBeenCalledWith('blob:preview');
  });
  it('does not launch requests for a disabled dropzone and validates MIME wildcards without a browser MIME', () => {
    const custom = vi.fn();
    const { container } = render(<Upload disabled drag customRequest={custom} />);
    fireEvent.drop(container.querySelector('.leaf-upload') as Element, {
      dataTransfer: { files: [textFile()] },
    });
    expect(custom).not.toHaveBeenCalled();
    expect(acceptsFile(new File(['a'], 'PHOTO.PNG'), 'image/*')).toBe(true);
    expect(acceptsFile(textFile(), 'image/*,.pdf')).toBe(false);
  });
  it('sends FormData and progress with XHR, rejects failures and aborts with the signal', async () => {
    let xhr: RequestMock | undefined;
    class RequestMock {
      status = 201;
      responseText = '{"url":"/files/notes.txt"}';
      withCredentials = false;
      upload = { onprogress: null as ((event: ProgressEvent) => void) | null };
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      onabort: (() => void) | null = null;
      body: FormData | File | null = null;
      open = vi.fn();
      setRequestHeader = vi.fn();
      send(body: FormData | File) {
        this.body = body;
        xhr = this;
      }
      abort() {
        this.onabort?.();
      }
    }
    vi.stubGlobal('XMLHttpRequest', RequestMock);
    const request = new AbortController();
    const progress = vi.fn();
    const task = uploadRequest({
      file: textFile(),
      signal: request.signal,
      onProgress: progress,
      action: '/upload',
      method: 'POST',
      fieldName: 'attachment',
      withCredentials: false,
      data: { folder: 'docs' },
    });
    expect((xhr?.body as FormData | undefined)?.get('folder')).toBe('docs');
    expect((xhr?.body as FormData | undefined)?.get('attachment')).toBeInstanceOf(File);
    xhr?.upload.onprogress?.({ lengthComputable: true, loaded: 50, total: 100 } as ProgressEvent);
    expect(progress).toHaveBeenCalledWith(50);
    xhr?.onload?.();
    expect(await task).toMatchObject({ url: '/files/notes.txt' });
    const failed = uploadRequest({
      file: textFile(),
      signal: request.signal,
      onProgress: progress,
      action: '/upload',
      method: 'PUT',
      fieldName: 'file',
      withCredentials: false,
    });
    if (xhr) xhr.status = 500;
    xhr?.onload?.();
    await expect(failed).rejects.toThrow('500');
    const cancelled = uploadRequest({
      file: textFile(),
      signal: request.signal,
      onProgress: progress,
      action: '/upload',
      method: 'POST',
      fieldName: 'file',
      withCredentials: false,
    });
    request.abort();
    await expect(cancelled).rejects.toMatchObject({ name: 'AbortError' });
  });
});
