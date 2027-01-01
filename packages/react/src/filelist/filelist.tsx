import {
  ChartPie,
  Check,
  CircleAlert,
  Clock3,
  CodeXml,
  Download,
  Eye,
  File,
  ImageIcon,
  type LucideIcon,
  Music2,
  Package,
  Paperclip,
  Play,
  Table2,
  TextAlignStart,
  Trash2,
  Type,
} from 'lucide-react';
import { type HTMLAttributes, type ReactNode, useEffect, useId, useRef, useState } from 'react';
import { ButtonControl } from '../button/button';
import { useComponentProps } from '../config-provider/component-defaults';
import { ImagePreviewControl as ImagePreview } from '../image/image';
import { ModalBase } from '../modal/base';
import { classes } from '../shared/classes';
import { useListMotion } from '../shared/motion';
import { usePresence } from '../shared/presence';
import { useFormattedText } from '../shared/use-formatted-text';
import { useText } from '../shared/use-text';
import {
  type FileFormat,
  type FileKind,
  fileExtension,
  fileFormat,
  fileKind,
  fileName,
  formatFileSize,
  safeFileUrl,
  uploadPercent,
} from './model';
import { UploadParticles } from './upload-particles';

export interface FileItem {
  uid?: string;
  url?: string;
  name?: string;
  size?: number;
  type?: string;
  status?: 'ready' | 'uploading' | 'done' | 'error' | 'cancelled';
  percent?: number;
  error?: string;
  originFile?: globalThis.File;
}
export interface FileListProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onError'> {
  items: readonly FileItem[];
  downloadable?: boolean;
  previewable?: boolean;
  removable?: boolean;
  onPreview?: (file: FileItem) => void;
  onDownload?: (file: FileItem) => void;
  onRemove?: (file: FileItem) => void | boolean | Promise<void> | Promise<boolean>;
  renderActions?: (file: FileItem, actions: ReactNode) => ReactNode;
  emptyContent?: ReactNode;
  disabled?: boolean;
  listType?: 'text' | 'picture' | 'picture-card';
}

const fileMarks: Record<FileFormat, LucideIcon | 'PDF' | null> = {
  pdf: 'PDF',
  document: TextAlignStart,
  sheet: Table2,
  presentation: ChartPie,
  text: Type,
  image: ImageIcon,
  video: Play,
  audio: Music2,
  archive: Package,
  code: CodeXml,
  file: null,
};

function FileVisual({
  file,
  kind,
  listType,
  fallbackLabel,
  previewId,
}: {
  file: FileItem;
  kind: FileKind;
  listType: FileListProps['listType'];
  fallbackLabel: string;
  previewId?: string;
}) {
  const format = fileFormat(file);
  const Mark = fileMarks[format];
  const url = safeFileUrl(file.url);
  const [failed, setFailed] = useState(false);
  const thumbnail = Boolean(listType !== 'text' && kind === 'image' && url && !failed);
  const extension = fileExtension(file);
  // A label extends the same preview button to the image without a second tab stop.
  const Visual = thumbnail && previewId ? 'label' : 'span';
  return (
    <Visual
      htmlFor={thumbnail ? previewId : undefined}
      className="leaf-file-list__icon"
      data-kind={kind}
      data-extension={extension || undefined}
      data-thumbnail={thumbnail || undefined}
      aria-hidden="true"
    >
      {!thumbnail && (
        <span className="leaf-file-list__glyph">
          <File size="1em" strokeWidth={1.4} />
          {Mark && (
            <span className="leaf-file-list__mark" data-format={format}>
              {Mark === 'PDF' ? <b>PDF</b> : <Mark size="0.46em" strokeWidth={2.5} />}
            </span>
          )}
        </span>
      )}
      {listType === 'picture-card' && !thumbnail && (
        <span className="leaf-file-list__extension">
          {(extension || fallbackLabel).toUpperCase()}
        </span>
      )}
      {thumbnail && (
        <img src={url} alt="" loading="lazy" decoding="async" onError={() => setFailed(true)} />
      )}
    </Visual>
  );
}

