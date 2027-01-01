import { Steps } from '@ifhover/leaf-ui';

const items = [
  { title: '选择文件' },
  { title: '上传文件', description: '65%' },
  { title: '核对数据' },
];

export function StepsProgress() {
  return <Steps aria-label="导入数据" current={1} percent={65} items={items} />;
}
