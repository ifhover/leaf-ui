import { createContext, useContext } from 'react';
import type { ButtonVariant } from '../button/button';

export interface ButtonGroupContextValue {
  size?: 'xs' | 'sm' | 'md';
  variant?: ButtonVariant;
  disabled?: boolean;
  attached?: boolean;
  multiple?: boolean;
  selectionMode?: boolean;
  isSelected?: (value: string) => boolean;
  toggleValue?: (value: string) => void;
}

export const ButtonGroupContext = createContext<ButtonGroupContextValue | null>(null);

/** 读取所属 ButtonGroup 的共享配置与选中态上下文。 */
export function useButtonGroup(): ButtonGroupContextValue | null {
  return useContext(ButtonGroupContext);
}
