import {
  createContext,
  isValidElement,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Toast } from './toast';
import type {
  MobileToastApi,
  MobileToastProviderProps,
  ToastHandler,
  ToastIcon,
  ToastOptions,
} from './toast-types';

interface ActiveToast {
  id: number;
  options: ToastOptions;
}

const DEFAULT_TOAST_DURATION = 2000;

const MobileToastContext = createContext<MobileToastApi | null>(null);

function isToastOptionsObject(input: ReactNode | ToastOptions): input is ToastOptions {
  return (
    typeof input === 'object' &&
    input !== null &&
    !isValidElement(input) &&
    ('content' in input ||
      'icon' in input ||
      'position' in input ||
      'duration' in input ||
      'forbidClick' in input ||
      'onClose' in input)
  );
}

function normalizeToastInput(
  input: ReactNode | ToastOptions,
  defaultIcon?: ToastIcon,
  defaultDuration = DEFAULT_TOAST_DURATION,
): ToastOptions {
  if (isToastOptionsObject(input)) {
    return {
      ...input,
      icon: input.icon ?? defaultIcon,
      duration: input.duration ?? defaultDuration,
    };
  }
  return {
    content: input,
    icon: defaultIcon,
    duration: defaultDuration,
  };
}

/**
 * 为子组件提供命令式 useMobileToast() 轻提示能力。
 */
export function MobileToastProvider({ children }: MobileToastProviderProps) {
  const [current, setCurrent] = useState<ActiveToast | null>(null);
  const [open, setOpen] = useState(false);
  const nextIdRef = useRef(1);
  const activeIdRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearTimer();
    };
  }, [clearTimer]);

  const closeById = useCallback(
    (id?: number) => {
      if (id !== undefined && id !== activeIdRef.current) return;
      clearTimer();
      setOpen(false);
    },
    [clearTimer],
  );

  const trigger = useCallback(
    (options: ToastOptions): ToastHandler => {
      clearTimer();
      const id = nextIdRef.current;
      nextIdRef.current += 1;
      activeIdRef.current = id;

      setCurrent({ id, options });
      setOpen(true);

      const duration = options.duration ?? DEFAULT_TOAST_DURATION;
      if (duration > 0) {
        timerRef.current = setTimeout(() => {
          closeById(id);
        }, duration);
      }

      return {
        close: () => closeById(id),
      };
    },
    [clearTimer, closeById],
  );

  const clear = useCallback(() => {
    closeById();
  }, [closeById]);

  const api = useMemo<MobileToastApi>(
    () => ({
      show: (input) => trigger(normalizeToastInput(input)),
      success: (input) => trigger(normalizeToastInput(input, 'success')),
      fail: (input) => trigger(normalizeToastInput(input, 'fail')),
      loading: (input) => trigger(normalizeToastInput(input, 'loading', 0)),
      clear,
    }),
    [trigger, clear],
  );

  const handleAfterClose = () => {
    current?.options.onClose?.();
    if (!open && current?.id === activeIdRef.current) {
      setCurrent(null);
    }
  };

  return (
    <MobileToastContext.Provider value={api}>
      {children}
      {current ? (
        <Toast
          key={current.id}
          open={open}
          content={current.options.content}
          icon={current.options.icon}
          position={current.options.position}
          forbidClick={current.options.forbidClick}
          getContainer={current.options.getContainer}
          className={current.options.className}
          style={current.options.style}
          afterClose={handleAfterClose}
        />
      ) : null}
    </MobileToastContext.Provider>
  );
}

/** 获取命令式移动端 Toast 提示控制器，未包裹 MobileToastProvider 时抛错 */
export function useMobileToast(): MobileToastApi {
  const ctx = useContext(MobileToastContext);
  if (!ctx) {
    throw new Error('useMobileToast 必须在 <MobileToastProvider> 内部使用');
  }
  return ctx;
}
