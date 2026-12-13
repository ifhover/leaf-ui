import { Steps } from '@ifhover/leaf-ui';

const items = [
  { title: 'Requested', status: 'finish' as const },
  { title: 'Return', status: 'skipped' as const, description: 'Not required' },
  { title: 'Review', status: 'warning' as const, description: 'Needs evidence' },
  { title: 'Refunded', status: 'wait' as const },
];

export function StepsStatuses() {
  return <Steps aria-label="After-sales progress" labelPlacement="vertical" items={items} />;
}
