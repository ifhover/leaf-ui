import { Button, Result, useMobileToast } from '@ifhover/leaf-ui-mobile';
import { DemoBlock } from '../components/demo-block';

export function ResultScene() {
  const toast = useMobileToast();

  return (
    <div>
      <DemoBlock title="操作成功">
        <div className="leaf-m-demo-card">
          <Result
            status="success"
            title="提交成功"
            description="资料已同步至云端，预计 5 分钟内生效。"
            extra={
              <Button size="sm" onClick={() => toast.success('返回列表')}>
                查看详情
              </Button>
            }
          />
        </div>
      </DemoBlock>

      <DemoBlock title="空数据状态">
        <div className="leaf-m-demo-card">
          <Result
            status="empty"
            title="暂无收藏画作"
            description="在画廊中双击或轻触收藏后，画作会出现在这里。"
            extra={
              <Button size="sm" variant="secondary" onClick={() => toast.show('已刷新列表')}>
                刷新试试
              </Button>
            }
          />
        </div>
      </DemoBlock>

      <DemoBlock title="失败与异常">
        <div className="leaf-m-demo-card">
          <Result
            status="error"
            title="连接超时"
            description="无法连接远端服务，请检查当前网络环境后再试。"
            extra={
              <Button
                size="sm"
                variant="danger"
                onClick={() => toast.loading({ content: '正在重试...', duration: 1200 })}
              >
                重新请求
              </Button>
            }
          />
        </div>
      </DemoBlock>

      <DemoBlock title="紧凑告警与信息（内嵌面板）">
        <div className="leaf-m-demo-card">
          <Result
            status="warning"
            compact
            title="存储空间即将满"
            description="当前云端配额已使用 92%"
          />
          <div style={{ borderTop: '1px solid var(--leaf-m-divider)' }}>
            <Result
              status="info"
              compact
              title="版本更新已就绪"
              description="重启应用后自动启用最新体验"
            />
          </div>
        </div>
      </DemoBlock>
    </div>
  );
}
