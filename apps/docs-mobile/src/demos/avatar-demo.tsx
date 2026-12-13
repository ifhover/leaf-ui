import { Avatar } from '@ifhover/leaf-ui-mobile';
import { withBase } from '@rspress/core/runtime';
import { Store } from 'lucide-react';
import { DemoBlock } from '../components/demo-block';

export function AvatarScene() {
  return (
    <div>
      <DemoBlock title="尺寸与造型">
        <div
          className="leaf-m-demo-card"
          style={{ padding: 14, display: 'flex', alignItems: 'center', gap: 12 }}
        >
          <Avatar src={withBase('/artworks/artwork-portrait.png')} alt="林深" size="sm" />
          <Avatar src={withBase('/artworks/artwork-portrait.png')} alt="林深" size="md" />
          <Avatar src={withBase('/artworks/artwork-portrait.png')} alt="林深" size="lg" />
          <Avatar
            src={withBase('/artworks/artwork-valley.png')}
            alt="店铺封面"
            size="md"
            shape="square"
          />
        </div>
      </DemoBlock>

      <DemoBlock title="首字母与图标回退">
        <div
          className="leaf-m-demo-card"
          style={{ padding: 14, display: 'flex', alignItems: 'center', gap: 12 }}
        >
          <Avatar>商</Avatar>
          <Avatar shape="square" fallback="LF" />
          <Avatar icon={<Store size={18} aria-hidden="true" />} />
          <Avatar src="https://invalid.example.com/missing.png" alt="自动回退" fallback="A" />
        </div>
      </DemoBlock>
    </div>
  );
}
