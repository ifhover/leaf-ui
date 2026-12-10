import { ActionBar, Button, useMobileToast } from '@ifhover/leaf-ui-mobile';
import { DemoBlock } from '../components/demo-block';

export function ActionBarScene() {
  const toast = useMobileToast();

  return (
    <div>
      <DemoBlock title="等分双按钮（弹窗与表单常用）">
        <div className="leaf-m-demo-card">
          <ActionBar safeArea={false} layout="equal">
            <Button block variant="secondary" onClick={() => toast.show('已清空选项')}>
              清空
            </Button>
            <Button block onClick={() => toast.success('已确定')}>
              确定 (3)
            </Button>
          </ActionBar>
        </div>
      </DemoBlock>

      <DemoBlock title="权重分栏（左侧重置 + 右侧主行动）">
        <div className="leaf-m-demo-card">
          <ActionBar safeArea={false} layout="weighted">
            <Button block variant="secondary" onClick={() => toast.show('已恢复默认')}>
              重置
            </Button>
            <Button block onClick={() => toast.success('已应用筛选')}>
              查看 12 件作品
            </Button>
          </ActionBar>
        </div>
      </DemoBlock>

      <DemoBlock title="左侧摘要搭配提交主按钮">
        <div className="leaf-m-demo-card">
          <ActionBar
            safeArea={false}
            extra={
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                <span
                  style={{
                    fontSize: 19,
                    fontWeight: 700,
                    color: 'var(--leaf-m-primary)',
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  ¥1,760
                </span>
                <span style={{ fontSize: 12, color: 'var(--leaf-m-text-muted)' }}>含两项服务</span>
              </div>
            }
          >
            <Button onClick={() => toast.success('预约已提交')}>提交预约</Button>
          </ActionBar>
        </div>
      </DemoBlock>
    </div>
  );
}
