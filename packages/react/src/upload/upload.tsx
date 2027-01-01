import { CloudUpload, LoaderCircle, Plus, RotateCw, Upload as UploadIcon, X } from 'lucide-react';
import {
  forwardRef,
  type HTMLAttributes,
  type ReactNode,
  type RefObject,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { ButtonControl } from '../button/button';
import { useComponentProps } from '../config-provider/component-defaults';
import type { FileItem } from '../filelist';
import { FileListControl as FileList } from '../filelist/filelist';
import { fileName, safeFileUrl, uploadPercent } from '../filelist/model';
import { UploadParticles } from '../filelist/upload-particles';
import { FieldScope, useFormField } from '../form/form';
import { classes } from '../shared/classes';
import { FormValue } from '../shared/field';
import { useNaturalHeightTransition, usePresence } from '../shared/presence';
import type { FieldVariant } from '../shared/types';
import { useFormattedText } from '../shared/use-formatted-text';
import { useText } from '../shared/use-text';
import { acceptsFile, type UploadRequest, type UploadResult, uploadRequest } from './request';

export interface UploadFile extends FileItem {
  uid: string;
  response?: unknown;
}
export interface UploadChangeInfo {
  file?: UploadFile;
  reason: 'add' | 'progress' | 'success' | 'error' | 'remove' | 'cancel';
}
export interface UploadRejection {
  file: File;
  reason: 'type' | 'size' | 'count' | 'validation';
  message: string;
}
export interface UploadProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  fileList?: readonly UploadFile[];
  defaultFileList?: readonly UploadFile[];
  onChange?: (files: UploadFile[], info: UploadChangeInfo) => void;
  accept?: string;
  multiple?: boolean;
  disabled?: boolean;
  variant?: FieldVariant;
  drag?: boolean;
  maxCount?: number;
  maxSize?: number;
  beforeUpload?: (file: File) => boolean | File | Promise<boolean | File>;
  onReject?: (rejections: readonly UploadRejection[]) => void;
  action?: string | ((file: File) => string | Promise<string>);
  method?: 'POST' | 'PUT';
  headers?: Readonly<Record<string, string>>;
  data?: Readonly<Record<string, string | Blob>>;
  withCredentials?: boolean;
  fieldName?: string;
  // biome-ignore lint/suspicious/noConfusingVoidType: Custom transports may finish via callbacks without returning a result.
  customRequest?: (request: UploadRequest) => Promise<UploadResult | void>;
  onRemove?: (file: UploadFile) => boolean | void | Promise<boolean> | Promise<void>;
  showFileList?: boolean;
  hint?: ReactNode;
  children?: ReactNode;
  name?: string;
  form?: string;
  required?: boolean;
  autoUpload?: boolean;
  concurrency?: number;
  directory?: boolean;
  listType?: 'text' | 'picture';
}
export interface AvatarUploadProps
  extends Omit<
    UploadProps,
    | 'multiple'
    | 'maxCount'
    | 'drag'
    | 'directory'
    | 'showFileList'
    | 'listType'
    | 'autoUpload'
    | 'concurrency'
    | 'onRemove'
  > {
  reuploadText?: string;
}
export interface UploadHandle {
  upload: (uid?: string) => void;
  abort: (uid?: string) => void;
  focus: () => void;
}
export const Upload = forwardRef<UploadHandle, UploadProps>(function Upload(
  rawProps: UploadProps,
  ref,
) {
  return <UploadControl {...useComponentProps('Upload', rawProps)} ref={ref} />;
});

export const AvatarUpload = forwardRef<UploadHandle, AvatarUploadProps>(
  function AvatarUpload(rawProps, ref) {
    const { accept = 'image/*', ...props } = useComponentProps('AvatarUpload', rawProps);
    return (
      <UploadControl
        {...props}
        ref={ref}
        accept={accept}
        avatar
        multiple={false}
        drag={false}
        directory={false}
        showFileList={false}
        autoUpload
        concurrency={1}
      />
    );
  },
);

