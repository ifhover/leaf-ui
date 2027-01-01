import { Steps } from '@ifhover/leaf-ui';

const items = [
  { title: '个人信息', description: '填写个人资料' },
  { title: '身份验证', description: '上传证件照片' },
  { title: '绑定银行卡', description: '添加收款账户' },
];

export function StepsBasic() {
  return <Steps aria-label="账户认证" items={items} current={1} />;
}
