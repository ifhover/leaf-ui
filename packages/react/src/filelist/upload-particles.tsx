import { type RefObject, useEffect, useRef } from 'react';
import { useLeafConfig } from '../config-provider/context';
import { motionDuration, useMotionEnabled } from '../shared/motion';

const cell = 4;
const pixelSize = 3.25;

function createParticle() {
  return {
    start: Math.random(),
    lane: Math.random(),
    speed: 32 + Math.random() * 72,
    size: 1 + Math.random() * 1.8,
    phase: Math.random() * Math.PI * 2,
  };
}

// Each piece keeps the same destination and curved path for the whole upload.
function createAvatarPieces(width: number, height: number) {
  const pieces = [];
  const phase = Math.random() * Math.PI * 2;
  for (let y = 0; y < height; y += cell) {
    for (let x = 0; x < width; x += cell) {
      // The wave advances from the bottom. Each piece lands at a fixed image coordinate.
      const fromBottom = height - y - Math.min(cell, height - y) / 2;
      const ripple = 6 * Math.sin(x / 19 + y / 16 + phase) + 3 * Math.sin(x / 9 - y / 21);
      const stagger = ripple + (Math.random() - 0.5) * 9;
      const landing =
        fromBottom + stagger * Math.min(1, fromBottom / 15, (height - fromBottom) / 15);
      pieces.push({
        x,
        y,
        startX: width * (Math.random() * 1.2 - 0.1),
        arc: (Math.random() < 0.5 ? -1 : 1) * width * (0.1 + Math.random() * 0.15),
        phase: Math.random() * Math.PI * 2,
        travel: Math.min(landing, height * (0.14 + Math.random() * 0.15)),
        landing,
      });
    }
  }
  return pieces;
}

function paintAvatar(
  context: CanvasRenderingContext2D,
  pieces: ReturnType<typeof createAvatarPieces>,
  image: HTMLImageElement | null,
  width: number,
  height: number,
  percent: number,
  time: number,
) {
  context.clearRect(0, 0, width, height);
  if (!width || !height || percent >= 100) return;
  context.fillRect(0, 0, width, height);
  const edge = (height * percent) / 100;
  const source = image?.complete && image.naturalWidth ? image : null;
  // Match the centered object-fit: cover crop without reading any image pixels back.
  const scale = source ? Math.min(source.naturalWidth / width, source.naturalHeight / height) : 1;
  const left = source ? (source.naturalWidth - width * scale) / 2 : 0;
  const top = source ? (source.naturalHeight - height * scale) / 2 : 0;
  for (const { x, y, landing } of pieces) {
    if (landing <= edge) context.clearRect(x, y, cell, cell);
  }
  if (!source || !edge) return;
  context.save();
  for (const { x, y, startX, landing, travel, phase, arc } of pieces) {
    const remaining = (landing - edge) / travel;
    if (remaining <= 0 || remaining >= 1) continue;
    // Only the horizontal path bends. The vertical coordinate always goes from above to y.
    const distance = remaining * remaining * (3 - 2 * remaining);
    const drift = arc + width * 0.05 * Math.sin(time * 2 + phase + distance * Math.PI * 2);
    const px = x + (startX - x) * distance + Math.sin(Math.PI * distance) * drift;
    const py = y - (y + cell) * distance;
    const size = cell * (1 - 0.66 * distance);
    context.globalAlpha = Math.min(1, (1 - remaining) * 3, edge / 6);
    context.drawImage(
      source,
      left + x * scale,
      top + y * scale,
      cell * scale,
      cell * scale,
      px,
      py,
      size,
      size,
    );
  }
  context.restore();
}

function peak(lane: number, center: number, power: number) {
  const slope = lane < center ? lane / center : (1 - lane) / (1 - center);
  return slope ** power - 1 / (power + 1);
}

