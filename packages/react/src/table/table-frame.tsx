import {
  type CSSProperties,
  createContext,
  forwardRef,
  type HTMLAttributes,
  isValidElement,
  type ReactNode,
  type Ref,
  type TableHTMLAttributes,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { ButtonControl } from '../button/button';
import { LoadingControl as Loading } from '../loading/loading';
import { ResultControl as Result } from '../result/result';
import { ScrollbarControl as Scrollbar } from '../scrollbar/scrollbar';
import { classes } from '../shared/classes';
import { useMergedRef } from '../shared/field';
import { inertProps } from '../shared/inert';
import { useText } from '../shared/use-text';
import type { TableCellProps, TableHeaderCellProps, TableRowProps } from './types';

declare const process: { env: { NODE_ENV?: string } };

export interface TableFrameProps extends TableHTMLAttributes<HTMLTableElement> {
  size?: 'sm' | 'md';
  bordered?: boolean;
  headerSplit?: boolean;
  headerFontWeight?: 400 | 500 | 600 | 700;
  striped?: boolean;
  maxHeight?: CSSProperties['maxHeight'];
  minWidth?: CSSProperties['minWidth'];
  tableLayout?: CSSProperties['tableLayout'];
  tableStyle?: CSSProperties;
  scrollRef?: Ref<HTMLDivElement>;
  loading?: boolean;
  pinnedWidth?: number;
}

const PinningOverflowContext = createContext(false);

export type InternalTableCellProps = TableCellProps & {
  pinned?: 'start' | 'end';
  pinOffset?: number;
  pinEdge?: boolean;
};

export type InternalTableColumnHeaderProps = TableHeaderCellProps & {
  pinned?: 'start' | 'end';
  pinOffset?: number;
  pinEdge?: boolean;
};

export interface TableStateProps {
  colSpan?: number;
  children?: ReactNode;
}

export interface TableErrorProps extends TableStateProps {
  onRetry?: () => void;
}

const TableRootControl = forwardRef<HTMLTableElement, TableFrameProps>(function TableRootControl(
  {
    size = 'md',
    bordered = false,
    headerSplit = true,
    headerFontWeight,
    striped = false,
    maxHeight,
    minWidth,
    tableLayout,
    tableStyle,
    scrollRef,
    loading = false,
    pinnedWidth,
    className,
    style,
    children,
    ...props
  }: TableFrameProps,
  ref,
) {
  const t = useText();
  const normalizedSize = size === 'sm' ? 'sm' : 'md';
  const element = useRef<HTMLTableElement>(null);
  const tableRef = useMergedRef(element, ref);
  const viewport = useRef<HTMLDivElement>(null);
  const viewportRef = useMergedRef(viewport, scrollRef);
  const [viewportWidth, setViewportWidth] = useState<number>();
  const pinningOverflow =
    pinnedWidth !== undefined && viewportWidth !== undefined && pinnedWidth > viewportWidth;
  const warnedPinningOverflow = useRef(false);
  useEffect(() => {
    if (
      typeof process !== 'undefined' &&
      process.env?.NODE_ENV !== 'production' &&
      pinningOverflow &&
      !warnedPinningOverflow.current
    ) {
      warnedPinningOverflow.current = true;
      console.warn(
        `Leaf UI: Table pinned columns width (${pinnedWidth}px) exceeds viewport width (${viewportWidth}px); disabling sticky pinning.`,
      );
    }
  }, [pinningOverflow, pinnedWidth, viewportWidth]);
  const [headerHeight, setHeaderHeight] = useState(0);
  const [verticalOverflow, setVerticalOverflow] = useState(false);
  const [scrollEdges, setScrollEdges] = useState({ start: true, end: true });

  useEffect(() => {
    const node = viewport.current;
    if (!node) return;
    let scrollFrame: number | undefined;
    let layoutFrame: number | undefined;
    const updateScrollEdges = () => {
      scrollFrame = undefined;
      const maximum = Math.max(0, node.scrollWidth - node.clientWidth);
      const offset = Math.min(maximum, Math.max(0, Math.abs(node.scrollLeft)));
      const next = {
        start: maximum <= 1 || offset <= 1,
        end: maximum <= 1 || offset >= maximum - 1,
      };
      setScrollEdges((previous) =>
        previous.start === next.start && previous.end === next.end ? previous : next,
      );
    };
    const updateLayout = () => {
      layoutFrame = undefined;
      setViewportWidth(node.clientWidth || undefined);
      setVerticalOverflow(node.scrollHeight > node.clientHeight + 1);
      updateScrollEdges();
    };
    const scheduleScroll = () => {
      if (scrollFrame === undefined) scrollFrame = requestAnimationFrame(updateScrollEdges);
    };
    const scheduleLayout = () => {
      if (layoutFrame === undefined) layoutFrame = requestAnimationFrame(updateLayout);
    };
    const containWheel = (event: WheelEvent) => {
      if (
        event.defaultPrevented ||
        event.ctrlKey ||
        event.shiftKey ||
        Math.abs(event.deltaY) <= Math.abs(event.deltaX)
      )
        return;
      const maximum = node.scrollHeight - node.clientHeight;
      if (maximum <= 1 || (event.deltaY < 0 ? node.scrollTop > 0 : node.scrollTop < maximum - 1))
        return;
      for (const target of event.composedPath()) {
        if (target === node) break;
        if (!(target instanceof Element)) continue;
        const nestedMaximum = target.scrollHeight - target.clientHeight;
        if (
          nestedMaximum > 1 &&
          /^(auto|scroll|overlay)$/.test(getComputedStyle(target).overflowY) &&
          (event.deltaY < 0 ? target.scrollTop > 0 : target.scrollTop < nestedMaximum - 1)
        )
          return;
      }
      event.preventDefault();
    };
    updateLayout();
    node.addEventListener('scroll', scheduleScroll, { passive: true });
    // 不支持 CSS overscroll-behavior-y 的旧版浏览器回退到边界滚轮隔离。
    if (typeof CSS === 'undefined' || !CSS.supports?.('overscroll-behavior-y', 'contain'))
      node.addEventListener('wheel', containWheel, { passive: false });
    const observer =
      typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(scheduleLayout);
    observer?.observe(node);
    if (element.current) observer?.observe(element.current);
    window.addEventListener('resize', scheduleLayout);
    return () => {
      node.removeEventListener('scroll', scheduleScroll);
      node.removeEventListener('wheel', containWheel);
      observer?.disconnect();
      window.removeEventListener('resize', scheduleLayout);
      if (scrollFrame !== undefined) cancelAnimationFrame(scrollFrame);
      if (layoutFrame !== undefined) cancelAnimationFrame(layoutFrame);
    };
  }, []);

  useEffect(() => {
    const table = element.current;
    if (!table) return;
    const measure = () => {
      setHeaderHeight(table.tHead?.getBoundingClientRect().height ?? 0);
    };
    measure();
    const observer =
      typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(measure);
    observer?.observe(table);
    if (table.tHead) observer?.observe(table.tHead);
    const mutation =
      typeof MutationObserver === 'undefined'
        ? undefined
        : new MutationObserver(() => {
            if (table.tHead) observer?.observe(table.tHead);
            measure();
          });
    mutation?.observe(table, { childList: true });
    return () => {
      observer?.disconnect();
      mutation?.disconnect();
    };
  }, []);

  return (
    <div
      className={classes(
        'leaf-table',
        `leaf-table--${normalizedSize}`,
        bordered && 'leaf-table--bordered',
        !headerSplit && 'leaf-table--no-header-split',
        striped && 'leaf-table--striped',
        className,
      )}
      style={
        {
          ...style,
          ...(headerFontWeight !== undefined
            ? { '--leaf-table-header-font-weight': String(headerFontWeight) }
            : {}),
          '--leaf-table-viewport-width':
            viewportWidth === undefined ? undefined : `${viewportWidth}px`,
        } as CSSProperties
      }
      data-loading={loading || undefined}
      data-scroll-start={scrollEdges.start || undefined}
      data-scroll-end={scrollEdges.end || undefined}
      data-vertical-overflow={verticalOverflow || undefined}
      data-pinning-overflow={pinningOverflow || undefined}
    >
      <Scrollbar
        ref={viewportRef}
        className="leaf-table__scroll-area"
        viewportClassName="leaf-table__viewport"
        contentStyle={{ minWidth }}
        maxHeight={maxHeight}
        verticalOffset={headerHeight}
        orientation={maxHeight === undefined ? 'horizontal' : 'both'}
        role="region"
        aria-label={`${props['aria-label'] ?? t('table.table')} · ${t('table.scrollArea')}`}
        {...inertProps(loading)}
      >
        <table
          {...props}
          ref={tableRef}
          className="leaf-table__table"
          style={{ tableLayout, ...tableStyle }}
          aria-busy={loading || props['aria-busy'] || undefined}
        >
          <PinningOverflowContext.Provider value={pinningOverflow}>
            {children}
          </PinningOverflowContext.Provider>
        </table>
      </Scrollbar>
      {loading && (
        <div className="leaf-table__overlay">
          <Loading size={normalizedSize} tip={t('common.loading')} />
        </div>
      )}
    </div>
  );
});

export const TableHeaderControl = forwardRef<
  HTMLTableSectionElement,
  HTMLAttributes<HTMLTableSectionElement>
>(function TableHeaderControl(
  { className, ...props }: HTMLAttributes<HTMLTableSectionElement>,
  ref,
) {
  return <thead {...props} ref={ref} className={classes('leaf-table__header', className)} />;
});

export const TableBodyControl = forwardRef<
  HTMLTableSectionElement,
  HTMLAttributes<HTMLTableSectionElement>
>(function TableBodyControl({ className, ...props }: HTMLAttributes<HTMLTableSectionElement>, ref) {
  return <tbody {...props} ref={ref} className={classes('leaf-table__body', className)} />;
});

export const TableFooterControl = forwardRef<
  HTMLTableSectionElement,
  HTMLAttributes<HTMLTableSectionElement>
>(function TableFooterControl(
  { className, ...props }: HTMLAttributes<HTMLTableSectionElement>,
  ref,
) {
  return <tfoot {...props} ref={ref} className={classes('leaf-table__footer', className)} />;
});

export const TableRowControl = forwardRef<HTMLTableRowElement, TableRowProps>(
  function TableRowControl({ selected, className, ...props }: TableRowProps, ref) {
    return (
      <tr
        {...props}
        ref={ref}
        className={classes('leaf-table__row', className)}
        data-selected={selected || undefined}
      />
    );
  },
);

function cellStyle(
  style: CSSProperties | undefined,
  align: InternalTableCellProps['align'],
  pinned: InternalTableCellProps['pinned'],
  pinOffset: number,
  pinningOverflow: boolean,
): CSSProperties {
  return {
    textAlign: align,
    ...style,
    ...(pinned
      ? {
          position: pinningOverflow ? ('relative' as const) : ('sticky' as const),
          insetInlineStart: !pinningOverflow && pinned === 'start' ? pinOffset : 'auto',
          insetInlineEnd: !pinningOverflow && pinned === 'end' ? pinOffset : 'auto',
        }
      : {}),
  };
}

export const TableCellControl = forwardRef<HTMLTableCellElement, InternalTableCellProps>(
  function TableCellControl(
    { align, pinned, pinOffset = 0, pinEdge, className, style, ...props }: InternalTableCellProps,
    ref,
  ) {
    const pinningOverflow = useContext(PinningOverflowContext);
    return (
      <td
        {...props}
        ref={ref}
        className={classes('leaf-table__cell', className)}
        data-pinned={pinned}
        data-pin-edge={pinEdge || undefined}
        style={cellStyle(style, align, pinned, pinOffset, pinningOverflow)}
      />
    );
  },
);

export const TableColumnHeaderControl = forwardRef<
  HTMLTableCellElement,
  InternalTableColumnHeaderProps
>(function TableColumnHeaderControl(
  {
    align,
    pinned,
    pinOffset = 0,
    pinEdge,
    className,
    style,
    scope = 'col',
    ...props
  }: InternalTableColumnHeaderProps,
  ref,
) {
  const pinningOverflow = useContext(PinningOverflowContext);
  return (
    <th
      {...props}
      ref={ref}
      scope={scope}
      className={classes('leaf-table__cell', 'leaf-table__column-header', className)}
      data-pinned={pinned}
      data-pin-edge={pinEdge || undefined}
      style={cellStyle(style, align, pinned, pinOffset, pinningOverflow)}
    />
  );
});

function TableStateRow({ colSpan, children }: { colSpan: number; children: ReactNode }) {
  return (
    <TableRowControl className="leaf-table__state-row">
      <TableCellControl colSpan={colSpan} className="leaf-table__state-cell">
        <div className="leaf-table__state-content">{children}</div>
      </TableCellControl>
    </TableRowControl>
  );
}

export function TableEmptyControl({ colSpan = 1, children }: TableStateProps) {
  const t = useText();
  const title = typeof children === 'boolean' ? undefined : children;
  const content = isValidElement(children) ? (
    children
  ) : (
    <Result status="empty" role="status" title={title ?? t('common.noData')} />
  );
  return <TableStateRow colSpan={colSpan}>{content}</TableStateRow>;
}

export function TableLoadingControl({ colSpan = 1, children }: TableStateProps) {
  const t = useText();
  return (
    <TableStateRow colSpan={colSpan}>
      <div className="leaf-table__state">
        <Loading tip={children ?? t('common.loading')} />
      </div>
    </TableStateRow>
  );
}

export function TableErrorControl({ colSpan = 1, children, onRetry }: TableErrorProps) {
  const t = useText();
  const title = typeof children === 'boolean' ? undefined : children;
  const content = isValidElement(children) ? (
    children
  ) : (
    <Result
      status="danger"
      role="alert"
      title={title ?? t('table.loadError')}
      extra={
        onRetry && (
          <ButtonControl size="sm" variant="outline" onClick={onRetry}>
            {t('common.retry')}
          </ButtonControl>
        )
      }
    />
  );
  return <TableStateRow colSpan={colSpan}>{content}</TableStateRow>;
}

export const TableControl = Object.assign(TableRootControl, {
  Root: TableRootControl,
  Header: TableHeaderControl,
  Body: TableBodyControl,
  Footer: TableFooterControl,
  Row: TableRowControl,
  ColumnHeader: TableColumnHeaderControl,
  Cell: TableCellControl,
  Empty: TableEmptyControl,
  Loading: TableLoadingControl,
  Error: TableErrorControl,
});
