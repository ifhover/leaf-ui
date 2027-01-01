import { writeFile } from 'node:fs/promises';
import {
  Bell,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  CircleCheck,
  CircleQuestionMark,
  File,
  Folder,
  Info,
  LoaderCircle,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const rect = (x, y, w, h, fill = '#fff', stroke = '#e5e5e8', r = 6) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}"/>`;
const text = (x, y, value, color = '#202024', size = 10, weight) =>
  `<text x="${x}" y="${y}" fill="${color}" font-size="${size}"${weight ? ` font-weight="${weight}"` : ''} font-family="system-ui,sans-serif">${value}</text>`;
const icon = (component, x, y, color = '#1e964f', size = 14) =>
  `<g transform="translate(${x} ${y})">${renderToStaticMarkup(createElement(component, { size, color, strokeWidth: 1.8 }))}</g>`;
const circle = (x, y, radius, color) =>
  `<circle cx="${x}" cy="${y}" r="${radius}" fill="${color}"/>`;
const dataCardTrend =
  'M115 91C124 89 125 70 135 74S145 76 151 78S157 85 165 80S178 62 185 68S195 77 204 65';
const images = {
  avatar: [
    ['A', '#eaf4ed', 'var(--leaf-color-primary)'],
    ['B', '#edf5ff', 'var(--leaf-color-info-ink)'],
    ['C', '#fff6e9', 'var(--leaf-color-warning-ink)'],
    ['D', 'var(--leaf-color-danger-soft)', 'var(--leaf-color-danger-ink)'],
    ['+2', '#f6f6f7', '#68686f'],
  ]
    .map(([label, background, foreground], index) => {
      const x = 56 + index * 32;
      return (
        `<circle cx="${x}" cy="64" r="23" fill="${background}" stroke="var(--leaf-color-surface)" stroke-width="2"/>` +
        `<text x="${x}" y="69" text-anchor="middle" fill="${foreground}" font-size="14" font-family="system-ui,sans-serif">${label}</text>`
      );
    })
    .join(''),
  card:
    rect(0, 0, 240, 128, '#f5f5f5', 'none', 0) +
    rect(24, 14, 192, 100, '#fff', 'none', 10) +
    text(38, 34, 'Project updates', '#0d0d0d', 10, 500) +
    text(38, 48, 'Keep everyone on the same page.', '#6c6c6c', 8) +
    rect(38, 60, 118, 5, '#eaeaea', 'none', 2) +
    rect(38, 70, 92, 5, '#eaeaea', 'none', 2) +
    '<path d="M24 85h192" stroke="#eaeaea"/>' +
    rect(128, 91, 36, 16, '#fff', '#e5e5e5', 4) +
    text(136, 102, 'Cancel', '#0d0d0d', 7.5) +
    rect(169, 91, 34, 16, '#1e964f', 'none', 4) +
    text(177, 102, 'Save', '#fff', 7.5),
  'data-card':
    rect(0, 0, 240, 128, '#f5f5f5', 'none', 0) +
    rect(24, 8, 192, 112, '#fff', 'none', 10) +
    rect(36, 23, 24, 24, '#1e964f', 'none', 6) +
    icon(Users, 41, 28, 'var(--leaf-color-on-primary, white)', 14) +
    text(68, 32, 'Active users', '#0d0d0d', 11, 500) +
    text(68, 45, 'Last 7 days', '#6c6c6c', 8) +
    icon(CircleQuestionMark, 190, 28, '#6c6c6c', 13) +
    text(36, 85, '8,426', '#0d0d0d', 21, 500) +
    text(36, 102, 'up 5.2%', 'var(--leaf-color-success-ink, #357e11)', 9, 500) +
    icon(TrendingUp, 75, 93, 'var(--leaf-color-success-ink, #357e11)', 11) +
    '<defs><linearGradient id="trend" x2="0" y2="1"><stop stop-color="#1e964f" stop-opacity=".2"/><stop offset="1" stop-color="#1e964f" stop-opacity="0"/></linearGradient></defs>' +
    `<path d="${dataCardTrend}V106H115Z" fill="url(#trend)"/>` +
    `<path d="${dataCardTrend}" stroke="#1e964f" stroke-width="1.4" stroke-linecap="round"/>`,
  divider:
    text(38, 30, 'Project details', '#68686f', 10) +
    '<path d="M25 58h52m84 0h54M25 95h190" stroke="#e5e5e8"/>' +
    text(92, 62, 'Settings', '#202024', 10),
  result:
    circle(120, 42, 24, '#eaf4ed') +
    icon(CircleCheck, 105, 27, '#1e964f', 30) +
    text(82, 79, 'Project created', '#202024', 11) +
    rect(83, 86, 76, 24, '#1e964f', 'none', 5) +
    text(92, 102, 'Open project', '#fff', 9),
  skeleton:
    circle(43, 39, 17, '#e5e5e5') +
    rect(73, 26, 93, 12, '#eaeaea', 'none', 5) +
    [60, 78, 96].map((y, i) => rect(73, y, 143 - i * 21, 9, '#f5f5f5', 'none', 4)).join(''),
  collapse:
    rect(25, 15, 190, 98, '#fff', '#e5e5e5', 8) +
    icon(ChevronDown, 37, 25, '#0d0d0d') +
    text(60, 36, 'About this project', '#0d0d0d', 10, 500) +
    text(60, 57, 'Keep your plans together.', '#6c6c6c', 9) +
    '<path d="M25 76h190" stroke="#eaeaea"/>' +
    icon(ChevronRight, 37, 88, '#6c6c6c') +
    text(60, 99, 'Settings', '#0d0d0d', 10, 500),
  popover:
    rect(45, 14, 150, 71, '#fff', '#e5e5e5', 8) +
    text(60, 36, 'Project details', '#0d0d0d', 10, 500) +
    text(60, 58, 'Edit and save your changes.', '#6c6c6c', 8) +
    rect(90, 94, 60, 23, '#fff', '#e5e5e5', 5) +
    text(107, 109, 'Open', '#0d0d0d', 9),
  slider:
    '<path d="M28 58h184" stroke="#e5e5e8" stroke-width="4" stroke-linecap="round"/><path d="M28 58h106" stroke="#1e964f" stroke-width="4" stroke-linecap="round"/>' +
    circle(134, 58, 7, '#1e964f') +
    circle(134, 58, 4, '#fff') +
    text(25, 86, '0', '#68686f', 9) +
    text(112, 86, '50', '#68686f', 9) +
    text(200, 86, '100', '#68686f', 9),
  steps:
    text(32, 58, 'Create', 'var(--leaf-color-primary)', 10, 500) +
    text(103, 58, 'Review', 'var(--leaf-color-primary)', 10, 700) +
    text(180, 58, 'Done', 'var(--leaf-color-text-muted)', 10, 500) +
    rect(16, 71, 64, 4, 'var(--leaf-color-primary)', 'none', 2) +
    rect(88, 71, 64, 4, 'var(--leaf-color-primary)', 'none', 2) +
    rect(160, 71, 64, 4, 'var(--leaf-color-border-hover)', 'none', 2),
  breadcrumb:
    text(22, 53, 'Home', '#68686f') +
    icon(ChevronRight, 61, 43, '#68686f') +
    text(82, 53, 'Projects', '#68686f') +
    icon(ChevronRight, 129, 43, '#68686f') +
    text(150, 53, 'Leaf Garden') +
    rect(22, 72, 196, 26, '#f6f6f7', 'none') +
    text(33, 89, 'Home / Projects / Leaf Garden', '#68686f', 9),
  pagination:
    icon(ChevronLeft, 20, 48, '#6c6c6c') +
    [1, 2, 3, 4, 5]
      .map(
        (n, i) =>
          (n === 2 ? rect(43 + i * 31, 40, 26, 28, '#fff', '#e5e5e5', 6) : '') +
          text(53 + i * 31, 58, n, '#0d0d0d', 10, n === 2 ? 500 : undefined),
      )
      .join('') +
    icon(ChevronRight, 208, 48, '#0d0d0d') +
    text(73, 92, '11–20 / 50 items', '#6c6c6c', 9),
  tag:
    rect(18, 34, 52, 25, '#f6f6f7', 'none', 5) +
    text(29, 51, 'Default', '#202024', 10, 500) +
    rect(78, 34, 58, 25, '#f6ffed', 'none', 5) +
    text(89, 51, 'Success', '#389e0d', 10, 500) +
    rect(144, 34, 48, 25, '#e6f4ff', 'none', 5) +
    text(155, 51, 'Info', '#0958d9', 10, 500) +
    rect(200, 34, 30, 25, '#fffbe6', 'none', 5) +
    text(208, 51, '!', '#d48806', 10, 500) +
    rect(44, 74, 58, 25, '#52c41a', 'none', 5) +
    text(56, 91, 'Solid', '#fff', 10, 500) +
    rect(112, 74, 58, 25, '#ff4d4f', 'none', 5) +
    text(124, 91, 'Danger', '#fff', 10, 500) +
    rect(180, 74, 42, 25, '#722ed1', 'none', 5) +
    text(188, 91, 'Custom', '#fff', 9, 500),
  badge:
    rect(27, 39, 46, 42, '#f6f6f7') +
    icon(Bell, 42, 52, '#68686f', 18) +
    circle(72, 39, 10, '#ff4d4f') +
    text(69, 43, '8', '#fff', 10) +
    rect(103, 39, 96, 42) +
    text(125, 65, 'Inbox') +
    rect(182, 29, 35, 20, '#ff4d4f', 'none', 10) +
    text(187, 43, '99+', '#fff') +
    circle(77, 100, 4, '#1e964f') +
    text(88, 104, 'Running', '#68686f'),
  drawer:
    rect(21, 12, 198, 105, '#00000040', 'none', 9) +
    rect(103, 18, 109, 93, '#fff', '#e5e5e5', 8) +
    text(114, 36, 'Settings', '#0d0d0d', 10, 500) +
    icon(X, 192, 24, '#6c6c6c', 12) +
    text(114, 54, 'Project name', '#6c6c6c', 8.5) +
    rect(114, 60, 87, 21, '#fff', '#e5e5e5', 5) +
    text(121, 74, 'Leaf Garden', '#0d0d0d', 8.5) +
    rect(161, 88, 40, 16, '#1e964f', 'none', 4) +
    text(171, 99, 'Save', '#fff', 7.5),
  loading:
    rect(24, 19, 192, 91, '#f5f5f5', '#e5e5e5', 8) +
    rect(39, 35, 120, 7, '#eaeaea', 'none', 3) +
    rect(39, 53, 160, 6, '#eaeaea', 'none', 3) +
    rect(39, 70, 140, 6, '#eaeaea', 'none', 3) +
    icon(LoaderCircle, 103, 41, '#1e964f', 30) +
    text(95, 92, 'Loading…', '#1e964f', 10),
  progress:
    rect(22, 24, 158, 8, '#f6f6f7', 'none', 4) +
    rect(22, 24, 107, 8, '#1e964f', 'none', 4) +
    text(192, 32, '68%', '#68686f', 9) +
    '<circle cx="120" cy="83" r="25" stroke="#edf1ee" stroke-width="5"/><circle cx="120" cy="83" r="25" stroke="#1e964f" stroke-width="5" stroke-linecap="round" stroke-dasharray="107 157" transform="rotate(-90 120 83)"/>' +
    text(109, 87, '68%', '#202024', 10),
  tooltip:
    rect(63, 21, 114, 29, '#202024', 'none', 5) +
    text(78, 40, 'Save your changes', '#fff', 9) +
    rect(83, 62, 74, 30) +
    icon(Info, 96, 70) +
    text(118, 82, 'Save', '#1e964f'),
  calendar:
    rect(22, 12, 196, 104) +
    text(79, 30, 'October 2026', '#202024', 10) +
    icon(ChevronLeft, 31, 19, '#68686f', 12) +
    icon(ChevronRight, 197, 19, '#68686f', 12) +
    Array.from({ length: 21 }, (_, i) => {
      const x = 33 + (i % 7) * 25;
      const y = 49 + Math.floor(i / 7) * 23;
      return (
        (i === 7 ? rect(x - 3, y - 11, 21, 20, '#1e964f', 'none', 4) : '') +
        text(x, y + 3, i + 1, i === 7 ? '#fff' : '#68686f', 9)
      );
    }).join('') +
    rect(135, 76, 40, 5, '#c5dfce', 'none', 2),
  tabs:
    rect(22, 22, 196, 85, '#fff', '#e5e5e5', 8) +
    text(36, 46, 'Overview', '#0d0d0d', 10, 500) +
    text(102, 46, 'Settings', '#6c6c6c') +
    text(162, 46, 'History', '#6c6c6c') +
    '<path d="M36 55h46" stroke="#0d0d0d" stroke-width="2" stroke-linecap="round"/>' +
    text(36, 77, 'Your project at a glance.', '#6c6c6c', 9) +
    rect(36, 88, 112, 5, '#eaeaea', 'none', 2),
  'input-number':
    text(43, 32, 'Quantity', '#68686f', 9) +
    rect(42, 41, 156, 34) +
    text(54, 63, '3', '#202024', 13) +
    '<path d="M174 41v34M174 58h24" stroke="#e5e5e8"/>' +
    icon(ChevronUp, 181, 44, '#68686f', 11) +
    icon(ChevronDown, 181, 61, '#68686f', 11) +
    text(59, 98, 'Range 0–20 · Step 1', '#68686f', 9),
  tree:
    icon(ChevronDown, 28, 19, '#6c6c6c', 12) +
    icon(Folder, 45, 18, '#6c6c6c') +
    text(66, 29, 'Design resources', '#0d0d0d') +
    icon(File, 65, 44, '#6c6c6c') +
    text(86, 55, 'Components', '#6c6c6c') +
    rect(51, 66, 166, 24, '#f5f5f5', 'none', 5) +
    icon(File, 65, 72, '#0d0d0d') +
    text(86, 83, 'Brand colors', '#0d0d0d', 10, 500) +
    icon(ChevronRight, 28, 101, '#6c6c6c', 12) +
    icon(Folder, 45, 100, '#6c6c6c') +
    text(66, 111, 'Engineering', '#0d0d0d'),
  'tree-select':
    rect(27, 9, 186, 28, '#fff', '#0d0d0d', 6) +
    text(39, 27, 'Visual design', '#0d0d0d') +
    icon(ChevronDown, 191, 17, '#0d0d0d', 12) +
    rect(27, 43, 186, 76, '#fff', '#e5e5e5', 6) +
    icon(ChevronDown, 35, 50, '#6c6c6c', 12) +
    text(55, 60, 'Design', '#0d0d0d') +
    rect(36, 69, 168, 22, '#f5f5f5', 'none', 4) +
    text(66, 84, 'Visual design', '#0d0d0d', 10, 500) +
    icon(Check, 184, 74, '#0d0d0d', 12) +
    text(66, 108, 'Product design', '#6c6c6c'),
  'color-picker':
    '<defs><linearGradient id="c" x2="1" y2="1"><stop stop-color="#fff"/><stop offset=".55" stop-color="#1e964f"/><stop offset="1" stop-color="#000"/></linearGradient><linearGradient id="h"><stop stop-color="#f00"/><stop offset=".2" stop-color="#ff0"/><stop offset=".4" stop-color="#0f0"/><stop offset=".6" stop-color="#0ff"/><stop offset=".8" stop-color="#00f"/><stop offset="1" stop-color="#f00"/></linearGradient></defs>' +
    rect(54, 8, 132, 111) +
    rect(63, 17, 114, 57, 'url(#c)', 'none', 5) +
    circle(128, 36, 4, '#fff') +
    rect(63, 83, 114, 6, 'url(#h)', 'none', 3) +
    text(77, 108, '#1e964f', '#68686f', 10),
};
const selected = new Set(process.argv.slice(2));
for (const [slug, content] of Object.entries(images)) {
  if (selected.size && !selected.has(slug)) continue;
  await writeFile(
    new URL(`../docs/public/components/${slug}.svg`, import.meta.url),
    `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="128" viewBox="0 0 240 128" fill="none"><title>${slug}</title>${content}</svg>\n`,
  );
}
