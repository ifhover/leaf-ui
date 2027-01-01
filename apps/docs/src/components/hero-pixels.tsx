import { useEffect, useRef } from 'react';
import { resolveColorRoles } from '../../../../packages/react/src/colors';
import { useLeafConfig } from '../../../../packages/react/src/config-provider/context';
import { useMotionEnabled } from '../../../../packages/react/src/shared/motion';
import { leafThemeColors } from '../../../../packages/react/src/theme';

interface Point {
  x: number;
  y: number;
}

interface Fish extends Point {
  angle: number;
  length: number;
  course: (time: number) => Point;
  speed: number;
  turn: number;
  tailPhase: number;
  target?: Portion;
  lastBite: number;
  wake: Wake[];
}

interface Wake extends Point {
  angle: number;
  time: number;
}

interface Portion extends Point {
  origin: Point;
  droppedAt: number;
  noticedAt: number;
  expires: number;
  eaten?: boolean;
}

interface PointerSample extends Point {
  time: number;
}

const routes = [
  { phaseX: 4.5, phaseY: 4.2, speed: 1, size: 1 },
  { phaseX: 2.47, phaseY: 0.06, speed: 0.83, size: 0.86 },
  { phaseX: 0, phaseY: 1.87, speed: 1.15, size: 0.74 },
];

function createFish(width: number, height: number, time: number): Fish[] {
  const length = Math.max(112, Math.min(height * 0.56, width * 0.205));
  const crossingSpeed = Math.min(0.24, 190 / width);
  return routes.map((route, i) => {
    const size = length * route.size;
    const course = (seconds: number) => {
      const t = seconds * route.speed;
      const travel = seconds * crossingSpeed;
      const drift = 0.5 * Math.sin(travel * route.speed + route.phaseY);
      const depth =
        0.25 * Math.sin(t * 0.35 + route.phaseY) + 0.12 * Math.sin(t * 0.61 + route.phaseY);
      return {
        x: width / 2 + (width / 2 + size * 0.08) * Math.sin(travel + route.phaseX + drift),
        y: height * (0.5 + depth),
      };
    };
    const start = course(time - 1.8);
    const goal = course(time);
    return {
      ...start,
      angle: Math.atan2(goal.y - start.y, goal.x - start.x),
      length: size,
      course,
      speed: Math.hypot(goal.x - start.x, goal.y - start.y) / 1.8,
      turn: 0,
      tailPhase: 6 * (time + i * 0.4),
      lastBite: -Infinity,
      wake: [],
    };
  });
}

function scatterFood(origin: Point, swimmers: Fish[], time: number, width: number, height: number) {
  const angle = Math.random() * Math.PI * 2;
  const spread = Math.min(42, width * 0.08);
  // Each mouthful goes to one hungry fish. A second click leaves existing pursuits intact.
  return [-1, 1].map((side, i) => {
    const droppedAt = time + i * 0.18;
    const portion: Portion = {
      x: Math.max(12, Math.min(width - 12, origin.x + Math.cos(angle) * spread * side)),
      y: Math.max(12, Math.min(height - 12, origin.y + Math.sin(angle) * spread * side)),
      origin,
      droppedAt,
      noticedAt: droppedAt,
      expires: droppedAt + 3,
    };
    let closest: Fish | undefined;
    let best = Infinity;
    for (const fish of swimmers) {
      if (fish.target || time - fish.lastBite < 8) continue;
      const dx = portion.x - fish.x;
      const dy = portion.y - fish.y;
      const turn = Math.atan2(dy, dx) - fish.angle;
      const effort = Math.hypot(dx, dy) + fish.length * (1 - Math.cos(turn)) * 0.6;
      if (effort < best) {
        best = effort;
        closest = fish;
      }
    }
    if (closest) {
      portion.noticedAt += 0.16 + i * 0.28 + Math.min(0.65, best / width);
      portion.expires = droppedAt + 7 + best / 400;
      closest.target = portion;
    }
    return portion;
  });
}

