import { CheckList, CheckListItem, type CheckListValue } from '@ifhover/leaf-ui-mobile';
import { useState } from 'react';
import { DemoBlock } from '../components/demo-block';

export function CheckListScene() {
  const [payMethod, setPayMethod] = useState<CheckListValue[]>(['wechat']);
  const [interests, setInterests] = useState<CheckListValue[]>(['design', 'mobile']);

  return (
    <div>
      <DemoBlock title="单选列表">
        <CheckList value={payMethod} onChange={setPayMethod}>
          <CheckListItem value="wechat" title="微信支付" description="立减优惠 2 元" />
          <CheckListItem value="alipay" title="支付宝" />
          <CheckListItem value="card" title="银行卡" disabled description="维护中暂不可用" />
        </CheckList>
        <div className="leaf-m-demo-result">当前选中：{payMethod.join(', ')}</div>
      </DemoBlock>

      <DemoBlock title="多选列表">
        <CheckList multiple value={interests} onChange={setInterests}>
          <CheckListItem value="design" title="界面设计" />
          <CheckListItem value="mobile" title="移动端架构" />
          <CheckListItem value="motion" title="微交互动效" />
          <CheckListItem value="a11y" title="无障碍体验" />
        </CheckList>
        <div className="leaf-m-demo-result">
          已选 {interests.length} 项：{interests.join('、') || '暂无'}
        </div>
      </DemoBlock>
    </div>
  );
}
