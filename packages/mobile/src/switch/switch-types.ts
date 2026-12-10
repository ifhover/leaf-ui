import type { ButtonHTMLAttributes } from 'react';

/** 开关尺寸 */
export type MobileSwitchSize = 'sm' | 'md';

export interface SwitchProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onChange' | 'type'> {
  /** 受控开启状态 */
  checked?: boolean;
  /** 非受控默认状态 */
  defaultChecked?: boolean;
  /** 状态切换回调；返回 Promise 时开关自动进入加载锁定态 */
  onChange?: (checked: boolean) => void | Promise<void>;
  /** 强制展示加载状态并锁定点击 */
  loading?: boolean;
  /** 开关尺寸 */
  size?: MobileSwitchSize;
}
