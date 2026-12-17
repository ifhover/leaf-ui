import { act, fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { type ReactNode, StrictMode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  Button,
  ConfigProvider,
  FileList,
  Popconfirm,
  Tree,
  useLoadingBar,
  useNotification,
  VirtualList,
} from './index';

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
const wrapper = ({ children }: { children: ReactNode }) => (
  <ConfigProvider locale="en-US">{children}</ConfigProvider>
);
describe('Async components and lifecycle', () => {
  it('updates a notification by key, inherits locale, and closes only that notification', async () => {
    const { result } = renderHook(() => useNotification(), { wrapper });
    act(() => {
      result.current.info({ key: 'a', title: 'Uploading', duration: 0 });
      result.current.success({ key: 'b', title: 'Other', duration: 0 });
    });
    expect(await screen.findAllByRole('status')).toHaveLength(2);
    act(() => result.current.success({ key: 'a', title: 'Uploaded', duration: 0 }));
    expect(screen.queryByText('Uploading')).toBeNull();
    expect(await screen.findAllByRole('status')).toHaveLength(2);
    act(() => result.current.close('a'));
    await waitFor(() => expect(screen.queryByText('Uploaded')).toBeNull());
    expect(screen.getByText('Other')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Close' })).toBeInTheDocument();
  });
  it('pauses notification expiry while hovered, then resumes the remaining duration', async () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useNotification(), { wrapper });
    await act(async () => {
      result.current.info({ title: 'Read me', duration: 2 });
    });
    act(() => vi.advanceTimersByTime(500));
    fireEvent.pointerEnter(screen.getByRole('status'));
    act(() => vi.advanceTimersByTime(5000));
    expect(screen.getByText('Read me')).toBeInTheDocument();
    fireEvent.pointerLeave(screen.getByRole('status'));
    act(() => vi.advanceTimersByTime(1600));
    expect(screen.queryByRole('status')).toBeNull();
  });
  it('keeps the loading bar active until every concurrent task has finished', () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useLoadingBar(), { wrapper });
    let first = () => {},
      second = () => {};
    act(() => {
      first = result.current.start();
      second = result.current.start();
    });
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
    act(() => first());
    act(() => vi.advanceTimersByTime(400));
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
    act(() => first());
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
    act(() => second());
    act(() => vi.advanceTimersByTime(300));
    expect(screen.queryByRole('progressbar')).toBeNull();
  });
  it('keeps Popconfirm open after a rejected action and permits a retry without duplicate submissions', async () => {
    let reject: (reason: Error) => void = () => {};
    const confirm = vi
      .fn()
      .mockImplementationOnce(
        () =>
          new Promise<void>((_resolve, fail) => {
            reject = fail;
          }),
      )
      .mockResolvedValueOnce(undefined);
    const fail = vi.fn();
    render(
      <ConfigProvider locale="en-US">
        <Popconfirm title="Delete file?" onConfirm={confirm} onError={fail}>
          <Button>Delete</Button>
        </Popconfirm>
      </ConfigProvider>,
    );
    await userEvent.click(screen.getByText('Delete'));
    await userEvent.click(screen.getByRole('button', { name: 'OK' }));
    await userEvent.click(screen.getByRole('button', { name: 'OK' }));
    expect(confirm).toHaveBeenCalledOnce();
    await act(async () => reject(new Error('Offline')));
    expect(screen.getByRole('alert')).toHaveTextContent('Action failed');
    expect(fail).toHaveBeenCalledOnce();
    await userEvent.click(screen.getByRole('button', { name: 'OK' }));
    expect(confirm).toHaveBeenCalledTimes(2);
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });
  it('renders a bounded virtual window for ten thousand rows with list positions', () => {
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(function (
      this: HTMLElement,
    ) {
      return this.classList.contains('leaf-virtual-list') ? 240 : 40;
    });
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(400);
    const items = Array.from({ length: 10000 }, (_, i) => i);
    render(
      <VirtualList
        items={items}
        itemKey={(item) => item}
        renderItem={(item) => <span>Row {item}</span>}
        height={240}
        estimateSize={40}
      />,
    );
    const rows = screen.getAllByRole('listitem');
    expect(rows.length).toBeLessThan(30);
    expect(rows[0]).toHaveAttribute('aria-setsize', '10000');
    expect(rows[0]).toHaveAttribute('aria-posinset', '1');
  });
  it('retains the active Tree request during StrictMode replay and aborts it on unmount', async () => {
    let signal: AbortSignal | undefined;
    const load = vi.fn(async (_node, request: AbortSignal) => {
      signal = request;
      return new Promise<readonly []>(() => {});
    });
    const { unmount } = render(
      <StrictMode>
        <Tree
          data={[{ key: 'root', title: 'Root', isLeaf: false }]}
          defaultExpandedKeys={['root']}
          loadData={load}
        />
      </StrictMode>,
    );
    await waitFor(() => expect(load).toHaveBeenCalledOnce());
    await act(async () => {});
    unmount();
    expect(signal?.aborted).toBe(true);
  });
  it('provides download without a preview action for document files', () => {
    render(
      <ConfigProvider locale="en-US">
        <FileList items={[{ url: '/report.docx', name: 'report.docx' }]} />
      </ConfigProvider>,
    );
    expect(screen.getByText('report.docx')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Preview/ })).toBeNull();
    expect(screen.getByRole('link', { name: /Download/ })).toHaveAttribute('href', '/report.docx');
  });
});
