import fs from 'node:fs/promises';
import path from 'node:path';
import { crc32 } from 'node:zlib';
import { build } from 'esbuild';

const root = path.resolve(import.meta.dirname, '../../..');
const publicPath = path.join(root, 'apps/docs/docs/public/design');
const pluginPath = path.join(root, 'design/figma');
await fs.mkdir(publicPath, { recursive: true });
await fs.mkdir(pluginPath, { recursive: true });
const bundle = await build({
  stdin: {
    contents: `export * from './src/colors'; export * from './src/density'; export * from './src/shared/color';`,
    resolveDir: path.join(root, 'packages/react'),
  },
  bundle: true,
  write: false,
  platform: 'node',
  format: 'esm',
});
const { deriveColors, densityTokens, mixColors, parseColor, rgbaToHex, rgbaToRgbString } =
  await import(
    `data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].text).toString('base64')}`
  );
const palettes = Object.fromEntries(
  ['light', 'dark'].map((mode) => [
    mode,
    Object.fromEntries(
      Object.entries(deriveColors(mode)).map(([key, value]) => [
        key.slice('--leaf-color-'.length),
        value,
      ]),
    ),
  ]),
);
const colorValue = (value) => {
  const c = parseColor(value);
  return {
    colorSpace: 'srgb',
    components: [c.r, c.g, c.b].map((channel) => Math.round(channel) / 255),
    alpha: Math.round(c.a * 100) / 100,
    hex: rgbaToHex(c),
  };
};
const tokens = {},
  studio = {};
for (const [mode, palette] of Object.entries(palettes)) {
  tokens[mode] = {
    color: Object.fromEntries(
      Object.entries(palette).map(([key, value]) => [
        key,
        { $type: 'color', $value: colorValue(value) },
      ]),
    ),
  };
  studio[mode] = {
    color: Object.fromEntries(
      Object.entries(palette).map(([key, value]) => [key, { type: 'color', value }]),
    ),
  };
}
for (const [mode, density] of Object.entries(densityTokens)) {
  tokens[mode] = {
    dimension: Object.fromEntries(
      Object.entries(density).map(([key, value]) => [
        key,
        { $type: 'dimension', $value: { value, unit: 'px' } },
      ]),
    ),
  };
  studio[mode] = {
    dimension: Object.fromEntries(
      Object.entries(density).map(([key, value]) => [
        key,
        { type: 'dimension', value: `${value}px` },
      ]),
    ),
  };
}
tokens.foundation = {
  radiusSm: { $type: 'dimension', $value: { value: 4, unit: 'px' } },
  controlRadiusSm: { $type: 'dimension', $value: { value: 6, unit: 'px' } },
  radius: { $type: 'dimension', $value: { value: 8, unit: 'px' } },
  controlRadiusLg: { $type: 'dimension', $value: { value: 10, unit: 'px' } },
  radiusPopup: { $type: 'dimension', $value: { value: 12, unit: 'px' } },
  radiusMd: { $type: 'dimension', $value: { value: 12, unit: 'px' } },
  radiusLg: { $type: 'dimension', $value: { value: 14, unit: 'px' } },
  radiusXl: { $type: 'dimension', $value: { value: 16, unit: 'px' } },
  fontWeightNormal: { $type: 'fontWeight', $value: 400 },
  fontWeightMedium: { $type: 'fontWeight', $value: 500 },
  fontWeightStrong: { $type: 'fontWeight', $value: 700 },
  fontSizeSm: { $type: 'dimension', $value: { value: 13, unit: 'px' } },
  fontSize: { $type: 'dimension', $value: { value: 14, unit: 'px' } },
  lineHeight: { $type: 'dimension', $value: { value: 20, unit: 'px' } },
  motionDuration: { $type: 'duration', $value: { value: 200, unit: 'ms' } },
};
studio.foundation = Object.fromEntries(
  Object.entries(tokens.foundation).map(([key, token]) => [
    key,
    {
      type: token.$type,
      value:
        typeof token.$value === 'object'
          ? `${token.$value.value}${token.$value.unit}`
          : token.$value,
    },
  ]),
);
await fs.writeFile(
  path.join(publicPath, 'leaf.tokens.json'),
  `${JSON.stringify(tokens, null, 2).replace(/"components": \[\s*([\d.]+),\s*([\d.]+),\s*([\d.]+)\s*\]/gu, '"components": [$1, $2, $3]')}\n`,
);
await fs.writeFile(
  path.join(publicPath, 'leaf.tokens-studio.json'),
  `${JSON.stringify(studio, null, 2)}\n`,
);
const escapeXml = (value) =>
  String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
// Keep the SVG and plugin paints together, outside the public theme tokens.
for (const palette of Object.values(palettes)) {
  const tintSurface = (percent) =>
    rgbaToRgbString(parseColor(mixColors(palette.text, palette.surface, percent)));
  palette['button-outline-hover-background'] = tintSurface(2);
  palette['button-outline-active-background'] = tintSurface(4);
  palette['button-text-hover-background'] = mixColors(palette['option-hover'], 'transparent', 50);
}
const text = (x, y, value, size = 14, color = 'text', weight = 400) =>
  `<text x="${x}" y="${y}" fill="${escapeXml(color)}" font-size="${size}" font-weight="${weight}">${escapeXml(value)}</text>`;