function drawFood(ctx: CanvasRenderingContext2D, portion: Portion, time: number, color: string) {
  const age = time - portion.droppedAt;
  if (age < 0) return;
  const scatter = 1 - Math.exp(-5 * age);
  const fade = Math.min(1, (portion.expires - time) / (portion.eaten ? 0.25 : 1));
  const x = portion.origin.x + (portion.x - portion.origin.x) * scatter;
  const y = portion.origin.y + (portion.y - portion.origin.y) * scatter;
  if (age < 0.85) {
    ctx.beginPath();
    const radius = 3 + 40 * (1 - (1 - age / 0.85) ** 2);
    ctx.arc(portion.origin.x, portion.origin.y, radius, 0, Math.PI * 2);
    ctx.strokeStyle = color;
    ctx.globalAlpha = 0.36 * (1 - age / 0.85) ** 2;
    ctx.stroke();
  }
  ctx.fillStyle = color;
  ctx.globalAlpha = Math.min(1, age * 10) * fade;
  for (let i = 0; i < 6; i++) {
    const angle = i * 2.4 + age * 0.24;
    const radius = Math.sqrt(i) * 7 * scatter * (portion.eaten ? fade : 1);
    const size = 3 + (i % 3);
    ctx.fillRect(
      x + Math.cos(angle) * radius - size / 2,
      y + Math.sin(angle) * radius - size / 2,
      size,
      size,
    );
  }
}

function swim(fish: Fish, time: number, dt: number, pace: number, pointer?: Point) {
  if (fish.target && time >= fish.target.expires) fish.target = undefined;
  const food = fish.target && time >= fish.target.noticedAt ? fish.target : undefined;
  const target = food ?? fish.course(time);
  if (!fish.target && pointer) {
    const dx = fish.x - pointer.x;
    const dy = fish.y - pointer.y;
    const distance = Math.hypot(dx, dy);
    const push = (Math.max(0, 165 - distance) * 2) / Math.max(1, distance);
    target.x += dx * push;
    target.y += dy * push;
  }

  // Steer the mouth onto the food. Turning about the body can trap a close target under the chin.
  const pivot = food ? fish.length * 0.32 : 0;
  const x = fish.x + Math.cos(fish.angle) * pivot;
  const y = fish.y + Math.sin(fish.angle) * pivot;
  const dx = target.x - x;
  const dy = target.y - y;
  const distance = Math.hypot(dx, dy);
  const turn = Math.atan2(dy, dx) - fish.angle;
  const delta = Math.atan2(Math.sin(turn), Math.cos(turn));
  const glide = Math.max(0, 1 - (time - fish.lastBite) / 1.5);
  const limit = food ? 1.95 : 1.5;
  const steering = Math.max(-limit, Math.min(limit, delta * 3)) * (1 - glide);
  fish.turn += (steering - fish.turn) * (1 - Math.exp(-6 * dt));
  fish.angle += fish.turn * dt;

  // Slow into turns and coast through a bite before rejoining the roaming path.
  const speed = food
    ? Math.min(pace, Math.max(42, distance * 1.65))
    : Math.min(165, distance * 0.7);
  const forward = 0.23 + 0.77 * Math.max(0, Math.cos(delta));
  const desired = speed * forward * (1 - glide) + 80 * glide;
  fish.speed += (desired - fish.speed) * (1 - Math.exp(-4 * dt));
  fish.tailPhase += dt * (4.5 + Math.min(6, fish.speed / 56));
  const step = fish.speed * dt;
  fish.x = x + Math.cos(fish.angle) * (step - pivot);
  fish.y = y + Math.sin(fish.angle) * (step - pivot);
  if (food && distance < 18) {
    food.eaten = true;
    food.expires = time + 0.25;
    fish.lastBite = time;
    fish.target = undefined;
  }
  return step;
}

function tailBend(along: number, fish: Fish) {
  return along * along * (0.14 * Math.sin(fish.tailPhase - 6.5 * along) + fish.turn * 0.06);
}

