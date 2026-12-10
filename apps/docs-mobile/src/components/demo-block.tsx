import { ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';

export interface DemoBlockProps {
  title: string;
  children?: ReactNode;
}

/** Vant 风格的示例分组标题 */
export function DemoBlock({ title, children }: DemoBlockProps) {
  return (
    <section className="leaf-m-demo-block">
      <h3 className="leaf-m-demo-block__title">{title}</h3>
      {children}
    </section>
  );
}

export interface DemoGroupProps {
  inset?: boolean;
  children?: ReactNode;
}

/** Vant 风格的圆角单元格组容器 */
export function DemoGroup({ inset = true, children }: DemoGroupProps) {
  return (
    <div className="leaf-m-demo-group" data-inset={inset ? 'true' : undefined}>
      {children}
    </div>
  );
}

export interface DemoCellProps {
  title: ReactNode;
  value?: ReactNode;
  danger?: boolean;
  onClick?: () => void;
}

/** 轻量触控单元格行，统一代替繁杂的演示文案卡片 */
export function DemoCell({ title, value, danger = false, onClick }: DemoCellProps) {
  return (
    <button type="button" className="leaf-m-demo-cell" onClick={onClick}>
      <span className="leaf-m-demo-cell__title" data-danger={danger ? 'true' : undefined}>
        {title}
      </span>
      <span className="leaf-m-demo-cell__right">
        {value !== undefined ? <span className="leaf-m-demo-cell__value">{value}</span> : null}
        <ChevronRight className="leaf-m-demo-cell__arrow" size={16} aria-hidden="true" />
      </span>
    </button>
  );
}
