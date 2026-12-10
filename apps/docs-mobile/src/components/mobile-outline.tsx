import { Toc, useDynamicToc } from '@rspress/core/theme-original';
import { ArrowUp } from 'lucide-react';
import './mobile-outline.scss';

/**
 * 极简右侧页面目录（Outline）。
 * 复用 Rspress 动态采集的标题列表并保持克制静谧的纯文本导轨排布，
 * 无标题时自动隐藏。
 */
export function MobileOutline() {
  const headers = useDynamicToc();

  if (headers.length === 0) {
    return null;
  }

  return (
    <div className="leaf-m-outline rp-not-doc">
      <div className="leaf-m-outline__title">本页目录</div>

      <nav className="leaf-m-outline__toc rp-scrollbar" aria-label="本页目录">
        <Toc />
      </nav>

      <div className="leaf-m-outline__foot">
        <button
          type="button"
          className="leaf-m-outline__top-btn"
          onClick={() => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        >
          <ArrowUp size={13} strokeWidth={1.8} aria-hidden="true" />
          <span>回到顶部</span>
        </button>
      </div>
    </div>
  );
}
