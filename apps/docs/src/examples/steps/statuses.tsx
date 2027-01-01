import { Steps } from '@ifhover/leaf-ui';

const items = [
  { title: '发起申请' },
  { title: '无需退货', status: 'skipped' },
  { title: '审核退款' },
  { title: '退款到账' },
] as const;

export function StepsStatuses() {
  return <Steps aria-label="退款进度" current={2} items={items} />;
}
