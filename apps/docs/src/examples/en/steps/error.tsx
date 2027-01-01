import { Steps } from '@ifhover/leaf-ui';

const items = [
  { title: 'Add domain', description: 'Enter a domain' },
  { title: 'Verify', description: 'Check DNS' },
  { title: 'Connect', description: 'Set up TLS' },
];

export function StepsError() {
  return <Steps aria-label="Domain setup" current={1} status="error" items={items} />;
}