function drawWake(
  ctx: CanvasRenderingContext2D,
  fish: Fish,
  time: number,
  step: number,
  cell: Point,
) {
  const { x, y, angle, length, wake } = fish;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const lifetime = 1.35;
  while (wake[0] && time - wake[0].time >= lifetime) wake.shift();

  // Leave ripples at past tail positions, in canvas coordinates independent of later turns.
  const bend = tailBend(0.95, fish) * length;
  const tailX = x - cos * length * 0.63 - sin * bend;
  const tailY = y - sin * length * 0.63 + cos * bend;
  const last = wake.at(-1);
  if (step > 0 && (!last || Math.hypot(tailX - last.x, tailY - last.y) >= cell.x)) {
    wake.push({ x: tailX, y: tailY, angle, time });
  }
  for (const ripple of wake) {
    const age = (time - ripple.time) / lifetime;
    const spread = length * (0.08 + age * 0.2);
    const forwardX = Math.cos(ripple.angle);
    const forwardY = Math.sin(ripple.angle);
    ctx.globalAlpha = 0.58 * (1 - age) ** 2;
    for (const side of [-1, 1]) {
      const px = ripple.x - forwardY * spread * side - forwardX * age * 26;
      const py = ripple.y + forwardX * spread * side - forwardY * age * 26;
      if ((px - x) * cos + (py - y) * sin > -0.46 * length) continue;
      const direction = ripple.angle - side * 0.65;
      const glyph =
        Math.abs(Math.sin(direction)) < 0.45 ? '-' : Math.sin(2 * direction) < 0 ? '/' : '\\';
      ctx.fillText(
        glyph,
        (Math.floor(px / cell.x) + 0.5) * cell.x,
        (Math.floor(py / cell.y) + 0.5) * cell.y,
      );
    }
  }
}

// Sample a top-down silhouette on the fixed text grid. The tail bends more than the head.
function drawFish(
  ctx: CanvasRenderingContext2D,
  fish: Fish,
  cell: Point,
  ink: string,
  paper: string,
  accent: string,
) {
  const { x, y, angle, length } = fish;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const reach = length * 0.75;
  // A thin section still needs one grid cell when a small fish turns diagonally.
  const spine = (Math.hypot(cell.x, cell.y) * 0.55) / length;
  const glyphs = '.:+txX%8$#@';
  for (let row = Math.floor((y - reach) / cell.y); row * cell.y < y + reach; row++) {
    for (let col = Math.floor((x - reach) / cell.x); col * cell.x < x + reach; col++) {
      const dx = ((col + 0.5) * cell.x - x) / length;
      const dy = ((row + 0.5) * cell.y - y) / length;
      const along = 0.32 - (dx * cos + dy * sin);
      if (along < 0 || along > 1) continue;
      const bend = tailBend(along, fish);
      const side = Math.abs(dy * cos - dx * sin - bend);
      const body =
        along < 0.24
          ? 0.11 * Math.sqrt(1 - (1 - along / 0.24) ** 2)
          : Math.max(spine, 0.016 + 0.094 * Math.max(0, (0.86 - along) / 0.62) ** 1.6);
      const fin = along > 0.28 + side && along < 0.425 + side * 0.5 && side < 0.22;
      const tail = along > 0.8 && side < (along - 0.8) * 0.74 && side > (along - 0.89) * 1.32;
      if (!fin && !tail && (side > body || along > 0.9)) continue;

      const grain = 0.5 + 0.5 * Math.sin(row * 31.3 + col * 57.7);
      const shade = 0.23 + grain * 0.29 + 0.4 * Math.max(0, 1 - side / body);
      const left = col * cell.x;
      const top = row * cell.y;
      ctx.globalAlpha = shade;
      ctx.fillStyle = grain < 0.045 ? accent : ink;
      ctx.fillRect(left + 0.5, top + 0.5, cell.x - 1, cell.y - 1);
      ctx.globalAlpha = 0.94;
      ctx.fillStyle = paper;
      ctx.fillText(
        glyphs.charAt(Math.floor(shade * glyphs.length)),
        left + cell.x / 2,
        top + cell.y / 2,
      );
    }
  }
}