function AvatarProgress({
  file,
  image,
}: {
  file: UploadFile;
  image: RefObject<HTMLImageElement | null>;
}) {
  const t = useText();
  const format = useFormattedText();
  const layer = useRef<HTMLSpanElement>(null);
  const [animatedPercent, setAnimatedPercent] = useState<number>();
  const uploading = file.status === 'uploading';
  const present = usePresence(uploading, layer);
  if (!present) return null;
  const percent = uploading ? uploadPercent(file.percent) : 100;
  const shown = Math.min(animatedPercent ?? percent, percent);
  return (
    <span
      ref={layer}
      className="leaf-upload__avatar-progress"
      {...(uploading
        ? {
            role: 'progressbar',
            'aria-label': format('fileList.uploadProgress', { name: fileName(file) }),
            'aria-valuemin': 0,
            'aria-valuemax': 100,
            'aria-valuenow': Math.round(percent),
          }
        : { 'aria-hidden': true })}
    >
      <UploadParticles
        avatarImage={image}
        percent={percent}
        exiting={!uploading}
        onDisplayChange={setAnimatedPercent}
      />
      <span className="leaf-upload__avatar-cover" style={{ height: `${100 - shown}%` }} />
      <span className="leaf-upload__avatar-overlay">
        <bdi>{Math.round(shown)}%</bdi>
        {uploading || shown < 100 ? t('fileList.uploading') : t('fileList.uploadComplete')}
      </span>
    </span>
  );
}

