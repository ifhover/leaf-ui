import { ChevronDown, LoaderCircle, Plus } from 'lucide-react';
import {
  type CSSProperties,
  cloneElement,
  Fragment,
  forwardRef,
  type InputHTMLAttributes,
  isValidElement,
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useComponentProps } from '../config-provider/component-defaults';
import { useLeafConfig } from '../config-provider/context';
import { estimateControlHeight } from '../density';
import { useFormField } from '../form/form';
import { classes } from '../shared/classes';
import { ClearButton } from '../shared/clear-button';
import { FormValue, useFieldValue, useMergedRef, useMutedFieldFocus } from '../shared/field';
import {
  FloatingPanel,
  type PopupOptions,
  useActiveOption,
  useFloatingDismiss,
  usePopupState,
} from '../shared/floating';
import { FloatingFeedback } from '../shared/floating-feedback';
import { createLazyModule } from '../shared/lazy-module';
import { SelectionContent } from '../shared/selection-content';
import type { ControlSize, ControlStatus, FieldVariant } from '../shared/types';
import { useFormattedText } from '../shared/use-formatted-text';

const useSelectVirtualModule = createLazyModule(() => import('./virtual-list'));

export interface SelectOption {
  value: string;
  label: ReactNode;
  disabled?: boolean;
  searchLabel?: string;
}
export interface SelectOptionGroup {
  label: ReactNode;
  options: readonly SelectOption[];
}
export interface SelectOptionRenderContext {
  query: string;
  highlight: (node: ReactNode) => ReactNode;
}
interface SelectBaseProps
  extends Omit<
      InputHTMLAttributes<HTMLInputElement>,
      'type' | 'size' | 'value' | 'defaultValue' | 'onChange' | 'children' | 'multiple'
    >,
    PopupOptions {
  options: readonly (SelectOption | SelectOptionGroup)[];
  size?: ControlSize;
  variant?: FieldVariant;
  status?: ControlStatus;
  allowClear?: boolean;
  showSearch?: boolean;
  filterOption?: boolean | ((query: string, option: SelectOption) => boolean);
  onSearch?: (query: string) => void;
  onOpenChange?: (open: boolean) => void;
  open?: boolean;
  defaultOpen?: boolean;
  inputReadOnly?: boolean;
  labelRender?: (option: SelectOption) => ReactNode;
  tagRender?: (option: SelectOption, remove: () => void) => ReactNode;
  popupRender?: (content: ReactNode) => ReactNode;
  onPopupScroll?: (event: React.UIEvent<HTMLDivElement>) => void;
  popupWidth?: number | string;
  popupMaxWidth?: number | string;
  popupClassName?: string;
  popupStyle?: CSSProperties;
  loading?: boolean;
  notFoundContent?: ReactNode;
  optionRender?: (option: SelectOption, context: SelectOptionRenderContext) => ReactNode;
  maxCount?: number;
  maxTagCount?: number | 'responsive';
  tagWrap?: boolean;
  allowCreate?: boolean;
  onCreate?: (option: SelectOption) => void;
  virtual?: boolean;
  listHeight?: number;
  optionHeight?: number;
}
export type SelectProps = SelectBaseProps &
  (
    | {
        multiple?: false;
        value?: string;
        defaultValue?: string;
        onChange?: (value: string, option?: SelectOption) => void;
      }
    | {
        multiple: true;
        value?: readonly string[];
        defaultValue?: readonly string[];
        onChange?: (value: string[], options: SelectOption[]) => void;
      }
  );
const empty: readonly string[] = [];
// 为触发器对齐和自适应内容模式提供内部最小宽度下限，避免窄控件或短选项挤压浮层内容。
const popupMinWidthFallback = 'min(120px, calc(100vw - 24px))';
const SKIP_HIGHLIGHT_TAGS = new Set([
  'svg',
  'input',
  'textarea',
  'select',
  'button',
  'img',
  'script',
  'style',
]);

const extractPlainText = (node: ReactNode): string => {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(extractPlainText).join('');
  if (isValidElement<{ children?: ReactNode }>(node)) {
    if (
      (typeof node.type === 'string' && !SKIP_HIGHLIGHT_TAGS.has(node.type)) ||
      node.type === Fragment
    ) {
      return extractPlainText(node.props.children);
    }
  }
  return '';
};

