import { createContext, type ReactNode, useContext } from 'react';
import { createPortal } from 'react-dom';

const MobilePortalContext = createContext<Element | null | undefined>(undefined);

export interface MobilePortalProviderProps {
  /** 指定所有移动端浮层默认挂载的容器，例如手机预览模拟器根节点 */
  container?: Element | null;
  children?: ReactNode;
}

/**
 * 为子组件树提供统一的浮层挂载容器。
 * 当提供非 document.body 容器时，浮层会自动切换为容器内定位。
 */
export function MobilePortalProvider({ container, children }: MobilePortalProviderProps) {
  return <MobilePortalContext.Provider value={container}>{children}</MobilePortalContext.Provider>;
}

/** 获取当前解析后的浮层挂载目标与是否处于局部容器限位模式 */
export function useMobilePortal(getContainer?: () => Element | null): {
  target: Element | null;
  contained: boolean;
} {
  const contextContainer = useContext(MobilePortalContext);
  if (typeof document === 'undefined') {
    return { target: null, contained: false };
  }
  const explicitTarget = getContainer ? getContainer() : undefined;
  const resolved = explicitTarget !== undefined ? explicitTarget : contextContainer;
  const target = resolved ?? document.body;
  const contained =
    target !== null && target !== document.body && target !== document.documentElement;
  return { target, contained };
}

export interface MobilePortalProps {
  target: Element | null;
  children: ReactNode;
}

/** 将内容传送至指定容器 */
export function MobilePortal({ target, children }: MobilePortalProps) {
  if (!target) return null;
  return createPortal(children, target);
}
