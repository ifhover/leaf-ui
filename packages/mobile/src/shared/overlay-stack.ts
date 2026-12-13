import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

export type MobileOverlayTier = 'popup' | 'confirm' | 'image-preview' | 'toast';

interface OverlayEntry {
  id: symbol;
  tier: MobileOverlayTier;
  extraOffset: number;
  order: number;
  open: boolean;
}

const POPUP_Z_STEP = 2;
const activeEntries: OverlayEntry[] = [];
const handledEscapeEvents = new WeakSet<KeyboardEvent>();
let orderSequence = 0;

const useBrowserLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

function releaseOverlayEntry(entry: OverlayEntry | null): null {
  if (!entry) return null;
  const idx = activeEntries.indexOf(entry);
  if (idx >= 0) {
    activeEntries.splice(idx, 1);
  }
  return null;
}

function maxOffsetForTier(tier: MobileOverlayTier): number | null {
  let max: number | null = null;
  for (const item of activeEntries) {
    if (item.tier !== tier) continue;
    if (max === null || item.extraOffset > max) {
      max = item.extraOffset;
    }
  }
  return max;
}

function allocateExtraOffset(tier: MobileOverlayTier): number {
  const maxPopup = maxOffsetForTier('popup');
  if (tier === 'popup') {
    return maxPopup === null ? 0 : maxPopup + POPUP_Z_STEP;
  }
  const basePopupOffset = maxPopup ?? 0;
  const maxSameTier = maxOffsetForTier(tier);
  if (maxSameTier === null) {
    return basePopupOffset;
  }
  return Math.max(basePopupOffset, maxSameTier + POPUP_Z_STEP);
}

function formatZIndex(tier: MobileOverlayTier, extraOffset: number): string | undefined {
  if (extraOffset === 0) return undefined;
  switch (tier) {
    case 'popup':
      return `calc(var(--leaf-m-z-popup, 1100) + ${extraOffset})`;
    case 'confirm':
      return `calc(var(--leaf-m-z-confirm, calc(var(--leaf-m-z-popup, 1100) + 50)) + ${extraOffset})`;
    case 'image-preview':
      return `calc(var(--leaf-m-z-popup, 1100) + ${60 + extraOffset})`;
    case 'toast':
      return `calc(var(--leaf-m-z-confirm, calc(var(--leaf-m-z-popup, 1100) + 50)) + ${50 + extraOffset})`;
  }
}

/**
 * 标记单个 Escape 按键事件已被最顶层弹层消费，避免同一事件穿透触发多层关闭。
 */
export function claimMobileEscapeEvent(event: KeyboardEvent): boolean {
  if (handledEscapeEvents.has(event)) {
    return false;
  }
  handledEscapeEvents.add(event);
  return true;
}

export interface MobileOverlayLayer {
  zIndex: string | undefined;
  isTop: () => boolean;
}

/**
 * 为移动端弹层按激活顺序分配递增 z-index，并提供栈顶判定能力。
 * - Popup 之间按打开顺序每次递增 +2；
 * - Confirm / ImagePreview / Toast 自动叠加当前最顶层 Popup 偏移，确保始终位于弹层之上。
 */
export function useMobileOverlayLayer(
  mounted: boolean,
  open: boolean,
  tier: MobileOverlayTier,
): MobileOverlayLayer {
  const [extraOffset, setExtraOffset] = useState<number>(0);
  const entryRef = useRef<OverlayEntry | null>(null);
  const wasOpenRef = useRef(false);

  useBrowserLayoutEffect(() => {
    const reopened = open && !wasOpenRef.current;
    wasOpenRef.current = open;

    if (!mounted) {
      entryRef.current = releaseOverlayEntry(entryRef.current);
      setExtraOffset(0);
      return;
    }

    if (!entryRef.current || reopened) {
      entryRef.current = releaseOverlayEntry(entryRef.current);
      const nextOffset = allocateExtraOffset(tier);
      const nextEntry: OverlayEntry = {
        id: Symbol(),
        tier,
        extraOffset: nextOffset,
        order: ++orderSequence,
        open,
      };
      activeEntries.push(nextEntry);
      entryRef.current = nextEntry;
      setExtraOffset(nextOffset);
    } else {
      entryRef.current.open = open;
    }
  }, [mounted, open, tier]);

  useBrowserLayoutEffect(
    () => () => {
      entryRef.current = releaseOverlayEntry(entryRef.current);
    },
    [],
  );

  const isTop = useCallback(() => {
    const current = entryRef.current;
    if (!current?.open) return false;
    let topEntry: OverlayEntry | null = null;
    for (const item of activeEntries) {
      if (!item.open || item.tier === 'toast') continue;
      if (!topEntry || item.order > topEntry.order) {
        topEntry = item;
      }
    }
    return topEntry?.id === current.id;
  }, []);

  return {
    zIndex: mounted ? formatZIndex(tier, extraOffset) : undefined,
    isTop,
  };
}
