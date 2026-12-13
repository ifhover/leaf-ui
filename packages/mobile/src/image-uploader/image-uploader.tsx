import { AlertCircle, Loader2, Plus } from 'lucide-react';
import {
  type ChangeEvent,
  type CSSProperties,
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import { ActionSheet, type ActionSheetAction } from '../action-sheet';
import { useFormItemContext } from '../form/form-context';
import type { ImageUploaderProps, ImageUploaderRef, ImageUploadItem } from './image-uploader-types';

let imageSequence = 0;

function nextItemKey(): string {
  imageSequence += 1;
  return `leaf-m-img-${imageSequence}`;
}

function getItemIdentity(item: ImageUploadItem): string {
  return item.key ?? item.url;
}

const IMAGE_EXTENSION_PATTERN = /\.(?:png|jpe?g|gif|webp|avif|svg|bmp|ico|heic|heif)$/i;

function matchesAccept(file: File, accept: string): boolean {
  const trimmed = accept.trim();
  if (!trimmed || trimmed === '*' || trimmed === '*/*') return true;
  const tokens = trimmed
    .split(',')
    .map((part) => part.trim().toLowerCase())
    .filter(Boolean);
  if (tokens.length === 0) return true;

  const fileType = file.type.toLowerCase();
  const fileName = file.name.toLowerCase();

  return tokens.some((token) => {
    if (token === '*' || token === '*/*') return true;
    if (token.startsWith('.')) {
      return fileName.endsWith(token);
    }
    if (token.endsWith('/*')) {
      const prefix = token.slice(0, -1);
      if (fileType) {
        return fileType.startsWith(prefix);
      }
      if (prefix === 'image/') {
        return IMAGE_EXTENSION_PATTERN.test(fileName);
      }
      return false;
    }
    return fileType === token;
  });
}

/**
 * 移动端图片上传宫格组件。
 * 支持多图选择与并发上传；点击已上传图片默认弹出 ActionSheet 提供更换图片或删除操作；
 * 也可置入可点击 FormItem 内通过 ref.current?.trigger() 实现整行点击。
 */
export const ImageUploader = forwardRef<ImageUploaderRef, ImageUploaderProps>(
  function ImageUploader(
    {
      value,
      defaultValue = [],
      onChange,
      upload,
      beforeUpload,
      maxCount = 9,
      maxSize,
      onReject,
      onUploadError,
      multiple,
      accept = 'image/*',
      columns = 3,
      itemSize,
      shape = 'rounded',
      radius,
      interactive,
      disabled = false,
      deletable = true,
      replaceable = true,
      actionSheetTitle,
      replaceText = '更换图片',
      deleteText = '删除图片',
      cancelText = '取消',
      uploadText,
      hint,
      onItemClick,
      maskBlur = 'gradient',
      getContainer,
      className,
      style,
    },
    ref,
  ) {
    const formItemContext = useFormItemContext();
    const [internalItems, setInternalItems] = useState<ImageUploadItem[]>(() => [...defaultValue]);
    const [actionIndex, setActionIndex] = useState<number | null>(null);

    const isControlled = value !== undefined;
    const activeItems = useMemo<ImageUploadItem[]>(
      () => (isControlled ? [...value] : internalItems),
      [isControlled, value, internalItems],
    );

    const itemsRef = useRef<ImageUploadItem[]>(activeItems);
    itemsRef.current = activeItems;

    const addInputRef = useRef<HTMLInputElement | null>(null);
    const replaceInputRef = useRef<HTMLInputElement | null>(null);
    const replacingIndexRef = useRef<number | null>(null);
    const managedUrlsRef = useRef<Set<string>>(new Set());
    const controllersRef = useRef<Map<string, AbortController>>(new Map());
    const mountedRef = useRef(true);

    useImperativeHandle(
      ref,
      () => ({
        trigger: () => {
          if (disabled) return;
          const current = itemsRef.current;
          if (current.length > 0) {
            const first = current[0];
            if (!first || onItemClick?.(first, 0) === false) return;
            if (!replaceable && !deletable) return;
            setActionIndex(0);
          } else {
            addInputRef.current?.click();
          }
        },
        chooseFile: () => {
          if (!disabled) {
            addInputRef.current?.click();
          }
        },
        openActions: (index = 0) => {
          if (disabled) return;
          const target = itemsRef.current[index];
          if (!target) return;
          if (onItemClick?.(target, index) === false) return;
          if (!replaceable && !deletable) return;
          setActionIndex(index);
        },
      }),
      [disabled, onItemClick, replaceable, deletable],
    );

    const createPreviewUrl = (file: File): string => {
      if (typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
        try {
          const objectUrl = URL.createObjectURL(file);
          managedUrlsRef.current.add(objectUrl);
          return objectUrl;
        } catch {
          // 某些测试环境可能抛出未实现异常，安全回退本地标识串
        }
      }
      return `blob:leaf-mobile-${file.name || nextItemKey()}`;
    };

    const revokePreviewUrl = (url: string) => {
      if (
        managedUrlsRef.current.has(url) &&
        typeof URL !== 'undefined' &&
        typeof URL.revokeObjectURL === 'function'
      ) {
        try {
          URL.revokeObjectURL(url);
        } catch {
          // 忽略释放异常
        }
        managedUrlsRef.current.delete(url);
      }
    };

    useEffect(() => {
      mountedRef.current = true;
      const urlSet = managedUrlsRef.current;
      const controllers = controllersRef.current;
      return () => {
        mountedRef.current = false;
        for (const controller of controllers.values()) {
          controller.abort();
        }
        controllers.clear();
        if (typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
          for (const url of urlSet) {
            try {
              URL.revokeObjectURL(url);
            } catch {
              // 忽略销毁时释放异常
            }
          }
        }
        urlSet.clear();
      };
    }, []);

    const abortUploadForKey = (itemKey: string) => {
      const existing = controllersRef.current.get(itemKey);
      if (existing) {
        existing.abort();
        controllersRef.current.delete(itemKey);
      }
    };

    const commitItems = (updater: (prev: ImageUploadItem[]) => ImageUploadItem[]) => {
      const nextItems = updater(itemsRef.current);
      itemsRef.current = nextItems;
      if (!isControlled) {
        setInternalItems(nextItems);
      }
      onChange?.(nextItems);
    };

    const runUploadForKey = async (itemKey: string, previewUrl: string, file: File) => {
      if (!upload) return;
      abortUploadForKey(itemKey);
      const controller = new AbortController();
      controllersRef.current.set(itemKey, controller);
      try {
        const result = await upload(file, { signal: controller.signal });
        if (controller.signal.aborted || !mountedRef.current) return;
        const nextUrl = result.url;
        if (nextUrl && nextUrl !== previewUrl) {
          revokePreviewUrl(previewUrl);
        }
        commitItems((prev) =>
          prev.map((item) =>
            getItemIdentity(item) === itemKey
              ? {
                  ...item,
                  ...result,
                  key: result.key ?? item.key ?? itemKey,
                  status: 'done',
                }
              : item,
          ),
        );
      } catch (error) {
        if (controller.signal.aborted || !mountedRef.current) return;
        commitItems((prev) =>
          prev.map((item) =>
            getItemIdentity(item) === itemKey ? { ...item, status: 'failed' } : item,
          ),
        );
        onUploadError?.(error, file);
      } finally {
        if (controllersRef.current.get(itemKey) === controller) {
          controllersRef.current.delete(itemKey);
        }
      }
    };

    const filterAcceptedFiles = async (rawFiles: File[]): Promise<File[]> => {
      const typeValid: File[] = [];
      const typeRejected: File[] = [];
      for (const file of rawFiles) {
        if (matchesAccept(file, accept)) {
          typeValid.push(file);
        } else {
          typeRejected.push(file);
        }
      }
      if (typeRejected.length > 0) {
        onReject?.(typeRejected, 'type');
      }

      const sizeValid: File[] = [];
      const sizeRejected: File[] = [];
      for (const file of typeValid) {
        if (maxSize !== undefined && file.size > maxSize) {
          sizeRejected.push(file);
        } else {
          sizeValid.push(file);
        }
      }
      if (sizeRejected.length > 0) {
        onReject?.(sizeRejected, 'size');
      }

      if (!beforeUpload || sizeValid.length === 0) return sizeValid;

      const accepted: File[] = [];
      const rejectedByHook: File[] = [];
      for (const file of sizeValid) {
        try {
          const result = await beforeUpload(file, sizeValid);
          if (result === false || result === null) {
            rejectedByHook.push(file);
            continue;
          }
          accepted.push(result instanceof File ? result : file);
        } catch (error) {
          onReject?.([file], 'beforeUpload');
          onUploadError?.(error, file);
        }
      }
      if (rejectedByHook.length > 0) {
        onReject?.(rejectedByHook, 'beforeUpload');
      }
      return accepted;
    };

    const handleAddFilesChange = async (event: ChangeEvent<HTMLInputElement>) => {
      const rawFiles = event.target.files ? Array.from(event.target.files) : [];
      event.target.value = '';
      if (rawFiles.length === 0 || disabled) return;

      const acceptedFiles = await filterAcceptedFiles(rawFiles);
      const remaining = Math.max(0, maxCount - itemsRef.current.length);
      const slice = acceptedFiles.slice(0, remaining);
      const overflow = acceptedFiles.slice(remaining);
      if (overflow.length > 0) {
        onReject?.(overflow, 'count');
      }
      if (slice.length === 0) return;

      const tasks: Array<{ key: string; url: string; file: File }> = [];
      const addedItems: ImageUploadItem[] = slice.map((file) => {
        const key = nextItemKey();
        const url = createPreviewUrl(file);
        tasks.push({ key, url, file });
        return {
          key,
          url,
          status: upload ? 'uploading' : 'done',
          name: file.name,
          file,
        };
      });

      commitItems((prev) => [...prev, ...addedItems].slice(0, maxCount));

      if (upload) {
        await Promise.all(tasks.map((task) => runUploadForKey(task.key, task.url, task.file)));
      }
    };

    const handleReplaceFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      event.target.value = '';
      const targetIndex = replacingIndexRef.current;
      replacingIndexRef.current = null;

      if (!file || disabled || targetIndex === null) return;
      if (targetIndex < 0 || targetIndex >= itemsRef.current.length) return;

      const [acceptedFile] = await filterAcceptedFiles([file]);
      if (!acceptedFile) return;

      const previousItem = itemsRef.current[targetIndex];
      if (previousItem) {
        abortUploadForKey(getItemIdentity(previousItem));
      }
      const itemKey = previousItem?.key ?? nextItemKey();
      const previewUrl = createPreviewUrl(acceptedFile);

      const replacementItem: ImageUploadItem = {
        key: itemKey,
        url: previewUrl,
        status: upload ? 'uploading' : 'done',
        name: acceptedFile.name,
        file: acceptedFile,
      };

      commitItems((prev) =>
        prev.map((item, idx) => (idx === targetIndex ? replacementItem : item)),
      );

      if (previousItem && previousItem.url !== previewUrl) {
        revokePreviewUrl(previousItem.url);
      }

      if (upload) {
        await runUploadForKey(itemKey, previewUrl, acceptedFile);
      }
    };

    const handleTileClick = (item: ImageUploadItem, index: number) => {
      if (disabled) return;
      if (onItemClick?.(item, index) === false) return;
      if (!replaceable && !deletable) return;
      setActionIndex(index);
    };

    const handleReplaceAction = () => {
      if (actionIndex === null) return;
      replacingIndexRef.current = actionIndex;
      // 在同步点击手势上下文内拉起系统文件选择框
      replaceInputRef.current?.click();
    };

    const handleDeleteAction = () => {
      if (actionIndex === null) return;
      const targetIndex = actionIndex;
      const removed = itemsRef.current[targetIndex];
      commitItems((prev) => prev.filter((_, idx) => idx !== targetIndex));
      if (removed) {
        abortUploadForKey(getItemIdentity(removed));
        revokePreviewUrl(removed.url);
      }
    };

    const sheetActions: ActionSheetAction[] = [];
    if (replaceable) {
      sheetActions.push({
        key: 'replace',
        label: replaceText,
        onClick: handleReplaceAction,
      });
    }
    if (deletable) {
      sheetActions.push({
        key: 'delete',
        label: deleteText,
        danger: true,
        onClick: handleDeleteAction,
      });
    }

    const resolvedMultiple = multiple ?? maxCount > 1;
    const resolvedInteractive = interactive ?? !formItemContext?.clickable;
    const safeColumns = Math.max(1, Math.floor(columns));
    const hasFixedSize = itemSize !== undefined;
    const isSingle = maxCount === 1;
    const resolvedSize = typeof itemSize === 'number' ? `${itemSize}px` : itemSize;
    const resolvedRadius = typeof radius === 'number' ? `${radius}px` : radius;
    const showAddTile = !disabled && activeItems.length < maxCount;
    const classes = [
      'leaf-m-image-uploader',
      !resolvedInteractive ? 'leaf-m-image-uploader--passive' : '',
      disabled ? 'leaf-m-image-uploader--disabled' : '',
      className ?? '',
    ]
      .filter(Boolean)
      .join(' ');

    const gridStyle = {
      '--leaf-m-uploader-columns': String(safeColumns),
      ...(resolvedSize !== undefined ? { '--leaf-m-uploader-size': resolvedSize } : {}),
      ...(resolvedRadius !== undefined ? { '--leaf-m-uploader-radius': resolvedRadius } : {}),
    } as CSSProperties;

    return (
      <div
        className={classes}
        data-shape={shape}
        data-fixed-size={hasFixedSize ? 'true' : undefined}
        data-single={isSingle ? 'true' : undefined}
        style={style}
      >
        <div className="leaf-m-image-uploader__grid" style={gridStyle}>
          {activeItems.map((item, index) => {
            const itemStatus = item.status ?? 'done';
            const tileBody = (
              <>
                <img
                  className="leaf-m-image-uploader__thumb"
                  src={item.url}
                  alt={item.name ?? `已上传图片 ${index + 1}`}
                />

                {itemStatus === 'uploading' ? (
                  <span
                    className="leaf-m-image-uploader__overlay"
                    role="status"
                    aria-label="上传中"
                  >
                    <Loader2
                      className="leaf-m-image-uploader__spinner"
                      size={20}
                      aria-hidden="true"
                    />
                    <span className="leaf-m-image-uploader__status-text">上传中</span>
                  </span>
                ) : null}

                {itemStatus === 'failed' ? (
                  <span className="leaf-m-image-uploader__overlay leaf-m-image-uploader__overlay--failed">
                    <AlertCircle size={20} aria-hidden="true" />
                    <span className="leaf-m-image-uploader__status-text">上传失败</span>
                  </span>
                ) : null}
              </>
            );

            if (!resolvedInteractive) {
              return (
                <span
                  key={getItemIdentity(item)}
                  className="leaf-m-image-uploader__tile"
                  data-status={itemStatus}
                >
                  {tileBody}
                </span>
              );
            }

            return (
              <button
                key={getItemIdentity(item)}
                type="button"
                className="leaf-m-image-uploader__tile"
                disabled={disabled}
                aria-label={item.name ? `操作图片 ${item.name}` : `操作第 ${index + 1} 张图片`}
                data-status={itemStatus}
                onClick={() => handleTileClick(item, index)}
              >
                {tileBody}
              </button>
            );
          })}

          {showAddTile ? (
            resolvedInteractive ? (
              <button
                type="button"
                className="leaf-m-image-uploader__add"
                aria-label="添加图片"
                onClick={() => addInputRef.current?.click()}
              >
                <Plus size={22} strokeWidth={1.8} aria-hidden="true" />
                {uploadText !== undefined ? (
                  <span className="leaf-m-image-uploader__add-text">{uploadText}</span>
                ) : null}
              </button>
            ) : (
              <span className="leaf-m-image-uploader__add" aria-hidden="true">
                <Plus size={22} strokeWidth={1.8} aria-hidden="true" />
                {uploadText !== undefined ? (
                  <span className="leaf-m-image-uploader__add-text">{uploadText}</span>
                ) : null}
              </span>
            )
          ) : null}
        </div>

        {hint !== undefined && hint !== null ? (
          <div className="leaf-m-image-uploader__hint">{hint}</div>
        ) : null}

        <input
          ref={addInputRef}
          type="file"
          accept={accept}
          multiple={resolvedMultiple}
          className="leaf-m-image-uploader__input"
          tabIndex={-1}
          aria-hidden="true"
          onClick={(event) => event.stopPropagation()}
          onChange={(event) => void handleAddFilesChange(event)}
        />

        <input
          ref={replaceInputRef}
          type="file"
          accept={accept}
          className="leaf-m-image-uploader__input"
          tabIndex={-1}
          aria-hidden="true"
          onClick={(event) => event.stopPropagation()}
          onChange={(event) => void handleReplaceFileChange(event)}
        />

        <ActionSheet
          open={actionIndex !== null && sheetActions.length > 0}
          onClose={() => setActionIndex(null)}
          title={actionSheetTitle}
          actions={sheetActions}
          cancelText={cancelText}
          maskBlur={maskBlur}
          getContainer={getContainer}
        />
      </div>
    );
  },
);