function paint(
  context: CanvasRenderingContext2D,
  particles: ReturnType<typeof createParticle>[],
  width: number,
  height: number,
  percent: number,
  time: number,
  bend: number,
) {
  context.clearRect(0, 0, width, height);
  if (!width || !height || !percent) return;
  const edge = (width * percent) / 100;
  const tip = bend * Math.min(38, height * 0.65, width * 0.075);
  const amplitude = 3 + Math.abs(tip);
  const scale = Math.min(1, edge / amplitude, (width - edge) / amplitude);
  const mainPeak = 0.5 + 0.34 * Math.sin(time * 1.35) + 0.07 * Math.cos(time * 0.83);
  const shoulder = 0.5 + 0.38 * Math.cos(time * 1.7);
  const weight = 0.72 + 0.12 * Math.sin(time * 2.1);
  const power = 1 + 2 * Math.abs(bend);
  context.save();
  context.beginPath();
  for (let y = 0; y < height; y += cell) {
    const lane = Math.min(1, (y + cell / 2) / height);
    const phase = lane * Math.PI * 2;
    const ripple = Math.sin(phase + time * 1.6) * 0.65 + Math.sin(phase * 2 - time) * 0.35;
    // Let the two currents build peaks at different heights without changing the mean fill.
    const wave = weight * peak(lane, mainPeak, power) + (1 - weight) * peak(lane, shoulder, power);
    context.rect(0, y, edge + scale * (3 * ripple + tip * wave), cell);
  }
  context.globalAlpha = 0.085;
  context.fill();
  context.clip();

  // The currents travel at different speeds so their peaks drift in and out of phase.
  for (let x = 0; x < edge + amplitude; x += cell) {
    const first = height * (0.38 + 0.22 * Math.sin(x / 74 - time * 1.6));
    const second = height * (0.62 + 0.25 * Math.cos(x / 58 - time * 1.1));
    const crest = Math.max(0, 1 - (edge - x) / 44);
    const start = crest ? 0 : Math.max(0, Math.floor((Math.min(first, second) - 14) / cell) * cell);
    const end = crest ? height : Math.min(height, Math.max(first, second) + 14);
    for (let y = start; y < end; y += cell) {
      const distance = Math.min(Math.abs(first - y), Math.abs(second - y));
      const light = Math.max(0, 1 - distance / 14);
      context.globalAlpha = 0.12 * light + 0.15 * crest;
      context.fillRect(x, y, pixelSize, pixelSize);
    }
  }

  for (const { start, lane, speed, phase, size } of particles) {
    const x = (start * width + time * speed + Math.sin(time * 2 + phase) * 4) % width;
    if (x > edge + amplitude) continue;
    const y = lane * height + Math.sin(x / 44 - time * 0.6 + phase) * 8;
    const shimmer = 0.5 + Math.sin(time * (1.6 + lane * 2) + phase) * 0.5;
    context.globalAlpha = 0.1 + 0.4 * shimmer;
    context.fillRect(x, y, size, size);
    context.globalAlpha *= 0.32;
    context.fillRect(x - size - 1, y, size, size);
  }
  context.restore();
}

interface UploadParticlesProps {
  percent: number;
  exiting: boolean;
  avatarImage?: RefObject<HTMLImageElement | null>;
  onDisplayChange: (percent: number | undefined) => void;
}

