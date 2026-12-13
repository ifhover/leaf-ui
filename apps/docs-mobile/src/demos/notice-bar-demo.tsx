import { Button, NoticeBar, useMobileToast } from '@ifhover/leaf-ui-mobile';
import { DemoBlock } from '../components/demo-block';

export function NoticeBarScene() {
  const toast = useMobileToast();

  return (
    <div>
      <DemoBlock title="五种语义色与右侧操作">
        <div className="leaf-m-demo-stack">
          <NoticeBar tone="neutral">手工发货备注：请在 15 分钟内填写卡密信息。</NoticeBar>
          <NoticeBar tone="info">系统将于今晚 02:00 进行例行结算对账维护。</NoticeBar>
          <NoticeBar tone="success">当前店铺已完成实名核验，自动打款功能正常运行中。</NoticeBar>
          <NoticeBar
            tone="warning"
            title="实名认证待补充"
            extra={
              <Button size="sm" variant="soft" onClick={() => toast.show('跳转实名认证')}>
                去认证
              </Button>
            }
          >
            完成商户认证后可解除单日收款限额。
          </NoticeBar>
          <NoticeBar
            tone="danger"
            closable
            extra={
              <Button size="sm" variant="danger" onClick={() => toast.show('已提交申诉')}>
                解除限制
              </Button>
            }
          >
            该买家命中风控黑名单，建议核实订单后再发货。
          </NoticeBar>
        </div>
      </DemoBlock>

      <DemoBlock title="单行截断与点击展开">
        <NoticeBar tone="info" expandable>
          重要公告：平台即日起支持跨店多笔售后工单合并处理，如涉及多张卡密核销异常，请提前保留商品批次编号与发货流水截图以便快速核查。
        </NoticeBar>
      </DemoBlock>
    </div>
  );
}