const highlightPlainText = (text: string, query: string): ReactNode => {
  if (!query) return text;
  const needle = query.toLocaleLowerCase();
  const lower = text.toLocaleLowerCase();
  if (lower.length === text.length) {
    let idx = lower.indexOf(needle);
    if (idx === -1) return text;
    const parts: ReactNode[] = [];
    let cursor = 0;
    let key = 0;
    while (idx !== -1) {
      if (idx > cursor) parts.push(text.slice(cursor, idx));
      parts.push(
        <mark key={key++} className="leaf-select__match">
          {text.slice(idx, idx + needle.length)}
        </mark>,
      );
      cursor = idx + needle.length;
      idx = lower.indexOf(needle, cursor);
    }
    if (cursor < text.length) parts.push(text.slice(cursor));
    return parts;
  }
  const regex = new RegExp(query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
  const parts: ReactNode[] = [];
  let cursor = 0;
  let key = 0;
  for (const match of text.matchAll(regex)) {
    const idx = match.index ?? 0;
    if (idx > cursor) parts.push(text.slice(cursor, idx));
    parts.push(
      <mark key={key++} className="leaf-select__match">
        {match[0]}
      </mark>,
    );
    cursor = idx + match[0].length;
  }
  if (!parts.length) return text;
  if (cursor < text.length) parts.push(text.slice(cursor));
  return parts;
};

const highlightNode = (node: ReactNode, query: string): ReactNode => {
  if (!query || node === null || node === undefined || typeof node === 'boolean') return node;
  if (typeof node === 'string') return highlightPlainText(node, query);
  if (typeof node === 'number') return highlightPlainText(String(node), query);
  if (Array.isArray(node)) {
    let changed = false;
    const mapped: ReactNode[] = [];
    for (const child of node) {
      const next = highlightNode(child, query);
      if (next !== child) changed = true;
      if (Array.isArray(next)) {
        mapped.push(...next);
      } else {
        mapped.push(next);
      }
    }
    return changed ? mapped : node;
  }
  if (isValidElement<{ children?: ReactNode }>(node)) {
    if (
      (typeof node.type === 'string' && !SKIP_HIGHLIGHT_TAGS.has(node.type)) ||
      node.type === Fragment
    ) {
      if (node.props.children === undefined) return node;
      const nextChildren = highlightNode(node.props.children, query);
      if (nextChildren === node.props.children) return node;
      return cloneElement(
        node,
        undefined,
        ...(Array.isArray(nextChildren) ? nextChildren : [nextChildren]),
      );
    }
    return node;
  }
  return node;
};

const searchText = (option: SelectOption) => {
  if (option.searchLabel !== undefined) return option.searchLabel;
  if (typeof option.label === 'string' || typeof option.label === 'number') {
    return String(option.label);
  }
  return extractPlainText(option.label) || option.value;
};

const sortMatchesPrefixFirst = (
  items: readonly SelectOption[],
  normalizedQuery: string,
  groups: ReadonlyMap<string, ReactNode>,
): SelectOption[] => {
  if (!items.length || !normalizedQuery) return [...items];
  const segments: { group: ReactNode; prefix: SelectOption[]; rest: SelectOption[] }[] = [];
  for (const item of items) {
    const group = groups.get(item.value);
    let current = segments[segments.length - 1];
    if (!current || current.group !== group) {
      current = { group, prefix: [], rest: [] };
      segments.push(current);
    }
    if (searchText(item).toLocaleLowerCase().startsWith(normalizedQuery)) {
      current.prefix.push(item);
    } else {
      current.rest.push(item);
    }
  }
  return segments.flatMap((segment) => [...segment.prefix, ...segment.rest]);
};
/** Internal rendering primitive; public Select defaults are resolved at its boundary. */
export const SelectControl = forwardRef<HTMLInputElement, SelectProps>(function SelectControl(
  props: SelectProps,
  forwardedRef,
) {
  const {
    options: suppliedOptions,
    size = 'md',
    variant,
    status: statusProp,
    placeholder,
    value,
    defaultValue,
    name,
    required: requiredProp,
    allowClear = false,
    form,
    className,
    style,
    disabled: disabledProp,
    id: idProp,
    onOpenChange,
    open: controlledOpen,
    defaultOpen,
    inputReadOnly,
    labelRender,
    tagRender,
    popupRender,
    onPopupScroll,
    onClick,
    onKeyDown,
    onBeforeInput,
    onCompositionStart,
    onPaste,
    onBlur,
    multiple = false,
    showSearch: searchProp = false,
    filterOption = true,
    onSearch,
    popupWidth = 'trigger',
    popupMaxWidth,
    popupClassName,
    popupStyle,
    popupPlacement,
    getPopupContainer,
    loading = false,
    notFoundContent,
    optionRender,
    maxCount,
    maxTagCount,
    tagWrap = false,
    allowCreate = false,
    onCreate,
    virtual: virtualProp,
    listHeight = 248,
    optionHeight: optionHeightProp,
    onChange: _onChange,
    ...inputProps
  } = props;
  const format = useFormattedText();
  const showSearch = searchProp || allowCreate;
  const searchable = showSearch && !inputProps.readOnly && !inputReadOnly;
  const [created, setCreated] = useState<SelectOption[]>([]);
  const baseOptions = useMemo(
    () => suppliedOptions.flatMap((entry) => ('options' in entry ? [...entry.options] : [entry])),
    [suppliedOptions],
  );
  const options = useMemo(() => {
    if (!created.length) return baseOptions;
    const baseValues = new Set(baseOptions.map((option) => option.value));
    return [...baseOptions, ...created.filter((entry) => !baseValues.has(entry.value))];
  }, [baseOptions, created]);
  const optionIndex = useMemo(() => {
    const index = new Map<string, SelectOption>();
    // Match the first option, as the previous Array.find lookup did.
    for (const option of options) if (!index.has(option.value)) index.set(option.value, option);
    return index;
  }, [options]);
  const optionGroups = useMemo(
    () =>
      new Map(
        suppliedOptions.flatMap((entry) =>
          'options' in entry
            ? entry.options.map((option) => [option.value, entry.label] as const)
            : [],
        ),
      ),
    [suppliedOptions],
  );
  const virtual = virtualProp ?? options.length > 100;
  const { messages, theme, density, direction: configuredDirection } = useLeafConfig();
  const optionHeight = optionHeightProp ?? Math.max(24, estimateControlHeight(theme, density) - 4);
  const field = useFormField();
  const disabled = disabledProp || field?.disabled;
  const required = requiredProp ?? field?.required;
  const status = statusProp ?? (field?.error ? 'error' : undefined);
  const root = useRef<HTMLDivElement>(null);
  useMutedFieldFocus(root, variant);
  const input = useRef<HTMLInputElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const merged = useMergedRef(input, forwardedRef);
  const panelId = `${useId()}-listbox`;
  const [selected, setSelected] = useFieldValue<string | readonly string[]>(
    value,
    defaultValue ?? (multiple ? empty : ''),
    input,
    form,
  );
  const values = useMemo(
    () => (typeof selected === 'string' ? (selected ? [selected] : []) : selected),
    [selected],
  );
  const selectedValues = useMemo(() => new Set(values), [values]);
  const atLimit =
    multiple && maxCount !== undefined && values.length >= Math.max(0, Math.floor(maxCount));
  const unavailable = (option: SelectOption) =>
    option.disabled || (atLimit && !selectedValues.has(option.value));
  const selectedCache = useRef(new Map<string, SelectOption>());
  const nextCache = new Map<string, SelectOption>();
  for (const key of values) {
    const record = optionIndex.get(key) ?? selectedCache.current.get(key);
    if (record) nextCache.set(key, record);
  }
  selectedCache.current = nextCache;
  const selectedOptions = values.map((key) => nextCache.get(key) ?? { value: key, label: key });
  // null keeps the selected label in the native input until a search is edited.
  const [query, setQuery] = useState<string | null>(null);
  const searchQuery = query ?? '';
  const [open, setOpen] = usePopupState(
    disabled || inputProps.readOnly,
    onOpenChange,
    controlledOpen,
    defaultOpen,
  );
  const [highlighted, setHighlighted] = useState(-1);
  const { createOption, filtered } = useMemo(() => {
    const normalizedQuery = searchQuery.toLocaleLowerCase();
    const matched =
      !searchQuery || !showSearch || filterOption === false
        ? options
        : options.filter((option) =>
            typeof filterOption === 'function'
              ? filterOption(searchQuery, option)
              : searchText(option).toLocaleLowerCase().includes(normalizedQuery),
          );
    const ordered =
      normalizedQuery && showSearch && filterOption === true
        ? sortMatchesPrefixFirst(matched, normalizedQuery, optionGroups)
        : matched;
    const newValue = searchQuery.trim();
    const createOption =
      allowCreate &&
      newValue &&
      !options.some((option) => option.value === newValue || searchText(option) === newValue)
        ? { value: newValue, label: newValue }
        : null;
    return { createOption, filtered: createOption ? [...ordered, createOption] : ordered };
  }, [options, searchQuery, showSearch, filterOption, allowCreate, optionGroups]);
  const rows = useMemo(() => {
    const entries: { key: string; option?: SelectOption; group?: ReactNode; index: number }[] = [];
    let previousGroup: ReactNode;
    filtered.forEach((option, index) => {
      const group = optionGroups.get(option.value);
      if (group !== undefined && group !== previousGroup)
        entries.push({ key: `group-${option.value}`, group, index: -1 });
      entries.push({ key: option.value, option, index });
      previousGroup = group;
    });
    return entries;
  }, [filtered, optionGroups]);
  const virtualScrollRef = useRef<((index: number) => void) | null>(null);
  const virtualModule = useSelectVirtualModule(open && virtual);
  useEffect(() => {
    if (open && virtual && highlighted >= 0) {
      const index = rows.findIndex((row) => row.index === highlighted);
      if (index >= 0) virtualScrollRef.current?.(index);
    }
  }, [open, virtual, highlighted, rows]);
  const updateQuery = (next: string) => {
    setQuery(next);
    onSearch?.(next);
  };
  const close = () => {
    setOpen(false);
    setQuery(null);
    if (searchQuery) onSearch?.('');
  };
  useFloatingDismiss(open, close, input, panel, root);
  useActiveOption(open, highlighted >= 0 ? `${panelId}-${highlighted}` : undefined, panel);
  useEffect(() => {
    if (!open) setQuery(null);
  }, [open]);
  const change = (next: readonly string[]) => {
    if (disabled || inputProps.readOnly) return;
    setSelected(multiple ? next : (next[0] ?? ''));
    if (props.multiple) {
      const nextValues = new Set(next);
      props.onChange?.(
        [...next],
        [
          ...selectedOptions,
          ...options.filter((option) => !selectedValues.has(option.value)),
          ...(createOption ? [createOption] : []),
        ].filter((option) => nextValues.has(option.value)),
      );
    } else
      props.onChange?.(
        next[0] ?? '',
        next[0] === undefined
          ? undefined
          : (optionIndex.get(next[0]) ??
              (createOption?.value === next[0] ? createOption : undefined)),
      );
  };
  const selectionIndex = () =>
    filtered.findIndex((option) => selectedValues.has(option.value) && !unavailable(option));
  const openMenu = () => {
    if (disabled || inputProps.readOnly) return;
    const active = filtered.findIndex(
      (option) => selectedValues.has(option.value) && !unavailable(option),
    );
    setHighlighted(active >= 0 ? active : filtered.findIndex((option) => !unavailable(option)));
    setOpen(true);
  };
  const restoreSelectionHighlight = () =>
    setHighlighted((previous) => (previous === selectionIndex() ? previous : selectionIndex()));
  const beginSearch = () => {
    if (!searchable || disabled) return;
    if (!multiple && query === null) input.current?.select();
    if (!open) openMenu();
  };
  const selectOption = (option: SelectOption) => {
    if (unavailable(option) || inputProps.readOnly) return;
    if (createOption && option.value === createOption.value) {
      setCreated((previous) => [...previous, option]);
      onCreate?.(option);
    }
    change(
      multiple
        ? selectedValues.has(option.value)
          ? values.filter((value) => value !== option.value)
          : [...values, option.value]
        : [option.value],
    );
    if (multiple) updateQuery('');
    else close();
    input.current?.focus();
  };
  const move = (direction: number) => {
    if (!filtered.length) return;
    let next = highlighted < 0 ? (direction > 0 ? -1 : filtered.length) : highlighted;
    for (let i = 0; i < filtered.length; i++) {
      next = (next + direction + filtered.length) % filtered.length;
      const candidate = filtered[next];
      if (candidate && !unavailable(candidate)) {
        setHighlighted(next);
        break;
      }
    }
  };
  const activeSearchQuery = showSearch ? searchQuery : '';
  const highlightMatch = (node: ReactNode) => highlightNode(node, activeSearchQuery);
  const optionRenderContext: SelectOptionRenderContext = {
    query: activeSearchQuery,
    highlight: highlightMatch,
  };
  const renderOption = (option: SelectOption, index: number) => (
    <button
      key={option.value}
      id={`${panelId}-${index}`}
      aria-posinset={index + 1}
      aria-setsize={filtered.length}
      type="button"
      role="option"
      aria-selected={selectedValues.has(option.value)}
      aria-disabled={unavailable(option) || undefined}
      data-highlighted={highlighted === index || undefined}
      className="leaf-floating__option"
      disabled={unavailable(option)}
      tabIndex={-1}
      onMouseEnter={() => {
        if (!unavailable(option)) setHighlighted(index);
      }}
      onMouseDown={(event) => event.preventDefault()}
      onClick={() => selectOption(option)}
    >
      <span className="leaf-floating__option-label">
        {createOption?.value === option.value ? (
          <>
            <Plus size={14} aria-hidden="true" />{' '}
            {format('select.create', {
              label: typeof option.label === 'string' ? option.label : option.value,
            })}
          </>
        ) : optionRender ? (
          optionRender(option, optionRenderContext)
        ) : (
          highlightMatch(option.label)
        )}
      </span>
    </button>
  );
  const displayLabel = selectedOptions[0]
    ? (labelRender?.(selectedOptions[0]) ?? selectedOptions[0].label)
    : undefined;
  const textLabel =
    typeof displayLabel === 'string' || typeof displayLabel === 'number'
      ? String(displayLabel)
      : '';
  const inputValue = multiple ? searchQuery : showSearch && open ? (query ?? textLabel) : textLabel;
  const clearable = allowClear && values.length > 0 && !disabled && !inputProps.readOnly;
  const controlOptionHeight =
    optionHeightProp === undefined ? undefined : `${Math.max(24, optionHeightProp)}px`;
  const automaticPopupWidth = popupWidth === 'trigger' || popupWidth === 'auto';
  const popupMinWidth =
    popupStyle?.minWidth ??
    (automaticPopupWidth && popupStyle?.width === undefined ? popupMinWidthFallback : undefined);
  const listboxProps = {
    id: panelId,
    role: 'listbox' as const,
    'aria-busy': loading || undefined,
    'aria-label': inputProps['aria-label'] ?? messages.select.placeholder,
    'aria-multiselectable': multiple || undefined,
  };
  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: Pointer events on padding forward to the keyboard-accessible combobox input.
    // biome-ignore lint/a11y/useKeyWithClickEvents: The combobox input owns all keyboard interaction; this wrapper only extends its hit area.
    <div
      ref={root}
      className={classes(
        'leaf-select',
        `leaf-select--${size}`,
        multiple && 'leaf-select--multiple',
        className,
      )}
      style={style}
      dir={props.dir ?? configuredDirection}
      data-variant={variant}
      data-status={status}
      data-disabled={disabled ? '' : undefined}
      data-open={open ? '' : undefined}
      data-clearable={clearable ? '' : undefined}
      data-searchable={searchable ? '' : undefined}
      onMouseDown={(event) => {
        if (
          !disabled &&
          event.target instanceof Element &&
          !event.target.closest('input, button, a')
        )
          event.preventDefault();
      }}
      onClick={(event) => {
        if (
          !disabled &&
          event.target instanceof Element &&
          root.current?.contains(event.target) &&
          !event.target.closest('input, button, a')
        ) {
          input.current?.focus();
          input.current?.click();
        }
      }}
    >
      <SelectionContent
        className="leaf-select__content"
        tagClassName="leaf-select__tag"
        tagWrap={tagWrap}
        maxTagCount={maxTagCount}
        searchable={searchable}
        query={searchQuery}
        removeLabel={messages.common.remove}
        items={
          multiple
            ? selectedOptions.map((option) => {
                const remove = () => {
                  if (disabled || inputProps.readOnly || option.disabled) return;
                  change(values.filter((item) => item !== option.value));
                  input.current?.focus();
                };
                return {
                  key: option.value,
                  label: option.label,
                  text: searchText(option),
                  remove:
                    !disabled && !inputProps.readOnly && !option.disabled ? remove : undefined,
                  render: tagRender?.(option, remove),
                };
              })
            : undefined
        }
      >
        <span className="leaf-select__input-wrap">
          {!multiple &&
            !textLabel &&
            displayLabel != null &&
            (!showSearch || !open || query === null) && (
              <span className="leaf-select__value">{displayLabel}</span>
            )}
          <input
            {...inputProps}
            ref={merged}
            id={idProp ?? field?.id}
            form={form}
            type="text"
            className="leaf-select__input"
            disabled={disabled}
            readOnly={!searchable}
            value={inputValue}
            placeholder={values.length ? '' : (placeholder ?? messages.select.placeholder)}
            autoComplete="off"
            role="combobox"
            aria-expanded={open}
            aria-haspopup="listbox"
            aria-controls={panelId}
            aria-autocomplete={searchable ? 'list' : undefined}
            aria-activedescendant={
              open && filtered[highlighted] ? `${panelId}-${highlighted}` : undefined
            }
            aria-required={required || undefined}
            aria-invalid={status === 'error' ? true : inputProps['aria-invalid']}
            aria-describedby={
              [inputProps['aria-describedby'], field?.descriptionId].filter(Boolean).join(' ') ||
              undefined
            }
            onClick={(event) => {
              onClick?.(event);
              if (!event.defaultPrevented) {
                if (open && !searchable) close();
                else if (!open) openMenu();
              }
            }}
            onBlur={(event) => {
              onBlur?.(event);
              if (
                !event.defaultPrevented &&
                !root.current?.contains(event.relatedTarget) &&
                !panel.current?.contains(event.relatedTarget)
              )
                close();
            }}
            onChange={(event) => {
              if (!open) openMenu();
              updateQuery(event.target.value);
              setHighlighted(-1);
            }}
            onBeforeInput={(event) => {
              onBeforeInput?.(event);
              if (!event.defaultPrevented) beginSearch();
            }}
            onCompositionStart={(event) => {
              onCompositionStart?.(event);
              if (!event.defaultPrevented) beginSearch();
            }}
            onPaste={(event) => {
              onPaste?.(event);
              if (!event.defaultPrevented) beginSearch();
            }}
            onKeyDown={(event) => {
              onKeyDown?.(event);
              if (event.defaultPrevented || event.nativeEvent.isComposing) return;
              if (
                !event.ctrlKey &&
                !event.metaKey &&
                !event.altKey &&
                (event.key.length === 1 || event.key === 'Backspace' || event.key === 'Delete')
              )
                beginSearch();
              if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                event.preventDefault();
                if (!open) openMenu();
                else move(event.key === 'ArrowDown' ? 1 : -1);
              } else if ((event.key === 'Home' || event.key === 'End') && open && !searchable) {
                event.preventDefault();
                const candidates = filtered
                  .map((option, index) => ({ option, index }))
                  .filter(({ option }) => !unavailable(option));
                setHighlighted(
                  (event.key === 'Home' ? candidates[0] : candidates.at(-1))?.index ?? -1,
                );
              } else if (event.key === 'Enter' || (event.key === ' ' && !searchable)) {
                event.preventDefault();
                if (!open) openMenu();
                else {
                  const option =
                    filtered[highlighted] ?? filtered.find((option) => !unavailable(option));
                  if (option) selectOption(option);
                }
              } else if (event.key === 'Escape' && open) {
                event.preventDefault();
                event.stopPropagation();
                close();
              } else if (event.key === 'Tab' && open) close();
              else if (
                event.key === 'Backspace' &&
                multiple &&
                !searchQuery &&
                !inputProps.readOnly
              ) {
                const last = [...values]
                  .reverse()
                  .find((value) => !optionIndex.get(value)?.disabled);
                if (last) {
                  event.preventDefault();
                  change(values.filter((value) => value !== last));
                }
              }
            }}
          />
        </span>
      </SelectionContent>
      <button
        type="button"
        className="leaf-select__arrow"
        tabIndex={-1}
        disabled={disabled}
        aria-label={messages.select.placeholder}
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => {
          if (open) close();
          else openMenu();
          input.current?.focus();
        }}
      >
        {loading ? (
          <LoaderCircle className="leaf-select__spinner" size={16} aria-hidden="true" />
        ) : (
          <ChevronDown size={16} aria-hidden="true" />
        )}
      </button>
      {clearable && (
        <ClearButton
          label={messages.select.clear}
          beforeArrow
          onClear={() => {
            change(empty);
            close();
            input.current?.focus();
          }}
        />
      )}
      <FormValue
        name={multiple ? undefined : name}
        form={form}
        value={multiple ? values.join(',') : (values[0] ?? '')}
        disabled={disabled}
        required={required}
        triggerRef={input}
      />
      {multiple &&
        values.map((value) => (
          <input
            key={value}
            type="hidden"
            name={name}
            form={form}
            value={value}
            disabled={disabled}
          />
        ))}
      <FloatingPanel
        resetSurfaceGeometry
        open={open}
        placement={popupPlacement}
        container={getPopupContainer}
        triggerRef={root}
        panelRef={panel}
        matchWidth={popupWidth === 'trigger'}
        width={
          popupWidth === 'trigger' ? undefined : popupWidth === 'auto' ? 'max-content' : popupWidth
        }
        minWidth={popupMinWidth}
        maxWidth={popupMaxWidth}
        {...(filtered.length ? listboxProps : {})}
        className={classes('leaf-floating', 'leaf-select__panel', popupClassName)}
        data-hover-motion=""
        onMouseLeave={restoreSelectionHighlight}
        style={
          {
            maxHeight: listHeight,
            ...(controlOptionHeight ? { '--leaf-select-option-height': controlOptionHeight } : {}),
            ...popupStyle,
          } as CSSProperties
        }
        onScroll={onPopupScroll}
      >
        {/* Feedback is announced beside an empty listbox, never as a selectable option. */}
        {!filtered.length && <div {...listboxProps} />}
        {(popupRender ?? ((content: ReactNode) => content))(
          loading && !filtered.length ? (
            <FloatingFeedback loading>{messages.common.loading}</FloatingFeedback>
          ) : filtered.length ? (
            virtual ? (
              virtualModule ? (
                <virtualModule.SelectVirtualList
                  rows={rows}
                  panelRef={panel}
                  optionHeight={optionHeight}
                  listHeight={listHeight}
                  enabled={open && virtual}
                  scrollRef={virtualScrollRef}
                  renderOption={renderOption}
                />
              ) : (
                rows.slice(0, 24).map((row) =>
                  row.option ? (
                    renderOption(row.option, row.index)
                  ) : (
                    <div key={row.key} className="leaf-select__group">
                      {row.group}
                    </div>
                  ),
                )
              )
            ) : (
              rows.map((row) =>
                row.option ? (
                  renderOption(row.option, row.index)
                ) : (
                  <div key={row.key} className="leaf-select__group">
                    {row.group}
                  </div>
                ),
              )
            )
          ) : (
            <FloatingFeedback>{notFoundContent ?? messages.select.empty}</FloatingFeedback>
          ),
        )}
      </FloatingPanel>
    </div>
  );
});
SelectControl.displayName = 'SelectControl';

export const Select = forwardRef<HTMLInputElement, SelectProps>(function Select(rawProps, ref) {
  const props = useComponentProps('Select', rawProps);
  return <SelectControl {...props} ref={ref} />;
});
Select.displayName = 'Select';
