import './component-filter.scss';
import { Input } from '@ifhover/leaf-ui';
import { ListFilter } from 'lucide-react';

export function ComponentFilter({
  value,
  onChange,
  label,
}: {
  value: string;
  onChange: (value: string) => void;
  label: string;
}) {
  return (
    <div className="leaf-component-filter rp-not-doc">
      <Input
        size="sm"
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        prefix={<ListFilter size={15} aria-hidden="true" />}
        allowClear
        aria-label={label}
        placeholder={label}
        autoComplete="off"
        spellCheck={false}
      />
    </div>
  );
}
