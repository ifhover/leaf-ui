import {
  Button,
  ConfigProvider,
  Flex,
  Input,
  LinkButton,
  Message,
  Notification,
  Scrollbar,
  Tag,
} from '@ifhover/leaf-ui';
import { withBase } from '@rspress/core/runtime';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  Copy,
  Download,
  Info,
  Pencil,
  Trash2,
  X,
} from 'lucide-react';
import { type ReactNode, useState } from 'react';
import type { PreviewLocale } from './component-previews';

// Scope the public feedback components to this tile, including their portals.
function LocalFeedback({ children }: { children: ReactNode }) {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  return (
    <div ref={setContainer} className="leaf-catalog-feedback">
      {container && <ConfigProvider getPopupContainer={() => container}>{children}</ConfigProvider>}
    </div>
  );
}

// Open dialogs and floating controls own focus, Escape and scrolling. Use their
// existing panel styles inline and keep the real buttons and fields inert.
function DialogPreview({ t }: PreviewLocale) {
  return (
    <div className="leaf-modal leaf-modal--headed leaf-modal--closable">
      <div className="leaf-modal__header">
        <div className="leaf-modal__heading">
          <h2>{t('编辑项目', 'Edit project')}</h2>
        </div>
      </div>
      <span className="leaf-modal__close">
        <X size={16} />
      </span>
      <div className="leaf-modal__body">
        <div className="leaf-modal__content">
          <Input style={{ width: '100%' }} defaultValue="Leaf UI" />
        </div>
      </div>
      <div className="leaf-modal__footer">
        <Button>{t('取消', 'Cancel')}</Button>
        <Button variant="solid">{t('保存', 'Save')}</Button>
      </div>
    </div>
  );
}

function DrawerPreview({ t }: PreviewLocale) {
  return (
    <div className="leaf-drawer leaf-drawer--right leaf-drawer--headed leaf-drawer--closable">
      <div className="leaf-drawer__header">
        <div className="leaf-drawer__heading">
          <h2>{t('项目详情', 'Project details')}</h2>
        </div>
      </div>
      <span className="leaf-drawer__close">
        <X size={16} />
      </span>
      <div className="leaf-drawer__body">
        <div className="leaf-drawer__content">
          <Flex align="center" gap="sm">
            Leaf UI
            <Tag color="success" size="sm">
              {t('已发布', 'Live')}
            </Tag>
          </Flex>
        </div>
      </div>
      <div className="leaf-drawer__footer">
        <Button variant="solid">{t('完成', 'Done')}</Button>
      </div>
    </div>
  );
}

function ConfirmPreview({ t }: PreviewLocale) {
  return (
    <div className="leaf-modal leaf-modal--headed leaf-modal--mini leaf-modal--danger leaf-confirm leaf-confirm--danger">
      <div className="leaf-modal__header leaf-modal__header--icon">
        <span className="leaf-modal__icon">
          <CircleAlert />
        </span>
        <div className="leaf-modal__heading">
          <h2>{t('删除项目？', 'Delete project?')}</h2>
        </div>
      </div>
      <div className="leaf-modal__body">
        <div className="leaf-modal__content">
          <div className="leaf-confirm-description">
            {t('此操作无法撤销。', 'This cannot be undone.')}
          </div>
        </div>
      </div>
      <div className="leaf-modal__footer">
        <Button>{t('取消', 'Cancel')}</Button>
        <Button variant="danger">{t('删除', 'Delete')}</Button>
      </div>
    </div>
  );
}

function GalleryPreview({ t }: PreviewLocale) {
  const pictures = ['coast', 'valley', 'botanical'].map((name) =>
    withBase(`/media/artwork-${name}.webp`),
  );
  return (
    <div className="leaf-image-viewer__panel">
      <div className="leaf-image-viewer__header">
        <span className="leaf-image-viewer__title">{t('海岸', 'Coast')}</span>
        <span className="leaf-image-viewer__count">1 / 3</span>
        <span className="leaf-image-viewer__action">
          <Download />
        </span>
        <span className="leaf-image-viewer__action">
          <X />
        </span>
      </div>
      <div className="leaf-image-viewer__stage">
        <img className="leaf-catalog-cover" src={pictures[0]} alt="" data-no-zoom />
      </div>
      <div className="leaf-image-viewer__footer">
        <span className="leaf-image-viewer__action">
          <ChevronLeft />
        </span>
        <div className="leaf-image-viewer__thumbnails">
          {pictures.map((src, index) => (
            <button key={src} type="button" aria-current={index === 0 ? true : undefined}>
              <img src={src} alt="" data-no-zoom />
            </button>
          ))}
        </div>
        <span className="leaf-image-viewer__action">
          <ChevronRight />
        </span>
      </div>
    </div>
  );
}

