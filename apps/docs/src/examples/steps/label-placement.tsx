import { Steps } from '@ifhover/leaf-ui';

const items = [
  { title: '下单支付', description: '已完成付款' },
  { title: '审核发货', description: '商家备货中' },
  { title: '确认收货' },
];

export function StepsLabelPlacement() {
  return (
    <Steps
      aria-label="交易进度"
      current={1}
      labelPlacement="vertical"
      variant="primary"
      items={items}
    />
  );
}
