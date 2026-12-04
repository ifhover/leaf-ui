import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ConfigProvider } from '../config-provider';
import { Result } from '../result';
import { TableControl as Table } from './table-frame';

describe('Table', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('uses one frameless surface and preserves the table when stripes or sizes change', () => {
    const { rerender } = render(<Table />);
    const root = screen.getByRole('table').closest('.leaf-table');
    expect(root).not.toHaveClass('leaf-table--striped');
    expect(root).toHaveClass('leaf-table--md');
    expect(root?.querySelector('.leaf-table__panel')).toBeNull();
    rerender(<Table striped size="sm" />);
    expect(screen.getByRole('table').closest('.leaf-table')).toBe(root);
    expect(root).toHaveClass('leaf-table--striped');
    expect(root).toHaveClass('leaf-table--sm');
  });

  it('preserves native table semantics, header scopes, spans and refs', () => {
    const ref = createRef<HTMLTableElement>();
    const scrollRef = createRef<HTMLDivElement>();
    render(
      <Table ref={ref} scrollRef={scrollRef} aria-label="People" minWidth={640} maxHeight={280}>
        <Table.Header>
          <Table.Row>
            <Table.ColumnHeader colSpan={2} scope="colgroup">
              Contact
            </Table.ColumnHeader>
          </Table.Row>
          <Table.Row>
            <Table.ColumnHeader>Name</Table.ColumnHeader>
            <Table.ColumnHeader>Email</Table.ColumnHeader>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          <Table.Row selected>
            <Table.Cell>Alice</Table.Cell>
            <Table.Cell>alice@example.com</Table.Cell>
          </Table.Row>
        </Table.Body>
        <Table.Footer>
          <Table.Row>
            <Table.Cell colSpan={2}>One member</Table.Cell>
          </Table.Row>
        </Table.Footer>
      </Table>,
    );
    const table = screen.getByRole('table', { name: 'People' });
    expect(ref.current).toBe(table);
    expect(table).not.toHaveAttribute('role', 'grid');
    expect(table.parentElement).toHaveStyle({ minWidth: '640px' });
    expect(scrollRef.current?.parentElement).toHaveStyle({ maxHeight: '280px' });
    expect(scrollRef.current).toHaveAttribute('tabindex', '0');
    expect(screen.getByRole('columnheader', { name: 'Name' })).toHaveAttribute('scope', 'col');
    expect(screen.getByRole('columnheader', { name: 'Contact' })).toHaveAttribute(
      'scope',
      'colgroup',
    );
    expect(screen.getByText('Alice').closest('tr')).toHaveAttribute('data-selected', 'true');
  });

  it('supports pinned logical sides and local cell styles without obsolete align attributes', () => {
    render(
      <Table>
        <Table.Body>
          <Table.Row>
            <Table.Cell pinned="end" pinOffset={80} pinEdge align="end" style={{ color: 'red' }}>
              Pinned
            </Table.Cell>
          </Table.Row>
        </Table.Body>
      </Table>,
    );
    const cell = screen.getByRole('cell', { name: 'Pinned' });
    expect(cell).toHaveAttribute('data-pinned', 'end');
    expect(cell).toHaveStyle({ insetInlineEnd: '80px', textAlign: 'end', color: 'rgb(255, 0, 0)' });
    expect(cell).not.toHaveAttribute('align');
  });

  it('temporarily scrolls adapter pins when they no longer fit without changing native pins', async () => {
    const scrollRef = createRef<HTMLDivElement>();
    const content = (
      <>
        <Table.Header>
          <Table.Row>
            <Table.ColumnHeader pinned="start">Name</Table.ColumnHeader>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          <Table.Row>
            <Table.Cell pinned="end" pinOffset={80}>
              Pinned
            </Table.Cell>
          </Table.Row>
        </Table.Body>
      </>
    );
    const { rerender } = render(
      <Table scrollRef={scrollRef} pinnedWidth={300}>
        {content}
      </Table>,
    );
    const viewport = scrollRef.current;
    if (!viewport) throw new Error('Missing table viewport');
    let width = 283;
    Object.defineProperty(viewport, 'clientWidth', { get: () => width });
    fireEvent(window, new Event('resize'));
    const header = screen.getByRole('columnheader', { name: 'Name' });
    const cell = screen.getByRole('cell', { name: 'Pinned' });
    await waitFor(() => expect(cell).toHaveStyle({ position: 'relative', insetInlineEnd: 'auto' }));
    expect(header).toHaveStyle({ position: 'relative' });
    expect(cell).toHaveAttribute('data-pinned', 'end');
    width = 500;
    fireEvent(window, new Event('resize'));
    await waitFor(() => expect(cell).toHaveStyle({ position: 'sticky', insetInlineEnd: '80px' }));
    expect(header).toHaveStyle({ position: 'sticky', insetInlineStart: '0px' });
    rerender(
      <Table scrollRef={scrollRef} pinnedWidth={600}>
        {content}
      </Table>,
    );
    expect(cell).toHaveStyle({ position: 'relative' });
    rerender(<Table scrollRef={scrollRef}>{content}</Table>);
    expect(cell).toHaveStyle({ position: 'sticky', insetInlineEnd: '80px' });
    expect(header).toHaveStyle({ position: 'sticky' });
  });

  it('tracks horizontal scroll edges for pinned-column shadow states', async () => {
    const scrollRef = createRef<HTMLDivElement>();
    render(
      <Table scrollRef={scrollRef}>
        <Table.Body>
          <Table.Row>
            <Table.Cell pinned="start" pinEdge>
              Start
            </Table.Cell>
            <Table.Cell>Middle</Table.Cell>
            <Table.Cell pinned="end" pinEdge>
              End
            </Table.Cell>
          </Table.Row>
        </Table.Body>
      </Table>,
    );
    const viewport = scrollRef.current as HTMLDivElement;
    const root = viewport.closest('.leaf-table');
    let scrollLeft = 0;
    Object.defineProperties(viewport, {
      clientWidth: { value: 300 },
      scrollWidth: { value: 600 },
      scrollLeft: { get: () => scrollLeft },
    });

    fireEvent(window, new Event('resize'));
    await waitFor(() => expect(root).not.toHaveAttribute('data-scroll-end'));
    expect(root).toHaveAttribute('data-scroll-start', 'true');

    scrollLeft = 120;
    fireEvent.scroll(viewport);
    await waitFor(() => expect(root).not.toHaveAttribute('data-scroll-start'));
    expect(root).not.toHaveAttribute('data-scroll-end');

    scrollLeft = 300;
    fireEvent.scroll(viewport);
    await waitFor(() => expect(root).toHaveAttribute('data-scroll-end', 'true'));
    expect(root).not.toHaveAttribute('data-scroll-start');
  });

  it('contains overflowing boundary wheels in older browsers without hijacking other scrolling', () => {
    vi.stubGlobal('CSS', { ...CSS, supports: () => false });
    const scrollRef = createRef<HTMLDivElement>();
    const { unmount } = render(
      <Table scrollRef={scrollRef}>
        <Table.Body>
          <Table.Row>
            <Table.Cell>
              <div data-testid="nested" style={{ overflowY: 'auto' }} />
            </Table.Cell>
          </Table.Row>
        </Table.Body>
      </Table>,
    );
    const viewport = scrollRef.current as HTMLDivElement;
    let height = 200;
    Object.defineProperties(viewport, {
      clientHeight: { value: 200 },
      scrollHeight: { get: () => height },
    });
    expect(fireEvent.wheel(viewport, { deltaY: 120 })).toBe(true);
    height = 600;
    expect(fireEvent.wheel(viewport, { deltaY: -120 })).toBe(false);
    expect(fireEvent.wheel(viewport, { deltaY: 120 })).toBe(true);
    viewport.scrollTop = 200;
    expect(fireEvent.wheel(viewport, { deltaY: -120 })).toBe(true);
    expect(fireEvent.wheel(viewport, { deltaY: 120 })).toBe(true);
    viewport.scrollTop = 400;
    expect(fireEvent.wheel(viewport, { deltaY: 120 })).toBe(false);
    expect(fireEvent.wheel(viewport, { deltaY: -120 })).toBe(true);
    expect(fireEvent.wheel(viewport, { deltaX: 160, deltaY: 20 })).toBe(true);
    expect(fireEvent.wheel(viewport, { deltaY: 120, ctrlKey: true })).toBe(true);
    expect(fireEvent.wheel(viewport, { deltaY: 120, shiftKey: true })).toBe(true);
    const nested = screen.getByTestId('nested');
    Object.defineProperties(nested, {
      clientHeight: { value: 50 },
      scrollHeight: { value: 150 },
    });
    expect(fireEvent.wheel(nested, { deltaY: 120 })).toBe(true);
    nested.scrollTop = 100;
    expect(fireEvent.wheel(nested, { deltaY: 120 })).toBe(false);
    unmount();
    expect(fireEvent.wheel(viewport, { deltaY: 120 })).toBe(true);
  });

  it('leaves wheel containment to CSS in supporting browsers', () => {
    vi.stubGlobal('CSS', { ...CSS, supports: () => true });
    const scrollRef = createRef<HTMLDivElement>();
    render(<Table scrollRef={scrollRef} />);
    const viewport = scrollRef.current as HTMLDivElement;
    Object.defineProperties(viewport, {
      clientHeight: { value: 200 },
      scrollHeight: { value: 600 },
    });
    expect(fireEvent.wheel(viewport, { deltaY: -120 })).toBe(true);
  });

  it('renders localized empty, loading and retryable error rows', async () => {
    const retry = vi.fn();
    const { rerender, container } = render(
      <ConfigProvider locale="en-US">
        <Table>
          <Table.Body>
            <Table.Empty colSpan={3} />
          </Table.Body>
        </Table>
      </ConfigProvider>,
    );
    expect(screen.getByRole('status')).toHaveTextContent('No data');
    expect(screen.getByRole('status')).toHaveClass('leaf-result', 'leaf-result--empty');
    expect(screen.getByRole('cell')).toHaveAttribute('colspan', '3');
    rerender(
      <ConfigProvider locale="en-US">
        <Table>
          <Table.Body>
            <Table.Empty>
              <Result status="empty" title="No matches" description="Try another keyword." />
            </Table.Empty>
          </Table.Body>
        </Table>
      </ConfigProvider>,
    );
    expect(container.querySelectorAll('.leaf-result')).toHaveLength(1);
    expect(screen.getByText('No matches')).toBeInTheDocument();
    expect(screen.getByText('Try another keyword.')).toBeInTheDocument();
    rerender(
      <ConfigProvider locale="en-US">
        <Table>
          <Table.Body>
            <Table.Loading />
          </Table.Body>
        </Table>
      </ConfigProvider>,
    );
    expect(screen.getByRole('status', { name: 'Loading' })).toBeInTheDocument();
    rerender(
      <ConfigProvider locale="en-US">
        <Table>
          <Table.Body>
            <Table.Error onRetry={retry}>{true}</Table.Error>
          </Table.Body>
        </Table>
      </ConfigProvider>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(retry).toHaveBeenCalledOnce();
    expect(screen.getByRole('alert')).toHaveTextContent('Unable to load data');
    expect(screen.getByRole('alert')).toHaveClass('leaf-result', 'leaf-result--danger');
  });

  it('keeps existing rows during loading and blocks their interactions', () => {
    render(
      <Table loading aria-label="Refresh">
        <Table.Body>
          <Table.Row>
            <Table.Cell>
              <button type="button">Edit</button>
            </Table.Cell>
          </Table.Row>
        </Table.Body>
      </Table>,
    );
    expect(screen.getByRole('table')).toHaveAttribute('aria-busy', 'true');
    expect(
      screen.getByRole('button', { name: 'Edit' }).closest('.leaf-table__scroll-area'),
    ).toHaveAttribute('inert');
    expect(screen.getByRole('status')).toBeInTheDocument();
  });

  it('server-renders without browser globals or a headless engine', () => {
    const markup = renderToString(
      <Table aria-label="Server">
        <Table.Header>
          <Table.Row>
            <Table.ColumnHeader>Name</Table.ColumnHeader>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          <Table.Empty />
        </Table.Body>
      </Table>,
    );
    expect(markup).toContain('<table');
    expect(markup).toContain('<thead');
    expect(markup).toContain('scope="col"');
    expect(markup).not.toContain('role="grid"');
  });

  it('uses horizontal scroll orientation without maxHeight, exposes header split/weight controls, and renders custom ReactElements directly', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      const { container, rerender } = render(
        <Table headerSplit={false} headerFontWeight={500} pinnedWidth={320} aria-label="Config">
          <Table.Body>
            <Table.Empty>
              <div data-testid="custom-empty">No items</div>
            </Table.Empty>
          </Table.Body>
        </Table>,
      );
      const tableRoot = container.querySelector<HTMLElement>('.leaf-table');
      expect(tableRoot).toHaveClass('leaf-table--no-header-split');
      expect(tableRoot?.style.getPropertyValue('--leaf-table-header-font-weight')).toBe('500');
      expect(container.querySelector('.leaf-scrollbar')).toHaveAttribute(
        'data-orientation',
        'horizontal',
      );
      const customEmpty = screen.getByTestId('custom-empty');
      expect(customEmpty.closest('.leaf-result')).toBeNull();

      rerender(
        <Table maxHeight={240} pinnedWidth={400} aria-label="Scrollable">
          <Table.Body>
            <Table.Error>
              <span data-testid="custom-error">Failed view</span>
            </Table.Error>
          </Table.Body>
        </Table>,
      );
      expect(container.querySelector('.leaf-scrollbar')).toHaveAttribute(
        'data-orientation',
        'both',
      );
      expect(screen.getByTestId('custom-error').closest('.leaf-result')).toBeNull();
    } finally {
      warnSpy.mockRestore();
    }
  });
});