interface FileRowProps
  extends Pick<
    FileListProps,
    'downloadable' | 'previewable' | 'removable' | 'onDownload' | 'onRemove' | 'renderActions'
  > {
  file: FileItem;
  motionKey: string;
  disabled: boolean;
  listType: FileListProps['listType'];
  onPreview: (file: FileItem) => void;
}
function FileRow({
  file,
  motionKey,
  disabled,
  listType,
  downloadable,
  previewable,
  removable,
  onDownload,
  onRemove,
  onPreview,
  renderActions,
}: FileRowProps) {
  const t = useText();
  const format = useFormattedText();
  const [removing, setRemoving] = useState(false);
  const [removeError, setRemoveError] = useState('');
  const pending = useRef(false);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  const name = fileName(file);
  const kind = fileKind(file);
  const url = safeFileUrl(file.url);
  const extension = fileExtension(file).toUpperCase();
  const size = file.size ?? file.originFile?.size;
  const formattedSize = size === undefined ? '' : formatFileSize(size);
  const percent = uploadPercent(file.percent);
  const uploading = file.status === 'uploading';
  const progressRef = useRef<HTMLDivElement>(null);
  const present = usePresence(uploading, progressRef);
  const showProgress = present && (uploading || file.status === 'done' || file.status === 'error');
  const [animatedPercent, setAnimatedPercent] = useState<number>();
  const lastPercent = useRef(percent);
  useEffect(() => {
    if (uploading) lastPercent.current = percent;
  }, [uploading, percent]);
  const progressPercent = uploading ? percent : file.status === 'done' ? 100 : lastPercent.current;
  const displayPercent = uploading
    ? Math.min(animatedPercent ?? percent, percent)
    : progressPercent;
  const previewId = useId();
  const canPreview = Boolean(previewable && url && ['image', 'video', 'audio'].includes(kind));
  const canDownload = Boolean(downloadable && url);
  const canRemove = Boolean(removable && onRemove);
  const inlineDownload = Boolean(url && /^(?:data|blob):/i.test(url));
  const status = uploading ? (
    <bdi>{`${t('fileList.uploading')} ${Math.round(displayPercent)}%`}</bdi>
  ) : file.status === 'done' ? (
    <>
      <Check size={12} strokeWidth={2.1} aria-hidden="true" />
      {t('fileList.uploadComplete')}
    </>
  ) : file.status === 'error' ? (
    <>
      <CircleAlert size={12} strokeWidth={2} aria-hidden="true" />
      {t('fileList.uploadFailed')}
      {file.error && (
        <bdi className="leaf-file-list__reason" title={file.error}>
          {file.error}
        </bdi>
      )}
    </>
  ) : file.status === 'cancelled' ? (
    t('fileList.cancelled')
  ) : file.status === 'ready' ? (
    <>
      <Clock3 size={12} strokeWidth={1.85} aria-hidden="true" />
      {t('fileList.ready')}
    </>
  ) : null;
  const actions = (
    <>
      {canPreview && (
        <ButtonControl
          className="leaf-file-list__action"
          variant="text"
          size="icon-sm"
          disabled={disabled}
          id={previewId}
          aria-label={format('fileList.preview', { name })}
          title={t('common.preview')}
          onClick={(event) => {
            event.currentTarget.focus({ preventScroll: true });
            onPreview(file);
          }}
        >
          <Eye strokeWidth={1.75} aria-hidden="true" />
        </ButtonControl>
      )}
      {canDownload &&
        url &&
        (onDownload ? (
          <ButtonControl
            className="leaf-file-list__action"
            variant="text"
            size="icon-sm"
            disabled={disabled}
            aria-label={format('fileList.download', { name })}
            title={t('common.download')}
            onClick={() => onDownload(file)}
          >
            <Download strokeWidth={1.75} aria-hidden="true" />
          </ButtonControl>
        ) : (
          <a
            className="leaf-file-list__action"
            href={disabled ? undefined : url}
            download={name}
            target={inlineDownload ? undefined : '_blank'}
            rel={inlineDownload ? undefined : 'noopener noreferrer'}
            aria-label={format('fileList.download', { name })}
            title={t('common.download')}
            aria-disabled={disabled || undefined}
            role={disabled ? 'link' : undefined}
            tabIndex={disabled ? -1 : undefined}
          >
            <Download size={16} strokeWidth={1.75} aria-hidden="true" />
          </a>
        ))}
      {canRemove && onRemove && (
        <ButtonControl
          className="leaf-file-list__action leaf-file-list__remove"
          variant="text"
          size="icon-sm"
          disabled={disabled}
          loading={removing}
          aria-label={format('fileList.remove', { name })}
          title={t('common.remove')}
          onClick={async () => {
            if (pending.current) return;
            pending.current = true;
            setRemoving(true);
            setRemoveError('');
            try {
              await onRemove(file);
            } catch (reason) {
              if (mounted.current)
                setRemoveError(reason instanceof Error ? reason.message : String(reason));
            } finally {
              pending.current = false;
              if (mounted.current) setRemoving(false);
            }
          }}
        >
          <Trash2 strokeWidth={1.75} aria-hidden="true" />
        </ButtonControl>
      )}
    </>
  );
  const hasBuiltInActions = canPreview || canDownload || canRemove;
  const renderedActions = renderActions
    ? renderActions(file, actions)
    : hasBuiltInActions
      ? actions
      : null;
  const showActions =
    renderedActions !== null && renderedActions !== false && renderedActions !== undefined;
  const hasError = Boolean(removeError || file.status === 'error');
  const meta = (
    <div className="leaf-file-list__meta">
      <span className="leaf-file-list__type">
        <bdi>{extension || t('fileList.fileType')}</bdi>
      </span>
      {formattedSize && (
        <span className="leaf-file-list__size">
          <bdi>{formattedSize}</bdi>
        </span>
      )}
      {status && (
        <span className="leaf-file-list__status" data-status={file.status}>
          {status}
        </span>
      )}
    </div>
  );
  const progress = showProgress && (
    <div
      ref={progressRef}
      className="leaf-file-list__progress"
      {...(uploading
        ? {
            role: 'progressbar',
            'aria-label': format('fileList.uploadProgress', { name }),
            'aria-valuemin': 0,
            'aria-valuemax': 100,
            'aria-valuenow': Math.round(percent),
          }
        : { 'aria-hidden': true })}
    >
      <UploadParticles
        percent={progressPercent}
        exiting={!uploading}
        onDisplayChange={setAnimatedPercent}
      />
      <span
        className="leaf-file-list__fill"
        style={{ width: `${displayPercent}%` }}
        aria-hidden="true"
      />
    </div>
  );
  const errorNode = removeError ? (
    <p className="leaf-file-list__error" role="alert">
      <bdi>{removeError}</bdi>
    </p>
  ) : null;
  return (
    <li
      className="leaf-file-list__item"
      data-kind={kind}
      data-status={file.status}
      data-error={hasError || undefined}
      data-progress={showProgress || undefined}
      data-motion-key={motionKey}
      aria-busy={uploading || removing || undefined}
    >
      <FileVisual
        key={url}
        file={file}
        kind={kind}
        listType={listType}
        fallbackLabel={t('fileList.fileType')}
        previewId={canPreview && !disabled && showActions ? previewId : undefined}
      />
      {listType === 'picture-card' ? (
        <div className="leaf-file-list__details">
          <span className="leaf-file-list__name" title={name}>
            {name}
          </span>
          {progress}
          {errorNode}
          <div className="leaf-file-list__footer">
            {meta}
            {showActions && <div className="leaf-file-list__actions">{renderedActions}</div>}
          </div>
        </div>
      ) : (
        <>
          <div className="leaf-file-list__main">
            <div className="leaf-file-list__details">
              <span className="leaf-file-list__name" title={name}>
                {name}
              </span>
              {meta}
            </div>
            {showActions && <div className="leaf-file-list__actions">{renderedActions}</div>}
          </div>
          {progress}
          {errorNode}
        </>
      )}
    </li>
  );
}

