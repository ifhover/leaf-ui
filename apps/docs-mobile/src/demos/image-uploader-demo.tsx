import {
  Form,
  FormGroup,
  FormItem,
  ImageUploader,
  type ImageUploaderRef,
  type ImageUploadItem,
  type ImageUploadShape,
  Input,
} from '@ifhover/leaf-ui-mobile';
import { withBase } from '@rspress/core/runtime';
import { useRef, useState } from 'react';
import { DemoBlock } from '../components/demo-block';

export function ImageUploaderScene() {
  const avatarRef = useRef<ImageUploaderRef>(null);
  const [gallery, setGallery] = useState<ImageUploadItem[]>(() => [
    { key: '1', url: withBase('/artworks/artwork-valley.png'), name: 'VALLEY.png' },
    { key: '2', url: withBase('/artworks/artwork-coast.png'), name: 'COAST.png' },
    { key: '3', url: withBase('/artworks/artwork-botanical.png'), name: 'BOTANICAL.png' },
  ]);
  const [avatar, setAvatar] = useState<ImageUploadItem[]>(() => [
    { key: 'avatar', url: withBase('/artworks/artwork-portrait.png'), name: 'AVATAR.png' },
  ]);
  const [avatarShape, setAvatarShape] = useState<ImageUploadShape>('circle');
  const [nickname, setNickname] = useState('林深');
  const [receipts, setReceipts] = useState<ImageUploadItem[]>([]);

  return (
    <div>
      <DemoBlock title="多图上传（点击画作更换或删除）">
        <div className="leaf-m-demo-card" style={{ padding: 14 }}>
          <ImageUploader
            value={gallery}
            onChange={setGallery}
            maxCount={6}
            actionSheetTitle="编辑画作"
            uploadText="上传画作"
          />
        </div>
        <div className="leaf-m-demo-result">
          已选 {gallery.length} 幅画作，点击任意缩略图可弹出底部操作面板
        </div>
      </DemoBlock>

      <DemoBlock title="嵌入表单（整行点击头像 / 多图上下布局）">
        <Form surface="white">
          <FormGroup title="基本资料">
            <FormItem
              label="头像"
              align="right"
              center
              onClick={() => avatarRef.current?.trigger()}
            >
              <ImageUploader
                ref={avatarRef}
                value={avatar}
                onChange={setAvatar}
                maxCount={1}
                itemSize={48}
                shape={avatarShape}
                actionSheetTitle="修改头像"
                replaceText="更换头像"
                deleteText="移除头像"
              />
            </FormItem>
            <FormItem
              label="头像圆角"
              align="right"
              onClick={() => setAvatarShape((prev) => (prev === 'circle' ? 'rounded' : 'circle'))}
            >
              {avatarShape === 'circle' ? '圆形' : '默认圆角'}
            </FormItem>
            <FormItem label="昵称" align="right">
              <Input value={nickname} onChange={setNickname} placeholder="请输入昵称" />
            </FormItem>
          </FormGroup>

          <FormGroup title="补充材料">
            <FormItem label="作品原稿" layout="vertical" help="最多上传 3 张，点击图片可更换或移除">
              <ImageUploader
                value={receipts}
                onChange={setReceipts}
                maxCount={3}
                maxSize={5 * 1024 * 1024}
                uploadText="添加原稿"
                hint="支持 PNG / JPG，单张不超过 5MB"
              />
            </FormItem>
          </FormGroup>
        </Form>
      </DemoBlock>
    </div>
  );
}
