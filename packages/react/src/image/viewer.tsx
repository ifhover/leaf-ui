import { ChevronLeft, ChevronRight, Download, ImageOff, LoaderCircle, X } from 'lucide-react';
import {
  type RefObject,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { useLeafConfig } from '../config-provider/context';
import { useDialog, useOverlayLayer } from '../shared/dialog';
import { animateMotion, useMotionEnabled } from '../shared/motion';
import { usePresence } from '../shared/presence';
import { ScopedPortal } from '../shared/scoped-portal';
import { useFormattedText } from '../shared/use-formatted-text';
import { useText } from '../shared/use-text';
import type { ImagePreviewItem, ImageViewerProps } from './types';

export function ImageViewer(props: ImageViewerProps) {
  const [identity, setIdentity] = useState({ session: props.session, key: 0 });
  if (identity.session !== props.session)
    setIdentity({ session: props.session, key: identity.key + 1 });
  return (
    <ScopedPortal>
      <ViewerHost key={identity.key} {...props} />
    </ScopedPortal>
  );
}

function Picture({
  panel,
  item,
  motion,
  previous,
  next,
}: {
  panel: RefObject<HTMLDivElement | null>;
  item: ImagePreviewItem;
  motion: boolean;
  previous?: string;
  next?: string;
}) {
  const t = useText();
  const target = useRef<HTMLImageElement>(null);
  const outgoing = useRef<HTMLImageElement>(null);
  const previousSize = useRef<DOMRect | undefined>(undefined);
  const resize = useRef<Animation | undefined>(undefined);
  const [displayed, setDisplayed] = useState<string>();
  const [leaving, setLeaving] = useState<string>();
  const [result, setResult] = useState<{ src: string; status: 'decoded' | 'error' }>();
  const { src } = item;
  const failed = result?.src === src && result.status === 'error';
  const returning = leaving === src;

  // A request is valid only while its actual image node is still selected.
  async function load(image: HTMLImageElement) {
    try {
      if (image.decode) await image.decode();
    } catch {
      // A browser can reject decode() even when the image is renderable.
      if (!image.naturalWidth) {
        if (target.current === image) setResult({ src, status: 'error' });
        return;
      }
    }
    if (target.current === image) setResult({ src, status: 'decoded' });
  }

  useLayoutEffect(() => {
    if (!result) return;
    if (result.src !== src) {
      setResult(undefined);
      return;
    }
    // While a fade runs, keep only the most recent decoded selection queued.
    if (leaving || result.status === 'error') return;
    if (motion && displayed) {
      previousSize.current = panel.current?.getBoundingClientRect();
      setLeaving(displayed);
    }
    setDisplayed(src);
    setResult(undefined);
  }, [src, result, displayed, leaving, motion, panel]);

  // The panel normally sizes itself to the original. Interpolate only when its bounds change.
  useLayoutEffect(() => {
    const node = panel.current;
    const before = previousSize.current;
    if (!leaving || !motion || !node || !before) return;
    const after = node.getBoundingClientRect();
    if (before.width === after.width && before.height === after.height) return;
    resize.current = animateMotion(
      node,
      [
        { width: `${before.width}px`, height: `${before.height}px` },
        { width: `${after.width}px`, height: `${after.height}px` },
      ],
      'slow',
    );
    // On reverse the size can reach its start before the CSS fade finishes.
    resize.current?.effect?.updateTiming({ fill: 'backwards' });
    return () => {
      resize.current?.cancel();
      resize.current = undefined;
    };
  }, [panel, leaving, motion]);

  useLayoutEffect(() => {
    if (!leaving) return;
    function finish() {
      if (returning) setDisplayed(leaving);
      setLeaving(undefined);
    }
    // CSS reverses the transition from its current opacity when the user goes back.
    const fade = outgoing.current
      ?.getAnimations?.()
      .find(
        (animation) =>
          'transitionProperty' in animation && animation.transitionProperty === 'opacity',
      );
    if (!motion || !fade) {
      finish();
      return;
    }
    if (resize.current) {
      const reversing = resize.current.playbackRate < 0;
      if (returning !== reversing) resize.current.reverse();
    }
    fade.onfinish = finish;
    fade.oncancel = finish;
    return () => {
      fade.onfinish = null;
      fade.oncancel = null;
    };
  }, [leaving, returning, motion]);

  useEffect(() => {
    if (displayed !== src) return;
    const pending: HTMLImageElement[] = [];
    for (const neighbor of new Set([previous, next])) {
      if (!neighbor || neighbor === src) continue;
      const preload = new window.Image();
      preload.decoding = 'async';
      preload.fetchPriority = 'low';
      preload.src = neighbor;
      pending.push(preload);
    }
    return () => {
      for (const preload of pending) if (!preload.complete) preload.removeAttribute('src');
    };
  }, [displayed, src, previous, next]);

  // Keep each decoded DOM node through the hand-off, including a rapid second selection.
  const layers = new Set([leaving, displayed, src]);
  return (
    <>
      {Array.from(layers, (source) => {
        if (source === undefined || (failed && source === src)) return null;
        const selected = source === src;
        const retiring = source === leaving;
        const visible = source === displayed || retiring;
        return (
          <img
            key={source}
            ref={retiring ? outgoing : selected ? target : undefined}
            className="leaf-image-viewer__image"
            src={source}
            alt={selected ? item.alt || item.downloadName || t('image.image') : ''}
            aria-hidden={!selected || undefined}
            width={selected ? item.width : undefined}
            height={selected ? item.height : undefined}
            draggable={false}
            decoding="async"
            fetchPriority="high"
            data-loaded={visible || undefined}
            data-pending={(!visible && displayed !== undefined) || undefined}
            data-leaving={retiring || undefined}
            onLoad={selected && !visible ? (event) => void load(event.currentTarget) : undefined}
            onError={selected && !visible ? () => setResult({ src, status: 'error' }) : undefined}
          />
        );
      })}
      {failed ? (
        <div className="leaf-image-viewer__error" role="alert">
          <ImageOff size={28} aria-hidden="true" />
          {t('image.imageUnavailable')}
          <a href={src} target="_blank" rel="noopener noreferrer">
            {t('image.openOriginal')}
          </a>
        </div>
      ) : (
        displayed === undefined && (
          <span className="leaf-image-viewer__loading" role="status" aria-label={t('image.image')}>
            <LoaderCircle size={24} aria-hidden="true" />
          </span>
        )
      )}
    </>
  );
}

function ImageDownload({ item }: { item: ImagePreviewItem }) {
  const t = useText();
  const downloadRequest = useRef<AbortController | null>(null);
  const [busy, setBusy] = useState(false);
  const [downloadFailed, setDownloadFailed] = useState(false);
  const address = typeof item.download === 'string' ? item.download : item.src;
  useLayoutEffect(
    () => () => {
      downloadRequest.current?.abort();
      downloadRequest.current = null;
    },
    [],
  );

  async function download() {
    if (downloadRequest.current) return;
    const request = new AbortController();
    downloadRequest.current = request;
    setBusy(true);
    setDownloadFailed(false);
    try {
      const response = await fetch(address, { signal: request.signal });
      if (!response.ok) throw new Error('Download failed');
      const blob = await response.blob();
      if (request.signal.aborted) return;
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download =
        item.downloadName ||
        (!/^(data|blob):/i.test(address) && address.split(/[?#]/)[0]?.split('/').pop()) ||
        'image';
      anchor.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      if (!request.signal.aborted) setDownloadFailed(true);
    } finally {
      if (downloadRequest.current === request) {
        downloadRequest.current = null;
        setBusy(false);
      }
    }
  }
  return (
    <>
      {downloadFailed && (
        <span className="leaf-image-viewer__download-error" role="alert">
          {t('image.downloadFailedOpenTheOriginalImageToSaveIt')}{' '}
          <a href={address} target="_blank" rel="noopener noreferrer">
            {t('image.openOriginal')}
          </a>
        </span>
      )}
      <button
        type="button"
        className="leaf-image-viewer__action"
        aria-label={t('image.downloadImage')}
        title={t('image.downloadImage')}
        aria-disabled={busy || undefined}
        onClick={() => void download()}
      >
        {busy ? (
          <LoaderCircle className="leaf-image-viewer__spinner" aria-hidden="true" />
        ) : (
          <Download aria-hidden="true" />
        )}
      </button>
    </>
  );
}

const thumbnailCount = 11;

function Thumbnails({
  items,
  current,
  select,
}: {
  items: readonly ImagePreviewItem[];
  current: number;
  select: (index: number) => void;
}) {
  const t = useText();
  const format = useFormattedText();
  const focusWithin = useRef(false);
  const first = Math.max(
    0,
    Math.min(current - Math.floor(thumbnailCount / 2), items.length - thumbnailCount),
  );

  const revealCurrent = useCallback((button: HTMLButtonElement | null) => {
    if (!button) return;
    if (focusWithin.current) button.focus({ preventScroll: true });
    button.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  }, []);

  return (
    <nav
      className="leaf-image-viewer__thumbnails"
      aria-label={t('image.imageList')}
      onFocus={() => {
        focusWithin.current = true;
      }}
      onBlur={() => {
        focusWithin.current = false;
      }}
    >
      {items.slice(first, first + thumbnailCount).map((thumbnail, offset) => {
        const position = first + offset;
        const active = position === current;
        return (
          <button
            type="button"
            key={position}
            ref={active ? revealCurrent : undefined}
            aria-label={format('image.viewImage', {
              index: position + 1,
              alt: thumbnail.alt ? `: ${thumbnail.alt}` : '',
            })}
            aria-current={active || undefined}
            tabIndex={active ? 0 : -1}
            onClick={() => select(position)}
          >
            <img
              src={thumbnail.thumbnailSrc || thumbnail.src}
              alt=""
              loading="lazy"
              fetchPriority="low"
              decoding="async"
              draggable={false}
            />
          </button>
        );
      })}
    </nav>
  );
}

function ViewerHost({
  items,
  open,
  index = 0,
  thumbnails = true,
  downloadable = false,
  onClose,
  onHidden,
  onIndexChange,
}: ImageViewerProps) {
  const t = useText();
  const format = useFormattedText();
  const rtl = useLeafConfig().direction === 'rtl';
  const motion = useMotionEnabled();
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const swipe = useRef<{ id: number; x: number; y: number } | null>(null);
  const [closing, setClosing] = useState(false);
  const visible = open && !closing && items.length > 0;
  const present = usePresence(visible, root);
  const reportedHidden = useRef(false);
  const [position, setPosition] = useState(index);
  const current = Math.max(
    0,
    Math.min(Number.isFinite(position) ? Math.trunc(position) : 0, items.length - 1),
  );
  const item = items[current];
  const gallery = items.length > 1;
  const previous = current === 0 ? items.length - 1 : current - 1;
  const next = current === items.length - 1 ? 0 : current + 1;
  const imageKey = `${current}:${item?.src}`;

  function select(target: number) {
    if (!visible || target === current) return;
    setPosition(target);
    onIndexChange?.(target);
  }
  function close() {
    setClosing(true);
  }
  useDialog(present, root, id, close, true, { initialFocus: root, returnFocus: false });
  const layer = useOverlayLayer(present, visible);
  useEffect(() => {
    if (present) {
      reportedHidden.current = false;
      return;
    }
    if (reportedHidden.current) return;
    reportedHidden.current = true;
    onHidden?.();
    if (closing && open) onClose();
  }, [present, closing, open, onClose, onHidden]);
  useEffect(() => {
    if (open) setClosing(false);
  }, [open]);
  useLayoutEffect(() => {
    if (open) setPosition(index);
  }, [open, index]);

  if (!present || !item) return null;
  return (
    <div
      ref={root}
      role="dialog"
      aria-modal="true"
      aria-label={t('image.imagePreview')}
      aria-describedby={gallery ? `${id}-position` : undefined}
      tabIndex={-1}
      className="leaf-image-viewer"
      style={layer.maskStyle}
      data-state={visible ? 'open' : 'closing'}
      data-motion={motion ? 'on' : 'off'}
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
      onKeyDown={(event) => {
        if (!gallery || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return;
        event.preventDefault();
        const forwardKey = rtl ? 'ArrowLeft' : 'ArrowRight';
        select(event.key === forwardKey ? next : previous);
      }}
    >
      <div ref={panel} className="leaf-image-viewer__panel">
        <div className="leaf-image-viewer__header">
          <span
            className="leaf-image-viewer__title"
            aria-live="polite"
            title={item.alt || item.downloadName}
          >
            {item.alt || item.downloadName || t('image.image')}
          </span>
          {gallery && (
            <span className="leaf-image-viewer__count" id={`${id}-position`}>
              {format('image.position', { index: current + 1, total: items.length })}
            </span>
          )}
          {downloadable && item.download !== false && <ImageDownload key={imageKey} item={item} />}
          <button
            type="button"
            className="leaf-image-viewer__action leaf-image-viewer__close"
            aria-label={t('image.closePreview')}
            title={t('image.closePreview')}
            onClick={close}
          >
            <X aria-hidden="true" />
          </button>
        </div>
        <div
          className="leaf-image-viewer__stage"
          onPointerDown={(event) => {
            if (!gallery || event.pointerType !== 'touch' || !event.isPrimary) {
              swipe.current = null;
              return;
            }
            swipe.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
          }}
          onPointerCancel={() => {
            swipe.current = null;
          }}
          onPointerUp={(event) => {
            const start = swipe.current;
            swipe.current = null;
            if (!start || start.id !== event.pointerId) return;
            const dx = event.clientX - start.x;
            const dy = event.clientY - start.y;
            if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
              const forward = rtl ? dx > 0 : dx < 0;
              select(forward ? next : previous);
            }
          }}
        >
          <Picture
            panel={panel}
            motion={motion}
            item={item}
            previous={visible ? items[previous]?.src : undefined}
            next={visible ? items[next]?.src : undefined}
          />
        </div>
        {gallery && (
          <div className="leaf-image-viewer__footer">
            <button
              type="button"
              className="leaf-image-viewer__action leaf-image-viewer__navigation--previous"
              aria-label={t('image.previousImage')}
              title={t('image.previousImage')}
              onClick={() => select(previous)}
            >
              <ChevronLeft aria-hidden="true" />
            </button>
            {thumbnails && <Thumbnails items={items} current={current} select={select} />}
            <button
              type="button"
              className="leaf-image-viewer__action leaf-image-viewer__navigation--next"
              aria-label={t('image.nextImage')}
              title={t('image.nextImage')}
              onClick={() => select(next)}
            >
              <ChevronRight aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
