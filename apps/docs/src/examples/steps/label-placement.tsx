import { Steps } from '@ifhover/leaf-ui';
import { CreditCard, PackageCheck, Truck } from 'lucide-react';

const items = [
  { title: '下单支付', icon: <CreditCard /> },
  { title: '审核发货', icon: <Truck /> },
  { title: '确认收货', icon: <PackageCheck /> },
];

export function StepsLabelPlacement() {
  return <Steps aria-label="交易进度" current={1} labelPlacement="vertical" items={items} />;
}
