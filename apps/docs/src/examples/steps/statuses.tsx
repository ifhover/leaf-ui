import { Steps } from '@ifhover/leaf-ui';

const items = [
  { title: '发起申请', status: 'finish' as const },
  { title: '无需退货', status: 'skipped' as const, description: '已跳过' },
  { title: '人工复核', status: 'warning' as const, description: '待补充凭证' },
  { title: '退款完成', status: 'wait' as const },
];

export function StepsStatuses() {
  return <Steps aria-label="售后处理节点" labelPlacement="vertical" items={items} />;
}
