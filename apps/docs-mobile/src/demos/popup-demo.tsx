import { type BackdropVariant, Button, Popup, type PopupPosition } from '@ifhover/leaf-ui-mobile';
import { useState } from 'react';
import { DemoBlock, DemoCell, DemoGroup } from '../components/demo-block';

export function PopupScene() {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<PopupPosition>('bottom');
  const [maskBlur, setMaskBlur] = useState<BackdropVariant>('gradient');
  const [closable, setClosable] = useState(false);
  const [round, setRound] = useState(true);
  const [fullScreen, setFullScreen] = useState(false);
  const [structured, setStructured] = useState(false);

  const openPopup = (opts: {
    position?: PopupPosition;
    maskBlur?: BackdropVariant;
    closable?: boolean;
    round?: boolean;
    fullScreen?: boolean;
    structured?: boolean;
  }) => {
    setPosition(opts.position ?? 'bottom');
    setMaskBlur(opts.maskBlur ?? 'gradient');
    setClosable(opts.closable ?? false);
    setRound(opts.round ?? true);
    setFullScreen(opts.fullScreen ?? false);
    setStructured(opts.structured ?? false);
    setOpen(true);
  };

  return (
    <>
      <DemoBlock title="基础用法">
        <DemoGroup>
          <DemoCell
            title="展示弹出层"
            onClick={() => openPopup({ position: 'center', maskBlur: 'gradient' })}
          />
        </DemoGroup>
      </DemoBlock>

      <DemoBlock title="弹出位置">
        <DemoGroup>
          <DemoCell title="顶部弹出" onClick={() => openPopup({ position: 'top' })} />
          <DemoCell title="底部弹出" onClick={() => openPopup({ position: 'bottom' })} />
          <DemoCell title="左侧弹出" onClick={() => openPopup({ position: 'left' })} />
          <DemoCell title="右侧弹出" onClick={() => openPopup({ position: 'right' })} />
          <DemoCell title="居中弹出" onClick={() => openPopup({ position: 'center' })} />
        </DemoGroup>
      </DemoBlock>

      <DemoBlock title="遮罩模糊">
        <DemoGroup>
          <DemoCell
            title="渐进高斯模糊"
            value="默认"
            onClick={() => openPopup({ position: 'bottom', maskBlur: 'gradient' })}
          />
          <DemoCell
            title="均匀高斯模糊"
            onClick={() => openPopup({ position: 'bottom', maskBlur: 'uniform' })}
          />
          <DemoCell
            title="纯半透明遮罩"
            onClick={() => openPopup({ position: 'bottom', maskBlur: 'none' })}
          />
        </DemoGroup>
      </DemoBlock>

      <DemoBlock title="关闭图标、插槽与全屏">
        <DemoGroup>
          <DemoCell
            title="关闭图标"
            onClick={() => openPopup({ position: 'bottom', closable: true })}
          />
          <DemoCell
            title="结构化标题与底部栏"
            onClick={() => openPopup({ position: 'bottom', closable: true, structured: true })}
          />
          <DemoCell
            title="全屏浮层模式"
            onClick={() =>
              openPopup({ position: 'bottom', closable: true, fullScreen: true, structured: true })
            }
          />
          <DemoCell
            title="直角弹出层"
            onClick={() => openPopup({ position: 'bottom', round: false })}
          />
        </DemoGroup>
      </DemoBlock>

      <Popup
        open={open}
        onClose={() => setOpen(false)}
        position={position}
        maskBlur={maskBlur}
        round={round}
        closable={closable}
        fullScreen={fullScreen}
        title={structured ? '售后会话详情' : undefined}
        subtitle={structured ? '支持独立滚动与固定操作底栏' : undefined}
        footer={
          structured ? (
            <Button block onClick={() => setOpen(false)}>
              我知道了
            </Button>
          ) : undefined
        }
      >
        <div
          style={{
            padding: '24px 20px',
            minHeight: position === 'bottom' || position === 'top' ? 160 : undefined,
            fontSize: 14,
            lineHeight: '22px',
            color: 'var(--leaf-m-text-muted)',
          }}
        >
          内容
        </div>
      </Popup>
    </>
  );
}
