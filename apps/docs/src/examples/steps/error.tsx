import { Steps } from '@ifhover/leaf-ui';

const items = [
  { title: '添加域名', description: '填写域名' },
  { title: '验证域名', description: '检查解析记录' },
  { title: '启用域名', description: '配置证书' },
];

export function StepsError() {
  return <Steps aria-label="域名设置" current={1} status="error" items={items} />;
}
