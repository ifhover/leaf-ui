import { Button } from '@ifhover/leaf-ui-mobile';
import { ChevronRight, Plus } from 'lucide-react';
import { useState } from 'react';
import { DemoBlock } from '../components/demo-block';

export function ButtonScene() {
  const [submitting, setSubmitting] = useState(false);

  const handleAsyncSubmit = () => {
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
    }, 1200);
  };

  return (
    <div>
      <DemoBlock title="按钮类型">
        <div className="leaf-m-demo-stack" style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          <Button variant="primary">主要按钮</Button>
          <Button variant="secondary">次要按钮</Button>
          <Button variant="soft">浅色强调</Button>
          <Button variant="danger">危险操作</Button>
          <Button variant="ghost">幽灵按钮</Button>
        </div>
      </DemoBlock>

      <DemoBlock title="尺寸与通栏">
        <div className="leaf-m-demo-stack">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Button size="sm">小尺寸</Button>
            <Button size="md">常规按钮</Button>
            <Button size="lg">大尺寸</Button>
          </div>
          <Button block icon={<Plus size={16} aria-hidden="true" />}>
            通栏新建条目
          </Button>
          <Button variant="soft" block trailingIcon={<ChevronRight size={16} aria-hidden="true" />}>
            查看售后会话
          </Button>
        </div>
      </DemoBlock>

      <DemoBlock title="加载渐隐渐显与禁用">
        <div className="leaf-m-demo-stack">
          <Button block loading={submitting} loadingText="提交中..." onClick={handleAsyncSubmit}>
            点击演示加载 1.2 秒
          </Button>
          <Button block disabled>
            禁用按钮
          </Button>
        </div>
      </DemoBlock>
    </div>
  );
}
