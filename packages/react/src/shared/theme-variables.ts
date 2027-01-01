import type { LeafThemeStyle } from '../theme';
import { composedParent } from './dom';

/** 比较两份内联主题变量对象是否键值完全一致，用于避免 Portal 无意义重渲染。 */
export function shallowEqualThemeStyle(
  left: LeafThemeStyle | undefined,
  right: LeafThemeStyle | undefined,
): boolean {
  if (left === right) return true;
  if (!left || !right) return false;
  const leftKeys = Object.keys(left);
  const rightKeys = Object.keys(right);
  if (leftKeys.length !== rightKeys.length) return false;
  for (const key of leftKeys) {
    if (
      left[key as keyof LeafThemeStyle] !== right[key as keyof LeafThemeStyle] ||
      !Object.hasOwn(right, key)
    ) {
      return false;
    }
  }
  return true;
}

export interface ReadThemeVariablesOptions {
  /** 仅同步全局设计令牌与 ConfigProvider（[data-leaf-scope]）声明的组件变量，阻断普通容器局部覆写跨 Portal 泄漏。 */
  scopeOnly?: boolean;
}

const GLOBAL_THEME_PREFIXES = [
  '--leaf-color-',
  '--leaf-font-',
  '--leaf-line-height',
  '--leaf-radius',
  '--leaf-control-',
  '--leaf-spacing',
  '--leaf-shadow-',
  '--leaf-motion-',
  '--leaf-density-',
  '--leaf-z-index-',
  '--leaf-breakpoint-',
] as const;

const GLOBAL_THEME_EXACT = new Set([
  '--leaf-heading-weight',
  '--leaf-choice-radius',
  '--leaf-button-radius',
  '--leaf-button-height',
  '--leaf-surface-shadow',
  '--leaf-border-width',
  '--leaf-frame-border-color',
  '--leaf-focus-outline',
  '--leaf-action-transition',
  '--leaf-field-transition',
  '--leaf-backdrop-blur',
]);

const CONTAINER_PRIVATE_PREFIXES = [
  '--leaf-container-',
  '--leaf-card-',
  '--leaf-tabs-',
  '--leaf-table-',
  '--leaf-menu-',
  '--leaf-field-',
  '--leaf-indicator-',
  '--leaf-selection-',
  '--leaf-tree-',
  '--leaf-dropdown-',
  '--leaf-scrollbar-',
  '--leaf-badge-',
  // 触发器自身的组件及家族私有状态变量不应通过 FloatingPanel 跨门户泄漏到浮层内部控件。
  '--leaf-button-',
  '--leaf-button-group-',
  '--leaf-link-button-',
  '--leaf-danger-soft-',
  '--leaf-status-',
  '--leaf-text-action-',
  '--leaf-accent-halo-',
  '--leaf-segmented-',
  '--leaf-calendar-',
  '--leaf-otp-',
  '--leaf-floating-',
  '--leaf-alert-',
  '--leaf-dialog-',
  '--leaf-drawer-',
  '--leaf-modal-',
  '--leaf-popconfirm-',
  '--leaf-popover-',
  '--leaf-tooltip-',
  '--leaf-tour-',
  '--leaf-tag-',
  '--leaf-switch-',
  '--leaf-progress-',
  '--leaf-skeleton-',
  '--leaf-steps-',
  '--leaf-toast-',
  '--leaf-spin-',
  '--leaf-upload-',
  '--leaf-collapse-',
  '--leaf-divider-',
  '--leaf-avatar-',
  '--leaf-empty-',
  '--leaf-image-',
] as const;

function isGlobalThemeVariable(key: string): boolean {
  if (GLOBAL_THEME_EXACT.has(key)) return true;
  return GLOBAL_THEME_PREFIXES.some((prefix) => key.startsWith(prefix));
}

export function isContainerPrivateVariable(key: string): boolean {
  return CONTAINER_PRIVATE_PREFIXES.some((prefix) => key.startsWith(prefix));
}

/** Snapshot effective theme values, including explicit resets, across a portal boundary. */
export function readThemeVariables(
  source: HTMLElement,
  options?: ReadThemeVariablesOptions,
): LeafThemeStyle {
  const scopeOnly = options?.scopeOnly === true;
  const computed = getComputedStyle(source);
  const variables: LeafThemeStyle = {
    colorScheme: computed.colorScheme,
    direction: computed.direction as LeafThemeStyle['direction'],
  };
  const keys = new Set<string>();
  for (let index = 0; index < computed.length; index++) {
    const key = computed.item(index);
    if (!key.startsWith('--leaf-')) continue;
    if (scopeOnly && !isGlobalThemeVariable(key)) continue;
    keys.add(key);
  }
  // Engines can omit inherited or guaranteed-invalid custom properties from
  // enumeration. Provider resets are inline, so include the composed ancestry.
  const scopeAncestors: HTMLElement[] = [];
  let owner: HTMLElement | null = source;
  while (owner) {
    if (scopeOnly && owner.hasAttribute('data-leaf-scope')) {
      scopeAncestors.push(owner);
    }
    for (let index = 0; index < owner.style.length; index++) {
      const key = owner.style.item(index);
      if (!key.startsWith('--leaf-')) continue;
      if (scopeOnly && !isGlobalThemeVariable(key)) continue;
      keys.add(key);
    }
    owner = composedParent(owner);
  }
  for (const key of keys) {
    // Empty computed values include the guaranteed-invalid value produced by
    // `initial`. Writing '' would remove the inline declaration in React and
    // inherit the destination container's theme instead of retaining the reset.
    variables[key as `--leaf-${string}`] = computed.getPropertyValue(key) || 'initial';
  }
  if (scopeOnly) {
    // 由外向内叠加各层 ConfigProvider 的组件变量覆写，避免中间普通 DOM 容器上的局部覆写渗透进 Portal。
    for (let index = scopeAncestors.length - 1; index >= 0; index--) {
      const scopeNode = scopeAncestors[index] as HTMLElement;
      for (let styleIndex = 0; styleIndex < scopeNode.style.length; styleIndex++) {
        const key = scopeNode.style.item(styleIndex);
        if (!key.startsWith('--leaf-component-')) continue;
        variables[key as `--leaf-${string}`] =
          scopeNode.style.getPropertyValue(key).trim() || 'initial';
      }
    }
  }
  return variables;
}
