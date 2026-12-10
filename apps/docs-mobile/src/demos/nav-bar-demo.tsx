import { NavBar, useMobileToast } from '@ifhover/leaf-ui-mobile';
import { withBase } from '@rspress/core/runtime';
import { Ellipsis, Search } from 'lucide-react';
import { DemoBlock } from '../components/demo-block';

const iconBtnStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: 32,
  height: 32,
  border: 0,
  borderRadius: 999,
  background: 'transparent',
  color: 'var(--leaf-m-text)',
  cursor: 'pointer',
} as const;

export function NavBarScene() {
  const toast = useMobileToast();

  return (
    <div>
      <DemoBlock title="基础标题与返回">
        <div className="leaf-m-demo-card">
          <NavBar title="账户资料" onBack={() => toast.show('点击了返回')} />
        </div>
      </DemoBlock>

      <DemoBlock title="返回文字与右侧操作">
        <div className="leaf-m-demo-card">
          <NavBar
            title="消息中心"
            backText="返回"
            onBack={() => toast.show('返回上一页')}
            right={
              <button
                type="button"
                aria-label="搜索消息"
                style={iconBtnStyle}
                onClick={() => toast.show('打开搜索')}
              >
                <Search size={18} strokeWidth={1.8} aria-hidden="true" />
              </button>
            }
          />
        </div>
      </DemoBlock>

      <DemoBlock title="定制左侧复合信息（返回 + 头像 + 名称邮箱）">
        <div className="leaf-m-demo-card">
          <NavBar
            height={56}
            onBack={() => toast.show('返回列表')}
            left={
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                <img
                  src={withBase('/artworks/artwork-portrait.png')}
                  alt="林清禾"
                  width={34}
                  height={34}
                  style={{
                    borderRadius: '50%',
                    objectFit: 'cover',
                    flexShrink: 0,
                    border: '1px solid var(--leaf-m-divider)',
                  }}
                />
                <div style={{ minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: 14,
                      fontWeight: 600,
                      lineHeight: '18px',
                      color: 'var(--leaf-m-text)',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    林清禾
                  </div>
                  <div
                    style={{
                      fontSize: 11.5,
                      lineHeight: '15px',
                      color: 'var(--leaf-m-text-muted)',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    linqinghe@leaf-ui.dev
                  </div>
                </div>
              </div>
            }
            right={
              <button
                type="button"
                aria-label="更多操作"
                style={iconBtnStyle}
                onClick={() => toast.show('更多会话设置')}
              >
                <Ellipsis size={18} strokeWidth={1.8} aria-hidden="true" />
              </button>
            }
          />
        </div>
      </DemoBlock>
    </div>
  );
}
