import { Funnel } from 'lucide-react';
import { useId, useState } from 'react';
import { ButtonControl } from '../button/button';
import { CheckboxControl } from '../checkbox/checkbox';
import { InputControl } from '../input/input';
import { PopoverControl } from '../popover/popover';
import { RadioControl } from '../radio/radio';
import { useFormattedText } from '../shared/use-formatted-text';
import { useText } from '../shared/use-text';
import type { TableFilterOption, TableKey } from './types';

interface ColumnFilterProps {
  label: string;
  options: readonly TableFilterOption[];
  multiple: boolean;
  value: readonly TableKey[];
  disabled: boolean;
  onApply: (value: readonly TableKey[]) => void;
}

export function ColumnFilter({
  label,
  options,
  multiple,
  value,
  disabled,
  onApply,
}: ColumnFilterProps) {
  const t = useText();
  const format = useFormattedText();
  const name = useId();
  const title = format('table.filterColumn', { label });
  const [draft, setDraft] = useState<readonly TableKey[] | null>(null);
  const [query, setQuery] = useState('');
  const selected = draft ?? value;
  const needle = query.trim().toLowerCase();
  const visible = needle
    ? options.filter((option) => option.label.toLowerCase().includes(needle))
    : options;

  function apply(next: readonly TableKey[]) {
    setDraft(null);
    if (next.length !== value.length || next.some((key) => !value.includes(key))) onApply(next);
  }

  function toggle(key: TableKey, checked: boolean) {
    if (!multiple) setDraft([key]);
    else setDraft(checked ? [...selected, key] : selected.filter((item) => item !== key));
  }

  const Choice = multiple ? CheckboxControl : RadioControl;
  return (
    <PopoverControl
      aria-label={title}
      popupClassName="leaf-table__filter-popup"
      placement="bottom-end"
      arrow={false}
      disabled={disabled}
      open={draft !== null}
      onOpenChange={(open) => {
        setQuery('');
        setDraft(open ? value : null);
      }}
      content={
        <div className="leaf-table__filter-panel">
          {options.length > 8 && (
            <InputControl
              size="sm"
              aria-label={t('common.search')}
              placeholder={t('common.search')}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          )}
          <fieldset className="leaf-table__filter-options" aria-label={label}>
            {visible.length === 0 && <span role="status">{t('common.noData')}</span>}
            {visible.map((option) => (
              <Choice
                key={`${typeof option.value}:${option.value}`}
                name={multiple ? undefined : name}
                checked={selected.includes(option.value)}
                onChange={(event) => toggle(option.value, event.target.checked)}
              >
                {option.label}
              </Choice>
            ))}
          </fieldset>
          <div className="leaf-table__filter-actions">
            <ButtonControl type="button" variant="text" size="sm" onClick={() => apply([])}>
              {t('table.resetFilter')}
            </ButtonControl>
            <ButtonControl type="button" variant="solid" size="sm" onClick={() => apply(selected)}>
              {t('common.confirm')}
            </ButtonControl>
          </div>
        </div>
      }
    >
      <button
        type="button"
        disabled={disabled}
        className="leaf-table__filter"
        aria-label={title}
        data-filtered={value.length > 0 || undefined}
      >
        <Funnel size={14} fill={value.length ? 'currentColor' : 'none'} aria-hidden="true" />
      </button>
    </PopoverControl>
  );
}
