import { fireEvent, render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { ConfigProvider } from '../config-provider';
import { Avatar } from './avatar';
import { AvatarGroup } from './group';

const names = ['Ada', 'Ben', 'Cara', 'Dan', 'Eva', 'Fran'];
const members = names.map((name) => (
  <Avatar key={name} alt={name}>
    {name.slice(0, 1)}
  </Avatar>
));

describe('AvatarGroup frames and badges', () => {
  it('applies group corners to the counter and hidden members while respecting individual overrides', async () => {
    render(
      <ConfigProvider components={{ AvatarGroup: { variant: 'tilted', radius: 12 } }}>
        <AvatarGroup maxCount={2}>
          <Avatar alt="Ada, online" radius={0} badge={<span>Online</span>} />
          <Avatar alt="Ben" radius="25%" />
          <Avatar alt="Cara" />
        </AvatarGroup>
      </ConfigProvider>,
    );
    const ada = screen.getByRole('img', { name: 'Ada, online' });
    expect(ada).toHaveClass('leaf-avatar--square');
    expect(ada.style.borderRadius).toBe('0px');
    expect(screen.getByText('Online').closest('[aria-hidden]')?.parentElement).toBe(ada);
    expect(screen.getByRole('img', { name: 'Ben' }).style.borderRadius).toBe('25%');
    const more = screen.getByText('+1').closest('.leaf-avatar');
    expect(more).toHaveStyle({ borderRadius: '12px' });
    expect(more).toHaveAttribute('data-avatar-framed');
    fireEvent.focus(screen.getByRole('button'));
    const hidden = await screen.findByRole('img', { name: 'Cara' });
    expect(hidden).toHaveStyle({ borderRadius: '12px' });
    expect(hidden).toHaveAttribute('data-avatar-framed');
  });

  it('samples only tilted images, clears stale colors and keeps unreadable images visible', () => {
    const onLoad = vi.fn();
    const getImageData = vi.fn(() => ({
      data: new Uint8ClampedArray([150, 150, 150, 255, 0, 255, 0, 0, 218, 30, 16, 255]),
    }));
    const context = { drawImage: vi.fn(), getImageData };
    const canvas = vi
      .spyOn(HTMLCanvasElement.prototype, 'getContext')
      .mockReturnValue(context as unknown as CanvasRenderingContext2D);
    try {
      const view = (src: string, variant: 'default' | 'tilted') => (
        <AvatarGroup variant={variant}>
          <Avatar alt="Ada" src={src} imageProps={{ onLoad }} />
        </AvatarGroup>
      );
      const { rerender } = render(view('/photo.jpg', 'default'));
      const avatar = screen.getByRole('img', { name: 'Ada' });
      const color = () => avatar.style.getPropertyValue('--leaf-avatar-image-color');
      function loadImage() {
        const image = avatar.querySelector('img') as HTMLImageElement;
        Object.defineProperties(image, {
          naturalWidth: { value: 80, configurable: true },
          naturalHeight: { value: 60, configurable: true },
        });
        fireEvent.load(image);
      }
      loadImage();
      expect(canvas).not.toHaveBeenCalled();
      rerender(view('/red.jpg', 'tilted'));
      loadImage();
      expect(context.drawImage).toHaveBeenCalledWith(
        expect.anything(),
        10,
        0,
        60,
        60,
        0,
        0,
        24,
        24,
      );
      expect(color()).toBe('#ed1e0e');
      getImageData.mockReturnValueOnce({ data: new Uint8ClampedArray([120, 120, 120, 255]) });
      rerender(view('/gray.jpg', 'tilted'));
      expect(color()).toBe('');
      loadImage();
      expect(color()).toBe('');
      getImageData.mockImplementationOnce(() => {
        throw new DOMException('Cross-origin image', 'SecurityError');
      });
      rerender(view('/remote.jpg', 'tilted'));
      loadImage();
      expect(color()).toBe('');
      expect(avatar).toHaveAttribute('data-loaded');
      expect(onLoad).toHaveBeenCalledTimes(4);
    } finally {
      canvas.mockRestore();
    }
  });
});

describe('AvatarGroup text fallbacks', () => {
  it('assigns repeatable tones before collapsing and preserves member props', () => {
    const { rerender } = render(
      <AvatarGroup size="lg" shape="square" maxCount={3}>
        {members}
      </AvatarGroup>,
    );
    for (const name of names.slice(0, 3)) {
      const member = screen.getByRole('img', { name });
      expect(member).toHaveAttribute('data-text-fallback');
      expect(member).toHaveClass('leaf-avatar--lg', 'leaf-avatar--square');
    }
    const tones = names
      .slice(0, 3)
      .map((name) => screen.getByRole('img', { name }).getAttribute('data-avatar-tone'));
    expect(new Set(tones).size).toBe(3);
    expect(screen.getByText('+3').closest('.leaf-avatar')).not.toHaveAttribute('data-avatar-tone');
    rerender(<AvatarGroup>{members}</AvatarGroup>);
    expect(
      names
        .slice(0, 3)
        .map((name) => screen.getByRole('img', { name }).getAttribute('data-avatar-tone')),
    ).toEqual(tones);
    expect(screen.getByRole('img', { name: 'Fran' })).toHaveAttribute('data-avatar-tone', tones[0]);
  });

  it('uses a text tone after image failure and restores the image when the source changes', () => {
    const onError = vi.fn();
    const view = (src: string) => (
      <AvatarGroup>
        <Avatar src={src} alt="Ada" onError={onError}>
          A
        </Avatar>
        <Avatar alt="Guest" />
      </AvatarGroup>
    );
    const { container, rerender } = render(view('/missing.png'));
    expect(screen.getByRole('img', { name: 'Ada' })).not.toHaveAttribute('data-text-fallback');
    fireEvent.error(container.querySelector('img') as HTMLImageElement);
    expect(onError).toHaveBeenCalledOnce();
    expect(screen.getByRole('img', { name: 'Ada' })).toHaveAttribute('data-text-fallback');
    expect(screen.getByRole('img', { name: 'Guest' })).not.toHaveAttribute('data-text-fallback');
    rerender(view('/retry.png'));
    expect(screen.getByRole('img', { name: 'Ada' })).not.toHaveAttribute('data-text-fallback');
    expect(container.querySelector('img')).toHaveAttribute('src', '/retry.png');
    fireEvent.load(container.querySelector('img') as HTMLImageElement);
    const avatar = screen.getByRole('img', { name: 'Ada' });
    expect(avatar).toHaveAttribute('data-loaded');
    rerender(view('/missing.png'));
    expect(avatar.querySelector('img')).toHaveAttribute('src', '/missing.png');
    rerender(view('/retry.png'));
    expect(avatar).not.toHaveAttribute('data-loaded');
    fireEvent.load(avatar.querySelector('img') as HTMLImageElement);
    expect(avatar).toHaveAttribute('data-loaded');
  });

  it('preserves explicit styles, sizes and regional Avatar defaults', () => {
    render(
      <ConfigProvider components={{ Avatar: { style: { background: 'navy', color: 'white' } } }}>
        <AvatarGroup size="lg">
          <Avatar alt="Ada" size="sm" style={{ background: 'pink' }}>
            A
          </Avatar>
          <Avatar alt="Ben">B</Avatar>
        </AvatarGroup>
      </ConfigProvider>,
    );
    expect(screen.getByRole('img', { name: 'Ada' })).toHaveClass('leaf-avatar--sm');
    expect(screen.getByRole('img', { name: 'Ada' }).style.background).toBe('pink');
    expect(screen.getByRole('img', { name: 'Ben' }).style.background).toBe('navy');
  });

  it('renders deterministic colors on the server without changing standalone avatars', () => {
    const content = <AvatarGroup>{members}</AvatarGroup>;
    expect(renderToString(content)).toBe(renderToString(content));
    render(<Avatar>LF</Avatar>);
    expect(screen.getByRole('img')).not.toHaveAttribute('data-avatar-tone');
  });
});
