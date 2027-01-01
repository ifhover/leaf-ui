import { Steps } from '@ifhover/leaf-ui';

const items = [
  { title: 'Request' },
  { title: 'Return', status: 'skipped' },
  { title: 'Review' },
  { title: 'Refund' },
] as const;

export function StepsStatuses() {
  return <Steps aria-label="Refund progress" current={2} items={items} />;
}
