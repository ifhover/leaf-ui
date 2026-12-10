import { createContext, type ReactNode, useCallback, useContext, useRef, useState } from 'react';
import { Confirm, type ConfirmProps } from './confirm';

export type MobileConfirmOptions = Omit<ConfirmProps, 'open' | 'onClose' | 'afterClose'>;

export interface MobileConfirmApi {
  confirm: (options: MobileConfirmOptions) => Promise<boolean>;
}

interface QueuedConfirm {
  id: number;
  options: MobileConfirmOptions;
  resolve: (confirmed: boolean) => void;
}

const MobileConfirmContext = createContext<MobileConfirmApi | null>(null);

export interface MobileConfirmProviderProps {
  children?: ReactNode;
}

/**
 * 为子组件提供命令式 useMobileConfirm() 调用能力的上下文容器，支持排队依次弹出确认框。
 */
export function MobileConfirmProvider({ children }: MobileConfirmProviderProps) {
  const queueRef = useRef<QueuedConfirm[]>([]);
  const nextIdRef = useRef(1);
  const [current, setCurrent] = useState<QueuedConfirm | null>(null);
  const [open, setOpen] = useState(false);

  const showNext = useCallback(() => {
    const next = queueRef.current.shift() ?? null;
    setCurrent(next);
    setOpen(Boolean(next));
  }, []);

  const confirm = useCallback((options: MobileConfirmOptions): Promise<boolean> => {
    return new Promise<boolean>((resolve) => {
      const task: QueuedConfirm = {
        id: nextIdRef.current,
        options,
        resolve,
      };
      nextIdRef.current += 1;

      setCurrent((prev) => {
        if (!prev) {
          setOpen(true);
          return task;
        }
        queueRef.current.push(task);
        return prev;
      });
    });
  }, []);

  const handleConfirm = async () => {
    if (!current) return;
    await current.options.onConfirm?.();
    current.resolve(true);
  };

  const handleCancel = () => {
    if (!current) return;
    current.options.onCancel?.();
    current.resolve(false);
  };

  const handleClose = () => {
    setOpen(false);
  };

  const handleAfterClose = () => {
    showNext();
  };

  return (
    <MobileConfirmContext.Provider value={{ confirm }}>
      {children}
      {current ? (
        <Confirm
          key={current.id}
          {...current.options}
          open={open}
          onConfirm={handleConfirm}
          onCancel={handleCancel}
          onClose={handleClose}
          afterClose={handleAfterClose}
        />
      ) : null}
    </MobileConfirmContext.Provider>
  );
}

/**
 * 获取命令式移动端确认弹窗方法。需在 MobileConfirmProvider 内调用。
 */
export function useMobileConfirm(): MobileConfirmApi {
  const api = useContext(MobileConfirmContext);
  if (!api) {
    throw new Error('useMobileConfirm 必须在 <MobileConfirmProvider> 内部使用');
  }
  return api;
}
