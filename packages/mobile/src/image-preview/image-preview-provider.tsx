import { createContext, type ReactNode, useCallback, useContext, useState } from 'react';
import { ImagePreview } from './image-preview';
import type { ImagePreviewProps } from './image-preview-types';

export type MobileImagePreviewOptions = Omit<ImagePreviewProps, 'open'>;

export interface MobileImagePreviewApi {
  show: (options: MobileImagePreviewOptions) => void;
  close: () => void;
}

const MobileImagePreviewContext = createContext<MobileImagePreviewApi | null>(null);

export interface MobileImagePreviewProviderProps {
  children?: ReactNode;
}

/**
 * 为子组件提供命令式 useMobileImagePreview() 全屏图片预览能力。
 */
export function MobileImagePreviewProvider({ children }: MobileImagePreviewProviderProps) {
  const [options, setOptions] = useState<MobileImagePreviewOptions | null>(null);
  const [open, setOpen] = useState(false);

  const show = useCallback((nextOptions: MobileImagePreviewOptions) => {
    setOptions(nextOptions);
    setOpen(true);
  }, []);

  const close = useCallback(() => {
    setOpen(false);
  }, []);

  const handleClose = useCallback(
    (info: { index: number; url: string }) => {
      options?.onClose?.(info);
      setOpen(false);
    },
    [options],
  );

  const handleAfterClose = useCallback(() => {
    options?.afterClose?.();
    setOptions(null);
  }, [options]);

  return (
    <MobileImagePreviewContext.Provider value={{ show, close }}>
      {children}
      {options ? (
        <ImagePreview
          {...options}
          open={open}
          onClose={handleClose}
          afterClose={handleAfterClose}
        />
      ) : null}
    </MobileImagePreviewContext.Provider>
  );
}

/**
 * 获取命令式移动端图片预览方法，需在 MobileImagePreviewProvider 内使用。
 */
export function useMobileImagePreview(): MobileImagePreviewApi {
  const api = useContext(MobileImagePreviewContext);
  if (!api) {
    throw new Error('useMobileImagePreview 必须在 <MobileImagePreviewProvider> 内部使用');
  }
  return api;
}
