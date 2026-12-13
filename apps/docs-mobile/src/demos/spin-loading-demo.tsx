import { SpinLoading } from '@ifhover/leaf-ui-mobile';
import { DemoBlock } from '../components/demo-block';

export function SpinLoadingScene() {
  return (
    <div>
      <DemoBlock title="尺寸与自定义颜色">
        <div
          className="leaf-m-demo-card"
          style={{ padding: 16, display: 'flex', alignItems: 'center', gap: 20 }}
        >
          <SpinLoading size="sm" />
          <SpinLoading size="md" />
          <SpinLoading size="lg" />
          <SpinLoading size={24} color="var(--leaf-m-success)" />
        </div>
      </DemoBlock>

      <DemoBlock title="辅助文案与纵向排版">
        <div
          className="leaf-m-demo-card"
          style={{
            padding: 16,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start',
            gap: 16,
          }}
        >
          <SpinLoading label="订单加载中..." />
          <SpinLoading size="lg" vertical label="正在校验支付结果" />
        </div>
      </DemoBlock>
    </div>
  );
}
