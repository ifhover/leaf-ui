import { Button, type DateRange, DateRangePicker, Flex } from '@ifhover/leaf-ui';
import { useState } from 'react';

const initialRange: DateRange = [new Date(2026, 9, 5), new Date(2026, 9, 9)];

function formatDate(date: Date | null) {
  if (!date) return '-';
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((part, index) => (index === 0 ? String(part) : String(part).padStart(2, '0')))
    .join('-');
}

export function DateRangePickerControlled() {
  const [value, setValue] = useState<DateRange | null>(initialRange);
  const [committed, setCommitted] = useState('2026-10-05 ~ 2026-10-09');
  const [draft, setDraft] = useState('Not adjusted');

  return (
    <Flex direction="column" gap="sm" align="start">
      <DateRangePicker
        aria-label="Controlled date range"
        value={value}
        onChange={(next: DateRange | null, texts: readonly [string, string]) => {
          setValue(next);
          setCommitted(next ? texts.join(' ~ ') : 'Empty');
        }}
        onCalendarChange={(next, { position }) => {
          setDraft(`${position}: ${next.map(formatDate).join(' ~ ')}`);
        }}
      />
      <span role="status" style={{ color: 'var(--leaf-color-text-muted)' }}>
        Committed: {committed}
      </span>
      <span role="status" style={{ color: 'var(--leaf-color-text-muted)' }}>
        Latest panel edit: {draft}
      </span>
      <Button
        onClick={() => {
          setValue(initialRange);
          setCommitted('2026-10-05 ~ 2026-10-09');
          setDraft('Not adjusted');
        }}
      >
        Reset
      </Button>
    </Flex>
  );
}
