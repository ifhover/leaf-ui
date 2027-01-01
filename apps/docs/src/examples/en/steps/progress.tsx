import { Steps } from '@ifhover/leaf-ui';

const items = [
  { title: 'Select file' },
  { title: 'Upload', description: '65%' },
  { title: 'Review data' },
];

export function StepsProgress() {
  return <Steps aria-label="Import data" current={1} percent={65} items={items} />;
}