export function HeroPixels() {
  const ref = useRef<HTMLCanvasElement>(null);
  const { theme } = useLeafConfig();
  const motion = useMotionEnabled();
  const colors = useRef<Record<string, string>>({});
  const repaintStill = useRef<(() => void) | null>(null);

  useEffect(() => {
    colors.current = resolveColorRoles(theme.appearance ?? 'light', leafThemeColors(theme), [
      'primary',
      'warning',
    ]).values;
    repaintStill.current?.();
  }, [theme]);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;
    let swimmers: Fish[] = [];
    let food: Portion[] = [];
    let width = 0;
    let height = 0;
    let cell = { x: 8, y: 11 };
    let pointer: PointerSample | undefined;
    let frame = 0;
    let lastDraw = 0;
    let time = 0;

    const paint = (dt = 0, cursor?: Point) => {
      const ink = colors.current['--leaf-color-text'] ?? 'currentColor';
      const paper = colors.current['--leaf-color-surface'] ?? 'Canvas';
      const accent = colors.current['--leaf-color-primary'] ?? ink;
      time += dt;
      context.clearRect(0, 0, width, height);
      if (food.length) food = food.filter((portion) => time < portion.expires);
      context.fillStyle = ink;
      const pace = Math.min(470, Math.max(170, width * 0.24));
      for (const fish of swimmers) {
        const step = dt ? swim(fish, time, dt, pace, cursor) : 0;
        drawWake(context, fish, time, step, cell);
      }
      for (const fish of swimmers) drawFish(context, fish, cell, ink, paper, accent);
      for (const portion of food) {
        drawFood(context, portion, time, colors.current['--leaf-color-warning'] ?? accent);
      }
    };
    const resize = new ResizeObserver(() => {
      const scale = Math.min(2, Math.max(1, window.devicePixelRatio));
      const { clientWidth, clientHeight } = canvas;
      if (!clientWidth || !clientHeight) return;
      const sameSize = width === clientWidth && height === clientHeight;
      if (sameSize && canvas.width === Math.round(width * scale)) return;
      width = clientWidth;
      height = clientHeight;
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      context.scale(scale, scale);
      cell = width < 760 ? { x: 6, y: 8 } : { x: 8, y: 11 };
      canvas.style.backgroundSize = `${cell.x}px ${cell.y}px`;
      context.font = `${cell.y - 1}px Consolas, monospace`;
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      if (!sameSize) {
        swimmers = createFish(width, height, time);
        food = [];
      }
      paint();
    });
    resize.observe(canvas);
    if (!motion) {
      repaintStill.current = paint;
      return () => {
        repaintStill.current = null;
        resize.disconnect();
      };
    }

    const animate = (now: number) => {
      if (now - lastDraw >= 32) {
        paint(
          Math.min((now - lastDraw) / 1000, 0.05),
          pointer && now - pointer.time < 800 ? pointer : undefined,
        );
        lastDraw = now;
      }
      frame = requestAnimationFrame(animate);
    };
    const visibility = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      frame = entry?.isIntersecting ? requestAnimationFrame(animate) : 0;
    });
    visibility.observe(canvas);

    const position = (event: MouseEvent) => {
      if (!frame) return;
      const bounds = canvas.getBoundingClientRect();
      const x = event.clientX - bounds.left;
      const y = event.clientY - bounds.top;
      if (x >= 0 && x <= width && y >= 0 && y <= height) return { x, y };
    };
    const onPointer = (event: PointerEvent) => {
      if (!event.isPrimary) return;
      const point = position(event);
      if (point) pointer = { ...point, time: performance.now() };
    };
    const onFeed = (event: MouseEvent) => {
      const target = event.target;
      if (event.defaultPrevented || event.button !== 0 || !(target instanceof Element)) return;
      // The full-width canvas sits behind the centered hero and ignores pointer events.
      if (!target.contains(canvas) && !target.matches('.leaf-hero__copy, .leaf-hero__actions'))
        return;
      const point = position(event);
      if (!point) return;
      pointer = undefined;
      food.push(...scatterFood(point, swimmers, time, width, height));
    };
    window.addEventListener('pointermove', onPointer, { passive: true });
    window.addEventListener('click', onFeed);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      visibility.disconnect();
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('click', onFeed);
    };
  }, [motion]);

  return <canvas ref={ref} className="leaf-hero__ocean" aria-hidden="true" tabIndex={-1} />;
}