export function FileListControl({
  items,
  downloadable = true,
  previewable = true,
  removable = false,
  onPreview,
  onDownload,
  onRemove,
  renderActions,
  emptyContent,
  disabled = false,
  listType = 'text',
  className,
  ...props
}: FileListProps) {
  const t = useText();
  const root = useRef<HTMLDivElement>(null);
  const occurrences = new Map<string, number>();
  const keys = items.map((file) => {
    const identity = file.uid ?? file.url ?? fileName(file);
    const occurrence = occurrences.get(identity) ?? 0;
    occurrences.set(identity, occurrence + 1);
    return JSON.stringify([identity, occurrence]);
  });
  useListMotion(root, JSON.stringify(keys), '.leaf-file-list__item[data-motion-key]', listType);
  const [previewKey, setPreviewKey] = useState<string | null>(null);
  const selected = previewKey === null ? undefined : items[keys.indexOf(previewKey)];
  const kind = selected ? fileKind(selected) : undefined;
  const previewUrl = safeFileUrl(selected?.url);
  useEffect(() => {
    if (!previewUrl) setPreviewKey(null);
  }, [previewUrl]);
  const images =
    kind === 'image'
      ? items.flatMap((file, position) => {
          const src = safeFileUrl(file.url);
          if (!src || fileKind(file) !== 'image') return [];
          const name = fileName(file);
          return [{ key: keys[position], src, alt: name, downloadName: name }];
        })
      : [];
  const index = images.findIndex((image) => image.key === previewKey);
  return (
    <div
      {...props}
      ref={root}
      className={classes('leaf-file-list', `leaf-file-list--${listType}`, className)}
      data-disabled={disabled || undefined}
    >
      {items.length ? (
        <ul className="leaf-file-list__items">
          {items.map((file, position) => (
            <FileRow
              key={keys[position]}
              motionKey={keys[position] ?? String(position)}
              file={file}
              listType={listType}
              disabled={disabled}
              downloadable={downloadable}
              previewable={previewable}
              removable={removable}
              onDownload={onDownload}
              onRemove={onRemove}
              renderActions={renderActions}
              onPreview={onPreview ?? (() => setPreviewKey(keys[position] ?? null))}
            />
          ))}
        </ul>
      ) : (
        <div className="leaf-file-list__empty">
          {emptyContent ?? (
            <>
              <span className="leaf-file-list__empty-icon" aria-hidden="true">
                <Paperclip size={16} strokeWidth={1.75} />
              </span>
              <span>{t('fileList.noFiles')}</span>
            </>
          )}
        </div>
      )}
      <ImagePreview
        items={images}
        open={index >= 0}
        index={Math.max(0, index)}
        onIndexChange={(next) => setPreviewKey(images[next]?.key ?? null)}
        onClose={() => setPreviewKey(null)}
        downloadable={downloadable && !disabled}
      />
      <ModalBase
        open={Boolean(previewUrl && (kind === 'video' || kind === 'audio'))}
        title={selected ? fileName(selected) : ''}
        footer={null}
        width={kind === 'audio' ? 520 : 800}
        onClose={() => setPreviewKey(null)}
        className="leaf-file-list__media-modal"
      >
        {previewUrl && kind === 'video' && (
          <video
            key={previewUrl}
            controls
            preload="metadata"
            src={previewUrl}
            aria-label={selected ? fileName(selected) : ''}
          >
            <track kind="captions" />
          </video>
        )}
        {previewUrl && kind === 'audio' && (
          <audio
            key={previewUrl}
            controls
            preload="metadata"
            src={previewUrl}
            aria-label={selected ? fileName(selected) : ''}
          >
            <track kind="captions" />
          </audio>
        )}
      </ModalBase>
    </div>
  );
}

export function FileList(rawProps: FileListProps) {
  const props = useComponentProps('FileList', rawProps);
  return <FileListControl {...props} />;
}