function Bubble({
  children,
  trigger,
  kind,
}: {
  children: ReactNode;
  trigger: ReactNode;
  kind: 'tooltip' | 'popover' | 'popconfirm';
}) {
  return (
    <Flex direction="column" align="center" gap={12}>
      <div
        className={
          kind === 'popconfirm'
            ? 'leaf-floating leaf-popover leaf-popconfirm'
            : `leaf-floating leaf-${kind}`
        }
        data-side="top"
        data-arrow="true"
      >
        {children}
      </div>
      {trigger}
    </Flex>
  );
}

export const overlayPreviews = {
  image: GalleryPreview,
  notification: ({ t }) => (
    <LocalFeedback>
      <Notification
        open
        duration={0}
        type="success"
        title={t('报告已生成', 'Report ready')}
        description={t('本月的分析报告已保存。', 'Monthly report saved.')}
        actions={<LinkButton size="sm">{t('查看报告', 'View report')}</LinkButton>}
      />
    </LocalFeedback>
  ),
  message: ({ t }) => (
    <LocalFeedback>
      <Message open duration={0} type="success" content={t('更改已保存', 'Changes saved')} />
    </LocalFeedback>
  ),
  modal: DialogPreview,
  drawer: DrawerPreview,
  confirm: ConfirmPreview,
  dropdown: ({ t }) => (
    <Flex direction="column" align="center" gap={6}>
      <Button>
        {t('更多操作', 'Actions')}
        <ChevronDown />
      </Button>
      <Scrollbar
        className="leaf-floating leaf-dropdown leaf-dropdown--md"
        viewportClassName="leaf-floating__viewport"
        style={{ width: 164 }}
      >
        <div className="leaf-floating__option" data-highlighted="true">
          <Pencil size={16} />
          {t('编辑', 'Edit')}
        </div>
        <div className="leaf-floating__option">
          <Copy size={16} />
          {t('复制', 'Duplicate')}
        </div>
        <div className="leaf-floating__option leaf-dropdown__danger">
          <Trash2 size={16} />
          {t('删除', 'Delete')}
        </div>
      </Scrollbar>
    </Flex>
  ),
  tooltip: ({ t }) => (
    <Bubble
      kind="tooltip"
      trigger={
        <Button size="icon" aria-label={t('下载', 'Download')}>
          <Download />
        </Button>
      }
    >
      {t('下载原图', 'Download image')}
    </Bubble>
  ),
  popover: ({ t }) => (
    <Bubble
      kind="popover"
      trigger={
        <Button>
          <Info />
          {t('查看详情', 'Details')}
        </Button>
      }
    >
      <div className="leaf-popover__title">{t('项目信息', 'Project info')}</div>
      <div className="leaf-popover__content">{t('由设计团队维护。', 'Managed by Design.')}</div>
    </Bubble>
  ),
  popconfirm: ({ t }) => (
    <Bubble kind="popconfirm" trigger={<Button size="sm">{t('移除', 'Remove')}</Button>}>
      <div className="leaf-popconfirm__content">
        <span className="leaf-popconfirm__icon leaf-popconfirm__icon--warning">
          <CircleAlert />
        </span>
        <div className="leaf-popconfirm__title">{t('移除这个成员？', 'Remove member?')}</div>
      </div>
      <div className="leaf-popconfirm__actions">
        <Button size="sm">{t('取消', 'Cancel')}</Button>
        <Button size="sm" variant="solid">
          {t('确认', 'Confirm')}
        </Button>
      </div>
    </Bubble>
  ),
} satisfies Record<string, (locale: PreviewLocale) => ReactNode>;