const rect = (x, y, w, h, fill, radius = 8, stroke = 'none', filter = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${radius}" fill="${escapeXml(fill)}" stroke="${escapeXml(stroke)}"${filter ? ` filter="${escapeXml(filter)}"` : ''}/>`;
const controlHeight = densityTokens.comfortable['control-height'];
const foundationColorKeys = [
  'primary',
  'success',
  'danger',
  'warning',
  'info',
  'neutral',
  'on-primary',
  'on-success',
  'on-danger',
  'on-warning',
  'on-info',
  'text',
  'text-muted',
  'surface',
  'surface-muted',
  'border',
];
for (const [mode, p] of Object.entries(palettes)) {
  let foundation = text(32, 50, `Leaf UI / ${mode} foundations`, 28, p.text, 700);
  const colors = foundationColorKeys.map((key) => [key, p[key]]);
  for (const [index, [key, value]] of colors.entries()) {
    const x = 32 + (index % 4) * 200,
      y = 82 + Math.floor(index / 4) * 138;
    foundation += `<g id="color-${key}">${rect(x, y, 172, 68, value, 12, p.border)}${text(x, y + 94, key, 14, p.text, 500)}${text(x, y + 116, value, 12, p['text-muted'])}</g>`;
  }
  const typeY = 82 + Math.ceil(colors.length / 4) * 138 + 22;
  foundation +=
    text(32, typeY, 'Typography · Inter / system sans-serif', 20, p.text, 700) +
    text(32, typeY + 38, 'Heading 24 / 700', 24, p.text, 700) +
    text(32, typeY + 72, 'Body 14 / 20 / 400 · Labels 500 · Strong 700', 14, p.text) +
    text(
      32,
      typeY + 108,
      `Comfortable: ${controlHeight}px controls / 8px spacing`,
      14,
      p['text-muted'],
    ) +
    text(
      32,
      typeY + 138,
      `Compact: ${densityTokens.compact['control-height']}px controls / 6px spacing`,
      14,
      p['text-muted'],
    );
  let components = `<defs><filter id="button-outline-shadow" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="2" stdDeviation="0" flood-color="#000000" flood-opacity="0.02"/></filter></defs>${text(32, 50, `Leaf UI / ${mode} component states`, 28, p.text, 700)}`;
  const states = ['Default', 'Hover', 'Pressed', 'Disabled'];
  for (const [row, variant] of ['solid', 'outline', 'text', 'link'].entries()) {
    const y = 94 + row * 84;
    components += text(32, y + 24, variant, 14, p['text-muted']);
    for (const [col, state] of states.entries()) {
      const x = 160 + col * 160;
      const hovering = state === 'Hover';
      const pressed = state === 'Pressed';
      const primary = pressed ? p['primary-active'] : hovering ? p['primary-hover'] : p.primary;
      let bg = 'none';
      let border;
      let color = p.text;
      if (variant === 'solid') {
        bg = primary;
        color = p['on-primary'];
      } else if (variant === 'outline') {
        bg = pressed
          ? p['button-outline-active-background']
          : hovering
            ? p['button-outline-hover-background']
            : p.surface;
        border = pressed ? p['border-hover'] : p.border;
      } else if (variant === 'text') {
        if (hovering) bg = p['button-text-hover-background'];
        if (pressed) bg = p['option-hover'];
      } else if (variant === 'link') {
        color = primary;
      }
      const shadow =
        variant === 'outline' && !hovering && !pressed ? 'url(#button-outline-shadow)' : '';
      components += `<g id="button-${variant}-${state.toLowerCase()}" opacity="${state === 'Disabled' ? 0.45 : 1}">${rect(x, y, 136, controlHeight, bg, 8, border, shadow)}${text(x + 24, y + controlHeight / 2 + 5, state, 14, color, 500)}</g>`;
    }
  }
  components += text(32, 450, 'Fields / default · focus · error', 20, p.text, 700);
  for (const [index, state] of ['Default', 'Focus', 'Error'].entries()) {
    const x = 32 + index * 264;
    components += `<g id="input-${state.toLowerCase()}">${rect(x, 487, 240, controlHeight, p.surface, 8, state === 'Error' ? p.danger : state === 'Focus' ? p['text-muted'] : p.border)}${text(x + 10, 487 + controlHeight / 2 + 5, state, 14, p.text)}</g>`;
  }
  components += `<g id="alert-info">${rect(32, 557, 784, 72, p['surface-muted'], 12, p.border)}${text(59, 596, 'i', 18, p.info, 700)}${text(90, 584, 'Keep the team informed', 14, p.text, 500)}${text(90, 608, 'Readable spacing and a semantic status icon.', 14, p['text-muted'])}</g>`;
  components += `<g id="result-success">${rect(32, 657, 784, 188, p.surface, 12, p.border)}${rect(404, 689, 40, 40, p['success-soft'], 10)}<path d="M417 709 L422 714 L432 703" fill="none" stroke="${p['success-ink']}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>${text(372, 766, 'Project saved', 16, p.text, 500)}${text(306, 790, 'Your changes are ready for the team.', 13, p['text-muted'])}</g>`;
  const dialogPad = densityTokens.comfortable['density-dialog-inline'];
  const dialogInnerX = 32 + dialogPad;
  const dialogInnerW = 784 - dialogPad * 2;
  components += `<g id="dialog-anatomy">${rect(32, 877, 784, 170, p.surface, 16, p.border)}${text(dialogInnerX, 910, 'Dialog heading', 16, p.text, 700)}${rect(dialogInnerX, 940, dialogInnerW, controlHeight, p.surface, 8, p.border)}${text(dialogInnerX + 10, 940 + controlHeight / 2 + 5, 'Form and footer share an inline edge', 14, p['text-muted'])}${rect(32 + 784 - dialogPad - 112, 997, 112, controlHeight, p.primary, 8)}${text(32 + 784 - dialogPad - 82, 997 + controlHeight / 2 + 5, 'Save', 14, p['on-primary'], 500)}</g>`;
  const svg = (height, content) =>
    `<svg xmlns="http://www.w3.org/2000/svg" width="848" height="${height}" viewBox="0 0 848 ${height}" font-family="Inter, Arial, sans-serif"><title>Leaf UI ${mode} design resources</title>${rect(0, 0, 848, height, p.surface, 0)}${content}</svg>\n`;
  await fs.writeFile(
    path.join(publicPath, `leaf-${mode}-foundations.svg`),
    svg(typeY + 176, foundation),
  );
  await fs.writeFile(path.join(publicPath, `leaf-${mode}-components.svg`), svg(1080, components));
}
await fs.writeFile(
  path.join(pluginPath, 'tokens.js'),
  `// Generated from the runtime theme sources; no network access.\nconst leafPalettes = ${JSON.stringify(
    Object.fromEntries(
      Object.entries(palettes).map(([mode, p]) => [
        mode,
        Object.fromEntries(
          Object.entries(p).map(([key, value]) => {
            const c = parseColor(value);
            return [
              key,
              {
                r: Math.round(c.r) / 255,
                g: Math.round(c.g) / 255,
                b: Math.round(c.b) / 255,
                a: Math.round(c.a * 100) / 100,
              },
            ];
          }),
        ),
      ]),
    ),
  )};\nconst leafDensity = ${JSON.stringify(densityTokens)};\n`,
);
const plugin = await fs.readFile(path.join(pluginPath, 'source.js'), 'utf8');
await fs.writeFile(
  path.join(pluginPath, 'code.js'),
  `${await fs.readFile(path.join(pluginPath, 'tokens.js'), 'utf8')}\n${plugin}`,
);
// A small deterministic ZIP avoids a platform-dependent archive CLI.
const localFiles = [],
  centralFiles = [];
let offset = 0;
for (const name of ['manifest.json', 'code.js', 'README.md']) {
  const filename = Buffer.from(name),
    data = await fs.readFile(path.join(pluginPath, name));
  const checksum = crc32(data),
    header = Buffer.alloc(30),
    central = Buffer.alloc(46);
  header.writeUInt32LE(0x04034b50, 0);
  header.writeUInt16LE(20, 4);
  header.writeUInt16LE(0x800, 6);
  header.writeUInt16LE(23879, 12);
  header.writeUInt32LE(checksum, 14);
  header.writeUInt32LE(data.length, 18);
  header.writeUInt32LE(data.length, 22);
  header.writeUInt16LE(filename.length, 26);
  central.writeUInt32LE(0x02014b50, 0);
  central.writeUInt16LE(20, 4);
  central.writeUInt16LE(20, 6);
  central.writeUInt16LE(0x800, 8);
  central.writeUInt16LE(23879, 14);
  central.writeUInt32LE(checksum, 16);
  central.writeUInt32LE(data.length, 20);
  central.writeUInt32LE(data.length, 24);
  central.writeUInt16LE(filename.length, 28);
  central.writeUInt32LE(offset, 42);
  localFiles.push(header, filename, data);
  centralFiles.push(central, filename);
  offset += header.length + filename.length + data.length;
}
const directory = Buffer.concat(centralFiles),
  end = Buffer.alloc(22);
end.writeUInt32LE(0x06054b50, 0);
end.writeUInt16LE(3, 8);
end.writeUInt16LE(3, 10);
end.writeUInt32LE(directory.length, 12);
end.writeUInt32LE(offset, 16);
await fs.writeFile(
  path.join(publicPath, 'leaf-figma-plugin.zip'),
  Buffer.concat([...localFiles, directory, end]),
);
console.log(
  'Exported DTCG/Tokens Studio tokens, four editable SVG sheets and a local Figma plugin.',
);