export function UploadParticles({
  percent,
  exiting,
  avatarImage,
  onDisplayChange,
}: UploadParticlesProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const target = useRef({ percent, exiting });
  const { theme } = useLeafConfig();
  const enabled = useMotionEnabled();
  const motion = enabled && theme.tokens?.motionDuration !== 0;
  const timing = useRef(0);
  const ink = useRef({ color: '' });

  useEffect(() => {
    target.current = { percent, exiting };
  }, [percent, exiting]);

  // Refresh the resolved paint on provider updates without restarting the particle paths.
  useEffect(() => {
    const layer = canvas.current;
    if (!layer || !motion) return;
    void theme;
    // Sample the live CSS color only during the brief transition to success or danger.
    const style = getComputedStyle(layer);
    ink.current = exiting ? style : { color: style.color };
    timing.current = motionDuration(layer);
  }, [motion, theme, exiting]);

  useEffect(() => {
    const layer = canvas.current;
    if (!layer || !motion || typeof requestAnimationFrame === 'undefined') return;
    const context =
      typeof ResizeObserver !== 'undefined' && typeof CanvasRenderingContext2D !== 'undefined'
        ? layer.getContext('2d')
        : null;
    let width = 0;
    let height = 0;
    let particles: ReturnType<typeof createParticle>[] = [];
    let pieces: ReturnType<typeof createAvatarPieces> = [];
    let reported = target.current.percent;
    let guide = reported;
    let shown = reported;
    let sinceReport = 0;
    let pace = 0;
    let displayed = Math.round(shown);
    let velocity = 0;
    let bend = 0;
    let rebound = 0;
    let time = Math.random() * 10;
    let previous: number | undefined;
    let frame = 0;
    onDisplayChange(displayed);

    const reset = () => {
      reported = target.current.percent;
      guide = reported;
      shown = reported;
      sinceReport = 0;
      pace = 0;
      velocity = 0;
      bend = 0;
      rebound = 0;
    };
    const repaint = () => {
      if (!context) return;
      context.fillStyle = ink.current.color;
      if (avatarImage) {
        paintAvatar(context, pieces, avatarImage.current, width, height, shown, time);
      } else {
        paint(context, particles, width, height, shown, time, bend);
      }
    };
    const draw = (now: number) => {
      const duration = timing.current;
      const elapsed = previous != null && duration ? Math.min((now - previous) / duration, 1) : 0;
      previous = now;
      const { percent: goal, exiting: finishing } = target.current;
      if (!duration || goal < reported) reset();

      // Spread sparse reports across their observed interval, up to five motion durations.
      // Allow a second for a 20-point jump and keep a small follow-up from rushing the backlog.
      sinceReport += elapsed;
      if (goal > reported) {
        const pending = goal - guide;
        const span = Math.min(5, Math.max(sinceReport, (goal - reported) / 4, pending / 10));
        pace = pending / span;
        sinceReport = 0;
        reported = goal;
      }

      // Follow the interpolated target continuously, keeping momentum across reports.
      const rate = finishing ? (avatarImage ? 5 : 9) : 3;
      for (let remaining = elapsed; remaining > 0; remaining -= 0.04) {
        const dt = Math.min(remaining, 0.04);
        guide = finishing ? goal : Math.min(goal, guide + pace * dt);
        const pull = guide - shown;
        velocity += rate * (rate * pull - 2 * velocity) * dt;
        shown += velocity * dt;
        if (guide === goal && goal - shown < 0.001) {
          shown = goal;
          velocity = 0;
        }

        // Only the crest can spring back. Sustained flow holds it forward until the upload slows.
        const pressure = Math.tanh(velocity / 6);
        rebound += (8 * (pressure - bend) - 2 * rebound) * dt;
        bend += rebound * dt;
      }
      const rounded = Math.round(shown);
      if ((!finishing || avatarImage) && rounded !== displayed) {
        displayed = rounded;
        onDisplayChange(rounded);
      }
      time += elapsed * 0.2 * (1 + Math.max(0, bend));
      repaint();
      frame = requestAnimationFrame(draw);
    };
    const resize = () => {
      if (!context) return;
      width = layer.clientWidth;
      height = layer.clientHeight;
      const scale = Math.min(2, window.devicePixelRatio || 1);
      layer.width = Math.round(width * scale);
      layer.height = Math.round(height * scale);
      context.scale(scale, scale);
      if (avatarImage) {
        pieces = createAvatarPieces(width, height);
      } else {
        particles = Array.from({ length: Math.min(750, (width * height) / 126) }, createParticle);
      }
      repaint();
      layer.dataset.active = '';
    };
    const observer = context ? new ResizeObserver(resize) : undefined;
    observer?.observe(layer);
    const visibility =
      typeof IntersectionObserver === 'undefined'
        ? undefined
        : new IntersectionObserver(([entry]) => {
            cancelAnimationFrame(frame);
            if (entry?.isIntersecting) {
              if (previous !== undefined) reset();
              previous = undefined;
              frame = requestAnimationFrame(draw);
            }
          });
    if (visibility) visibility.observe(layer.parentElement ?? layer);
    else frame = requestAnimationFrame(draw);
    return () => {
      observer?.disconnect();
      visibility?.disconnect();
      cancelAnimationFrame(frame);
      delete layer.dataset.active;
      onDisplayChange(undefined);
    };
  }, [motion, onDisplayChange, avatarImage]);

  return (
    <canvas
      ref={canvas}
      className={avatarImage ? 'leaf-upload__avatar-wave' : 'leaf-file-list__particles'}
      aria-hidden="true"
      tabIndex={-1}
    />
  );
}
