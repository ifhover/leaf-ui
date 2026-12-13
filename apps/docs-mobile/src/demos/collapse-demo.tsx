import { Collapse, CollapsePanel } from '@ifhover/leaf-ui-mobile';
import { DemoBlock } from '../components/demo-block';

export function CollapseScene() {
  return (
    <div>
      <DemoBlock title="手风琴折叠说明（默认卡片风格）">
        <Collapse
          accordion
          defaultActiveKey="risk"
          items={[
            {
              key: 'risk',
              title: '风控受限说明',
              extra: '2 项限制',
              children: '因近期异地异常登录，自动提现与高额改价已暂缓，完成人脸核验即可恢复。',
            },
            {
              key: 'rule',
              title: '商品购买与卡密说明',
              children: '虚拟卡密支持下单后自动发送至订单详情页，一经核销暂不支持退换。',
            },
            {
              key: 'disabled',
              title: '历史归档政策',
              disabled: true,
              children: '已失效内容',
            },
          ]}
        />
      </DemoBlock>

      <DemoBlock title="纯白画布描边风格">
        <div className="leaf-m-demo-white-canvas">
          <Collapse bordered defaultActiveKey={['a']}>
            <CollapsePanel itemKey="a" title="客服工作时间">
              每日 09:00 - 22:00 提供人工售后介入服务。
            </CollapsePanel>
            <CollapsePanel itemKey="b" title="发票开具说明">
              订单确认收货后可在 PC 商户后台申请电子普通发票。
            </CollapsePanel>
          </Collapse>
        </div>
      </DemoBlock>
    </div>
  );
}