interface UploadControlProps extends UploadProps {
  avatar?: boolean;
  reuploadText?: string;
}
const UploadControl = forwardRef<UploadHandle, UploadControlProps>(function UploadControl(
  rawProps: UploadControlProps,
  ref,
) {
  const {
    fileList,
    defaultFileList = [],
    onChange,
    accept,
    multiple = false,
    disabled: disabledProp,
    variant,
    drag = false,
    maxCount,
    maxSize,
    beforeUpload,
    onReject,
    action,
    method = 'POST',
    headers,
    data,
    withCredentials = false,
    fieldName = 'file',
    customRequest,
    onRemove,
    showFileList = true,
    hint,
    children,
    name,
    form,
    required,
    autoUpload = true,
    concurrency = 3,
    directory,
    listType = 'text',
    avatar = false,
    reuploadText,
    id: idProp,
    className,
    onDragEnter,
    onDragLeave,
    onDragOver,
    onDrop,
    ...props
  } = rawProps;
  const field = useFormField();
  const disabled = disabledProp || field?.disabled;
  const t = useText();
  const format = useFormattedText();
  const id = useId();
  const count = useRef(0);
  const input = useRef<HTMLInputElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const avatarImage = useRef<HTMLImageElement>(null);
  const waiting = useRef(new Set<string>());
  const generation = useRef(0);
  const [internal, setInternal] = useState<readonly UploadFile[]>(defaultFileList);
  const [dragging, setDragging] = useState(false);
  const [validating, setValidating] = useState(false);
  const [errors, setErrors] = useState<readonly UploadRejection[]>([]);
  const current = fileList ?? internal;
  const listFrame = useRef<HTMLDivElement>(null);
  const listContent = useRef<HTMLDivElement>(null);
  useNaturalHeightTransition(listFrame, listContent, !avatar, true);
  const avatarFile = current.at(-1);
  const avatarUploading = avatar && avatarFile?.status === 'uploading';
  const avatarBusy = avatar && (validating || avatarUploading);
  const avatarUrl =
    avatarFile && (!avatarFile.status || avatarFile.status === 'done' || avatarUploading)
      ? safeFileUrl(avatarFile.url)
      : undefined;
  const [failedAvatarUrl, setFailedAvatarUrl] = useState<string>();
  if (failedAvatarUrl && failedAvatarUrl !== avatarUrl) setFailedAvatarUrl(undefined);
  const avatarPreview = avatarUrl && avatarUrl !== failedAvatarUrl ? avatarUrl : undefined;
  const avatarLabel = avatarPreview
    ? (reuploadText ?? t('upload.reuploadAvatar'))
    : t('upload.uploadAvatar');
  // biome-ignore lint/correctness/useExhaustiveDependencies: The form prop can reassign the input to another native form.
  useEffect(() => {
    const owner = input.current?.form;
    const reset = (event: Event) =>
      queueMicrotask(() => {
        if (event.defaultPrevented) return;
        generation.current++;
        serial.current = Promise.resolve();
        for (const job of jobs.current.values()) job.abort();
        jobs.current.clear();
        waiting.current.clear();
        if (fileList === undefined) {
          setInternal(defaultFileList);
          latest.current.current = defaultFileList;
        }
        setErrors([]);
        setValidating(false);
      });
    const serialize = (event: FormDataEvent) => {
      if (!name || disabled) return;
      for (const file of latest.current.current) {
        if (file.originFile) event.formData.append(name, file.originFile, file.name);
        else if (file.url) event.formData.append(name, file.url);
      }
    };
    owner?.addEventListener('reset', reset);
    owner?.addEventListener('formdata', serialize);
    return () => {
      owner?.removeEventListener('reset', reset);
      owner?.removeEventListener('formdata', serialize);
    };
  }, [fileList, defaultFileList, form, name, disabled]);
  const settings = {
    disabled,
    concurrency: Math.max(1, Math.floor(concurrency) || 1),
    current,
    fileList,
    onChange,
    action,
    customRequest,
    method,
    headers,
    data,
    withCredentials,
    fieldName,
  };
  const latest = useRef(settings);
  latest.current = settings;
  const jobs = useRef(new Map<string, AbortController>());
  const urls = useRef(new Map<string, string>());
  const mounted = useRef(true);
  const serial = useRef(Promise.resolve());
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      waiting.current.clear();
      for (const job of jobs.current.values()) job.abort();
      jobs.current.clear();
      for (const url of urls.current.values()) URL.revokeObjectURL(url);
      urls.current.clear();
    };
  }, []);
  useEffect(() => {
    const present = new Set(current.map((file) => file.uid));
    for (const uid of waiting.current) if (!present.has(uid)) waiting.current.delete(uid);
    for (const [uid, job] of jobs.current)
      if (!present.has(uid)) {
        job.abort();
        jobs.current.delete(uid);
      }
    for (const [uid, url] of urls.current)
      if (!present.has(uid)) {
        URL.revokeObjectURL(url);
        urls.current.delete(uid);
      }
  }, [current]);
  const commit = (next: UploadFile[], info: UploadChangeInfo) => {
    if (!mounted.current) return;
    latest.current.current = next;
    if (latest.current.fileList === undefined) setInternal(next);
    latest.current.onChange?.(next, info);
  };
  const update = (uid: string, values: Partial<UploadFile>, reason: UploadChangeInfo['reason']) => {
    const file = latest.current.current.find((file) => file.uid === uid);
    if (!file) return;
    const next = { ...file, ...values };
    commit(
      latest.current.current.map((file) => (file.uid === uid ? next : file)),
      { file: next, reason },
    );
  };
  function drainQueue() {
    const config = latest.current;
    if (!mounted.current || config.disabled) return;
    for (const uid of waiting.current) {
      if (jobs.current.size >= config.concurrency) break;
      waiting.current.delete(uid);
      const file = config.current.find((item) => item.uid === uid);
      if (file && !jobs.current.has(uid)) void start(file);
    }
  }
  // Controlled removals, re-enabling and concurrency changes can all free a slot.
  useEffect(() => {
    if (waiting.current.size) drainQueue();
  });
  const enqueue = (uid: string) => {
    if (latest.current.disabled || jobs.current.has(uid)) return;
    waiting.current.add(uid);
    drainQueue();
  };
  const start = async (file: UploadFile) => {
    const config = latest.current;
    if (!file.originFile || (!config.action && !config.customRequest)) return;
    const request = new AbortController();
    jobs.current.set(file.uid, request);
    update(file.uid, { status: 'uploading', percent: 0, error: undefined }, 'progress');
    const progress = (percent: number) => {
      if (
        !request.signal.aborted &&
        jobs.current.get(file.uid) === request &&
        Number.isFinite(percent)
      )
        update(file.uid, { percent: Math.max(0, Math.min(99, percent)) }, 'progress');
    };
    try {
      let result: UploadResult | undefined;
      if (config.customRequest)
        result =
          (await config.customRequest({
            file: file.originFile,
            signal: request.signal,
            onProgress: progress,
          })) || undefined;
      else {
        const address =
          typeof config.action === 'function'
            ? await config.action(file.originFile)
            : config.action;
        if (request.signal.aborted) return;
        if (!address) throw new Error(t('upload.uploadUrlCannotBeEmpty'));
        result = await uploadRequest({
          file: file.originFile,
          signal: request.signal,
          onProgress: progress,
          action: address,
          method: config.method,
          headers: config.headers,
          data: config.data,
          withCredentials: config.withCredentials,
          fieldName: config.fieldName,
        });
      }
      if (!request.signal.aborted && jobs.current.get(file.uid) === request)
        update(
          file.uid,
          {
            status: 'done',
            percent: 100,
            response: result?.response,
            ...(result?.url ? { url: result.url } : {}),
            ...(result?.name ? { name: result.name } : {}),
          },
          'success',
        );
    } catch (reason) {
      if (!request.signal.aborted && jobs.current.get(file.uid) === request)
        update(
          file.uid,
          {
            status: 'error',
            error: reason instanceof Error ? reason.message : t('upload.uploadFailed'),
          },
          'error',
        );
    } finally {
      if (jobs.current.get(file.uid) === request) {
        jobs.current.delete(file.uid);
        drainQueue();
      }
    }
  };
  const abort = (uid?: string) => {
    if (uid === undefined) waiting.current.clear();
    else waiting.current.delete(uid);
    for (const file of latest.current.current) {
      if (uid !== undefined && file.uid !== uid) continue;
      const job = jobs.current.get(file.uid);
      if (!job && file.status !== 'uploading') continue;
      job?.abort();
      jobs.current.delete(file.uid);
      update(file.uid, { status: 'cancelled' }, 'cancel');
    }
    drainQueue();
  };
  useImperativeHandle(ref, () => ({
    upload: (uid) => {
      for (const file of latest.current.current)
        if (
          (uid === undefined || file.uid === uid) &&
          ['ready', 'error', 'cancelled'].includes(file.status ?? 'ready')
        )
          enqueue(file.uid);
    },
    abort,
    focus: () => trigger.current?.focus(),
  }));
  const addFiles = (files: readonly File[]) => {
    if (disabled || avatarBusy || !files.length) return;
    const batchGeneration = generation.current;
    serial.current = serial.current
      .then(async () => {
        if (!mounted.current || batchGeneration !== generation.current) return;
        setValidating(true);
        setErrors([]);
        const rejected: UploadRejection[] = [];
        const accepted: File[] = [];
        for (const original of files) {
          let file = original;
          const reject = (reason: UploadRejection['reason'], message: string) =>
            rejected.push({ file: original, reason, message });
          if (!multiple && accepted.length > 0) {
            reject('count', t('upload.chooseOneFileAtATime'));
            continue;
          }
          if (!acceptsFile(file, accept)) {
            reject('type', t('upload.fileTypeIsNotAccepted'));
            continue;
          }
          if (maxSize !== undefined && file.size > maxSize) {
            reject('size', t('upload.fileExceedsTheSizeLimit'));
            continue;
          }
          if (
            !avatar &&
            maxCount !== undefined &&
            latest.current.current.length + accepted.length >= maxCount
          ) {
            reject('count', t('upload.fileCountLimitReached'));
            continue;
          }
          try {
            const result = await beforeUpload?.(file);
            if (!mounted.current || batchGeneration !== generation.current) return;
            if (result === false) {
              reject('validation', t('upload.fileValidationFailed'));
              continue;
            }
            if (result instanceof File) file = result;
          } catch (reason) {
            if (!mounted.current || batchGeneration !== generation.current) return;
            reject(
              'validation',
              reason instanceof Error ? reason.message : t('upload.fileValidationFailed'),
            );
            continue;
          }
          accepted.push(file);
        }
        if (!mounted.current || batchGeneration !== generation.current) return;
        // Allocate preview URLs only once the entire batch is ready to commit.
        const entries = accepted.map((file): UploadFile => {
          const uid = `${id}-${++count.current}`;
          let url: string | undefined;
          if (/^(image|video|audio)\//.test(file.type)) {
            url = URL.createObjectURL(file);
            urls.current.set(uid, url);
          }
          return {
            uid,
            name: file.name,
            size: file.size,
            type: file.type,
            originFile: file,
            status: 'ready',
            url,
          };
        });
        if (entries.length) {
          if (avatar) {
            setFailedAvatarUrl(undefined);
            for (const job of jobs.current.values()) job.abort();
            jobs.current.clear();
            waiting.current.clear();
          }
          commit(avatar ? entries : [...latest.current.current, ...entries], {
            file: entries.at(-1),
            reason: 'add',
          });
          if (autoUpload) for (const file of entries) enqueue(file.uid);
        }
        setErrors(rejected);
        setValidating(false);
        if (rejected.length) onReject?.(rejected);
      })
      .catch((reason) => {
        if (mounted.current && batchGeneration === generation.current) {
          setValidating(false);
          setErrors([{ file: files[0] as File, reason: 'validation', message: String(reason) }]);
        }
      });
  };
  const remove = async (file: FileItem) => {
    if (disabled) return;
    const entry = latest.current.current.find((item) => item.uid === file.uid);
    if (!entry || (await onRemove?.(entry)) === false || !mounted.current) return;
    jobs.current.get(entry.uid)?.abort();
    jobs.current.delete(entry.uid);
    waiting.current.delete(entry.uid);
    const url = urls.current.get(entry.uid);
    if (url) {
      URL.revokeObjectURL(url);
      urls.current.delete(entry.uid);
    }
    commit(
      latest.current.current.filter((item) => item.uid !== entry.uid),
      { file: entry, reason: 'remove' },
    );
    drainQueue();
  };
  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: Drop handling augments the keyboard-accessible choose-file button inside this surface.
    <div
      {...props}
      className={classes(
        'leaf-upload',
        avatar && 'leaf-upload--avatar',
        drag && 'leaf-upload--drag',
        `leaf-upload--${listType}`,
        className,
      )}
      data-variant={variant}
      data-disabled={disabled || undefined}
      data-dragging={dragging || undefined}
      onDragEnter={(event) => {
        onDragEnter?.(event);
        if (!event.defaultPrevented && !disabled) {
          event.preventDefault();
          setDragging(true);
        }
      }}
      onDragOver={(event) => {
        onDragOver?.(event);
        if (!event.defaultPrevented && !disabled) {
          event.preventDefault();
          event.dataTransfer.dropEffect = 'copy';
        }
      }}
      onDragLeave={(event) => {
        onDragLeave?.(event);
        if (!event.currentTarget.contains(event.relatedTarget as Node)) setDragging(false);
      }}
      onDrop={(event) => {
        onDrop?.(event);
        setDragging(false);
        if (event.defaultPrevented) return;
        event.preventDefault();
        if (!disabled) addFiles([...event.dataTransfer.files]);
      }}
    >
      <input
        ref={input}
        form={form}
        {...(directory ? { webkitdirectory: '', directory: '' } : {})}
        hidden
        type="file"
        className="leaf-upload__input"
        accept={accept}
        multiple={multiple}
        disabled={disabled || avatarBusy}
        tabIndex={-1}
        aria-label={t('upload.chooseFiles')}
        onChange={(event) => {
          addFiles([...(event.target.files ?? [])]);
          event.target.value = '';
        }}
      />
      {avatar ? (
        <div className="leaf-upload__avatar-frame">
          <button
            ref={trigger}
            id={idProp ?? field?.id}
            type="button"
            className="leaf-upload__avatar"
            data-filled={(!!avatarPreview && !validating) || undefined}
            data-uploading={avatarUploading || undefined}
            disabled={disabled || avatarBusy}
            aria-busy={avatarBusy}
            aria-label={avatarBusy ? t('common.loading') : avatarLabel}
            onClick={() => input.current?.click()}
          >
            {avatarPreview && !validating ? (
              <>
                <img
                  key={avatarPreview}
                  ref={avatarImage}
                  src={avatarPreview}
                  alt=""
                  onError={() => setFailedAvatarUrl(avatarPreview)}
                />
                <span className="leaf-upload__avatar-overlay">{avatarLabel}</span>
              </>
            ) : avatarUploading ? null : (
              <>
                {validating ? (
                  <LoaderCircle
                    className="leaf-upload__avatar-spinner"
                    size={20}
                    aria-hidden="true"
                  />
                ) : (
                  <Plus size={20} aria-hidden="true" />
                )}
                <span>{children ?? t('upload.uploadAvatar')}</span>
              </>
            )}
          </button>
          {!validating && avatarFile && (avatarUploading || avatarFile.status === 'done') && (
            <AvatarProgress key={avatarFile.uid} file={avatarFile} image={avatarImage} />
          )}
        </div>
      ) : drag ? (
        <button
          ref={trigger}
          id={idProp ?? field?.id}
          type="button"
          className="leaf-upload__dropzone"
          disabled={disabled || validating}
          onClick={() => input.current?.click()}
        >
          <span className="leaf-upload__symbol">
            <CloudUpload size={28} aria-hidden="true" />
          </span>
          <span className="leaf-upload__title">{children ?? t('upload.dropHint')}</span>
          <span className="leaf-upload__hint">{hint ?? t('upload.dropDescription')}</span>
        </button>
      ) : (
        <div className="leaf-upload__trigger">
          <ButtonControl
            ref={trigger}
            id={idProp ?? field?.id}
            variant="outline"
            disabled={disabled}
            loading={validating}
            onClick={() => input.current?.click()}
          >
            <UploadIcon aria-hidden="true" />
            {children ?? t('upload.chooseFiles')}
          </ButtonControl>
          {hint && <span className="leaf-upload__hint">{hint}</span>}
        </div>
      )}
      <FormValue
        value={current.length ? 'selected' : ''}
        required={required ?? field?.required}
        form={form}
        disabled={disabled}
        triggerRef={trigger}
      />
      {avatar && hint && <div className="leaf-upload__hint">{hint}</div>}
      {avatar && avatarFile?.status === 'error' && (
        <div className="leaf-upload__errors" role="alert">
          {avatarFile.error ?? t('upload.uploadFailed')}
        </div>
      )}
      {errors.length > 0 && (
        <ul className="leaf-upload__errors" role="alert">
          {errors.map((error) => (
            <li key={`${error.file.name}-${error.file.lastModified}-${error.reason}`}>
              {error.file.name}: {error.message}
            </li>
          ))}
        </ul>
      )}
      {!avatar && (
        <div ref={listFrame}>
          <div ref={listContent} className="leaf-upload__list">
            {showFileList && current.length > 0 && (
              <FieldScope>
                <FileList
                  items={current}
                  listType={listType}
                  disabled={disabled}
                  removable
                  onRemove={remove}
                  renderActions={(file, actions) => (
                    <>
                      {file.status === 'uploading' && (
                        <ButtonControl
                          variant="text"
                          size="icon-sm"
                          disabled={disabled}
                          aria-label={format('upload.cancelUpload', { name: fileName(file) })}
                          onClick={() => {
                            if (!file.uid) return;
                            abort(file.uid);
                          }}
                        >
                          <X aria-hidden="true" />
                        </ButtonControl>
                      )}
                      {['error', 'cancelled', 'ready'].includes(file.status ?? '') &&
                        (action || customRequest) &&
                        file.originFile && (
                          <ButtonControl
                            variant="text"
                            size="icon-sm"
                            disabled={disabled}
                            aria-label={format('upload.retryUpload', { name: fileName(file) })}
                            onClick={() => file.uid && enqueue(file.uid)}
                          >
                            <RotateCw aria-hidden="true" />
                          </ButtonControl>
                        )}
                      {actions}
                    </>
                  )}
                />
              </FieldScope>
            )}
          </div>
        </div>
      )}
    </div>
  );
});
