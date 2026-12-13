import { Steps } from '@ifhover/leaf-ui-mobile';
import { useState } from 'react';
import { DemoBlock } from '../components/demo-block';

export function StepsScene() {
  const [current, setCurrent] = useState(1);

  return (
    <div>
      <DemoBlock title="紧凑横向交易进度（含跳过态）">
        <div className="leaf-m-demo-card" style={{ padding: '16px 10px' }}>
          <Steps
            current={current}
            onChange={setCurrent}
            items={[
              { title: '下单支付' },
              { title: '无需退货', status: 'skipped' },
              { title: '审核介入' },
              { title: '退款完成' },
            ]}
          />
        </div>
        <div className="leaf-m-demo-result">点击上方节点可切换当前进度（索引：{current}）</div>
      </DemoBlock>

      <DemoBlock title="纵向时间轴与警告状态">
        <div className="leaf-m-demo-card" style={{ padding: 14 }}>
          <Steps
            direction="vertical"
            items={[
              { title: '提交投诉申请', description: '12-13 10:20', status: 'finish' },
              { title: '等待商户举证', description: '请于 24 小时内响应', status: 'warning' },
              { title: '平台仲裁处理', status: 'wait' },
            ]}
          />
        </div>
      </DemoBlock>
    </div>
  );
}
